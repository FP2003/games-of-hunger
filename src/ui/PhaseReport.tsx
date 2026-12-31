import type { ReactNode, RefObject } from 'react';
import type { PlayerDefinition, RunRecord } from '../domain';
import { phaseReport } from './playback';
import { confessionalLabel, phaseLabel } from './recap';
import { CharacterText } from './CharacterText';
import { BiomeSymbol } from './BiomeSymbol';
import { eventText } from './eventText';
import { phaseAnnouncements } from '../narrative/broadcast';

export function PhaseReport({ run, cursor, portrait, exportTarget }: { run: RunRecord; cursor: number; portrait: (player: PlayerDefinition) => ReactNode; exportTarget: RefObject<HTMLElement | null> }) {
  const report = phaseReport(run, cursor);
  const phase = report.events[0]?.phase;
  const player = (id: string) => run.input.cast.players.find(p => p.id === id)!;
  const announcements = report.events.length ? phaseAnnouncements(run).filter(a => a.beforeSequence === report.events[0].sequence) : [];
  const regionName = (id: string) => run.input.content.biomes.find(b => b.id === id)?.name ?? id;
  const anonymousAttackers = new Map(run.input.content.events.flatMap(event => event.combat?.anonymousAttacker ? [[event.id, event.combat.attacker] as const] : []));
  return <article ref={exportTarget} className="event-card phase-report" aria-label={phase ? `${phaseLabel(phase)} report` : 'Game ready'}>
    {phase ? <>
      <header className="phase-heading">
        <h1 aria-live="polite">{phaseLabel(phase)}</h1>
        <p className="scene-season-title">{run.input.cast.title} · {phase.kind === 'finale' && `Day ${phase.day} · `}{report.events.length} {report.events.length === 1 ? 'event' : 'events'}</p>
      </header>
      {announcements.length > 0 && <section className="phase-announcements" aria-label="Announcer">{announcements.map(a => <article className="phase-announcement" key={a.kind}><div className="phase-event-body"><span className="announcement-tag">Announcer</span><p><CharacterText text={a.text} players={run.input.cast.players} /></p></div></article>)}</section>}
      {run.input.content.biomes.map(biome => {
        const events = report.events.filter(e => e.biome === biome.id);
        if (!events.length) return null;
        return <section className="region-report region-theme" data-region={biome.id} key={biome.id} aria-label={`${biome.name} events`}>
          <h2><BiomeSymbol biome={biome.id} /> {biome.name}<small>{events.length} {events.length === 1 ? 'event' : 'events'}</small></h2>
          {events.map(e => <article className={`phase-event${!Object.keys(e.bindings).length ? ' arena-announcement' : ''}`} key={e.id}>
            {!!Object.keys(e.bindings).length && <div className="event-portraits">{Object.entries(e.bindings).filter(([role]) => role !== anonymousAttackers.get(e.templateId)).map(([, id]) => <span key={id}>{portrait(player(id))}</span>)}</div>}
            <div className="phase-event-body">{!Object.keys(e.bindings).length && <span className="announcement-tag">Arena broadcast</span>}{e.templateId.startsWith('sponsor-') && <span className="gift-tag">Sponsor gift</span>}<p><CharacterText text={eventText(e)} players={run.input.cast.players} /></p>
              {e.facts.filter(f => f.type === 'move').map((f, i) => <small className="movement-tag" key={i}><CharacterText text={player(f.actorId!).name} players={run.input.cast.players} /> → {regionName(f.biome!)}</small>)}
              {e.confessional && <blockquote><strong><CharacterText text={confessionalLabel(run, e)} players={run.input.cast.players} /></strong><p><CharacterText text={e.confessional.text} players={run.input.cast.players} /></p></blockquote>}
            </div>
          </article>)}
        </section>;
      })}
    </> : <header className="phase-heading">
      <h1>{run.input.cast.title}</h1>
      <p className="scene-season-title">The tributes are gathered at the Center Podium.</p>
    </header>}
  </article>;
}

export function FallenTributes({ run, cursor, portrait, exportTarget }: { run: RunRecord; cursor: number; portrait: (player: PlayerDefinition) => ReactNode; exportTarget: RefObject<HTMLElement | null> }) {
  const report = phaseReport(run, cursor);
  const phase = report.events[0]?.phase;
  if (!report.showFallen || !phase) return null;
  const player = (id: string) => run.input.cast.players.find(p => p.id === id)!;
  return <section ref={exportTarget} className="event-card fallen-tributes" aria-label="Fallen tributes">
    <header className="phase-heading"><h1 aria-live="polite">Fallen tributes</h1><p className="scene-season-title">{run.input.cast.title} · {cursor === run.events.length ? 'The final roll call · since the last night' : `Day ${phase.day}${phase.day === 1 ? ' · including the bloodbath' : ''}`}</p></header>
    {report.fallenIds.length ? <div className="fallen-grid">{report.fallenIds.map(id => <article key={id}>{portrait(player(id))}<strong><CharacterText text={player(id).name} players={[player(id)]} /></strong><small>{player(id).team}</small></article>)}</div> : <p>No tributes fell today.</p>}
  </section>;
}
