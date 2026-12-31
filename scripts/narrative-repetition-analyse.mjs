// Analyse captures written by scripts/narrative-repetition-audit.mjs.
// Usage: node scripts/narrative-repetition-analyse.mjs [--in <dir>]
// Writes report.md and summary.json (including a flat `metrics` object) into the same dir.
// Gate: node scripts/narrative-repetition-check.mjs [--in <dir>] compares summary.json with targets.json.
import { build } from 'vite';
import { resolve, join } from 'node:path';
import { tmpdir } from 'node:os';
import { writeFileSync, unlinkSync, createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';

const args = process.argv.slice(2);
const dir = resolve(args[args.indexOf('--in') + 1] && args.includes('--in') ? args[args.indexOf('--in') + 1] : 'examples/narrative-repetition-audit');

// ---------- content metadata ----------
const entry = join(tmpdir(), `survival-repetition-meta-${process.pid}.ts`);
writeFileSync(entry, `export { defaultContentPack } from ${JSON.stringify(resolve('src/content/index.ts').replaceAll('\\', '/'))};
export { grudgeWording } from ${JSON.stringify(resolve('src/content/grudge-wording.ts').replaceAll('\\', '/'))};`, { flag: 'wx' });
let pack, grudgeLines;
try {
  const built = await build({ configFile: false, logLevel: 'silent', build: { write: false, minify: false, lib: { entry, formats: ['es'] } } });
  const code = (Array.isArray(built) ? built[0] : built).output.find(c => c.type === 'chunk' && c.isEntry).code;
  const app = await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));
  pack = app.defaultContentPack; grudgeLines = Object.values(app.grudgeWording).flat();
} finally { unlinkSync(entry); }
const tmeta = new Map(pack.events.map(t => [t.id, t]));
const cmeta = new Map(pack.confessionals.map(c => [c.id, c]));
const confessionalTemplatesByEvent = new Map();
for (const c of pack.confessionals) for (const id of c.eventIds ?? []) confessionalTemplatesByEvent.set(id, (confessionalTemplatesByEvent.get(id) ?? 0) + 1);

// ---------- helpers ----------
const STOP = new Set('a an the and or but of to in on at by for with from into onto over under as is are was were be been it its this that then than so x his her their them they he she him i me my we our you your not no up out off back down just still one'.split(' '));
const BIOME_NAMES = pack.biomes.map(b => b.name.toLowerCase().replace(/^the /, '')).sort((a, b) => b.length - a.length);
function normalise(text, names) {
  let t = ` ${text.toLowerCase()} `;
  for (const b of BIOME_NAMES) t = t.replaceAll(`the ${b}`, ' place ').replaceAll(b, ' place ');
  for (const n of [...names].sort((a, b) => b.length - a.length)) t = t.replaceAll(n.toLowerCase(), ' x ');
  return t.replace(/[’']/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
}
const tokens = s => s.split(' ').filter(Boolean);
function shingles(tok, n) {
  const out = new Set();
  for (let i = 0; i + n <= tok.length; i++) {
    const g = tok.slice(i, i + n);
    if (g.filter(w => !STOP.has(w)).length < Math.ceil(n / 2)) continue; // ignore glue phrases
    out.add(g.join(' '));
  }
  return out;
}
const contentSet = tok => new Set(tok.filter(w => !STOP.has(w) && w.length > 2));
function jaccard(a, b) { let i = 0; for (const v of a) if (b.has(v)) i++; return i / (a.size + b.size - i || 1); }
const inc = (m, k, by = 1) => m.set(k, (m.get(k) ?? 0) + by);
function bump(map, key, game, example) {
  let r = map.get(key); if (!r) map.set(key, r = { key, n: 0, games: new Set(), repeatGames: new Set(), example });
  r.n++; return r;
}
const pct = (a, b) => b ? `${(100 * a / b).toFixed(1)}%` : 'n/a';
const esc = s => String(s).replaceAll('|', '\\|').replaceAll('\n', ' ');
const table = (h, rows) => [h, h.map(() => '---'), ...rows].map(r => `| ${r.map(esc).join(' | ')} |`).join('\n');
const mean = xs => xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0;
const quant = (xs, q) => { const s = [...xs].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(q * s.length))] ?? 0; };

