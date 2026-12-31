# Narrative repetition and context-gap plan

Source evidence: [baseline report](../examples/narrative-repetition-audit/before/report.md), produced on 2026-12-15 from content 1.55.0. Outcome: [after report](../examples/narrative-repetition-audit/after/report.md) and [target check](../examples/narrative-repetition-audit/after/check.txt).

## Goal

A reader should not notice the same formula twice in one season. A returning viewer should not hear the same announcer line or confessional every other season. Narration should reflect the scene it describes: phase, injuries, cause of death and position in the story. Each item below has a measurable target in the repetition audit, so the audit becomes the regression gate.

## How the evidence was gathered

`scripts/narrative-repetition-audit.mjs` runs the real engine and narrator across 3,200 complete games: 264,530 events, 49,486 confessionals and 13,503 announcer lines. The profiles are default, low/high danger, dramatic, absurd, traits, strong personality, personality off, 8-player and 48-player casts, and forty 10-season campaigns with lore carry-over. `scripts/narrative-repetition-analyse.mjs` then:

- normalises player and biome names;
- finds 5-word phrases shared by **different** authored wordings in one game (exact reuse is already ~0, per the earlier variety audits);
- counts local echoes (the same phrase within 10 events) and near-duplicate scenes (≥50% content-word overlap);
- reports opener monotony, announcer and confessional pools, interview coverage per scene, context contradictions, and familiarity across seasons.

Rerun the audit (about 5 minutes on 15 threads, then about 1 minute of analysis):

```powershell
node scripts/narrative-repetition-audit.mjs
node scripts/narrative-repetition-analyse.mjs
```

Use `--scale 0.1` for a quick check. Raw captures (~180 MB) are git-ignored.

## Baseline findings (worst first)

| # | Finding | Evidence | Root cause |
| --- | --- | --- | --- |
| F1 | Biome names are capitalised mid-sentence ("in The Tundra") | 158,950 events, 60% of all events | `{biome}` inserts `biome.name` (`The Tundra`) verbatim (`src/narrative/index.ts` renderTemplate) |
| F2 | Item names have no article ("takes bandage", "walks away with only camp supply") | ~28,000 events across 15 verbs | Item names are bare nouns (`src/content/index.ts` items). The blanket is named "camp supply" |
| F3 | The opening gear formula repeats | "x takes a supply case holding … and leaves the scramble" repeats in 38% of games; "opens a sealed equipment case in … and takes" in 44%. These are the top 20 near-duplicate pairs and top local echoes | `src/content/arena-gear.ts:54` has one sentence per item, so 10+ templates share one formula |
| F4 | Weapon-rack and bloodbath kill formulas recur | "from the Center Podium weapon rack and retreats" 10%, "pulls a sharpened scrap" 10%, "trips the approaching tribute" (water tank) 9%, "blow to the head kills" (iron bar) 8%, mostly within the opening phase | Loot × scene multiplication creates templates whose wordings are paraphrases of one choreography. Wording memory is per raw string, not per scene family |
| F5 | Shared clause banks in weapon injuries | "waits until the last second" 11%, "a low wall in", "a rest stop in", "opening a cut", "tearing the skin against a jagged edge", "splitting the skin" (5–12% of games each) | Generated weapon-wording clauses reused across weapons and sites |
| F6 | Confessional familiarity across seasons | By season 10, 57% of confessionals were already heard in that campaign. Twelve relationship and moment lines are each heard in 31–50% of all games ("I had no problem with {other}. We still ended up here.", 49.6%) | Few variants per idea (`moment-interviews.ts`, `relationship-interviews.ts`) and no cross-season wording memory |
| F7 | Exit interviews are generic and rare | 5,337 exit interviews, 0% scene-specific, only 21 distinct lines. Only 3–9% of deaths get one, and only 4% of finale deaths | One generic pool for every cause; priority rules seldom pick the victim |
| F8 | High-traffic scenes have no scene-specific interviews | 30 scenes with 100% generic interviews, led by sabotage-false-cache-lead (665), sabotage-locked-out (621), night-noise-on-watch (491), ruins-life-1, bad-directions, mutual-watch, wound-*-bandage, knockout-*-recovery, travel-warning-*, drainage-shaft-fall | No `eventIds` confessional templates for these scenes |
| F9 | Finale climax kills have no interview | Weapon and final-converge kills go without an interview 88–97% of the time | Finale interview rate 14.6% vs 18–20% elsewhere; no winner or runner-up reaction rule |
| F10 | The announcer pool is thin | About 2 lines per biome per stage; 140–250 plays per distinct wording. Announcer lines already heard: 41% by season 10. Closure-warning and closure-start for one biome repeat the same route instruction (3.7% of games) | `src/content/arena.ts` copy table |
| F11 | The announcer covers only weather and closures | No lines for the start of a day, the death tally, the final few or the start of the finale | Only `arena-*` stage templates use `category: 'announcement'` |
| F12 | Confessional openers are monotonous | "I would…" and "I am…" open 15% of all interviews, with 3,000+ excess same-game uses. The worst opener averages 13.6% of a game's interviews | Phrasing habit in authored lines; no opener-diversity rule |
| F13 | Phase contradiction | `desert-hazard-1` "walks … through the midday heat" fires 116 times at night | `src/content/index.ts:291` regional hazard has no phase restriction |
| F14 | Injury continuity | 3.4% of the 57,057 events involving an already bleeding or sprained player describe climbing, leaping or sprinting with no reference to the wound (ruins-hazard-escape, wolves/boar escapes, arena-contest climbs, drainage-shaft jump) | No injured-actor variant situations |
| F15 | Large casts amplify everything | The 48-player profile has 38.7 shared phrases per game (default 14.8), 23.9 local echoes (8.0) and 6.7 near-duplicate pairs (2.0) | Same pools, twice the draws |

