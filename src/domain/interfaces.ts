import type { WorkspaceBackup, CastDefinition, ContentPack, Confessional, EditorDraft, EventFact, EventRecord, EventTemplate, GameState, LoreContext, PlaybackSave, RunInput, RunRecord, SeasonHistory, Phase, ConfessionalTemplate } from './schemas';

export interface RandomSource {
  next(): number;
  int(maxExclusive: number): number;
  pick<T>(values: readonly T[]): T;
}
export interface EventNarrativeInput {
  template: EventTemplate;
  bindings: Record<string, string>;
  cast: CastDefinition;
  content: ContentPack;
  before: GameState;
  after: GameState;
  facts: EventFact[];
  phase: Phase;
  sequence: number;
  random: RandomSource;
  lore: LoreContext;
  /** Independent stream: historical wording cannot change ordinary story selection. */
  loreRandom?: RandomSource;
  /** False disables trait-specific interviews as well as mechanical personality rules. */
  personalityEnabled?: boolean;
  previousWording?: string;
  /** Per-run raw event wording counts, shared across template IDs and bindings. */
  wordingUses?: Readonly<Record<string, number>>;
  /** Wording counts from earlier seasons, keyed like wordingUses. Breaks ties only; never read by scene selection. */
  priorWordingUses?: Readonly<Record<string, number>>;
  /** Raw interview wordings spoken in earlier seasons. */
  priorConfessionals?: readonly string[];
  history?: readonly (Pick<EventRecord, 'sequence' | 'templateId' | 'biome' | 'facts'> & { text?: string })[];
}
export interface RenderedEvent { text: string; wording?: string }
export interface ConfessionalInput extends EventNarrativeInput {
  usedThisPhase: string[];
  lastUsed: Record<string, number>;
  lastWording?: Readonly<Record<string, string>>;
  /** Rendered interviews already spoken in this run, shared across speakers. */
  usedTexts?: readonly string[];
  usedIdeas?: readonly string[];
}
export type ConfessionalSelection = Confessional & { wording?: string; idea?: string };
export interface NarrativeAdapter {
  renderEvent(input: EventNarrativeInput): RenderedEvent;
  selectConfessional(input: ConfessionalInput): ConfessionalSelection | null;
}
export type RunGenerator = (input: RunInput, narrative: NarrativeAdapter) => RunRecord;
export type RepositoryErrorCode = 'invalid' | 'unsupported_version' | 'quota' | 'unavailable' | 'conflict' | 'missing';
export class RepositoryError extends Error {
  constructor(public readonly code: RepositoryErrorCode, message: string, public readonly cause?: unknown) { super(message); this.name = 'RepositoryError'; }
}
export interface PortraitAsset { id: string; blob: Blob }
export interface SavedCast { id: string; cast: CastDefinition }
/** Contains only information safe to display before revealing the story. */
export interface UnfinishedRun extends PlaybackSave { title: string; eventCount: number }
/** All failures reject with RepositoryError. savePlayback uses expected revision;
 * omitted expectedRevision creates a new save only. Revisions increment atomically. */
export interface GameRepository {
  listCasts(): Promise<CastDefinition[]>;
  listSavedCasts(): Promise<SavedCast[]>;
  getCast(id: string): Promise<CastDefinition | null>;
  saveCast(id: string, cast: CastDefinition): Promise<void>;
  deleteCast(id: string): Promise<void>;
  getDraft(): Promise<EditorDraft | null>;
  saveDraft(draft: EditorDraft): Promise<void>;
  getRun(id: string): Promise<RunRecord | null>;
  saveRun(run: RunRecord): Promise<void>;
  getPlayback(): Promise<PlaybackSave | null>;
  savePlayback(run: RunRecord, cursor: number, expectedRevision?: number): Promise<PlaybackSave>;
  updatePlayback(runId: string, cursor: number, expectedRevision: number): Promise<PlaybackSave>;
  listUnfinishedRuns(): Promise<UnfinishedRun[]>;
  /** Deletes an unfinished replay at its listed revision and returns the remaining active save. */
  deleteUnfinishedRun(runId: string, expectedRevision: number): Promise<PlaybackSave | null>;
  clearPlayback(expectedRevision?: number): Promise<void>;
  getHistory(): Promise<SeasonHistory>;
  recordCompleted(run: RunRecord): Promise<SeasonHistory>;
  /** Removes one archived season, its replay and progress in one transaction. */
  deleteCompletedRun(runId: string): Promise<{ history: SeasonHistory; playback: PlaybackSave | null }>;
  importHistory(history: SeasonHistory, runs: RunRecord[]): Promise<void>;
  exportBackup(): Promise<WorkspaceBackup>;
  importBackup(input: unknown): Promise<void>;
  getPortrait(id: string): Promise<Blob | null>;
  savePortrait(asset: PortraitAsset): Promise<void>;
  collectUnusedPortraits(protectedAssetIds?: string[]): Promise<number>;
  close(): void;
}
export interface ConfessionalCandidate { template: ConfessionalTemplate; speakerId: string }
