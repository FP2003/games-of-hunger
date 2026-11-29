import { useState } from 'react';
import {
  combatMethodDefinitions,
  demoMetrics,
  demoSituations,
  distribution,
  type DemoMetricGroup,
  type DemoStats,
} from '../analytics/demo';
import { supplyReport } from '../analytics/supplies';
import { defaultContentPack as content } from '../content';

const reportViews = [
  { id: 'overview', label: 'Overview' },
  { id: 'combat', label: 'Combat & survival' },
  { id: 'loot', label: 'Loot & movement' },
  { id: 'repetition', label: 'Repetition & coverage' },
] as const;

const percent = (value: number | null) => (value === null ? '—' : value.toFixed(2) + '%');

export function DemoBatchReports({ stats }: { stats: DemoStats }) {
  const [view, setView] = useState<(typeof reportViews)[number]>(reportViews[0]);
  const [filter, setFilter] = useState('');
  const [ranking, setRanking] = useState('repeats');

  return (
    <>
      <div className="demo-report-switch" role="group" aria-label="Batch report view">
        {reportViews.map((report) => (
          <button
            key={report.id}
            aria-pressed={view.id === report.id}
            aria-controls="demo-batch-report"
            onClick={() => setView(report)}
          >
            {report.label}
          </button>
        ))}
      </div>
      <section id="demo-batch-report" aria-labelledby="demo-report-title" className="demo-report">
        <h2 id="demo-report-title">{view.label}</h2>
        {view.id === 'overview' && <DemoOverview stats={stats} />}
        {view.id === 'combat' && <CombatReport stats={stats} />}
        {view.id === 'loot' && <LootReport stats={stats} />}
        {view.id === 'repetition' && (
          <RepetitionReport
            stats={stats}
            filter={filter}
            setFilter={setFilter}
            ranking={ranking}
            setRanking={setRanking}
          />
        )}
      </section>
    </>
  );
}

