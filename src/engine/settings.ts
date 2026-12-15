import type { ContentPack, EngineSettings } from '../domain';

/** Engine switches with every default applied. An absent pack `engine` field means all off. */
export type ResolvedEngineSettings = Required<EngineSettings>;

export function resolveEngineSettings(content: ContentPack): ResolvedEngineSettings {
  return {
    openingBudget: content.engine?.openingBudget ?? false,
    pacingPressure: content.engine?.pacingPressure ?? false,
    combatSelection: content.engine?.combatSelection ?? 'weighted',
    finaleAlternates: content.engine?.finaleAlternates ?? false,
  };
}
