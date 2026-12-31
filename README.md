# Games of Hunger

A browser-based survival story simulator for a friend group. Create a cast, reveal a game in a multi-biome arena, and follow character quirks, grudges, nemeses, and confessionals through to a winner and awards. Saved seasons build group lore.

Stories use original, authored templates and deterministic simulation rules. No AI API or API key is required.

## Run locally

Use Node.js 22.12 or newer (Node 22.16 was used for verification).

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. To check and build:

```sh
npm run check
npm run preview
```

`npm run check` runs strict type checking, domain/storage tests, a production build, and browser journey tests. `npm run preview` serves that build. `npm run test:watch` watches domain tests; `npm run test:browser` builds and runs the browser journeys. On Windows, browser tests use installed Microsoft Edge by default. On other systems, first run `npx playwright install chromium`. Set `PLAYWRIGHT_CHANNEL` to use a different installed browser channel. The GitHub workflow installs Chromium and runs the same check on pushes and pull requests.

The dev server and local preview use [http://127.0.0.1:5173/](http://127.0.0.1:5173/) by default and stop if that port is busy. Use the same address and browser profile to see your local saves.
## Playing and customising

Paste 2–48 names, optionally edit traits, portraits, signature items and directed relationships, then choose a seed and game settings. Reveal a whole bloodbath, day or night at a time, or use phase autoplay. Compact reports and living tributes are grouped into colour-coded regions; character names match their portrait colours. Each night is followed by a separate fallen-tributes page before the next day. The first roll call includes bloodbath deaths, and a game ending early gets a final roll call before results. You can return from the memorial to its night report, and the current reading page is remembered across reloads in the same tab. Escape pauses autoplay and exits presentation mode. Phase reports match the dark page background, with subtle translucent biome fills and coloured region headings.

Starting relationships support Devoted, Trusted, Friendly, Neutral, Wary, Rival and dark-crimson Nemesis. Player IDs preserve identity across edits and seasons, and duplicate names are supported. Cast JSON import accepts a direct version-1 definition or an exported envelope; examples are in [public/examples](public/examples). See [content authoring](docs/CONTENT_AUTHORING.md) to edit the original pack and its validated rules.

Stories use authored templates and deterministic simulation rules. Saved replays keep their recorded story and outcomes, so new content and mechanics appear only in new games. Release history is in the [changelog](CHANGELOG.md).

### The arena

The default arena has six biomes, more than 1,600 event templates, more than 90 confessionals, story chains, and no cursed items. Custom packs can still use curses.

- **Bloodbath.** A risky fight for central supplies, or safe escape routes into the five outer regions. Cautious personalities favor escape; reckless personalities favor the centre. The opening has its own casualty budget, and danger settings leave different room for ordinary travel.
- **Travel.** Ordinary encounters take place locally, with occasional explicit border crossings. Residents respond to broadcasts by leaving and move on after several ordinary turns in one place. Compatible travelers can leave together in one short event, including during the bloodbath. Separated finalists return to the centre before confronting each other.
- **Weapons and hazards.** Tracked weapons have inventory-gated attacks and exchanges. Tree climbing, berry picking, animal encounters, hidden pits and single-use explosive charges add interactions within the existing regions. Encounters explain the action, location and consequence, and attacks can be survived. Bleeding thigh, shoulder and side wounds persist into later scenes until self-bandaging or another tribute's help stops the bleeding. Rescues, failed traps, thefts and betrayals describe what actually happens.
- **Supplies.** Seven supply-use scenes cover meals, drinking, sharing and practical blanket use; ordinary pickups avoid stocking duplicate staples. Sponsor parachutes deliver supplies or gear into living tributes' inventories during days and nights: every eligible tribute has a 1.3125% chance per assignment, with up to two sponsor gifts per game. The Day 3 resupply recipient is chosen with seeded randomness from eligible tributes. Public resupply uses varied three-item bundles, with a 10% per-crate chance of one catalogue weapon; the first visitor claims one item and leaves two for later arrivals.
- **Broadcasts and closures.** Occasional arena broadcasts warn of approaching weather or regions closing at nightfall, and the announcer treats each disruption as routine entertainment. Temporary weather lasts across scenes before clearing; later closures force residents toward the central ruins, with real escape and exposure outcomes. Closed regions cannot be entered again. Rare sabotage encounters can credit one survivor with two or three kills.
- **Group activities.** Ten activities with three complete variants each: named-pursuer rescues, shelter-building, food and water collection, injury assistance, a four-person crossing and shared fire duty. Helpers receive assistance credit, and group supplies become real inventory items.
- **Memory and callbacks.** Deaths at registered landmarks can recall the earlier victim at that same spot. Scenarios and death callbacks have several wording variants, and the engine favors the least-used wording within a game. Past-season callbacks recall actual completed-season events (see Saves and backups).
- **Interviews.** Confessionals include relationship-gated reactions. Interview lines do not repeat within a game; when suitable lines run out, interviews pause.
- **Length.** Games finish by Day 6 (`MAX_GAME_DAYS`). From Day 4, four or fewer remaining tributes enter the finale once a player has scored an elimination. Two survivors enter it immediately, except that casts of eight or fewer always play a full first day and night first. From Day 4, rising pressure narrows large fields so the finale usually starts with about four tributes. The Day 6 limit also resolves stalled custom packs. The finale and season recap show the deciding day.
- **Archive text.** Historical archive appendices and source IDs are omitted from game narration, and legacy appendices in saved stories are hidden during playback, event-log display and recap export.

### Traits

Players choose from twenty-six traits rather than strength, agility or health scores. Traits unlock scenes and influence choices:

- **Reckless, Dramatic, Cautious, Resourceful, Sneaky.** Personality traits that shift bloodbath choices and encounter behavior.
- **Loyal, Disloyal, Grudge, Love and Hate.** Love and Hate creates extreme seeded attitudes toward other tributes, with its own scenes and sudden turns between the two; Disloyal favors betrayal; Loyal refuses deliberate betrayal and theft from mutual allies, but can attack a mutual ally in a decisive fight when only two players remain; Grudge remembers an ally's killer for the rest of the game.
- **Agile, Perceptive, Weak Constitution.** Agile and Perceptive unlock escapes and discoveries; Weak Constitution adds exhaustion and exposure scenes. Their risks differ: Agile shortcuts can sprain an ankle, suspending special Agile scenes and its evacuation bonus until rest, and Perceptive investigations can spend a phase without moving or finding supplies. Normal escapes and trap spotting stay open to everyone.
- **Tracker, Medic, Patient, Loud, Clumsy, Gullible.** Distinct travel, treatment, conflict and deception behavior.
- **Early Riser, Night Owl, On Guard, Forest-wise, Kleptomaniac, Curious, Compulsive Eater, Afraid of the Dark.** Darkest Dungeon-inspired quirks with visible consequences using actual supplies, wounds and relationships. Day/night and terrain preferences are bounded; required departures and Loyal protections still apply.

Characters can choose at most two positive traits: Loyal, Sneaky, Cautious, Resourceful, Agile, Perceptive, Tracker, Medic, Patient, Early Riser, Night Owl, On Guard and Forest-wise. The editor shows the available slots, explains each trait and prevents selecting both Loyal and Disloyal. Older saved casts with extra positive traits remain editable but must meet the limit before starting another game. Setting personality effects to Off disables these rules and trait-only scenes.

## Saves and backups

Casts, portrait assets, interrupted replays and completed seasons are stored in this browser's IndexedDB. Cast drafts save automatically, including incomplete names, settings, pasted names and up to 20 character removals that can be undone. **Save cast** updates the selected named cast; **Save as new cast** creates another slot. Choose a lineup under **Saved casts**. Removing a saved slot leaves the current draft available.

**Export backup** in the season archive or **Cast tools** downloads one JSON file containing every named saved cast and completed season replay. This includes player traits and starting relationships. Use **Import backup** in the archive or **Import JSON** on the cast screen to restore it, even in a new browser profile. Import merges the file into the current workspace. Repeated imports keep one copy of each matching entry, and a changed cast in the same slot is kept separately. Save any draft as a named cast before exporting. The backup covers saved casts and completed seasons. Export unfinished replays separately, and keep the original files for uploaded portraits.

Progress is saved after every reveal. Reload and choose **Resume game**, or pick any story under **Unfinished games**. Each story retains its own cursor; opening a replay leaves your editor draft intact. Choose **Delete** beside an unfinished game, then **Delete game** to permanently remove its replay and progress. **Cancel** keeps it. Deleting an unfinished game preserves saved casts, your editor draft, other games and completed history. New saves store the replay once; subsequent reveals update only progress metadata. Existing version-1 saves remain compatible. A conflict with another tab is reported; export your in-memory replay, retry saving, or explicitly load saved progress. If IndexedDB cannot open, an explicitly labelled temporary session remains playable. Startup loads casts, drafts, playback and history independently so one damaged category does not hide the others.

Export cast JSON to reuse identities, full replay JSON for portable playback, and history JSON for completed-season backups. Imports have no fixed file-size limit, so the app can restore its own backups above 30 MB; available browser memory still bounds very large files. Full replay exports contain future events, including when exported during an unfinished game. Replay and history exports snapshot the content, settings, lore, rendered story and states; a shared seed alone is not a portable game. Revealed story logs, phase recaps and text recap exports include confessionals and exit interviews with speaker labels.

Portrait image bytes are omitted from JSON; missing local portraits fall back to initials. Unused portraits are reclaimed automatically after a minute without portrait changes. **Free unused portrait space** also removes images no longer referenced by saved casts, stored replays, the current draft, undo history or the open game. Uploads younger than one minute are retained so cleanup cannot interrupt a recent upload.

Completed seasons count once per canonical run ID. An identical seed, cast, settings, content and lore is the same season; choose a new seed for another season. Lore is optional, factual, source-backed and matched by player ID. It never restores previous survival state or inventory.

**Carry grudges into this season** is an independent, opt-in game setting. It uses the six most recent completed seasons with exactly the same player IDs. Theft, betrayal and a Grudge player's loss of an ally can increase starting grudges, while reconciliation and age reduce their effect. Starting penalties are capped and apply after cast presets and personality initialization. Starting rivals and later changes appear in the **Rivalry timeline** during playback and in the season archive. Earlier replays remain playable with their recorded outcomes.

Past-season callbacks recall actual completed-season events: up to four spaced references per game, when the current scene fits. Pair memories require both returning players and a relevant action between them, and names follow the current cast. History selection balances players and topics and reserves champion history. New seasons record kills, assistance, alliances and theft separately; older summaries and saved replays keep their original data. The [five-season audit](examples/past-season-audit/review.md) verified unchanged gameplay with lore enabled or disabled.

There are no accounts, cloud sync, AI calls or external runtime content requests. Core gameplay works without network access after assets load. Cold-start offline installation and online multiplayer are backlog items. No website deployment is configured. Vite uses a relative asset base for repository-subpath hosting if deployment is added later.
## Demo statistics

Open **Demo statistics** in the main navigation to generate 100 demo games at a time (up to 1,000 per batch). Use the neutral 24-player cast or your current cast and settings. Runs execute in a background worker and stay separate from saved seasons. **Stop batch** keeps completed games; **Reset demo statistics** clears only this lab's data. Completed/stopped batches persist in this browser. **Export demo JSON** downloads averages, raw counters, repetition rankings, scene coverage, classification examples and reproducible batch inputs.

Open **Paired demos** in the same screen to compare two danger settings with an identical cast and seed sequence. It shows separate averages and paired differences. **Stop experiment** saves through the last complete pair. **Continue experiment** resumes from that checkpoint with the original inputs. The export includes every completed pair and its seed. Regular Demo Lab reports also group the tagged combat situations across prose variants and show where scene candidates were observed.

For a reproducible report from the current engine and content, run:

```sh
node scripts/demo-runs.mjs --count 100 --seed demo-baseline --output examples/demo-statistics.json
```

The script defaults to 100 games and overwrites its output report on each invocation. It also supports `--danger low|normal|high` and `--cast path/to/cast.json` (a raw cast definition). `npm run demo:runs` runs the defaults. Each game's seed is the batch seed plus `-0`, `-1`, etc. The example report is at `examples/demo-statistics.json`.

Deaths, acquisitions and individual region moves use recorded facts. Rounds are distinct assignment phase indices; day/night rates include zero-death phases of that kind and exclude finale phases. Calendar game length uses the final day, since finale rounds can share a day. Combat figures are explicitly labelled keyword estimates over event passages, with overlapping categories and sample prose for review. Repetition analysis masks player and region names and compares complete passages; it does not detect similar paraphrases or repeated fragments. Unseen scenes are coverage leads, not proof of broken eligibility.

The combat classification, repetition methods and reproduction commands for earlier reports are in the [changelog](CHANGELOG.md). `node scripts/combat-variety-audit.mjs` inspects authored combat coverage without simulating games and saves `examples/combat-variety-audit.json`. Demo Lab shows the loaded engine and content versions and the versions behind displayed results; export and reset before collecting a batch after the content changes.

## Project status

The playable prototype is implemented. See [implementation status](docs/IMPLEMENTATION_STATUS.md) for completed gates and [verification notes](docs/VERIFICATION.md) for checks and remaining limits.

Intended GitHub repository: https://github.com/FP2003/games-of-hunger

Stack: TypeScript, React, Vite, custom CSS, validated content packs, and browser-local persistence.

## Start here

| Document | Purpose |
| --- | --- |
| [Master-agent guide](docs/MASTER_AGENT.md) | Assignment order, agent ownership, integration gates, and reusable assignment prompt. |
| [Product brief](docs/PRODUCT.md) | Agreed features, experience, milestones, and scope boundaries. |
| [Architecture](docs/ARCHITECTURE.md) | Module boundaries, data flow, deterministic generation, and persistence strategy. |
| [Shared contracts](docs/CONTRACTS.md) | Interfaces and behavioral rules that all work packages must share. |
| [Acceptance scenarios](docs/ACCEPTANCE.md) | Product-level checks for the finished implementation. |
| [Backlog](docs/BACKLOG.md) | Deferred ideas, including inside jokes and alternative settings. |
| [Changelog](CHANGELOG.md) | Release notes and version history. |
| [Archived audits](docs/archive/README.md) | Dated playtest audits and balance reruns. |

## Work packages

| ID | Work package | Depends on |
| --- | --- | --- |
| WP00 | [Foundation and contracts](docs/work-packages/00-foundation.md) | None |
| WP01 | [Simulation engine](docs/work-packages/01-simulation-engine.md) | WP00 |
| WP02 | [Content and narrative](docs/work-packages/02-content-and-narrative.md) | WP00; integrates with WP01 |
| WP03 | [Frontend and presentation](docs/work-packages/03-frontend.md) | WP00; completes against WP01, WP02, WP04 |
| WP04 | [Persistence and group lore](docs/work-packages/04-persistence-and-lore.md) | WP00; completes against WP01 |
| WP05 | [Integration and quality](docs/work-packages/05-integration-and-quality.md) | Continuous coordination; final gate after WP01–WP04 |

The master agent owns sequencing and shared-file integration. Each package contains its own scope, file ownership, deliverables, acceptance criteria, and handoff requirements.
