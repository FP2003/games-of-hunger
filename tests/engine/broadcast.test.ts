import { describe, expect, it } from 'vitest';
import { defaultContentPack } from '../../src/content';
import { DEFAULT_SETTINGS } from '../../src/domain';
import { generateRun } from '../../src/engine';
import { narrativeAdapter } from '../../src/narrative';
import { announcementPoolSizes, phaseAnnouncements } from '../../src/narrative/broadcast';
import { seasonRecap } from '../../src/ui/recap';

const make = (size: number, seed: string, tone: 'dramatic' | 'absurd' | 'mixed' = 'mixed') => generateRun({
  cast: { version: 1, title: 'Broadcast', relationships: [], players: Array.from({ length: size }, (_, i) => ({ id: `p${i}`, name: `Guest ${i}`, traits: [] })) },
  settings: { ...DEFAULT_SETTINGS, seed, tone }, content: defaultContentPack, lore: { facts: [] },
}, narrativeAdapter);
const aliveAfter = (run: ReturnType<typeof make>, sequence: number) => run.events[sequence - 1].state.players.filter(p => p.alive).length;

describe('phase announcements', () => {
  const run = make(24, 'broadcast-a');
  const all = phaseAnnouncements(run);

  it('is deterministic and never changes the record', () => {
    const before = JSON.stringify(run);
    expect(phaseAnnouncements(run)).toEqual(all);
    expect(JSON.stringify(run)).toBe(before);
  });

  it('opens each transition at the first event of a phase, in order, with announcer framing', () => {
    expect(all.length).toBeGreaterThan(3);
    for (const a of all) {
      const first = run.events[a.beforeSequence];
      expect(first.sequence).toBe(a.beforeSequence);
      expect(a.beforeSequence === 0 || run.events[a.beforeSequence - 1].phase.index !== first.phase.index || run.events[a.beforeSequence - 1].phase.kind !== first.phase.kind).toBe(true);
      expect(a.text).toMatch(/^Announcer: “.+”$/);
      expect(a.text).not.toMatch(/[{}]/);
    }
    expect(all.map(a => a.beforeSequence)).toEqual([...all.map(a => a.beforeSequence)].sort((x, y) => x - y));
  });

  it('closes the bloodbath once and names only the fallen in roll calls', () => {
    expect(all.filter(a => a.kind === 'bloodbath' || (a.kind === 'quiet' && run.events[a.beforeSequence].phase.day === 1 && run.events[a.beforeSequence].phase.kind === 'day')).length).toBe(1);
    for (const a of all.filter(x => x.kind === 'rollcall')) {
      const at = run.events[a.beforeSequence];
      const previous = run.events.filter(e => e.phase.index === at.phase.index - 1 && e.phase.kind !== at.phase.kind);
      const fallen = new Set(previous.flatMap(e => e.facts.filter(f => f.type === 'elimination' && f.targetId).map(f => f.targetId!)));
      const named = run.input.cast.players.filter(p => a.text.includes(`${p.name}`) && new RegExp(`${p.name}(?!\\d)`).test(a.text));
      expect(named.length).toBeGreaterThan(0);
      for (const p of named) {
        expect(fallen.has(p.id)).toBe(true);
        expect(run.events[a.beforeSequence - 1].state.players.find(s => s.id === p.id)!.alive).toBe(false);
      }
      expect(named.length).toBe(fallen.size);
    }
  });

  it('calls the final eight, the final three and the finale at most once each, only when crossed', () => {
    for (const kind of ['finalEight', 'finalThree', 'finale'] as const) expect(all.filter(a => a.kind === kind).length).toBeLessThanOrEqual(1);
    const eight = all.find(a => a.kind === 'finalEight');
    if (eight) {
      expect(aliveAfter(run, eight.beforeSequence)).toBeLessThanOrEqual(8);
      const earlier = run.events.slice(0, run.events.findIndex(e => e.phase.index === run.events[eight.beforeSequence - 1].phase.index)).at(-1);
      if (earlier) expect(earlier.state.players.filter(p => p.alive).length).toBeGreaterThan(8);
    }
    const finale = all.find(a => a.kind === 'finale');
    if (finale) {
      expect(run.events[finale.beforeSequence].phase.kind).toBe('finale');
      expect(run.events[finale.beforeSequence - 1].phase.kind).not.toBe('finale');
    } else expect(run.events.some(e => e.phase.kind === 'finale')).toBe(false);
  });

  it('is silent for tiny casts and does not call a final eight for casts of eight or fewer', () => {
    expect(phaseAnnouncements(make(3, 'tiny'))).toEqual([]);
    expect(phaseAnnouncements(make(8, 'small-cast')).some(a => a.kind === 'finalEight')).toBe(false);
  });

  it('has at least six lines per moment and tone, and rotates before repeating within a run', () => {
    for (const tone of ['dramatic', 'absurd', 'mixed'] as const) for (const count of Object.values(announcementPoolSizes(tone))) expect(count).toBeGreaterThanOrEqual(6);
    const rolls = all.filter(a => a.kind === 'rollcall' || a.kind === 'quiet');
    const shape = (text: string) => text.replace(/Guest \d+/g, 'X');
    for (const kind of ['rollcall', 'quiet']) {
      const same = rolls.filter(a => a.kind === kind).map(a => shape(a.text));
      expect(new Set(same.slice(0, 6)).size).toBe(Math.min(6, same.length));
    }
  });

  it('reaches the season recap export at the right place', () => {
    const recap = seasonRecap(run);
    for (const a of all) expect(recap).toContain(a.text);
    const first = all[0];
    expect(recap.indexOf(first.text)).toBeLessThan(recap.indexOf(run.events[first.beforeSequence].text));
  });
});