function DemoOverview({ stats }: { stats: DemoStats }) {
  const { games, totals } = stats;
  const metrics = [
    { label: 'Games analysed', value: games.toLocaleString() },
    { label: 'Average game length', value: (totals.days / games).toFixed(2) + ' days' },
    { label: 'Deaths per bloodbath', value: (totals.bloodbathDeaths / games).toFixed(2) },
    {
      label: 'Share of deaths in the finale',
      value: percent(totals.deaths ? (100 * totals.finaleDeaths) / totals.deaths : null),
    },
  ];
  return (
    <dl className="demo-overview">
      {metrics.map((metric) => (
        <div key={metric.label}>
          <dt>{metric.label}</dt>
          <dd>{metric.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function DemoMetricTable({ stats, group, label }: { stats: DemoStats; group: DemoMetricGroup; label: string }) {
  return (
    <details className="demo-report-details">
      <summary>{label}</summary>
      <div className="stats-table-scroll">
        <table className="stats-table">
          <caption>{label}</caption>
          <thead>
            <tr>
              <th scope="col">Metric</th>
              <th scope="col">Value</th>
              <th scope="col">Count / base</th>
            </tr>
          </thead>
          <tbody>
            {demoMetrics(stats, group).map((metric) => {
              const average = metric.denominator ? metric.value / metric.denominator : null;
              const value = metric.percent
                ? percent(average === null ? null : average * 100)
                : (average?.toFixed(2) ?? '—');
              return (
                <tr key={metric.label}>
                  <th scope="row">{metric.label}</th>
                  <td>{value}</td>
                  <td>
                    {metric.value} / {metric.denominator}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </details>
  );
}

function CombatReport({ stats }: { stats: DemoStats }) {
  const bloodbath = distribution(stats.gameSamples.map((game) => game.bloodbathDeaths));
  return (
    <section className="panel stats-board">
      <h3>Combat and phase outcomes</h3>
      <DemoMetricTable stats={stats} group="combat" label="Combat and survival averages" />
      <h4>Bloodbath death distribution</h4>
      <p>
        {Object.entries(stats.bloodbathHistogram)
          .sort(([a], [b]) => Number(a) - Number(b))
          .map(([deaths, games]) => `${deaths} deaths: ${games} games`)
          .join(' · ') || 'No games yet.'}
      </p>
      {stats.games > 0 && (
        <p>
          Range: {bloodbath.min}–{bloodbath.max}; standard deviation: {bloodbath.standardDeviation?.toFixed(2)}
        </p>
      )}
      <div className="stats-table-scroll">
        <table className="stats-table">
          <caption>Phase outcomes and weapon ownership</caption>
          <thead>
            <tr>
              <th>Phase</th>
              <th>Rounds</th>
              <th>Deaths / round</th>
              <th>Survivors / round</th>
              <th>Survivors armed</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(stats.phaseStats).map(([phase, r]) => (
              <tr key={phase}>
                <th>{phase}</th>
                <td>{r.rounds}</td>
                <td>{(r.deaths / r.rounds).toFixed(2)}</td>
                <td>{(r.survivors / r.rounds).toFixed(2)}</td>
                <td>{r.living ? `${((100 * r.armed) / r.living).toFixed(1)}%` : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="stats-table-scroll">
        <table className="stats-table">
          <caption>Combat method breakdown</caption>
          <thead>
            <tr>
              <th>Method</th>
              <th>Passages</th>
              <th>Share</th>
              <th>Definition</th>
            </tr>
          </thead>
          <tbody>
            {combatMethodDefinitions.map((d) => (
              <tr key={d.method}>
                <th>{d.label}</th>
                <td>{stats.combatMethods[d.method] ?? 0}</td>
                <td>
                  {stats.totals.combatFights
                    ? `${((100 * (stats.combatMethods[d.method] ?? 0)) / stats.totals.combatFights).toFixed(2)}%`
                    : '—'}
                </td>
                <td className="demo-method-definition">{d.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <details>
        <summary>How combat and rounds are counted</summary>
        <p className="muted">
          A round is one assignment phase, including the bloodbath. Day and night averages include zero-death
          phases. Game length is the final calendar day; several finale rounds can share a day.
        </p>
        <p className="muted">
          Combat uses recorded attackers, inventory weapons, authored variant methods and committed outcomes.
          Weapon use divides attacks using a prior-owned weapon (including arena charges) by armed attacker
          opportunities. Weapons seized during a fight are separate. Unknown combat methods remain visible. Older
          keyword samples below are diagnostic only.
        </p>
      </details>
      <details>
        <summary>Review classification samples</summary>
        {Object.entries(stats.fightExamples).map(([kind, examples]) => (
          <div key={kind}>
            <h4>{kind}</h4>
            <ul>
              {examples.map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ul>
          </div>
        ))}
      </details>
    </section>
  );
}

function LootReport({ stats }: { stats: DemoStats }) {
  const supplies = stats.supplies ? supplyReport(stats.supplies) : null;
  return (
    <>
      <section className="panel stats-board">
        <h3>Sponsor drops and supply packs</h3>
        <details>
          <summary>Supply mechanics</summary>
          <p className="muted">
            Public resupply is the Center Podium refill scheduled from day 3 if the game reaches it. Its three-item
            crates vary, with a 10% chance per delivered crate of including one weapon; the recipient claims one
            item and leaves two on the ground. Sponsor drops are personal gifts and can include weapons. A sealed
            arena charge is a single-use remote explosive: it must be held before deployment, is consumed on use,
            and can kill, be evaded or backfire.
          </p>
        </details>
        {!supplies ? (
          <p>
            Supply observations require a fresh batch. Export your existing results, then reset demo statistics
            before running the updated content.
          </p>
        ) : (
          <>
            <div className="stats-table-scroll">
              <table className="stats-table">
                <caption>Supply source observations</caption>
                <thead>
                  <tr>
                    <th>Source</th>
                    <th>Pickups / drops</th>
                    <th>Games with source</th>
                    <th>Share of supply passages</th>
                    <th>Contestants receiving items</th>
                    <th>Items kept</th>
                  </tr>
                </thead>
                <tbody>
                  {supplies.sourceBreakdown.map((source) => (
                    <tr key={source.id}>
                      <th>{source.label}</th>
                      <td>{source.events}</td>
                      <td>{percent(source.gamesPercent)}</td>
                      <td>{percent(source.deliveriesPercent)}</td>
                      <td>{percent(source.recipientPercent)}</td>
                      <td>{percent(source.keptPercent)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <details>
              <summary>How supply percentages are counted</summary>
              <p className="muted">
                Successful pickups are grouped by their authored source. Supply packs include caches, lockers and
                equipment cases; loose bloodbath stock and the public resupply crate are separate. Ground recovery,
                gathered resources and empty searches are excluded. A group opening one locker counts as one pickup
                passage.
              </p>
              <p className="muted">
                Games with source divides games containing at least one pickup/drop by tracked games. Passage
                shares divide by all four sources above and sum to 100%. Recipient percentages count each
                contestant once per source per game, divided by all entrants. Items kept means the receiving
                contestant still owns the item at the end of that passage.
              </p>
              <p className="muted">
                Item shares divide each item’s acquisition count by all items recorded from that source and sum to
                100%. Pickups containing an item divide by source passages; multi-item packs can contribute to
                several rows, so those percentages can overlap. Public resupply includes stock placed on the
                ground; the kept column separates that stock from what the recipient carries away.
              </p>
            </details>
            <h4>Sponsor drops per game</h4>
            <p>
              {Array.from(new Set(['0', '1', '2', ...Object.keys(supplies.sponsorDropHistogram)]))
                .sort((a, b) => Number(a) - Number(b))
                .map(
                  (n) =>
                    `${n} drops: ${supplies.sponsorDropHistogram[n] ?? 0} games (${percent(supplies.games ? (100 * (supplies.sponsorDropHistogram[n] ?? 0)) / supplies.games : null)})`,
                )
                .join(' · ')}
            </p>
            <h4>Bloodbath weapon recipients</h4>
            <p>
              {supplies.games
                ? `${(supplies.openingWeaponRecipients / supplies.games).toFixed(2)} recipients per game; ${percent(supplies.openingSurvivors ? (100 * supplies.openingArmed) / supplies.openingSurvivors : null)} of opening survivors armed.`
                : 'No games yet.'}
            </p>
            <p>
              {Object.entries(supplies.openingWeaponHistogram)
                .sort(([a], [b]) => Number(a) - Number(b))
                .map(
                  ([recipients, games]) =>
                    `${recipients} recipients: ${games} games (${percent(supplies.games ? (100 * games) / supplies.games : null)})`,
                )
                .join(' · ')}
            </p>
            {supplies.sourceBreakdown.map((source) => (
              <details className="demo-report-details" key={source.id}>
                <summary>{source.label} contents</summary>
                {!source.contents.length ? (
                  <p>No items recorded.</p>
                ) : (
                  <div className="stats-table-scroll">
                    <table className="stats-table">
                      <caption>{source.label} item percentages</caption>
                      <thead>
                        <tr>
                          <th>Item</th>
                          <th>Acquisitions</th>
                          <th>Share of items</th>
                          <th>Pickups containing item</th>
                          <th>Items kept</th>
                        </tr>
                      </thead>
                      <tbody>
                        {source.contents.map((item) => (
                          <tr key={item.itemDefinitionId}>
                            <th>
                              {content.items.find((i) => i.id === item.itemDefinitionId)?.name ??
                                item.itemDefinitionId}
                            </th>
                            <td>{item.acquired}</td>
                            <td>{percent(item.itemPercent)}</td>
                            <td>{percent(item.containersPercent)}</td>
                            <td>
                              {item.kept} / {item.acquired}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </details>
            ))}
          </>
        )}
      </section>
      <section className="panel stats-board">
        <h3>Regional movement and loot</h3>
        <DemoMetricTable stats={stats} group="loot" label="Loot and travel averages" />
        <details>
          <summary>How loot and movement are counted</summary>
          <p className="muted">
            Loot counts acquisition facts, including gifts and recovered items. Movement counts each tribute
            changing region. Travel passages and individual moves are separate. Encounter movement includes finale
            convergence.
          </p>
        </details>
        <div className="demo-breakdowns">
          <div>
            <h4>Arrivals by region</h4>
            {content.biomes.map((b) => (
              <p key={b.id}>
                {b.name}: {stats.regions[b.id] ?? 0}
              </p>
            ))}
          </div>
          <div>
            <h4>Acquisitions by item</h4>
            {Object.entries(stats.items)
              .sort((a, b) => b[1] - a[1])
              .map(([id, n]) => (
                <p key={id}>
                  {content.items.find((i) => i.id === id)?.name ?? id}: {n}
                </p>
              ))}
          </div>
        </div>
      </section>
    </>
  );
}

function RepetitionReport({
  stats,
  filter,
  setFilter,
  ranking,
  setRanking,
}: {
  stats: DemoStats;
  filter: string;
  setFilter: (value: string) => void;
  ranking: string;
  setRanking: (value: string) => void;
}) {
  const rows = Object.values(stats.wording)
    .filter(
      (r) =>
        (ranking === 'within' ? r.repeatsWithinGames > 0 : r.count > 1) &&
        `${r.text} ${r.templates.join(' ')}`.toLowerCase().includes(filter.toLowerCase()),
    )
    .sort((a, b) =>
      ranking === 'within' ? b.repeatsWithinGames - a.repeatsWithinGames || b.count - a.count : b.count - a.count,
    );
  const templates = content.events
    .map((t) => ({ id: t.id, count: stats.templates[t.id] ?? 0, variants: t.variants.length }))
    .sort((a, b) => a.count - b.count || a.id.localeCompare(b.id));
  const situationGroups = [
    { title: 'Finale situations', rows: demoSituations(stats, 'finaleSituations') },
    { title: 'Recurring situations', rows: demoSituations(stats) },
  ];
  return (
    <>
      {situationGroups
        .filter((group) => group.rows.length)
        .map((group) => (
          <details className="demo-report-details" key={group.title}>
            <summary>{group.title}</summary>
            <div className="stats-table-scroll">
              <table className="stats-table demo-table">
                <caption>{group.title}</caption>
                <thead>
                  <tr>
                    <th>Situation</th>
                    <th>Games</th>
                    <th>Uses</th>
                    <th>Within-game repeats</th>
                  </tr>
                </thead>
                <tbody>
                  {group.rows.map((row) => (
                    <tr key={row.id}>
                      <th scope="row">
                        {row.label}
                        <details>
                          <summary>See example</summary>
                          <p>{row.example}</p>
                          <p>
                            Seed <code>{row.seed}</code>
                          </p>
                        </details>
                      </th>
                      <td>
                        {row.games} / {stats.games}
                      </td>
                      <td>{row.count}</td>
                      <td>{row.repeatsWithinGames}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        ))}
      <details className="demo-report-details">
        <summary>Scene coverage gaps</summary>
        <p>
          {templates.filter((t) => t.count === 0).length} / {templates.length} scenes not seen. Rare scenes and
          unmet trait or inventory requirements can explain gaps.
        </p>
        <p className="muted">
          Showing the 100 least-used scenes. Eligible games counts observed candidate bindings or committed scenes.
          A zero means the simulator found no opportunity in these games.
        </p>
        <div className="stats-table-scroll">
          <table className="stats-table">
            <caption>Least-used scenes</caption>
            <thead>
              <tr>
                <th>Scene</th>
                <th>Uses</th>
                <th>Eligible games</th>
                <th>Available variants</th>
              </tr>
            </thead>
            <tbody>
              {templates.slice(0, 100).map((t) => (
                <tr key={t.id}>
                  <th scope="row">{t.id}</th>
                  <td>{t.count}</td>
                  <td>{stats.eligibility ? (stats.eligibility[t.id] ?? 0) : '—'}</td>
                  <td>{t.variants}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
      <section className="panel stats-board">
        <h3>Repeated wording leaderboard</h3>
        <p className="muted">{(stats.totals.events / stats.games).toFixed(2)} event passages per game.</p>
        <p className="muted">
          Full event and interview passages are grouped separately. Names and region names are masked; wording
          otherwise matches exactly. Similar paraphrases and repeated fragments are not counted. Showing{' '}
          {Math.min(rows.length, 100)} of {rows.length} repeated passages.
        </p>
        <div className="stats-controls">
          <label className="field">
            Find wording or scene
            <input value={filter} onChange={(e) => setFilter(e.target.value)} />
          </label>
          <label className="field">
            Rank repetitions
            <select value={ranking} onChange={(e) => setRanking(e.target.value)}>
              <option value="repeats">Most uses across all games</option>
              <option value="within">Most repeats within a game</option>
            </select>
          </label>
        </div>
        {rows.length > 0 ? (
          <div className="stats-table-scroll">
            <table className="stats-table demo-table">
              <caption>Repetition leaderboard</caption>
              <thead>
                <tr>
                  <th>Wording / example</th>
                  <th>Uses</th>
                  <th>Games</th>
                  <th>Within-game repeats</th>
                </tr>
              </thead>
              <tbody>
                {rows.slice(0, 100).map((r) => (
                  <tr key={r.text}>
                    <th scope="row">
                      <p>{r.text}</p>
                      <details>
                        <summary>Example and scene IDs</summary>
                        <p>{r.example}</p>
                        <small>{r.templates.join(', ')}</small>
                      </details>
                    </th>
                    <td>{r.count}</td>
                    <td>{r.games}</td>
                    <td>{r.repeatsWithinGames}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="muted">No matching repeated passages.</p>
        )}
      </section>
    </>
  );
}
