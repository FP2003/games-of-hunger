# Changelog

Release notes for Games of Hunger, newest first. Existing saved replays keep their recorded story and outcomes after every change below; start a new game to see new content and mechanics. Dated audit reports are indexed in [docs/archive](docs/archive/README.md).

## Engine 1.43.0 / content 1.57.0

- **Item names.** The first mention in a game uses the full name; later ones rotate through short alternatives ("vial of wasp venom", "silver bow", "fire arrow"). The same applies to a few attack phrases and landmarks. The phrases live in `src/domain/item-names.ts`.
- **Wound care.** Bandaging and helping now have separate scenes for the thigh, shoulder and side: 54 short scenes instead of nine per action with the body part swapped.
- **Seized weapons.** Killing with a seized weapon has 13 new struggles, each with its own ending. All of them used to happen at "a barrier" and end with the same sentence.
- **Shared scenes.** Solo and group versions of the same exit or night watch count as one scene, so a game uses up the others first. A finale attack also counts its ordinary version.
- **Injury rewrites.** Shortened to the 25-word limit, which the readability test now checks, and reworded where the grammar was odd. A daytime forest warning no longer mentions nightfall.

## Engine 1.42.0 / content 1.56.0

- **Love and Hate.** Eight new scenes (praise, sharing rations, taking sides, avoiding, petty arguments, refusing help, and sudden turns from love to hate and back) with seven wordings each, plus seven sets of interviews. A sudden turn really flips the relationship. Before this, the trait had two scenes that appeared about once in every 20 games.
- **Grudge reactions.** The line added when a Grudge player loses an ally now comes from 50 wordings instead of five. It depends on the situation: an adored ally, a trusted killer, a repeat killer, or a third loss. A line is not reused in a game while a fresh one is left in its pool.
- **Readable sentences.** No authored sentence is longer than 25 words; 699 wordings broke that limit before, the longest at 50 words. Most were weapon scenes and supply crates. `tests/content/readability.test.ts` enforces the limit.
- **Content conditions.** Relationship conditions accept an optional `maxGrudge`.

## Engine 1.41.0 / content 1.55.0

- **Small-cast pacing.** Casts of five or fewer rarely lose anyone in the bloodbath. Casts of eight or fewer get a full first day and night before any finale, and lethal encounters are less likely in casts of two to seven. Two players now always reach Day 2; three- and four-player games usually last two to four days instead of ending on Day 1.
- **Endgame pressure.** From Day 4, a survivor-based pressure narrows the field toward about six survivors on Day 4 and four on Day 5 at every danger level and cast size. Low-danger games no longer reach the Day 6 cap with seven or more players left; finales typically start with about four tributes and last at most five bouts.
- **Bloodbath wording.** Improvised opening weapons (the sharpened scrap and iron bar) are now dropped, broken or left behind, matching the inventory.
- **Confessional relevance.** A tribute who causes or suffers a kill, revenge, betrayal or theft only gives an interview about that event, or none. Idle-sounding killer interview lines were rewritten.
- **Engine structure.** `simulate()` is split into a game context and per-phase modules under `src/engine/phases/` (opening, knockout recovery, arena and scheduled events, assignments, finale entry). A 152-game golden comparison confirms identical outcomes and text.
- **Content-pack engine settings.** The engine no longer checks the default pack's ID. Packs opt in through an optional `engine` field (`openingBudget`, `pacingPressure`, `combatSelection`, `finaleAlternates`); the default pack enables all of them, and packs without the field behave as custom packs did before. See [content authoring](docs/CONTENT_AUTHORING.md).

## Engine 1.40.0

- Sponsor odds are flat: every eligible tribute has a 1.3125% chance per assignment, with up to two sponsor gifts per game.
- Loyal tributes can attack a mutual ally in a decisive fight when only two players remain. They still refuse deliberate betrayal and theft from mutual allies.

## Later balance and wording passes (engine 1.28.0 and after)

- Explosive loot shares a rare budget across remote charges, landmines and explosive-arrow bows: 1% of generic cache weight, 1% of eligible sponsor contents and 0.2% of public crate weight. Public crates keep a 10% total weapon chance. Dedicated explosive equipment finds and opening pickups use 0.02x normal weight, and ordinary weapon loot requires an unarmed recipient. These are selection weights, not measured demo results. Demo Lab shows the loaded versions and the versions behind displayed results.
- Combat wording favors unused eligible situations across scene IDs within the selected method, including same-attacker weapon substitutions. The shared finale pool holds eight unarmed, seven improvised and nine environmental encounters. Narrow ordinary-method pools and single-wording arena gear attacks and escapes gained additional situations. Repeats remain possible once eligible options run out. `node scripts/combat-variety-audit.mjs` inspects authored coverage without simulating games and saves `examples/combat-variety-audit.json`.
- Historical archive appendices and source IDs are omitted from game narration. Existing saved stories hide the legacy appendix during playback, event-log display and recap export; provenance remains in saved facts and season history.

## Audit reruns, engine 1.30.0 to 1.38.0 (content 1.37.0 to 1.46.0)

Playtest audit and balance reruns, each in [docs/archive](docs/archive/README.md):