Checked and clean: exact wording, exact interview and idea repeats within a game (all 0); announcer repeats within a game (0); dead players named outside callbacks (0); "last/final N" mismatches (0); night words in day scenes (0). Weather-active biomes are almost always evacuated, so only 153 events occur inside them, mostly the arena escape and casualty lines, which do describe the hazard. The audit's weather lexicon undercounts these ("fire", "rockfall", "freeze"). Treat weather as low priority.

## Plan

### Phase 0: Lock in the gate (½ day)

1. Commit the two audit scripts and this baseline. Add `npm run audit:repetition` (scale 0.1, about 40 s) and a threshold file `examples/narrative-repetition-audit/targets.json`; the analyser exits non-zero on regressions.
2. Extend the analyser's weather lexicon (fire, smoke, rockfall, freeze, flood, heat) and drop the "drift" false positive (swamp-life-1).
3. Record a mechanics digest per game, as `variety-audit.mjs` does. **Caveat:** `wordingUses` feeds combat selection (`src/engine/combat-selection.ts:81`), so changing wording pools can change outcomes. Each phase below states whether the digest must stay identical.

### Phase 1: Render-level fixes (1–2 days, mechanics digest must stay identical)

| Step | Change | Target |
| --- | --- | --- |
| 1.1 | `{biome}` renders "the Tundra" mid-sentence and "The Tundra" at the start of a sentence. Decide in `renderTemplate` from the preceding character, or add an explicit `{Biome}` token. Add a content test over all rendered variants | F1: 158,950 → 0 |
| 1.2 | Add `article` / `indefinite` to item definitions (`a bandage`, `some rations`, `a blanket`). Rename "camp supply" to "blanket". Add `{item.a}` / `{item.the}` and migrate the 15 verb-led uses. Add a content test that rejects `<verb> {item}` with no determiner | F2: ~28,000 → 0 |
| 1.3 | Restrict `desert-hazard-1` variant 1 to day, or give it a night variant ("the cold desert night") | F13: 116 → 0 |

### Phase 2: Collapse formulae (3–5 days, digest identical unless noted)

