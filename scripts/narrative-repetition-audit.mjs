// Large-batch narrative repetition and context-gap audit.
// Runs thousands of real games through the engine + narrator on worker threads and
// writes raw per-game captures to an NDJSON file for scripts/narrative-repetition-analyse.mjs.
// Usage: node scripts/narrative-repetition-audit.mjs [--scale 1] [--out <dir>] [--no-memory] [--memory-seasons 9] [--profile <id>]
import { build } from 'vite';
import { resolve, join } from 'node:path';
import { tmpdir, availableParallelism } from 'node:os';
import { mkdirSync, writeFileSync, unlinkSync, createWriteStream } from 'node:fs';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { fileURLToPath, pathToFileURL } from 'node:url';

const traitPairs = [['loyal', 'grudge'], ['disloyal', 'sneaky'], ['agile', 'reckless'], ['perceptive', 'resourceful'], ['weak-constitution', 'cautious'], ['love-hate', 'dramatic'], ['tracker', 'loud'], ['medic', 'clumsy'], ['patient', 'gullible']];

if (isMainThread) {
  const args = process.argv.slice(2);
  const option = (name, fallback) => { const i = args.indexOf(name); return i < 0 ? fallback : args[i + 1]; };
  const scale = Number(option('--scale', '1'));
  // --no-memory plays campaigns without cross-season narration memory (for comparison).
  const memory = !args.includes('--no-memory');
  const windowSeasons = Number(option('--memory-seasons', '9'));
  const only = option('--profile', '');
  const outDir = resolve(option('--out', 'examples/narrative-repetition-audit'));
  // [id, games, overrides]. Campaign profiles run sequential seasons with lore carried over.
  const profiles = [
    { id: 'default', games: 600 },
    { id: 'low-danger', games: 250, danger: 'low' },
    { id: 'high-danger', games: 250, danger: 'high' },
    { id: 'dramatic', games: 250, tone: 'dramatic' },
    { id: 'absurd', games: 250, tone: 'absurd' },
    { id: 'traits', games: 400, traits: true },
    { id: 'traits-strong', games: 200, traits: true, personality: 'strong' },
    { id: 'personality-off', games: 150, traits: true, personality: 'off' },
    { id: 'small-cast', games: 200, size: 8 },
    { id: 'large-cast', games: 250, size: 48 },
    { id: 'campaign', games: 400, campaign: 10, traits: true },
  ].filter(p => !only || p.id === only).map(p => ({ ...p, games: Math.max(1, Math.round(p.games * scale)) }));

  const entry = join(tmpdir(), `survival-repetition-${process.pid}.ts`);
  const bundle = join(tmpdir(), `survival-repetition-${process.pid}.mjs`);
  const mod = name => JSON.stringify(resolve(name).replaceAll('\\', '/'));
  writeFileSync(entry, `
export { defaultContentPack } from ${mod('src/content/index.ts')};
export { generateRun } from ${mod('src/engine/index.ts')};
export { narrativeAdapter } from ${mod('src/narrative/index.ts')};
export { DEFAULT_SETTINGS, ENGINE_VERSION } from ${mod('src/domain/index.ts')};
export { applyCompletedRun, selectLoreContext, buildNarrationMemory } from ${mod('src/lore/index.ts')};
export { default as cast } from ${mod('src/content/casts/season2.json')};
`, { flag: 'wx' });
  try {
    const built = await build({ configFile: false, logLevel: 'silent', build: { write: false, minify: false, lib: { entry, formats: ['es'] } } });
    const chunks = (Array.isArray(built) ? built[0] : built).output;
    writeFileSync(bundle, chunks.find(c => c.type === 'chunk' && c.isEntry).code);
    const jobs = [];
    for (const p of profiles) {
      if (p.campaign) for (let c = 0; c < p.games / p.campaign; c++) jobs.push({ profile: p, campaign: c });
      else for (let g = 0; g < p.games; g++) jobs.push({ profile: p, index: g });
    }
    mkdirSync(outDir, { recursive: true });
    const out = createWriteStream(join(outDir, 'captures.ndjson'));
    const threads = Math.max(1, availableParallelism() - 1);
    let next = 0, done = 0, games = 0;
    const started = Date.now();
    await Promise.all(Array.from({ length: threads }, () => new Promise((res, rej) => {
      const w = new Worker(fileURLToPath(import.meta.url), { workerData: { bundle: pathToFileURL(bundle).href, traitPairs, memory, windowSeasons } });
      const feed = () => { if (next < jobs.length) w.postMessage(jobs[next++]); else { w.terminate(); res(); } };
      w.on('message', lines => {
        for (const line of lines) out.write(line + '\n');
        games += lines.length; done++;
        if (done % 100 === 0) process.stderr.write(`${done}/${jobs.length} jobs, ${games} games, ${((Date.now() - started) / 1000).toFixed(0)}s\n`);
        feed();
      });
      w.on('error', rej);
      w.on('online', feed);
    })));
    await new Promise(r => out.end(r));
    writeFileSync(join(outDir, 'profiles.json'), JSON.stringify(profiles, null, 2));
    console.log(JSON.stringify({ games, seconds: (Date.now() - started) / 1000, outDir }));
  } finally {
    try { unlinkSync(entry); } catch { /* ignore */ }
    try { unlinkSync(bundle); } catch { /* ignore */ }
  }
} else {
  const app = await import(workerData.bundle);
  const pack = app.defaultContentPack;
  const templates = new Map(pack.events.map(t => [t.id, t]));
  const castFor = (p, salt) => ({
    version: 1, title: 'Repetition audit', relationships: [],
    players: Array.from({ length: p.size ?? app.cast.players.length }, (_, i) => ({
      ...app.cast.players[i % app.cast.players.length], id: `p-${i}`,
      name: i < app.cast.players.length ? app.cast.players[i].name : `Guest${i + 1}`,
      traits: p.traits ? workerData.traitPairs[(i + salt) % workerData.traitPairs.length] : [],
    })),
  });
  function play(p, seed, cast, lore, narration) {
    const settings = { ...app.DEFAULT_SETTINGS, seed, danger: p.danger ?? 'normal', tone: p.tone ?? 'mixed', personality: p.personality ?? 'normal', loreCarryover: !!p.campaign };
    const captured = [];
    const narrator = {
      renderEvent(ctx) {
        const r = app.narrativeAdapter.renderEvent(ctx);
        captured.push({ wording: r.wording, statusBefore: ctx.before.arena?.find(a => a.biome === (ctx.template.arena?.biome ?? ctx.after.players.find(pl => pl.id === Object.values(ctx.bindings)[0])?.biome))?.status ?? 'open' });
        return r;
      },
      selectConfessional(ctx) {
        const c = app.narrativeAdapter.selectConfessional(ctx);
        if (c) captured.at(-1).conf = { wording: c.wording, idea: c.idea };
        return c;
      },
    };
    const run = app.generateRun({ cast, content: pack, settings, lore, ...(narration && { narration }) }, narrator);
    const names = Object.fromEntries(cast.players.map(pl => [pl.id, pl.name]));
    let prevState = run.initialState;
    const events = run.events.map((e, i) => {
      const t = templates.get(e.templateId);
      const bound = Object.values(e.bindings);
      const markersBefore = bound.flatMap(id => Object.entries(prevState.players.find(pl => pl.id === id)?.markers ?? {}).filter(([, v]) => v).map(([k]) => k));
      const deadBefore = prevState.players.filter(pl => !pl.alive).map(pl => names[pl.id]);
      const aliveBefore = prevState.players.filter(pl => pl.alive).length;
      prevState = e.state;
      const cap = captured[i];
      return {
        s: e.sequence, ph: e.phase.kind, d: e.phase.day, t: e.templateId, c: t?.category, b: e.biome, cb: !!e.combat,
        w: cap.wording, x: e.text, st: cap.statusBefore, f: [...new Set(e.facts.map(f => f.type))], m: markersBefore, dead: deadBefore, alive: aliveBefore,
        bn: bound.map(id => names[id]),
        cf: e.confessional ? { t: e.confessional.templateId, x: e.confessional.text, w: cap.conf?.wording, i: cap.conf?.idea, sp: names[e.confessional.speakerId], ex: e.confessional.exit } : null,
      };
    });
    return { run, record: { profile: p.id, seed, size: cast.players.length, names: Object.values(names), events } };
  }
  parentPort.on('message', job => {
    const p = job.profile, lines = [];
    if (p.campaign) {
      const cast = castFor(p, job.campaign);
      let history = { version: 1, seasons: [] };
      const recent = [];
      for (let s = 0; s < p.campaign; s++) {
        const lore = app.selectLoreContext(history, cast, pack, true);
        // A returning viewer's narration memory: the last nine seasons (NARRATION_SEASONS), newest first.
        const narration = workerData.memory ? app.buildNarrationMemory(recent) : undefined;
        const { run, record } = play(p, `rep-${p.id}-${job.campaign}-${s}`, cast, lore, narration);
        recent.unshift(run); recent.length = Math.min(recent.length, workerData.windowSeasons);
        history = app.applyCompletedRun(history, run, '2026-01-01T00:00:00.000Z');
        lines.push(JSON.stringify({ ...record, campaign: job.campaign, season: s }));
      }
    } else {
      lines.push(JSON.stringify(play(p, `rep-${p.id}-${job.index}`, castFor(p, job.index), { facts: [] }).record));
    }
    parentPort.postMessage(lines);
  });
}