- Engine 1.30.0 / content 1.37.0: [playtest audit](docs/archive/PLAYTEST_AUDIT_2026-11-20.md), including 423 Vitest tests and 69 browser tests at the time.
- Engine 1.31.0 / content 1.38.0: [playtest follow-up](docs/archive/PLAYTEST_FOLLOWUP_2026-11-20.md).
- Engine 1.32.0 / content 1.39.0: [encounter variety rerun](docs/archive/ENCOUNTER_VARIETY_RERUN_2026-11-20.md).
- Engine 1.33.0 / content 1.40.0: [combat selection rerun](docs/archive/COMBAT_SELECTION_RERUN_2026-11-20.md).
- Content 1.41.0 (engine 1.33.0): [unarmed encounter rerun](docs/archive/UNARMED_ENCOUNTER_RERUN_2026-11-20.md).
- Engine 1.34.0 / content 1.42.0: [shelter and rescue rerun](docs/archive/SHELTER_AND_RESCUE_RERUN_2026-11-21.md).
- Engine 1.35.0 / content 1.43.0: [drainage shaft rerun](docs/archive/DRAINAGE_SHAFT_RERUN_2026-11-21.md).
- Engine 1.36.0 / content 1.44.0: [combat opportunities rerun](docs/archive/COMBAT_OPPORTUNITIES_RERUN_2026-11-21.md).
- Engine 1.37.0 / content 1.45.0: [finale variety rerun](docs/archive/FINALE_VARIETY_RERUN_2026-11-21.md).
- Engine 1.38.0 / content 1.46.0: [finale weapon rerun](docs/archive/FINALE_WEAPON_RERUN_2026-11-21.md).

## Engine 1.29 / content 1.35

Added 72 natural past-season callback lines for champions, prior kills, help, alliances, betrayal, revenge, nemeses, theft and item exchanges. Up to four spaced references recall actual completed-season events when the current scene fits; pair memories require both returning players and a relevant action between them. Names follow the current cast. History selection balances players and topics and reserves champion history. New seasons record kills, assistance, alliances and theft separately; older summaries and saved replays keep their original data. The [five-season audit](examples/past-season-audit/review.md) covers six histories and 60 paired runs, verifying unchanged gameplay with lore enabled or disabled.

## Engine 1.28.0 / content 1.33.0

Sponsor and supply-pack percentage observations, weapon and charge sponsor gifts, weighted cache contents, varied opening fight rewards, and varied public resupply crates with a 10% per-crate weapon chance drawn from the expanded catalogue. Ordinary intimidation scenes support a 3.5% soft combat target; explosives keep a 1% target with increased charge availability and protection from conventional-weapon substitution. Held weapons keep a 35% soft target and the 95% preference for eligible same-attacker weapon use. The default bloodbath still targets 4 to 6 weapon recipients for 24 contestants (expected five); sponsor roll odds and the two-gift cap are unchanged. Export older demo results and reset before collecting a new batch. No new balance result was claimed until the updated content was demoed.

## Engine 1.21.0 / content 1.28.0

Classified demo rerun, saved separately in `examples/demo-statistics-classified.json`. The lab and JSON export include method definitions and counts. Default combat templates have authored labels for each mixed-method wording variant; seizure, explosives, pursuits, intimidation and disarming are separate categories. Reproduce with `node scripts/demo-runs.mjs --count 100 --seed demo-baseline-2026-11-04 --output examples/demo-statistics-classified.json`.

## Content 1.26

Added 72 confessional lines, including relationship-gated reactions.

## Demo analytics v2

Records combat attackers and actual inventory weapons, separates passage counts from individual movement, and reports opening, voluntary, forced and encounter travel, bloodbath distributions, phase casualties and weapon ownership, combat outcomes and finale dependence. Previous v1 statistics remain in storage but must be reset before starting a v2 batch; archived game replays stay compatible. Reproduce the balance sample with `node scripts/demo-runs.mjs --count 100 --seed demo-baseline-2026-11-04 --output examples/demo-statistics-balanced.json`. The original report remains in `examples/demo-statistics.json` for comparison. Keyword diagnostics in raw totals remain estimates; the primary combat metrics use structured records.

## Engine 1.16 / content 1.23

Added eight Darkest Dungeon-inspired traits: Early Riser, Night Owl, On Guard, Forest-wise, Kleptomaniac, Curious, Compulsive Eater and Afraid of the Dark. Seventeen encounters and eight contextual interviews give them visible consequences using actual supplies, wounds and relationships. Day/night and terrain preferences are bounded; required departures and Loyal protections still apply. New default games contain no cursed items, and the ordinary lantern became an oil lantern; custom packs retain curse support. The [paired quirk audit](examples/quirk-audit/review.md) covers 540 games across all danger and personality settings.

## Content 1.22

Addressed repeated situations found while reading the variety demos, including wound escapes, checkpoint attacks, gate crushes, weapon encounters and machinery-heavy finales. The [situation review](examples/variety-audit-round4/comparison.md) compares a limited catalogue of recognizable motifs in eight complete games and verifies unchanged mechanics across the same 96 simulation seeds.

## Content 1.21

Expanded Center Podium departures to eighteen routes and replaced the remaining shared wound, weapon-outcome and closure-announcement passages with complete contexts. The [third paired audit](examples/variety-audit-round3/comparison.md) measures full-context and sentence repetition over the same 96 seeds, with eight updated demo transcripts. Engine rules and mechanical outcomes were checked against the 1.20 baseline.

## Content 1.20

Nine contexts per remaining treatment, finale, deception, watch, regional hazard and item hotspot pool. All finale templates share their nine complete confrontations, so changing a mechanical template ID cannot repeat an already used fight. Self-treatment and assistance clear only the recorded wound; injured pursuit leaves it bleeding. The [second paired audit](examples/variety-audit-round2/comparison.md) measures the expansion against 1.19 using the same seeds and unchanged engine rules, with eight complete new demos.

## Content 1.19 / engine 1.15

Nine complete alternatives per targeted repetition hotspot: terrain-specific solo and group departures, border ambushes, warning-clue discoveries, night activities, nonfatal confrontations, fatal wound encounters and shelter assistance. Nine additional quiet interview lines broaden the topics. Engine 1.15 favors the least-used event wording across template IDs within each game. The [paired variety audit](examples/variety-audit/comparison.md) compares the same 96 seeds before and after.