| Step | Change | Target |
| --- | --- | --- |
| 2.1 | `arena-gear.ts`: replace the single per-item sentence with a shared pool of ≥10 opening wordings and ≥10 find wordings. Use a shared `variantSituations` id per wording so least-used selection spans all `gear-*` templates in a run. Add short item-specific flavour clauses (the net's weight, the vial's colour) | F3: games repeating the case formula 38–44% → <5% |
| 2.2 | Apply the same shared-situation keys to `weapon-*-opening` rack lines and to bloodbath kill families (crate/scrap, water tank, tool-rack bar). A family counts as "used" once per run regardless of loot variant | F4: each family ≤3% of games repeating |
| 2.3 | Give weapon-injury clause banks (`weapon-wording.ts`, `weapon-contexts.ts`, `scene-context.ts`) per-run clause memory: pick the least-used clause, not a random one. Add 3–5 alternatives to the top 8 clauses in F5 | F5: each clause ≤3% of games repeating |
| 2.4 | Optional (engine): a soft per-run cap on scene family in `assignment.ts` weighting. This changes mechanics, so bump the engine version and rerun the combat-balance and trait audits | Local echoes/game (default) 8.0 → ≤3; 48-player 23.9 → ≤8 |

Phase 2 exit criteria (default profile): shared phrases/game 14.8 → ≤7, near-duplicate pairs/game 1.98 → ≤0.5.

### Phase 3: Confessionals (4–6 days)

| Step | Change | Target |
| --- | --- | --- |
| 3.1 | Expand every relationship and moment idea in F6 to ≥6 variants (twelve ideas, about 60 lines) | No line heard in >15% of games (now up to 49.6%) |
| 3.2 | Exit interviews by cause: combat by method (blade, blunt, ranged, unarmed, poison), hazard by type (fall, drowning, heat/cold, animal), betrayal by ally, killed by rival, finale runner-up, bloodbath. ≥6 lines each. Raise exit priority for finale, rival and betrayal deaths | F7: scene-specific ≥50%, distinct lines 21 → ≥80, finale exit rate 4% → ≥40% |
| 3.3 | Author `eventIds` confessionals for the top 15 generic scenes in F8 (sabotage ×5, night-noise-on-watch, mutual-watch, bad-directions, wound-*-bandage, knockout-*-recovery, drainage-shaft-fall, travel-warning-*) | Those scenes: generic share 100% → ≤40% |
| 3.4 | Finale reactions: a winner line on the decisive kill and a runner-up exit line. Never leave the final elimination without an interview | F9: final kill interview rate ≥90% |
| 3.5 | Opener diversity: in `selectConfessional`, drop candidate variants whose first two words match any of the last 3 interviews in the run (fall back if empty). Rewrite about 30 "I would…" / "I am…" lines | F12: worst opener share 13.6% → ≤8%, excess same-game "i would"/"i am" uses down ≥70% |

Confessional selection affects only narration, so the digest must stay identical. Verify that `usedSpeakers` does not feed back into assignment.

### Phase 4: Announcer (2–3 days)

| Step | Change | Target |
| --- | --- | --- |
| 4.1 | Expand `arena.ts` to ≥6 lines per biome per stage, and make closure-start word the route differently from closure-warning | F10: plays per distinct wording ≤40; closure near-duplicate pairs → 0 |
| 4.2 | New announcer moments without mechanical effects (rendered as phase headers, or as zero-participant announcement events if the schema is extended): dawn/dusk roll-call of the day's fallen, "final eight" and "final three", finale call, and the bloodbath end. Needs a schema decision: announcements currently must carry a `biomeStatus` effect (`schemas.ts:166`) | F11: announcer present in every phase transition that changes the field |

4.2 changes the event list. If it is implemented as events, it changes the digest and needs an engine version bump; as phase headers, it does not.

### Phase 5: Cross-season memory (2 days)

