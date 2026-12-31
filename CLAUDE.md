# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Games of Hunger is a static, browser-only survival story simulator (TypeScript, React, Vite, Zod). Stories come from authored templates and a deterministic engine; there are no AI calls, backend or runtime network requests.

## Commands

Requires Node 22.12+.

```sh
npm run dev            # http://127.0.0.1:5173, fails if the port is busy (strictPort)
npm run typecheck
npm test               # all Vitest tests
npm run test:browser   # production build, then all Playwright tests
npm run check          # typecheck + Vitest + build + Playwright; same as CI

npx vitest run tests/engine/broadcast.test.ts          # one file
npx vitest run tests/engine/broadcast.test.ts -t "x"   # tests matching a name
npx playwright test tests/browser/gender.spec.ts       # one browser spec
```

- Playwright serves the existing `dist/` on port 4179, so run `npm run build` before a direct `npx playwright test`, or it tests stale code.
- Browser tests use installed Edge on Windows. Elsewhere, run `npx playwright install chromium` first. `PLAYWRIGHT_CHANNEL` overrides the browser.
- There is no linter.

Simulation reports, run after changing content or balance:

- `npm run audit:repetition`: quick narrative repetition audit, checked against `examples/narrative-repetition-audit/targets.json`; exits non-zero on a regression.
- `node scripts/variety-audit.mjs`: wording variety. Set `VARIETY_AUDIT_DIR` to keep a baseline for comparison.
- `node scripts/demo-runs.mjs --count 100 --seed <seed> --output <file>`: aggregate game statistics. Without `--output` it overwrites `examples/demo-statistics.json`.

## Architecture

`generateRun` simulates the whole game up front and produces a `RunRecord`: input snapshot, ordered events with facts and post-event state snapshots, placements and awards. The UI then only moves a playback cursor through that record, and storage saves the record plus the cursor.

Dependencies all point towards `src/domain/`:

- **`domain/`**: Zod schemas (`schemas.ts`), public interfaces, canonical hashing and `ENGINE_VERSION` (`canonical.ts`). Types are derived from the schemas, which also validate every import, save and content pack.
- **`engine/`**: simulation. Imports only `domain`, never React, DOM, storage, content or narrative. `index.ts` holds the phase loop, `game-context.ts` the mutable per-game state and random streams, `phases/` the stages of a phase, and `mechanics.ts` role binding and atomic effects.
- **`content/`**: event templates, items and confessionals as serialisable data, assembled in `index.ts`.
- **`narrative/`**: turns a committed event into text and picks interviews. It is passed to the engine as a `NarrativeAdapter` and never changes game state.
- **`lore/`**: facts and narration memory carried between seasons.
- **`persistence/`**: the `GameRepository` interface over IndexedDB, with an in-memory fallback used when IndexedDB is unavailable.
- **`analytics/`**: batch simulations for the Demo statistics screen, run in web workers.
- **`app/`**: `main.tsx` wires everything into `AppServices` and lazy-loads the engine, narrative and content.

### Determinism

Run IDs are hashes of the input and engine version, so identical input must give an identical record.

- Never use `Math.random()` or wall-clock time in simulation or narrative. Timestamps belong in save wrappers.
- Randomness comes from named streams (`createRandom(`${seed}:wording`)` and so on). The order of draws within a stream affects outcomes, so give new random behaviour its own stream instead of adding draws to an existing one.
- Wording can affect mechanics: combat selection reads per-run wording use, so adding or removing variants can change who wins. Do not assume a text-only edit leaves outcomes unchanged.
- Bump `ENGINE_VERSION` when engine behaviour changes, and the pack `version` in `content/index.ts` when content changes. Release notes go in `CHANGELOG.md`.
- Old saves and exports must keep loading with their recorded outcomes. Make new schema fields optional and default them to the previous behaviour.
- The engine must not check the pack ID. Packs opt into pacing and selection behaviour through their `engine` field.

### Facts, state and spoilers

- Awards, lore and statistics use structured event `facts`, never searches of rendered prose. (The Demo Lab combat classification is a labelled keyword estimate.)
- Text must match the committed effects: an injury, item, death or movement in the prose needs the matching condition or effect in the template.
- The UI must take visible state from the snapshot at the cursor, never from the final state.

### Content assembly

The variants written beside a template are often not the ones that ship. `content/index.ts` passes events through a chain of `with…` functions (`withSceneVariety`, `withHotspotVariety`, `withCombatVariety` and others) that can replace or extend variants, weights and metadata by template ID. Some wording files are overrides layered over earlier ones. To see the final wording, find the template by ID in `defaultContentPack` rather than reading its first definition, and search for the ID across `src/content/` before editing.

Read the relevant section of `docs/CONTENT_AUTHORING.md` before adding or changing events; it covers placeholders, conditions, effects and per-feature rules.

## Documentation

`docs/ARCHITECTURE.md` and `docs/CONTRACTS.md` explain the design rules, but some figures in the docs are out of date: `CONTRACTS.md` gives an eight-day limit, while `MAX_GAME_DAYS` is 6. Trust the code for numbers and versions. `docs/work-packages/` and `docs/MASTER_AGENT.md` describe the original build plan, and `docs/archive/` holds dated reports.