// lexicons for context checks
const WEATHER = /\b(storm|rain|raining|downpour|snow|snowfall|blizzard|sleet|hail|heat|heatwave|sandstorm|dust storm|fog|mist|flood|flooding|wind|gale|gust|thunder|lightning|ice storm|whiteout|scorching|frost|freezing|sirens?|warning lights?|weather|fire|smoke|rockfall|freeze|burn)\b/;
// Night scenes: only words that cannot be read as dawn/dusk. 'dawn' at night is legitimate.
const DAYWORDS = /\b(midday|noon|afternoon|sunshine|sunny|daylight|sunlight)\b/;
const NIGHTWORDS = /\b(moonlight|moonlit|the moon|starlight|midnight|pitch dark|nightfall|tonight)\b/;
const BIOMEWORDS = {
  tundra: /\b(snow|snowbank|ice|icy|frozen|frost|tundra|sled|permafrost|snowdrifts?|drifts)\b/,
  desert: /\b(sand|dune|dunes|desert|cactus|scorching|mirage|sandstone)\b/,
  swamp: /\b(swamp|bog|marsh|reeds|mud|muddy|mangrove|crocodile|peat)\b/,
  mountains: /\b(cliff|ridge|summit|scree|mountain|mountains|ledge|crag|avalanche|boulder)\b/,
  forest: /\b(forest|pine|pines|undergrowth|canopy|oak|fern|ferns|bracken|woodland)\b/,
};
const ATHLETIC = /\b(sprints?|sprinting|leaps?|leaping|vaults?|vaulting|climbs?|climbing|dashes|dashing|races|racing|scrambles up|jumps?|jumping|bounds)\b/;
const INJURYWORDS = /\b(limp|limps|limping|ankle|wound|wounded|bleed|bleeding|bandage|injur\w*|hurt|stitches|blood|favouring|favoring)\b/;
const CALLBACK = [
  ['grudge-callback', new RegExp(`(${grudgeLines.map(line => line.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\\\{(?:ally|griever|killer)\\\}/g, '.+?')).join('|')})`)],
  ['revenge-callback', /settles a score with .* from an earlier season/],
  ['tin-callback', /As the Whispering Tin changes hands/],
  ['death-site-callback', /(died earlier has now claimed|has died at that same spot|adds another name to|is its next victim|is the scene of a death|share the same place:|at the very spot where)/],
];
const loreVariantRes = (pack.loreCallbacks ?? []).flatMap(c => c.variants.map(v => new RegExp(v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\\\{past(Actor|Target)\\\}/g, '.+?'))));

// ---------- accumulators ----------
const games = [];
const evShingles = new Map(), cfShingles = new Map(), localEcho = new Map();
const evOpeners = new Map(), cfOpeners = new Map();
const nearDupPairs = new Map();
const announcerStage = new Map(), announcerLines = new Map();
const cfLines = new Map(), cfIdeas = new Map(), cfTemplatesUsed = new Map();
const callbacks = new Map();
const tplStats = new Map(); // per event template: n, games, conf counts
const ITEM_NAMES = pack.items.map(i => i.name.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).sort((a, b) => b.length - a.length);
const BARE_ITEM = new RegExp(`\\b(takes|with|claims|collects|gathers|finds|grabs|chooses|secures|rescues|carrying|off|only|claim|find|pockets|acquires|retrieves|keeps|uses) (?:${ITEM_NAMES.join('|')})\\b`, 'i');
const gap = { capThe: new Map(), weather: new Map(), night: new Map(), day: new Map(), biome: new Map(), dead: new Map(), injury: new Map(), lastN: new Map(), item: new Map() };
const gapTotals = { hazardousEvents: 0, hazardousWithWeather: 0, openEvents: 0, openWithWeather: 0, nightEvents: 0, dayEvents: 0, injuredAthletic: 0, injuredEvents: 0 };
const cellStats = new Map(); // phase|category|biome -> {n, wordings:Set}
const stakesNoConf = new Map();
const exitByCause = new Map();
const campaigns = new Map();
const FRAGMENTS = { gearSupplyCase: 'supply case', gearEquipmentCase: 'equipment case', sharpenedScrap: 'sharpened scrap', tripsApproachingTribute: 'trips the approaching tribute', blowToHeadKills: 'blow to the head kills', weaponRack: 'weapon rack', waitsUntilLast: 'waits until the last', tearingSkinAgainst: 'tearing the skin against', splittingSkin: 'splitting the skin', openingCut: 'opening a cut', lowWallIn: 'a low wall in', restStopIn: 'a rest stop in' };
const TOP15_GENERIC = ['sabotage-false-cache-lead', 'sabotage-locked-out', 'sabotage-ruined-blanket', 'sabotage-dumped-rope', 'sabotage-spoiled-rations', 'night-noise-on-watch', 'mutual-watch', 'bad-directions', 'wound-thigh-bandage', 'wound-shoulder-bandage', 'wound-side-bandage', 'knockout-abandoned-recovery', 'knockout-hidden-recovery', 'knockout-restrained-recovery', 'drainage-shaft-fall'];
const finale = { elim: 0, elimInterview: 0, final: 0, finalInterview: 0 };
const wordingGames = new Map(); // wording -> set of game idx (for familiarity)

function addGap(map, key, example) { const r = map.get(key) ?? { n: 0, example }; r.n++; map.set(key, r); }