5.1 Seed each run's `wordingUses`, confessional `usedTexts` and announcer use counts from the previous 3 seasons in `SeasonHistory`, at a lower weight than in-run use. This keeps lore carry-over meaningful without exhausting pools. Older seasons apply only to wording choice, never to scene choice, so the combat-selection path must read in-run counts only.

Target, season-10 familiarity: events 38.8% → ≤25%, confessionals 56.8% → ≤25%, announcer 41% → ≤15%.

### Phase 6: Context continuity (2–3 days)

6.1 Injured-actor variants for the F14 templates: a wound clause or an alternative method ("hauls up one-handed", "limps clear"), selected through a `variantSituations` key tied to markers. Target: 3.4% → ≤0.5%.

6.2 Ambient clause for events in biomes under `weather-warning` / `closure-warning` (4,499 events) to mention the coming hazard. Lowest priority.

## Order and ownership

Phase 0 → 1 → 2.1–2.3 → 3 → 4.1 → 5 → 6 → 2.4 / 4.2 (engine-changing, last). Phases 1, 2.1–2.3, 3 and 4.1 can be split between authors once Phase 0 lands, because they touch separate content files. Rerun the full audit after each phase and append the before/after table to `examples/narrative-repetition-audit/`, matching the earlier variety-audit rounds.

## Outcome (2026-12-15)

All phases are implemented. On a full 3,200-game rerun, all 32 tracked metrics meet their targets. In the 96-game variety audit, every game's mechanics digest is unchanged, so no step changed game outcomes. Unit tests pass 530/530 and browser tests 85/85.

| Finding | Baseline | Now |
| --- | --- | --- |
| F1 "in The Tundra" mid-sentence | 158,950 events | 0 |
| F2 bare item after verb | ~28,000 events | 0 |
| F3 gear case formula repeating in a game | 43.5% of games | 0% |
| F4/F5 families and clauses repeating in a game | 4.6–12.2% each | 0% each |
| Shared 5-word phrases per game (default) | 14.8 | 6.8 |
| Local echoes per game (default / 48 players) | 8.0 / 23.9 | 2.2 / 4.2 |
| Near-duplicate scene pairs per game | 1.98 | 0.3 |
| F6 most familiar confessional line | heard in 49.6% of games | ~10% |
| F7 exit interviews: scene-specific / distinct lines | 0% / 21 | 91% / 190 |
| F9 final kill gets an interview | 13.8% | 100% |
| F8 top-15 scenes answered by generic interviews | 100% | <1% |
| F12 worst confessional opener share | 13.6% | ≤8% |
| F10 announcer plays per distinct line | 249 | 38 |
| Season-10 familiarity: events / confessionals / announcer | 38.8% / 56.8% / 41% | 19.5% / ~5% / 0% |
| F13 daytime words at night | 116 | 0 |
| F14 injury-blind athletic prose | 3.4% | ~0% |

Departures from the plan:

- **2.4 (scene-family cap in the engine): not done.** Its targets were met without it, and it would have changed game balance.
- **4.2 (new announcer moments): done as display-time narration** (`src/narrative/broadcast.ts`, shown in `PhaseReport`, the recap export and the scene image). The moments are the bloodbath summary, dawn/dusk roll-call of the fallen, final eight, final three and the finale call. They are computed from the run record, so saved runs get them too and no schema or engine change was needed.
- **Phase 5 window: the last 9 seasons, not 3** (`NARRATION_SEASONS`). With a 3-season window, season-10 familiarity stayed at 34.5% / 31.5% / 15.8%. Memory feeds wording choice only, never scene choice. It is stored as an optional `RunInput.narration` field so replays stay deterministic.
- **Every finale elimination now gets an interview**, not just the last one (99% of finale eliminations). The draw is still consumed, so the random streams stay aligned.
- **Injury wording uses swaps keyed by raw wording, plus a fallback aside.** It does not use `variantSituations`, so wording counts and combat selection are untouched.

Regression gate: `npm run audit:repetition` (a 10% sample, about 40 seconds) fails if any metric regresses beyond tolerance.
