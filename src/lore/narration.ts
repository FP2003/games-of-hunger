import type { NarrationMemory, RunRecord, SeasonHistory } from '../domain';
import { authoredPhrases } from '../domain/item-names';

/**
 * Earlier seasons remembered for wording choice. The plan suggested 3, but the 10-season audit
 * only reaches its familiarity targets with a longer memory (3: 35% / 32% / 16%, 9: 26% / 5% / 0%
 * for events / interviews / announcer). Each season stores about 12 KB, so the window is cheap.
 */
export const NARRATION_SEASONS = 9;

interface Matcher { text: string; pattern: RegExp; literal: number; situation?: string | null }

const matcherCache = new Map<string, Matcher>();
function matcherFor(text: string, situation: string | null | undefined, anchored: boolean): Matcher {
  const key = `${anchored ? 1 : 0}|${situation ?? ''}|${text}`;
  const cached = matcherCache.get(key);
  if (cached) return cached;
  const parts = text.split(/\{[^{}]+\}/);
  const source = parts.map(part => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('[\\s\\S]+?');
  const matcher = { text, pattern: new RegExp(`^${source}${anchored ? '$' : ''}`), literal: parts.join('').length, situation };
  matcherCache.set(key, matcher);
  return matcher;
}

/** The authored variant a rendered line came from. Recorded runs keep only rendered text, so match its literal parts. */
function sourceWording(variants: readonly string[], situations: readonly (string | null | undefined)[] | undefined, rendered: string, anchored: boolean): Matcher | undefined {
  let best: Matcher | undefined;
  variants.forEach((variant, index) => {
    const matcher = matcherFor(variant, situations?.[index], anchored);
    if (matcher.pattern.test(rendered) && (!best || matcher.literal > best.literal)) best = matcher;
  });
  return best;
}

/**
 * Which raw wordings the given seasons showed, in the same keys the engine's per-run `wordingUses`
 * uses (raw text plus `situation:` groups), and which interview lines were spoken.
 */
export function buildNarrationMemory(runs: readonly RunRecord[]): NarrationMemory | undefined {
  const wordings: Record<string, number> = Object.create(null);
  const confessionals = new Set<string>();
  for (const run of runs) {
    const events = new Map(run.input.content.events.map(template => [template.id, template]));
    const interviews = new Map(run.input.content.confessionals.map(template => [template.id, template]));
    for (const event of run.events) {
      const template = events.get(event.templateId);
      const source = (text: string) => template && sourceWording(template.variants, template.variantSituations, text, false);
      // Repeated item names are varied in the narration, so fall back to the authored phrases.
      const match = source(event.text) ?? source(authoredPhrases(event.text));
      if (match) {
        wordings[match.text] = (wordings[match.text] ?? 0) + 1;
        if (match.situation) wordings[`situation:${match.situation}`] = (wordings[`situation:${match.situation}`] ?? 0) + 1;
      }
      const interview = event.confessional && interviews.get(event.confessional.templateId);
      const spoken = interview && sourceWording(interview.variants, undefined, event.confessional!.text, true);
      if (spoken) confessionals.add(spoken.text);
    }
  }
  if (!Object.keys(wordings).length && !confessionals.size) return undefined;
  return { wordings: { ...wordings }, confessionals: [...confessionals].sort() };
}

/** The most recent completed seasons, newest first. Rosters do not matter: repetition is heard, not cast-specific. */
export function recentNarrationSeasons(history: SeasonHistory, limit = NARRATION_SEASONS): string[] {
  const unique = new Map(history.seasons.map(season => [season.runId, season]));
  return [...unique.values()]
    .sort((a, b) => a.completedAt < b.completedAt ? 1 : a.completedAt > b.completedAt ? -1 : a.runId < b.runId ? -1 : 1)
    .slice(0, limit).map(season => season.runId);
}

/** Sum wording counts and union interview lines. Merging per-season summaries equals building from all the runs. */
export function mergeNarrationMemory(parts: readonly (NarrationMemory | undefined)[]): NarrationMemory | undefined {
  const wordings: Record<string, number> = Object.create(null);
  const confessionals = new Set<string>();
  for (const part of parts) {
    if (!part) continue;
    for (const [key, count] of Object.entries(part.wordings)) wordings[key] = (wordings[key] ?? 0) + count;
    part.confessionals.forEach(line => confessionals.add(line));
  }
  if (!Object.keys(wordings).length && !confessionals.size) return undefined;
  return { wordings: { ...wordings }, confessionals: [...confessionals].sort() };
}

/**
 * Summarise the recent seasons. Seasons archived with a stored summary need no replay; older ones
 * are rebuilt from their replay when it can be read. Missing or unreadable runs are skipped.
 */
export async function loadNarrationMemory(history: SeasonHistory, getRun: (id: string) => Promise<RunRecord | null>): Promise<NarrationMemory | undefined> {
  const byId = new Map(history.seasons.map(season => [season.runId, season]));
  const parts = await Promise.all(recentNarrationSeasons(history).map(async id => {
    const stored = byId.get(id)?.narration;
    if (stored) return stored;
    const run = await getRun(id).catch(() => null);
    return run ? buildNarrationMemory([run]) : undefined;
  }));
  return mergeNarrationMemory(parts);
}