const rl = createInterface({ input: createReadStream(join(dir, 'captures.ndjson')), crlfDelay: Infinity });
let gi = 0;
for await (const line of rl) {
  if (!line) continue;
  const g = JSON.parse(line);
  const id = gi++;
  const names = g.names;
  const ev = g.events;
  const summary = { profile: g.profile, size: g.size, events: ev.length, conf: 0, ann: 0, phraseRepeats: 0, cfPhraseRepeats: 0, localEchoes: 0, nearDup: 0, maxOpenerShare: 0, cfMaxOpenerShare: 0, exactCf: 0, callbacks: 0 };
  const seenEv = new Map(), seenCf = new Map();
  const norm = [];
  const evOpen = new Map(), cfOpen = new Map();
  const cfTexts = new Set();
  const lastSeenAt = new Map();
  const announcementsThisGame = new Map();
  const cfIdeaThisGame = new Map();
  for (const [i, e] of ev.entries()) {
    const n = normalise(e.x, names);
    const tok = tokens(n);
    norm.push({ tok, set: contentSet(tok), t: e.t, w: e.w });
    // template / cell stats
    const ts = tplStats.get(e.t) ?? { n: 0, games: new Set(), conf: 0, confSpecific: 0, confGeneric: 0, stakes: 0, stakesNoConf: 0 };
    ts.n++; ts.games.add(id); tplStats.set(e.t, ts);
    const cell = `${e.ph}|${e.c}|${e.b}`;
    const cs = cellStats.get(cell) ?? { n: 0, wordings: new Set(), templates: new Set() }; cs.n++; cs.wordings.add(e.w); cs.templates.add(e.t); cellStats.set(cell, cs);
    if (!wordingGames.has(e.w)) wordingGames.set(e.w, new Set()); wordingGames.get(e.w).add(id);
    // announcer
    if (e.c === 'announcement') {
      summary.ann++;
      const stage = e.t.replace(/^arena-[a-z]+-/, '');
      const st = announcerStage.get(stage) ?? { n: 0, wordings: new Set(), perGameRepeat: 0 }; st.n++; st.wordings.add(e.w); announcerStage.set(stage, st);
      const r = bump(announcerLines, e.w, id, e.x); r.games.add(id);
      if (announcementsThisGame.has(e.w)) { r.repeatGames.add(id); st.perGameRepeat++; }
      announcementsThisGame.set(e.w, i);
    } else {
      // shingles (events)
      const opener = tok.slice(0, 2).join(' ');
      inc(evOpen, opener);
      for (const sh of shingles(tok, 5)) {
        const prev = lastSeenAt.get(sh);
        if (prev !== undefined && ev[prev].w !== e.w) {
          if (!seenEv.has(sh)) { const r = bump(evShingles, sh, id, e.x); r.games.add(id); r.repeatGames.add(id); seenEv.set(sh, 1); summary.phraseRepeats++; }
          if (i - prev <= 10) { summary.localEchoes++; const r = bump(localEcho, sh, id, `${ev[prev].x} ⟶ ${e.x}`); r.games.add(id); }
        }
        lastSeenAt.set(sh, i);
      }
    }
    // callbacks
    for (const [k, re] of CALLBACK) if (re.test(e.x)) { summary.callbacks++; const r = bump(callbacks, k, id, e.x); r.games.add(id); }
    if (loreVariantRes.some(re => re.test(e.x))) { summary.callbacks++; const r = bump(callbacks, 'past-season-callback', id, e.x); r.games.add(id); }
    // context gaps
    const nl = e.x.toLowerCase();
    if (e.c !== 'announcement') {
      if (['hazardous', 'evacuating'].includes(e.st) && e.b !== 'ruins') {
        gapTotals.hazardousEvents++;
        if (WEATHER.test(nl)) gapTotals.hazardousWithWeather++; else addGap(gap.weather, `${e.b}|${e.t}`, e.x);
      } else if (e.st === 'open') { gapTotals.openEvents++; if (WEATHER.test(nl)) gapTotals.openWithWeather++; }
      if (e.ph === 'night') { gapTotals.nightEvents++; if (DAYWORDS.test(nl)) addGap(gap.night, e.t, e.x); }
      if (e.ph === 'day') { gapTotals.dayEvents++; if (NIGHTWORDS.test(nl)) addGap(gap.day, e.t, e.x); }
      if (!e.f.includes('move') && BIOMEWORDS[e.b] !== undefined) {
        for (const [other, re] of Object.entries(BIOMEWORDS)) if (other !== e.b && re.test(nl) && !BIOMEWORDS[e.b].test(nl)) addGap(gap.biome, `${e.b}←${other}|${e.t}`, e.x);
      }
      const injured = e.m.filter(k => /bleeding|sprain/.test(k));
      if (injured.length) {
        gapTotals.injuredEvents++;
        if (ATHLETIC.test(nl) && !INJURYWORDS.test(nl)) { gapTotals.injuredAthletic++; addGap(gap.injury, e.t, `[${injured.join(',')}] ${e.x}`); }
      }
      const callbackFree = CALLBACK.every(([, re]) => !re.test(e.x)) && !loreVariantRes.some(re => re.test(e.x));
      for (const dn of e.dead) if (callbackFree && !e.bn.includes(dn) && new RegExp(`\\b${dn.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(e.x)) addGap(gap.dead, e.t, e.x);
      const lastN = /\b(last|final) (two|three|four|five|six)\b/.exec(nl);
      const words = { two: 2, three: 3, four: 4, five: 5, six: 6 };
      if (lastN && words[lastN[2]] !== e.alive) addGap(gap.lastN, `${e.t} (says ${lastN[0]}, ${e.alive} alive)`, e.x);
      const cap = /[a-z,;] The (Center Podium|Tundra|Desert|Swamp|Forest|Mountains)\b/.exec(e.x);
      if (cap) addGap(gap.capThe, e.t.replace(/-\d+$/, '-N'), e.x);
      // Measure the rendered text: {item} gains its article at render time.
      const bare = BARE_ITEM.exec(e.x);
      if (bare) addGap(gap.item, bare[1].toLowerCase(), e.x);
    }
    // confessionals
    const tm = tmeta.get(e.t);
    const stakesFacts = e.f.filter(f => ['elimination', 'betrayal', 'theft', 'revenge'].includes(f));
    if (stakesFacts.length) { ts.stakes++; if (!e.cf) { ts.stakesNoConf++; inc(stakesNoConf, e.t); } }
    if (e.cf) {
      summary.conf++; ts.conf++;
      const cm = cmeta.get(e.cf.t);
      const specific = !!cm?.eventIds?.length;
      if (specific) ts.confSpecific++; else ts.confGeneric++;
      inc(cfTemplatesUsed, e.cf.t);
      if (e.cf.ex) {
        const cause = tm?.combat ? 'combat' : tm?.category ?? '?';
        const r = exitByCause.get(cause) ?? { n: 0, specific: 0, lines: new Map() }; r.n++; if (specific) r.specific++; inc(r.lines, e.cf.w); exitByCause.set(cause, r);
      }
      const cn = normalise(e.cf.x, names);
      const ctok = tokens(cn);
      if (cfTexts.has(cn)) summary.exactCf++; cfTexts.add(cn);
      const r = bump(cfLines, e.cf.w, id, e.cf.x); r.games.add(id);
      if (e.cf.i) { const ri = bump(cfIdeas, e.cf.i, id, e.cf.x); ri.games.add(id); if (cfIdeaThisGame.has(e.cf.i)) ri.repeatGames.add(id); cfIdeaThisGame.set(e.cf.i, 1); }
      inc(cfOpen, ctok.slice(0, 2).join(' '));
      for (const sh of shingles(ctok, 4)) {
        const prev = seenCf.get(sh);
        if (prev !== undefined && prev !== e.cf.w) { const rr = bump(cfShingles, sh, id, e.cf.x); rr.games.add(id); if (!rr.repeatGames.has(id)) { rr.repeatGames.add(id); summary.cfPhraseRepeats++; } }
        seenCf.set(sh, e.cf.w);
      }
    }
  }
  { // finale interview coverage
    const fe = ev.filter(e => e.ph === 'finale' && e.f.includes('elimination'));
    finale.elim += fe.length; finale.elimInterview += fe.filter(e => e.cf).length;
    const last = ev.filter(e => e.f.includes('elimination')).at(-1);
    if (last) { finale.final++; if (last.cf) finale.finalInterview++; }
  }
  // near-duplicate events (different wording, same game)
  for (let a = 0; a < norm.length; a++) for (let b = a + 1; b < norm.length; b++) {
    const A = norm[a], B = norm[b];
    if (A.w === B.w || A.set.size < 6 || B.set.size < 6) continue;
    if (Math.min(A.set.size, B.set.size) / Math.max(A.set.size, B.set.size) < 0.5) continue;
    if (jaccard(A.set, B.set) >= 0.5) { summary.nearDup++; const k = [A.t, B.t].sort().join(' ~ '); const r = nearDupPairs.get(k) ?? { n: 0, games: new Set(), a: ev[a].x, b: ev[b].x }; r.n++; r.games.add(id); nearDupPairs.set(k, r); }
  }
  const nonAnn = ev.length - summary.ann;
  summary.maxOpenerShare = Math.max(0, ...evOpen.values()) / (nonAnn || 1);
  summary.topOpener = [...evOpen].sort((a, b) => b[1] - a[1])[0]?.[0];
  for (const [k, v] of evOpen) { const r = evOpeners.get(k) ?? { n: 0, games: 0, maxShare: 0 }; r.n += v; r.games++; r.maxShare = Math.max(r.maxShare, v / (nonAnn || 1)); evOpeners.set(k, r); }
  for (const [k, v] of cfOpen) { const r = cfOpeners.get(k) ?? { n: 0, games: 0, inGameRepeats: 0 }; r.n += v; r.games++; r.inGameRepeats += Math.max(0, v - 1); cfOpeners.set(k, r); }
  summary.cfMaxOpenerShare = summary.conf ? Math.max(0, ...cfOpen.values()) / summary.conf : 0;
  games.push(summary);
  // campaign familiarity
  if (g.campaign !== undefined) {
    const c = campaigns.get(g.campaign) ?? { seen: { ev: new Set(), cf: new Set(), ann: new Set() }, seasons: [] };
    const evW = ev.filter(e => e.c !== 'announcement').map(e => e.w), annW = ev.filter(e => e.c === 'announcement').map(e => e.w), cfW = ev.filter(e => e.cf).map(e => e.cf.w);
    const fam = (list, set) => list.length ? list.filter(w => set.has(w)).length / list.length : null;
    c.seasons[g.season] = { ev: fam(evW, c.seen.ev), cf: fam(cfW, c.seen.cf), ann: fam(annW, c.seen.ann), lore: ev.filter(e => loreVariantRes.some(re => re.test(e.x))).length };
    evW.forEach(w => c.seen.ev.add(w)); cfW.forEach(w => c.seen.cf.add(w)); annW.forEach(w => c.seen.ann.add(w));
    campaigns.set(g.campaign, c);
  }
}

// ---------- report ----------
const G = games.length;
const totalEvents = games.reduce((s, g) => s + g.events, 0), totalConf = games.reduce((s, g) => s + g.conf, 0), totalAnn = games.reduce((s, g) => s + g.ann, 0);
const profiles = [...new Set(games.map(g => g.profile))];
const rankRepeat = map => [...map.values()].sort((a, b) => b.repeatGames.size - a.repeatGames.size || b.n - a.n);
// Collapse overlapping shingles of the same formula: skip rows sharing a 3-word run with a kept row.
function distinctPhrases(rows, limit) {
  const covered = new Set(), kept = [];
  for (const r of rows) {
    const w = r.key.split(' '), runs = w.slice(0, -2).map((_, i) => w.slice(i, i + 3).join(' '));
    if (runs.some(x => covered.has(x))) continue;
    runs.forEach(x => covered.add(x)); kept.push(r);
    if (kept.length >= limit) break;
  }
  return kept;
}
const out = [];
out.push(`# Narrative repetition and context-gap audit\n\nGenerated from current source (content ${pack.version}). ${G.toLocaleString('en-GB')} complete games, ${totalEvents.toLocaleString('en-GB')} events, ${totalConf.toLocaleString('en-GB')} confessionals, ${totalAnn.toLocaleString('en-GB')} announcer lines. Reproduce with \`node scripts/narrative-repetition-audit.mjs\` then \`node scripts/narrative-repetition-analyse.mjs\`.\n\nNames are normalised to \`x\` before phrase matching, so repetition across different players counts. "Phrase" = 5 consecutive words (4 for confessionals) with at least half non-glue words, appearing in two events of one game that used **different** authored wordings (exact wording reuse is already measured by the variety audit and is ~0).`);
out.push(`## Profiles\n\n${table(['Profile', 'Games', 'Events/game', 'Confessionals/game', 'Announcer/game', 'Games with shared phrase', 'Shared phrases/game', 'Local echoes/game (≤10 events)', 'Near-duplicate pairs/game', 'Confessional phrase repeats/game'], profiles.map(p => { const s = games.filter(g => g.profile === p); return [p, s.length, mean(s.map(g => g.events)).toFixed(0), mean(s.map(g => g.conf)).toFixed(1), mean(s.map(g => g.ann)).toFixed(1), pct(s.filter(g => g.phraseRepeats).length, s.length), mean(s.map(g => g.phraseRepeats)).toFixed(1), mean(s.map(g => g.localEchoes)).toFixed(2), mean(s.map(g => g.nearDup)).toFixed(2), mean(s.map(g => g.cfPhraseRepeats)).toFixed(2)]; }))}`);

out.push(`## 1. Event prose: phrases shared across different wordings\n\nThese are the formulae a reader notices: the same 5-word phrase inside two different scenes of one game.\n\n${table(['Phrase', 'Games where it repeats', 'Total occurrences', 'Example'], distinctPhrases(rankRepeat(evShingles), 40).map(r => [r.key, pct(r.repeatGames.size, G), r.n, r.example.slice(0, 160)]))}`);
out.push(`### Local echoes (same phrase within 10 events)\n\n${table(['Phrase', 'Echoes', 'Games', 'Example pair'], distinctPhrases([...localEcho.values()].sort((a, b) => b.n - a.n), 20).map(r => [r.key, r.n, r.games.size, r.example.slice(0, 220)]))}`);
out.push(`### Sentence openers\n\nShare of non-announcer events beginning with the same two words (names → x). Mean worst opener share per game: ${(100 * mean(games.map(g => g.maxOpenerShare))).toFixed(1)}% (p90 ${(100 * quant(games.map(g => g.maxOpenerShare), 0.9)).toFixed(1)}%).\n\n${table(['Opener', 'Occurrences', 'Share of events', 'Worst share in one game'], [...evOpeners].sort((a, b) => b[1].n - a[1].n).slice(0, 15).map(([k, r]) => [k, r.n, pct(r.n, totalEvents - totalAnn), pct(r.maxShare, 1)]))}`);
out.push(`### Near-duplicate scenes (different wording, ≥50% content-word overlap)\n\n${table(['Template pair', 'Pairs', 'Games', 'Example A', 'Example B'], [...nearDupPairs.entries()].sort((a, b) => b[1].games.size - a[1].games.size).slice(0, 25).map(([k, r]) => [k, r.n, pct(r.games.size, G), r.a.slice(0, 140), r.b.slice(0, 140)]))}`);

out.push(`## 2. Announcer\n\n${table(['Stage', 'Lines played', 'Distinct wordings used', 'Lines per distinct wording', 'Within-game repeats'], [...announcerStage].sort((a, b) => b[1].n - a[1].n).map(([k, s]) => [k, s.n, s.wordings.size, (s.n / s.wordings.size).toFixed(0), s.perGameRepeat]))}\n\nMost familiar announcer lines across games:\n\n${table(['Line', 'Games heard', 'Repeated within a game'], [...announcerLines.values()].sort((a, b) => b.games.size - a.games.size).slice(0, 15).map(r => [r.example.slice(0, 160), pct(r.games.size, G), r.repeatGames.size]))}`);

const cfTotalTemplates = pack.confessionals.length;
out.push(`## 3. Confessionals\n\n${totalConf.toLocaleString('en-GB')} confessionals (${(totalConf / totalEvents * 100).toFixed(1)}% of events). ${cfTemplatesUsed.size}/${cfTotalTemplates} confessional templates were used at least once. Exact (name-normalised) repeats within a game: ${games.reduce((s, g) => s + g.exactCf, 0)}. Mean worst-opener share per game: ${(100 * mean(games.filter(g => g.conf >= 5).map(g => g.cfMaxOpenerShare))).toFixed(1)}%.\n\n### Openers\n\n${table(['Opener', 'Occurrences', 'Share', 'Excess uses within games'], [...cfOpeners].sort((a, b) => b[1].n - a[1].n).slice(0, 15).map(([k, r]) => [k, r.n, pct(r.n, totalConf), r.inGameRepeats]))}\n\n### Phrases repeated across different confessional lines in one game\n\n${table(['Phrase', 'Games where it repeats', 'Occurrences', 'Example'], distinctPhrases(rankRepeat(cfShingles), 30).map(r => [r.key, pct(r.repeatGames.size, G), r.n, r.example.slice(0, 160)]))}\n\n### Most familiar lines across games\n\n${table(['Line', 'Games heard'], [...cfLines.values()].sort((a, b) => b.games.size - a.games.size).slice(0, 25).map(r => [r.key.slice(0, 160), pct(r.games.size, G)]))}\n\n### Ideas that recur in one game\n\n${table(['Idea', 'Games used', 'Games where it repeats'], [...cfIdeas.values()].sort((a, b) => b.repeatGames.size - a.repeatGames.size).slice(0, 15).map(r => [r.key, r.games.size, r.repeatGames.size]))}`);

const tplRows = [...tplStats].map(([t, s]) => ({ t, ...s, games: s.games.size, specificAvailable: confessionalTemplatesByEvent.get(t) ?? 0, cat: tmeta.get(t)?.category }));
out.push(`## 4. Interview context gaps\n\nHigh-traffic scenes whose interviews are answered only by generic lines (no confessional template with \`eventIds\` for that scene):\n\n${table(['Event template', 'Category', 'Occurrences', 'Confessionals', 'Generic share', 'Scene-specific templates'], tplRows.filter(r => r.conf >= 20 && r.specificAvailable === 0).sort((a, b) => b.confGeneric - a.confGeneric).slice(0, 30).map(r => [r.t, r.cat, r.n, r.conf, pct(r.confGeneric, r.conf), r.specificAvailable]))}\n\nHigh-stakes scenes (elimination, betrayal, theft, revenge) that most often get **no** interview:\n\n${table(['Event template', 'High-stakes occurrences', 'Without interview'], tplRows.filter(r => r.stakes >= 30).sort((a, b) => b.stakesNoConf / b.stakes - a.stakesNoConf / a.stakes || b.stakes - a.stakes).slice(0, 20).map(r => [r.t, r.stakes, pct(r.stakesNoConf, r.stakes)]))}\n\nExit interviews by cause of death:\n\n${table(['Cause', 'Exit interviews', 'Scene-specific', 'Distinct lines', 'Most used line share'], [...exitByCause].sort((a, b) => b[1].n - a[1].n).map(([k, r]) => [k, r.n, pct(r.specific, r.n), r.lines.size, pct(Math.max(...r.lines.values()), r.n)]))}`);

const gapTable = (map, limit = 15) => table(['Key', 'Count', 'Example'], [...map].sort((a, b) => b[1].n - a[1].n).slice(0, limit).map(([k, r]) => [k, r.n, r.example.slice(0, 200)]));
out.push(`## 5. Scenario context gaps in event prose\n\n### Weather\n\nOf ${gapTotals.hazardousEvents.toLocaleString('en-GB')} non-announcer events that happen inside a biome under active weather or evacuation, ${pct(gapTotals.hazardousWithWeather, gapTotals.hazardousEvents)} mention weather at all (baseline in open biomes: ${pct(gapTotals.openWithWeather, gapTotals.openEvents)}). The rest read as if the storm/heat/blizzard were not happening:\n\n${gapTable(gap.weather, 20)}\n\n### Time of day\n\nNight events using daytime words (${[...gap.night.values()].reduce((s, r) => s + r.n, 0)} of ${gapTotals.nightEvents.toLocaleString('en-GB')}):\n\n${gapTable(gap.night)}\n\nDay events using night words (${[...gap.day.values()].reduce((s, r) => s + r.n, 0)} of ${gapTotals.dayEvents.toLocaleString('en-GB')}):\n\n${gapTable(gap.day)}\n\n### Terrain from another biome (non-travel scenes)\n\n${gapTable(gap.biome, 20)}\n\n### Injury continuity\n\n${gapTotals.injuredEvents.toLocaleString('en-GB')} events involve a player already bleeding or sprained; ${pct(gapTotals.injuredAthletic, gapTotals.injuredEvents)} describe sprinting/leaping/climbing with no reference to the injury.\n\n${gapTable(gap.injury)}\n\n### Dead players named in prose (outside callbacks)\n\n${gapTable(gap.dead)}\n\n### "Last/final N" wording that does not match the living count\n\n${gapTable(gap.lastN)}\n\n### Capitalised "The" in biome names mid-sentence\n\n${[...gap.capThe.values()].reduce((s, r) => s + r.n, 0).toLocaleString('en-GB')} events render e.g. "in The Tundra" because \`{biome}\` inserts the display name verbatim.\n\n${gapTable(gap.capThe, 10)}\n\n### Item names inserted without an article\n\nRendered events where a verb is followed directly by a bare default item name (e.g. "takes bandage").\n\n${gapTable(gap.item)}`);

out.push(`## 6. Callbacks appended to events\n\n${table(['Callback', 'Occurrences', 'Games', 'Example'], [...callbacks.values()].sort((a, b) => b.n - a.n).map(r => [r.key, r.n, pct(r.games.size, G), r.example.slice(-200)]))}`);

const cells = [...cellStats].map(([k, s]) => ({ k, n: s.n, w: s.wordings.size, t: s.templates.size, ratio: s.n / s.wordings.size })).filter(c => c.n >= 200);
out.push(`## 7. Scenario pools under most pressure\n\nPhase × category × biome cells ranked by plays per distinct wording seen across all ${G} games. High ratios mean a returning viewer meets the same lines season after season.\n\n${table(['Phase|category|biome', 'Plays', 'Templates', 'Distinct wordings', 'Plays per wording'], cells.sort((a, b) => b.ratio - a.ratio).slice(0, 25).map(c => [c.k, c.n, c.t, c.w, c.ratio.toFixed(0)]))}`);

const seasons = Array.from({ length: Math.max(0, ...[...campaigns.values()].map(c => c.seasons.length)) }, (_, s) => {
  const rows = [...campaigns.values()].map(c => c.seasons[s]).filter(Boolean);
  const m = k => mean(rows.map(r => r[k]).filter(v => v !== null));
  return [s + 1, rows.length, pct(m('ev'), 1), pct(m('cf'), 1), pct(m('ann'), 1), m('lore').toFixed(1)];
});
out.push(`## 8. Returning viewer (10-season campaigns, lore carry-over)\n\nShare of each season's lines that the viewer already heard in an earlier season of the same campaign.\n\n${table(['Season', 'Campaigns', 'Event wordings already seen', 'Confessionals already heard', 'Announcer lines already heard', 'Past-season callbacks per game'], seasons)}`);

writeFileSync(join(dir, 'report.md'), out.join('\n\n') + '\n');
// ---------- flat metrics for the gate (see targets.json) ----------
const R = (x, d = 2) => Math.round(x * 10 ** d) / 10 ** d;
const pctN = (a, b) => b ? R(100 * a / b) : 0;
const profileMean = (p, k) => { const s = games.filter(g => g.profile === p); return s.length ? R(mean(s.map(g => g[k]))) : null; };
const fragmentPct = frag => pctN(Math.max(0, ...[...evShingles.values()].filter(r => ` ${r.key} `.includes(` ${frag} `)).map(r => r.repeatGames.size)), G);
const sum = m => [...m.values()].reduce((s, r) => s + r.n, 0);
const exitAll = [...exitByCause.values()];
const exitLines = new Set(exitAll.flatMap(r => [...r.lines.keys()]));
const top15 = tplRows.filter(r => TOP15_GENERIC.includes(r.t));
const closurePairs = [...nearDupPairs].filter(([k]) => k.split(' ~ ').every(t => /^arena-.*closure/.test(t))).reduce((s, [, r]) => s + r.n, 0);
const season10 = [...campaigns.values()].map(c => c.seasons[9]).filter(Boolean);
const fam10 = k => season10.length ? R(100 * mean(season10.map(r => r[k]).filter(v => v !== null))) : null;
const metrics = {
  capitalisedBiomeMidSentence: sum(gap.capThe),
  bareItemAfterVerb: sum(gap.item),
  gearCaseFormulaRepeatGamesPct: Math.max(fragmentPct(FRAGMENTS.gearSupplyCase), fragmentPct(FRAGMENTS.gearEquipmentCase)),
  sharpenedScrapRepeatGamesPct: fragmentPct(FRAGMENTS.sharpenedScrap),
  tripsApproachingTributeRepeatGamesPct: fragmentPct(FRAGMENTS.tripsApproachingTribute),
  blowToHeadKillsRepeatGamesPct: fragmentPct(FRAGMENTS.blowToHeadKills),
  weaponRackRepeatGamesPct: fragmentPct(FRAGMENTS.weaponRack),
  waitsUntilLastRepeatGamesPct: fragmentPct(FRAGMENTS.waitsUntilLast),
  tearingSkinAgainstRepeatGamesPct: fragmentPct(FRAGMENTS.tearingSkinAgainst),
  splittingSkinRepeatGamesPct: fragmentPct(FRAGMENTS.splittingSkin),
  openingCutRepeatGamesPct: fragmentPct(FRAGMENTS.openingCut),
  lowWallInRepeatGamesPct: fragmentPct(FRAGMENTS.lowWallIn),
  restStopInRepeatGamesPct: fragmentPct(FRAGMENTS.restStopIn),
  defaultSharedPhrasesPerGame: profileMean('default', 'phraseRepeats'),
  defaultLocalEchoesPerGame: profileMean('default', 'localEchoes'),
  defaultNearDupPairsPerGame: profileMean('default', 'nearDup'),
  largeCastLocalEchoesPerGame: profileMean('large-cast', 'localEchoes'),
  maxConfessionalLineGamesPct: pctN(Math.max(0, ...[...cfLines.values()].map(r => r.games.size)), G),
  exitInterviewSceneSpecificPct: pctN(exitAll.reduce((s, r) => s + r.specific, 0), exitAll.reduce((s, r) => s + r.n, 0)),
  exitInterviewDistinctLines: exitLines.size,
  finaleEliminationInterviewPct: pctN(finale.elimInterview, finale.elim),
  finaleFinalKillInterviewPct: pctN(finale.finalInterview, finale.final),
  confessionalWorstOpenerSharePct: R(100 * mean(games.filter(g => g.conf >= 5).map(g => g.cfMaxOpenerShare)), 1),
  confessionalExcessIWouldIAm: (cfOpeners.get('i would')?.inGameRepeats ?? 0) + (cfOpeners.get('i am')?.inGameRepeats ?? 0),
  announcerPlaysPerDistinctWordingMax: R(Math.max(0, ...[...announcerStage.values()].map(s => s.n / s.wordings.size)), 1),
  closureNearDupPairs: closurePairs,
  season10EventFamiliarityPct: fam10('ev'),
  season10ConfessionalFamiliarityPct: fam10('cf'),
  season10AnnouncerFamiliarityPct: fam10('ann'),
  nightDaytimeWordsCount: sum(gap.night),
  injuredAthleticPct: pctN(gapTotals.injuredAthletic, gapTotals.injuredEvents),
  top15GenericSceneGenericSharePct: pctN(top15.reduce((s, r) => s + r.confGeneric, 0), top15.reduce((s, r) => s + r.conf, 0)),
};
writeFileSync(join(dir, 'summary.json'), JSON.stringify({ games: G, metrics, totalEvents, totalConf, totalAnn, gapTotals, totalEvents, totalConf, totalAnn, gapTotals, profiles: profiles.map(p => { const s = games.filter(g => g.profile === p); return { p, games: s.length, phraseRepeats: mean(s.map(g => g.phraseRepeats)), localEchoes: mean(s.map(g => g.localEchoes)), nearDup: mean(s.map(g => g.nearDup)), cfPhraseRepeats: mean(s.map(g => g.cfPhraseRepeats)) }; }), seasons }, null, 2));
console.log(`Wrote ${join(dir, 'report.md')}`);
