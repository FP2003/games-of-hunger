import { useEffect, useRef, useState } from 'react';
import type { CastDefinition, GameSettings } from '../domain';
import { defaultContentPack as content } from '../content';
import { ENGINE_VERSION, validateCast } from '../domain';
import { demoCast, demoReport, emptyDemoStats, type DemoStats } from '../analytics/demo';
import './stats.css';
import './demo.css';
import { TraitImpact } from './TraitImpact';
import { PairedDemos } from './PairedDemos';
import { DemoBatchReports } from './DemoBatchReports';

const storageKey = 'survival-demo-analytics-v1';
export function DemoLab({ cast, settings }: { cast: CastDefinition; settings: GameSettings }) {
  const [view, setView] = useState<'batches' | 'traits' | 'paired'>('batches');
  const [stats, setStats] = useState<DemoStats>(emptyDemoStats);
  const [count, setCount] = useState(100);
  const [seed, setSeed] = useState(() => `demo-${Date.now()}`);
  const [useCast, setUseCast] = useState(false);
  const [running, setRunning] = useState(false);
  const [stopping, setStopping] = useState(false);
  const [traitsRunning, setTraitsRunning] = useState(false);
  const [pairedRunning, setPairedRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const worker = useRef<Worker | null>(null);
  const latest = useRef(stats);
  const persist = (value: DemoStats) => {
    latest.current = value; setStats(value);
    try { localStorage.setItem(storageKey, JSON.stringify(value)); }
    catch { setError('Demo statistics could not be saved in this browser. Export JSON before leaving this page.'); }
  };
  useEffect(() => {
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const value = JSON.parse(stored) as DemoStats;
        if (value.version !== 2 || !Array.isArray(value.batches) || !value.totals || !value.wording || !value.gameSamples || !value.phaseStats || !value.combatMethods) throw new Error();
        latest.current = value; setStats(value);
      }
    } catch { setError('Stored demo statistics could not be read. Reset demo statistics to start again.'); }
    return () => {
      worker.current?.terminate();
      if (worker.current) { try { localStorage.setItem(storageKey, JSON.stringify(latest.current)); } catch { /* Export is available while mounted. */ } }
    };
  }, []);
  const finish = () => { worker.current?.terminate(); worker.current = null; setRunning(false); setStopping(false); };
  const stop = () => { if (worker.current) { setStopping(true); worker.current.postMessage({ stop: true }); } };
  const start = () => {
    if (!Number.isInteger(count) || count < 1 || count > 1000 || !seed.trim()) { setError('Choose 1–1,000 games and a batch seed.'); return; }
    if (stats.games && (stats.engineVersion !== ENGINE_VERSION || stats.contentVersion !== content.version)) { setError('These results use older versions. Export and reset demo statistics before running the updated content.'); return; }
    if (stats.batches.some(b => b.seed === seed.trim())) { setError('This batch seed has already been used. Choose a new seed to avoid counting duplicate games.'); return; }
    const validated = validateCast(useCast ? cast : demoCast);
    if (!validated.success) { setError('Choose a valid cast with at least two named players.'); return; }
    setError(''); setProgress(0); setRunning(true);
    const task = new Worker(new URL('../analytics/demo.worker.ts', import.meta.url), { type: 'module' });
    worker.current = task;
    task.onmessage = ({ data }: MessageEvent<{ stats?: DemoStats; completed: number; done?: boolean; stopped?: boolean; error?: string }>) => {
      if (worker.current !== task) return;
      setProgress(data.completed);
      if (data.stats) persist(data.stats);
      if (data.done || data.error) { finish(); if (data.error) setError(data.error); else if (!data.stopped) setSeed(`demo-${Date.now()}`); }
    };
    task.onerror = event => { if (worker.current === task) { finish(); setError(event.message || 'The demo worker stopped. Results from the last checkpoint were saved.'); } };
    task.postMessage({ stats, cast: validated.data, settings: { ...settings, loreCarryover: false, grudgeCarryover: false }, content, count, seed: seed.trim() });
  };
  const reset = () => {
    finish(); setProgress(0); setError('');
    latest.current = emptyDemoStats(); setStats(latest.current);
    try { localStorage.removeItem(storageKey); } catch { setError('Could not clear browser storage.'); }
  };
  const exportData = () => {
    const result = demoReport(stats, content);
    const url = URL.createObjectURL(new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = 'demo-statistics.json'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return <section className="demo-lab">
    <div className="view-switch" role="group" aria-label="Demo statistics view">
      <button aria-pressed={view === 'batches'} onClick={() => setView('batches')}>Demo batches</button>
      <button aria-pressed={view === 'paired'} onClick={() => setView('paired')}>Paired demos</button>
      <button aria-pressed={view === 'traits'} onClick={() => setView('traits')}>Trait impact</button>
    </div>
    {view === 'batches' && traitsRunning && <p className="muted" role="status">A trait experiment is running.</p>}
    {view === 'traits' && running && <p className="muted" role="status">A demo batch is running.</p>}
    <div hidden={view !== 'traits'}>
      <TraitImpact settings={settings} content={content} busy={running || traitsRunning || pairedRunning} onBusy={setTraitsRunning} />
    </div>
    <div hidden={view !== 'paired'}>
      <PairedDemos cast={cast} settings={settings} content={content} busy={running || traitsRunning || pairedRunning} onBusy={setPairedRunning} />
    </div>
    <div hidden={view !== 'batches'}>
      <section className="panel stats-board demo-batch">
        <h2>Run a demo batch</h2>
        <div className="stats-controls">
          <label className="field">Games per batch<input aria-label="Games per batch" type="number" min="1" max="1000" value={count} disabled={running} onChange={e => setCount(Number(e.target.value))} /></label>
          <label className="field">Batch seed<input aria-label="Batch seed" maxLength={180} value={seed} disabled={running} onChange={e => setSeed(e.target.value)} /></label>
          <label className="field">Cast<select aria-label="Demo cast" disabled={running} value={useCast ? 'current' : 'demo'} onChange={e => setUseCast(e.target.value === 'current')}><option value="demo">24 neutral demo tributes</option><option value="current">Current cast ({cast.players.length} players)</option></select></label>
        </div>
        {stats.games > 0 && (stats.engineVersion !== ENGINE_VERSION || stats.contentVersion !== content.version) && <p role="alert">Displayed results are from an older version. Export them and reset demo statistics to measure the current version.</p>}
        <div className="demo-batch-actions">
          {running
            ? <button className="subtle" disabled={stopping} onClick={stop}>{stopping ? 'Stopping batch…' : 'Stop batch'}</button>
            : <button className="primary" disabled={traitsRunning || pairedRunning || (useCast && cast.players.length < 2)} onClick={start}>Run demo batch</button>}
          <details className="demo-results-actions">
            <summary>Results actions</summary>
            <div className="button-row">
              <button disabled={!stats.games} onClick={exportData}>Export demo JSON</button>
              <button className="subtle analytics-reset" onClick={reset}>Reset demo statistics</button>
            </div>
          </details>
        </div>
        <p role="status" aria-label="Demo batch status">{running ? `Running: ${progress} / ${count} games completed` : `${stats.games} demo games analysed`}</p>
        {running && <progress max={count} value={progress} aria-label="Demo batch progress" />}
        {error && <p role="alert">{error}</p>}
        <details><summary>Batch details</summary>
          <p className="muted">Batches use your current game settings and save results separately from the season archive.</p>
          <p className="muted">Past-season lore is disabled. Each game uses the batch seed plus its own index. Finished and stopped batches save completed games in this browser.</p>
          <p className="muted">Loaded engine {ENGINE_VERSION} and content {content.version}.{stats.games > 0 && ` Results use engine ${stats.engineVersion} and content ${stats.contentVersion}.`}</p>
        </details>
      </section>
      {stats.games > 0 && <DemoBatchReports stats={stats} />}
    </div>
  </section>;
}
