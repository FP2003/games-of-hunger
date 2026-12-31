import type { EventNarrativeInput } from '../domain';
import { ambientWarnings, type WarningStatus } from '../content/ambient-warning';

/**
 * A short ambient sentence for an ordinary scene in a biome under a weather or
 * closure warning. Once per biome per warning (counted from that biome's latest
 * warning announcement), preferring lines this game has used least. Draws no
 * random numbers, so wording selection and mechanics are untouched.
 */
export function ambientWarning(rendered: string, input: EventNarrativeInput): string {
  const { template } = input;
  if (template.category === 'announcement' || template.arena || template.combat || ['conflict', 'hazard', 'finale'].includes(template.category)) return rendered;
  if (template.effects.some(effect => effect.kind === 'eliminate' || effect.kind === 'biomeStatus')) return rendered;
  const anchor = input.before.players.find(player => player.id === Object.values(input.bindings)[0]);
  if (!anchor || !anchor.alive || anchor.biome === 'ruins') return rendered;
  const status = input.before.arena?.find(entry => entry.biome === anchor.biome)?.status;
  if (status !== 'weather-warning' && status !== 'closure-warning') return rendered;
  const lines = ambientWarnings[anchor.biome][status as WarningStatus];
  const history = input.history ?? [];
  const announced = `arena-${anchor.biome}-${status}`;
  const start = history.map(event => event.templateId).lastIndexOf(announced);
  if (history.slice(start + 1).some(event => lines.some(line => event.text?.includes(line)))) return rendered;
  const used = (line: string) => history.filter(event => event.text?.includes(line)).length;
  const least = Math.min(...lines.map(used));
  const options = lines.filter(line => used(line) === least);
  return `${rendered} ${options[input.sequence % options.length]}`;
}
