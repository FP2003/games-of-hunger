# Narrative repetition and context-gap audit

Generated from current source (content 1.55.0). 3,200 complete games, 264,530 events, 49,486 confessionals, 13,503 announcer lines. Reproduce with `node scripts/narrative-repetition-audit.mjs` then `node scripts/narrative-repetition-analyse.mjs`.

Names are normalised to `x` before phrase matching, so repetition across different players counts. "Phrase" = 5 consecutive words (4 for confessionals) with at least half non-glue words, appearing in two events of one game that used **different** authored wordings (exact wording reuse is already measured by the variety audit and is ~0).

## Profiles

| Profile | Games | Events/game | Confessionals/game | Announcer/game | Games with shared phrase | Shared phrases/game | Local echoes/game (≤10 events) | Near-duplicate pairs/game | Confessional phrase repeats/game |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| default | 600 | 83 | 14.9 | 4.5 | 99.2% | 14.8 | 8.00 | 1.98 | 0.18 |
| low-danger | 250 | 91 | 16.0 | 4.8 | 100.0% | 17.6 | 8.28 | 2.23 | 0.25 |
| high-danger | 250 | 65 | 12.4 | 3.2 | 98.8% | 9.8 | 6.68 | 1.52 | 0.14 |
| dramatic | 250 | 82 | 14.4 | 4.5 | 99.2% | 14.3 | 7.40 | 1.91 | 0.14 |
| absurd | 250 | 82 | 14.9 | 4.4 | 99.6% | 15.4 | 8.05 | 1.98 | 0.18 |
| traits | 400 | 83 | 18.5 | 4.4 | 99.5% | 14.2 | 8.01 | 1.87 | 0.24 |
| traits-strong | 200 | 84 | 18.7 | 4.5 | 99.0% | 14.5 | 7.87 | 1.95 | 0.27 |
| personality-off | 150 | 82 | 14.3 | 4.5 | 99.3% | 15.0 | 8.24 | 2.14 | 0.19 |
| small-cast | 200 | 25 | 5.8 | 1.5 | 37.0% | 1.4 | 1.27 | 0.17 | 0.01 |
| large-cast | 250 | 135 | 17.4 | 4.8 | 100.0% | 38.7 | 23.88 | 6.70 | 0.22 |
| campaign | 400 | 83 | 18.3 | 4.4 | 100.0% | 13.9 | 7.63 | 1.72 | 0.26 |

## 1. Event prose: phrases shared across different wordings

These are the formulae a reader notices: the same 5-word phrase inside two different scenes of one game.

| Phrase | Games where it repeats | Total occurrences | Example |
| --- | --- | --- | --- |
| equipment case in place and | 43.5% | 1393 | Joshi opens a sealed equipment case in The Tundra and takes pouch of nightlock berries. |
| x takes a supply case | 38.3% | 1225 | Kowalik takes a supply case holding bow with incendiary arrows from the Center Podium and leaves the scramble. |
| place and leaves the scramble | 38.3% | 1225 | Kowalik takes a supply case holding bow with incendiary arrows from the Center Podium and leaves the scramble. |
| x opens a sealed equipment | 24.2% | 773 | Joshi opens a sealed equipment case in The Tundra and takes pouch of nightlock berries. |
| vial of tracker jacker venom | 15.0% | 480 | Shield throws a vial of tracker jacker venom at AMyriad in The Center Podium. The vial breaks against a barrier, and AMyriad escapes without exposure. |
| a low wall in place | 12.2% | 390 | Shield, Chaos and Rick choose a low wall in The Center Podium with a clear approach. Shield keeps the first watch standing behind it, then quietly exchanges pla |
| x waits until the last | 11.4% | 366 | A concrete divider cuts across the supply yard. Ary waits until the last second, then cuts Tobi's shoulder with a combat axe. Tobi pushes a door shut with his g |
| dies from injuries sustained in | 10.9% | 349 | At a marked checkpoint in The Center Podium, Jokin rushes past Solus as if the checkpoint were unguarded. The surprise collision starts a barehanded fight. Joki |
| a rest stop in place | 9.8% | 312 | Shield goes after Adur beside a rest stop in The Center Podium. Before there is a way out, Siegfried is caught between them. Adur draws the attack away long eno |
| from place weapon rack and | 9.7% | 309 | Ary takes a wooden club from the Center Podium weapon rack and retreats from the scramble. |
| x pulls a sharpened scrap | 9.6% | 308 | At the central supplies, Deaclaw pulls a sharpened scrap from the crate that Jokin is opening. Deaclaw stabs Jokin in the chest, causing death, then flings the  |
| weapon rack x grabs a | 9.5% | 303 | At the Center Podium weapon rack, Emma grabs a hunting knife before backing out of the scramble. |
| x trips the approaching tribute | 9.0% | 288 | Jokin loses footing when Marcos trips the approaching tribute beside the central water cache. Marcos pushes the heavy tank off its stand. It crushes Jokin to de |
| backs away from the scramble | 9.0% | 287 | Solus reaches the Center Podium weapon rack and claims a scythe, then backs away from the scramble. |
| blow to the head kills | 8.1% | 260 | Emma crouches behind a checkpoint barrier in The Swamp and strikes Flurris in the knee with a metal rod. When Flurris falls, a second blow to the head kills him |
| set of spiked brass knuckles | 7.7% | 247 | Ary backs against a barrier in The Center Podium. AMyriad traps the weapon arm there and prises away the set of spiked brass knuckles. AMyriad strikes Ary in th |
| on place rack x takes | 6.6% | 211 | A morningstar is still on the Center Podium rack. Skizzo takes it and retreats. |
| a whip opening a cut | 5.4% | 174 | A concrete divider cuts across the supply yard. Tobi steps out and lashes Ary's side with a whip, opening a cut. Ary makes it behind a crate, hunched over the b |
| with the wooden club tearing | 5.2% | 166 | Ary strikes Rick's side with the wooden club, tearing the skin against a jagged edge at the entrance to a narrow inspection passage in The Center Podium; Rick w |
| club tearing the skin against | 5.2% | 166 | Ary strikes Rick's side with the wooden club, tearing the skin against a jagged edge at the entrance to a narrow inspection passage in The Center Podium; Rick w |
| skin against a jagged edge | 5.2% | 166 | Ary strikes Rick's side with the wooden club, tearing the skin against a jagged edge at the entrance to a narrow inspection passage in The Center Podium; Rick w |
| with the silver competition bow | 4.9% | 157 | A stack of crates blocks the view past the supply rack. Kowalik steps out and shoots AMyriad in the shoulder with the silver competition bow. AMyriad slips arou |
| x fires a crossbow bolt | 4.6% | 147 | Chaos fires a crossbow bolt into Gulliver's shoulder while Gulliver tries to shift a shelter's loose wall slat in The Center Podium; Gulliver tears the slat fre |
| crossbow bolt into x 's | 4.6% | 147 | Chaos fires a crossbow bolt into Gulliver's shoulder while Gulliver tries to shift a shelter's loose wall slat in The Center Podium; Gulliver tears the slat fre |
| with the spiked mace opening | 4.6% | 146 | Marcos sidesteps an apparent trip hazard in The Tundra, exposing the flank as Shield strikes Marcos's side with the spiked mace, opening a cut; Marcos pulls a l |
| with a slingshot stone splitting | 4.6% | 146 | The route narrows beside the Podium steps. Flurris hits Solus's thigh with a slingshot stone, splitting the skin. Solus stumbles around the bend with a hand pre |
| stone splitting the skin x | 4.6% | 146 | The route narrows beside the Podium steps. Flurris hits Solus's thigh with a slingshot stone, splitting the skin. Solus stumbles around the bend with a hand pre |
| in the chest causing death | 4.0% | 129 | Joshi is still reaching for the supply crate's lid when AMyriad pulls a sharpened scrap from within. AMyriad stabs Joshi in the chest, causing death beside the  |
| shoves the heavy tank from | 3.9% | 125 | Suggs trips Solus at the central water cache and shoves the heavy tank from its stand. It lands on Solus, causing fatal injuries. Suggs takes bandage. |
| lands on x causing fatal | 3.9% | 125 | Suggs trips Solus at the central water cache and shoves the heavy tank from its stand. It lands on Solus, causing fatal injuries. Suggs takes bandage. |
| sharpened scrap from the crate | 3.9% | 124 | At the central supply crate, Flurris reaches for the lid alongside Ary. Ary grabs a sharpened scrap from the crate and drives it into Flurris's chest. Flurris d |
| the central water supplies x | 3.7% | 119 | A trip sends Tobi down beside the central water supplies. Deaclaw follows by toppling the heavy tank onto Tobi, causing fatal injuries, then gathers lantern. |
| x 's chest x dies | 3.7% | 119 | Emma catches Deaclaw turning beside a barrier in The Center Podium and wrenches away the silver competition bow. Emma fires a competition arrow into Deaclaw's c |
| inside the central supply crate | 3.7% | 119 | Ary reaches inside the central supply crate as Shield grabs its lid. Ary snatches up a sharpened scrap and stabs Shield in the chest. Shield dies; the scrap sna |
| beside the crate the scrap | 3.7% | 118 | Joshi is still reaching for the supply crate's lid when AMyriad pulls a sharpened scrap from within. AMyriad stabs Joshi in the chest, causing death beside the  |
| iron bar from the central | 3.6% | 116 | Solus pulls an iron bar from the central tool rack and strikes Gulliver in the head. Gulliver dies beside the tools. The bar is too heavy to carry far, so Solus |
| the central tool rack and | 3.6% | 116 | Solus pulls an iron bar from the central tool rack and strikes Gulliver in the head. Gulliver dies beside the tools. The bar is too heavy to carry far, so Solus |
| the drainage shaft in place | 3.5% | 113 | Ary follows a narrow inspection ledge inside the drainage shaft in The Center Podium, hoping it connects to another exit. It ends abruptly around the bend, and  |
| stab to the chest kills | 3.5% | 113 | Skizzo and Shield converge on the same supply crate. A sharpened scrap inside gives Skizzo a moment's advantage: a stab to the chest kills Shield beside the lid |
| cuts x 's shoulder with | 3.5% | 111 | The path turns at the corner of a service shed. AMyriad waits until the last second, then cuts Jokin's shoulder with a short sword. Jokin ducks behind a wall, h |

### Local echoes (same phrase within 10 events)

| Phrase | Echoes | Games | Example pair |
| --- | --- | --- | --- |
| x takes a supply case | 1672 | 1225 | Flurris takes a supply case holding pouch of nightlock berries from the Center Podium and leaves the scramble. ⟶ Kowalik takes a supply case holding bow with incendiary arrows from the Center Podium and leaves the scramb |
| place and leaves the scramble | 1672 | 1225 | Flurris takes a supply case holding pouch of nightlock berries from the Center Podium and leaves the scramble. ⟶ Kowalik takes a supply case holding bow with incendiary arrows from the Center Podium and leaves the scramb |
| equipment case in place and | 857 | 690 | Shield opens a sealed equipment case in The Center Podium and takes vial of tracker jacker venom. ⟶ Adur opens a sealed equipment case in The Forest and takes weighted net. |
| from place weapon rack and | 367 | 309 | Rick takes a spiked mace from the Center Podium weapon rack and retreats from the scramble. ⟶ Ary takes a wooden club from the Center Podium weapon rack and retreats from the scramble. |
| weapon rack x grabs a | 347 | 303 | At the Center Podium weapon rack, Siegfried grabs a sickle before backing out of the scramble. ⟶ At the Center Podium weapon rack, Emma grabs a hunting knife before backing out of the scramble. |
| x opens a sealed equipment | 347 | 315 | Shield opens a sealed equipment case in The Center Podium and takes vial of tracker jacker venom. ⟶ Adur opens a sealed equipment case in The Forest and takes weighted net. |
| x pulls a sharpened scrap | 327 | 299 | Solus pulls a sharpened scrap from the central supply crate and stabs Rick in the chest as they reach for the same lid. Rick collapses and dies beside the crate; the scrap is left in the wound and Solus claims fire start |
| backs away from the scramble | 326 | 287 | Akesel reaches the Center Podium weapon rack and claims a sickle, then backs away from the scramble. ⟶ Solus reaches the Center Podium weapon rack and claims a scythe, then backs away from the scramble. |
| x trips the approaching tribute | 311 | 283 | The water cache leaves Joshi beside a heavy tank when Skizzo trips the approaching tribute. Skizzo topples the tank onto Joshi, killing Joshi, then claims camp supply. ⟶ Jokin loses footing when Marcos trips the approach |
| on place rack x takes | 242 | 211 | A broadsword is still on the Center Podium rack. Akesel takes it and retreats. ⟶ A morningstar is still on the Center Podium rack. Skizzo takes it and retreats. |
| x waits until the last | 143 | 136 | A concrete divider cuts across the supply yard. Suggs waits until the last second, then slashes Siegfried's shoulder with a sickle. Siegfried ducks behind a wall, holding his injured arm close. ⟶ The route narrows beside |
| dies from injuries sustained in | 136 | 128 | Shield goes after Adur beside a rest stop in The Center Podium. Before there is a way out, Siegfried is caught between them. Adur draws the attack away long enough for Siegfried to get clear, but dies from injuries susta |
| a low wall in place | 130 | 115 | Akesel notices the shadow of the bow and arrows across a low wall in The Center Podium before Joshi releases an arrow toward Akesel; a quick backward step leaves Akesel untouched. ⟶ Akesel points Deaclaw toward the prote |
| blow to the head kills | 124 | 123 | Luvy reaches the tools as Shield frees an iron bar from the rack. The blow to the head kills Luvy. The bar bends in Shield’s grip and is thrown aside; Shield carries off camp supply. ⟶ Jokin wrenches an iron bar out of t |
| in the chest causing death | 122 | 122 | At the central supplies, Deaclaw pulls a sharpened scrap from the crate that Jokin is opening. Deaclaw stabs Jokin in the chest, causing death, then flings the useless scrap aside and claims lantern. ⟶ Joshi is still rea |
| shoves the heavy tank from | 122 | 122 | Akesel trips Hiro beside the central water cache, then shoves the heavy tank from its stand. It lands on Hiro, causing fatal injuries; Akesel leaves with lantern. ⟶ Suggs trips Solus at the central water cache and shoves |
| lands on x causing fatal | 122 | 122 | Akesel trips Hiro beside the central water cache, then shoves the heavy tank from its stand. It lands on Hiro, causing fatal injuries; Akesel leaves with lantern. ⟶ Suggs trips Solus at the central water cache and shoves |
| a rest stop in place | 120 | 113 | At a rest stop in The Center Podium, Solus says that the lantern is drawing people toward them and threatens to take it. Suggs puts the lantern down and backs away into the dark. No one is hurt. ⟶ Shield goes after Adur  |
| sharpened scrap from the crate | 119 | 119 | At the central supplies, Rick pulls a sharpened scrap from the crate that Fauna is opening. Rick stabs Fauna in the chest, causing death, then flings the useless scrap aside and claims lantern. ⟶ At the central supply cr |
| vial of tracker jacker venom | 118 | 111 | Gulliver throws a vial of tracker jacker venom at Solus in The Center Podium. The vial breaks against a barrier, and Solus escapes without exposure. ⟶ Marcos opens a sealed equipment case in The Mountains and takes vial  |

### Sentence openers

Share of non-announcer events beginning with the same two words (names → x). Mean worst opener share per game: 5.9% (p90 8.1%).

| Opener | Occurrences | Share of events | Worst share in one game |
| --- | --- | --- | --- |
| x and | 10635 | 4.2% | 19.0% |
| x takes | 9031 | 3.6% | 16.7% |
| at a | 7299 | 2.9% | 18.2% |
| x reaches | 6396 | 2.5% | 13.3% |
| x tries | 5439 | 2.2% | 16.7% |
| x crosses | 5403 | 2.2% | 11.1% |
| x opens | 4859 | 1.9% | 16.0% |
| x x | 3936 | 1.6% | 7.2% |
| in place | 3928 | 1.6% | 10.3% |
| x finds | 3849 | 1.5% | 11.1% |
| x spots | 3547 | 1.4% | 12.5% |
| at the | 3031 | 1.2% | 15.4% |
| x follows | 2841 | 1.1% | 12.5% |
| the path | 2840 | 1.1% | 7.7% |
| at place | 2623 | 1.0% | 9.1% |

### Near-duplicate scenes (different wording, ≥50% content-word overlap)

| Template pair | Pairs | Games | Example A | Example B |
| --- | --- | --- | --- | --- |
| gear-coil-wire-opening ~ gear-incendiary-bow-opening | 124 | 3.9% | Marcos takes a supply case holding coil of conductive wire from the Center Podium and leaves the scramble. | Emma takes a supply case holding bow with incendiary arrows from the Center Podium and leaves the scramble. |
| gear-coil-wire-opening ~ gear-tracker-jacker-venom-opening | 123 | 3.8% | Fauna takes a supply case holding vial of tracker jacker venom from the Center Podium and leaves the scramble. | AMyriad takes a supply case holding coil of conductive wire from the Center Podium and leaves the scramble. |
| gear-incendiary-bow-opening ~ gear-tracker-jacker-venom-opening | 121 | 3.8% | Skizzo takes a supply case holding vial of tracker jacker venom from the Center Podium and leaves the scramble. | Hiro takes a supply case holding bow with incendiary arrows from the Center Podium and leaves the scramble. |
| gear-blowgun-opening ~ gear-incendiary-bow-opening | 120 | 3.8% | Kowalik takes a supply case holding blowgun and poison darts from the Center Podium and leaves the scramble. | Deaclaw takes a supply case holding bow with incendiary arrows from the Center Podium and leaves the scramble. |
| arena-swamp-closure-start ~ arena-swamp-closure-warning | 119 | 3.7% | Announcer: “Last crossing before the swamp sluices open tonight. Take the raised causeway to the Center Podium.” | Announcer: “The swamp sluices are open. Take the raised causeway to the Center Podium now.” |
| gear-tracker-jacker-venom-opening ~ gear-weighted-net-opening | 114 | 3.6% | Gulliver takes a supply case holding vial of tracker jacker venom from the Center Podium and leaves the scramble. | Marcos takes a supply case holding weighted net from the Center Podium and leaves the scramble. |
| gear-blowgun-opening ~ gear-tracker-jacker-venom-opening | 109 | 3.4% | AMyriad takes a supply case holding blowgun and poison darts from the Center Podium and leaves the scramble. | Siegfried takes a supply case holding vial of tracker jacker venom from the Center Podium and leaves the scramble. |
| gear-coil-wire-opening ~ gear-weighted-net-opening | 107 | 3.3% | Chaos takes a supply case holding coil of conductive wire from the Center Podium and leaves the scramble. | Marcos takes a supply case holding weighted net from the Center Podium and leaves the scramble. |
| gear-blowgun-opening ~ gear-weighted-net-opening | 105 | 3.3% | Siegfried takes a supply case holding weighted net from the Center Podium and leaves the scramble. | Suggs takes a supply case holding blowgun and poison darts from the Center Podium and leaves the scramble. |
| gear-coil-wire-opening ~ gear-nightlock-opening | 104 | 3.3% | Marcos takes a supply case holding coil of conductive wire from the Center Podium and leaves the scramble. | Luvy takes a supply case holding pouch of nightlock berries from the Center Podium and leaves the scramble. |
| gear-nightlock-opening ~ gear-weighted-net-opening | 102 | 3.2% | Deaclaw takes a supply case holding pouch of nightlock berries from the Center Podium and leaves the scramble. | Kowalik takes a supply case holding weighted net from the Center Podium and leaves the scramble. |
| gear-blowgun-opening ~ gear-coil-wire-opening | 100 | 3.1% | Fauna takes a supply case holding blowgun and poison darts from the Center Podium and leaves the scramble. | Jokin takes a supply case holding coil of conductive wire from the Center Podium and leaves the scramble. |
| gear-nightlock-opening ~ gear-tracker-jacker-venom-opening | 98 | 3.1% | Joshi takes a supply case holding pouch of nightlock berries from the Center Podium and leaves the scramble. | Siegfried takes a supply case holding vial of tracker jacker venom from the Center Podium and leaves the scramble. |
| gear-coil-wire-opening ~ gear-electric-baton-opening | 97 | 3.0% | Rick takes a supply case holding electric baton from the Center Podium and leaves the scramble. | Chaos takes a supply case holding coil of conductive wire from the Center Podium and leaves the scramble. |
| gear-tracker-jacker-venom-find ~ gear-tracker-jacker-venom-opening | 99 | 3.0% | Shadz takes a supply case holding vial of tracker jacker venom from the Center Podium and leaves the scramble. | Shield opens a sealed equipment case in The Center Podium and takes vial of tracker jacker venom. |
| gear-incendiary-bow-opening ~ gear-nightlock-opening | 95 | 3.0% | Flurris takes a supply case holding pouch of nightlock berries from the Center Podium and leaves the scramble. | Kowalik takes a supply case holding bow with incendiary arrows from the Center Podium and leaves the scramble. |
| gear-electric-baton-opening ~ gear-tracker-jacker-venom-opening | 95 | 3.0% | Flurris takes a supply case holding electric baton from the Center Podium and leaves the scramble. | Gulliver takes a supply case holding vial of tracker jacker venom from the Center Podium and leaves the scramble. |
| gear-blowgun-opening ~ gear-electric-baton-opening | 95 | 3.0% | Akesel takes a supply case holding blowgun and poison darts from the Center Podium and leaves the scramble. | Marcos takes a supply case holding electric baton from the Center Podium and leaves the scramble. |
| gear-incendiary-bow-opening ~ gear-weighted-net-opening | 95 | 3.0% | Kowalik takes a supply case holding weighted net from the Center Podium and leaves the scramble. | Skizzo takes a supply case holding bow with incendiary arrows from the Center Podium and leaves the scramble. |
| gear-electric-baton-opening ~ gear-weighted-net-opening | 94 | 2.9% | Solus takes a supply case holding electric baton from the Center Podium and leaves the scramble. | Kowalik takes a supply case holding weighted net from the Center Podium and leaves the scramble. |
| gear-electric-baton-opening ~ gear-incendiary-bow-opening | 94 | 2.9% | Shield takes a supply case holding bow with incendiary arrows from the Center Podium and leaves the scramble. | Luvy takes a supply case holding electric baton from the Center Podium and leaves the scramble. |
| gear-electric-baton-opening ~ gear-nightlock-opening | 88 | 2.8% | Solus takes a supply case holding electric baton from the Center Podium and leaves the scramble. | Deaclaw takes a supply case holding pouch of nightlock berries from the Center Podium and leaves the scramble. |
| gear-blowgun-opening ~ gear-nightlock-opening | 88 | 2.8% | AMyriad takes a supply case holding blowgun and poison darts from the Center Podium and leaves the scramble. | Joshi takes a supply case holding pouch of nightlock berries from the Center Podium and leaves the scramble. |
| travel-roam-2-ruins ~ travel-roam-ruins | 71 | 2.2% | An exit arrow under a hinged sign guides Jokin and Suggs through the podium delivery gate into The Mountains. | An exit arrow under a hinged sign guides AMyriad through the podium delivery gate into The Mountains. |
| gear-incendiary-bow-find ~ gear-nightlock-find | 72 | 2.2% | Adur opens a sealed equipment case in The Mountains and takes pouch of nightlock berries. | Hiro opens a sealed equipment case in The Center Podium and takes bow with incendiary arrows. |

## 2. Announcer

| Stage | Lines played | Distinct wordings used | Lines per distinct wording | Within-game repeats |
| --- | --- | --- | --- | --- |
| closure-warning | 2491 | 10 | 249 | 0 |
| closure-start | 2370 | 10 | 237 | 0 |
| close | 2370 | 10 | 237 | 0 |
| weather-warning | 2095 | 11 | 190 | 0 |
| weather-start | 2091 | 15 | 139 | 0 |
| weather-end | 2086 | 15 | 139 | 0 |

Most familiar announcer lines across games:

| Line | Games heard | Repeated within a game |
| --- | --- | --- |
| Announcer: “The swamp will flood for good tonight. Take the raised causeway to the Center Podium before dark.” | 8.4% | 0 |
| Announcer: “A controlled burn closes the forest for good at nightfall. Marked exits lead to the Center Podium.” | 8.3% | 0 |
| Announcer: “Last call for the forest before tonight’s controlled burn. Take a marked exit to the Center Podium.” | 8.0% | 0 |
| Announcer: “Fatal cold closes the tundra for good tonight. Follow the trail poles to the Center Podium before dark.” | 8.0% | 0 |
| Announcer: “The swamp is closed for good. We’ve lost the low camera.” | 8.0% | 0 |
| Announcer: “Last crossing before the swamp sluices open tonight. Take the raised causeway to the Center Podium.” | 7.9% | 0 |
| Announcer: “Fire is spreading under the forest canopy. Take a marked exit to the Center Podium now.” | 7.9% | 0 |
| Announcer: “The forest is closed for the rest of the games.” | 7.9% | 0 |
| Announcer: “The cold is already freezing the tundra shelter doors. Follow the guide lights to the Center Podium.” | 7.9% | 0 |
| Announcer: “Floodwater is covering the lower swamp paths. Get onto the raised causeway and head to the Center Podium.” | 7.8% | 0 |
| Announcer: “Rockfall will seal the mountain passes tonight. Take the marked descent to the Center Podium before dark.” | 7.8% | 0 |
| Announcer: “The forest is closed for good. The wide shot will do.” | 7.8% | 0 |
| Announcer: “The forest burn has started. Follow the boundary lamps to the Center Podium before smoke hides them.” | 7.7% | 0 |
| Announcer: “The swamp sluices are open. Take the raised causeway to the Center Podium now.” | 7.7% | 0 |
| Announcer: “Desert cooling is off and temperatures are climbing. Take the service road to the Center Podium now.” | 7.7% | 0 |

## 3. Confessionals

49,486 confessionals (18.7% of events). 81/92 confessional templates were used at least once. Exact (name-normalised) repeats within a game: 0. Mean worst-opener share per game: 13.6%.

### Openers

| Opener | Occurrences | Share | Excess uses within games |
| --- | --- | --- | --- |
| i would | 3943 | 8.0% | 1654 |
| i am | 3645 | 7.4% | 1393 |
| i need | 2196 | 4.4% | 395 |
| i had | 1868 | 3.8% | 142 |
| i do | 1856 | 3.8% | 231 |
| i keep | 1850 | 3.7% | 409 |
| i killed | 1570 | 3.2% | 0 |
| it was | 1559 | 3.2% | 0 |
| you are | 1508 | 3.0% | 0 |
| i got | 1489 | 3.0% | 0 |
| i misjudged | 1481 | 3.0% | 0 |
| x got | 1425 | 2.9% | 0 |
| x needed | 1327 | 2.7% | 0 |
| there is | 1254 | 2.5% | 221 |
| i have | 1156 | 2.3% | 166 |

### Phrases repeated across different confessional lines in one game

| Phrase | Games where it repeats | Occurrences | Example |
| --- | --- | --- | --- |
| i can think about | 4.3% | 142 | I need some distance from Joshi before I can think about anything else. |
| i would like to | 3.6% | 118 | I would like to tell you I was calm. I was trying very hard to get out of there. |
| i do not know | 2.2% | 71 | I do not know Fauna that well. I could help, so I did. |
| i am not going | 2.2% | 71 | Shield mattered to me. I am not going to pretend otherwise now. |
| i am trying to | 0.8% | 25 | I am trying to accept the help without immediately turning it into a debt. |
| how i feel about | 0.5% | 15 | There is no doubt in my mind about how I feel about them. |
| i have no idea | 0.3% | 9 | I hope that bought us a little breathing room. I have no idea what the exchange rate is. |
| the way forward is | 0.1% | 4 | I am fairly sure the way forward is somewhere in front of me. |
| deciding what to do | 0.0% | 1 | Remembering what happened was easier than deciding what to do about it. |
| i would prefer a | 0.0% | 1 | I would prefer a shorter interview about that. |
| i know exactly how | 0.0% | 1 | I know exactly how this goes, and I still hate every damn second of it. |
| i would rather not | 0.0% | 1 | I would rather not examine the margins too closely. |

### Most familiar lines across games

| Line | Games heard |
| --- | --- |
| I had no problem with {other.name}. We still ended up here. | 49.6% |
| I killed {other.name}. I do not have an explanation that makes it sound any better. | 49.1% |
| It was nothing personal with {other.name}. I know that probably means very little now. | 48.7% |
| You are asking about {other.name}, and I keep trying to answer a different question. | 47.1% |
| I got away from {other.name}. I do not want to find out whether I could do that twice. | 46.5% |
| I misjudged {other.name}. That is going to affect what I do next. | 46.3% |
| {other.name} got away. I am not going to tell you that was the plan. | 44.5% |
| I need some distance from {other.name} before I can think about anything else. | 44.4% |
| I do not know {other.name} that well. I could help, so I did. | 42.9% |
| {other.name} needed help. I did not think much further than that. | 41.5% |
| I am glad {other.name} was there. I could have had a much worse day. | 33.0% |
| {other.name} helped me when walking away would have been easier. I appreciate that. | 31.5% |
| I wanted {other.name} gone. Saying it afterward feels different. | 21.8% |
| I was angry with {other.name}. I am still trying to work out how I feel about this. | 20.0% |
| I did not realise how close that was until I was clear of it. | 19.2% |
| I would like to tell you I was calm. I was trying very hard to get out of there. | 18.4% |
| I keep thinking of a completely useless thing I meant to say. | 14.7% |
| I did have a plan for the rest of the day. It was not a particularly good one. | 14.4% |
| If you are editing this, please keep the part where I tried. | 14.2% |
| There were ordinary moments in there too. I hope somebody remembers those. | 13.7% |
| I would prefer to choose my own last sentence. Give me a second. | 13.6% |
| It is strange how quickly all those urgent plans stop needing me. | 12.8% |
| I keep catching myself saving small complaints for someone who is not here. | 11.8% |
| I have developed very strong opinions about where to sit down. | 11.7% |
| I am doing practical things because they give my hands somewhere to put the worry. | 11.4% |

### Ideas that recur in one game

| Idea | Games used | Games where it repeats |
| --- | --- | --- |
| kill-neutral | 3147 | 0 |
| interview-open-2 | 2904 | 0 |
| failed-attack | 2906 | 0 |
| kill-accountability | 3078 | 0 |
| interview-relationship-exit | 2663 | 0 |
| death-aftermath | 2565 | 0 |
| interview-open-6 | 2674 | 0 |
| interview-relationship-surviving | 2152 | 0 |
| interview-open-1 | 2155 | 0 |
| interview-relationship-friendly | 454 | 0 |
| interview-quiet | 2100 | 0 |
| help-received | 2064 | 0 |
| help-neutral | 2700 | 0 |
| escaped-attack | 2909 | 0 |
| kill-rival | 1340 | 0 |

## 4. Interview context gaps

High-traffic scenes whose interviews are answered only by generic lines (no confessional template with `eventIds` for that scene):

| Event template | Category | Occurrences | Confessionals | Generic share | Scene-specific templates |
| --- | --- | --- | --- | --- | --- |
| sabotage-false-cache-lead | social | 2717 | 665 | 100.0% | 0 |
| sabotage-locked-out | social | 2657 | 621 | 100.0% | 0 |
| night-noise-on-watch | survival | 2247 | 491 | 100.0% | 0 |
| ruins-life-1 | survival | 1445 | 340 | 100.0% | 0 |
| night-prepare-ruins | survival | 1296 | 289 | 100.0% | 0 |
| travel-roam-ruins | survival | 2304 | 282 | 100.0% | 0 |
| bad-directions | social | 1091 | 280 | 100.0% | 0 |
| mutual-watch | social | 1011 | 274 | 100.0% | 0 |
| sabotage-ruined-blanket | social | 1035 | 248 | 100.0% | 0 |
| travel-roam-2-ruins | survival | 1693 | 243 | 100.0% | 0 |
| knockout-abandoned-recovery | survival | 1113 | 229 | 100.0% | 0 |
| drainage-shaft-fall | hazard | 1349 | 223 | 100.0% | 0 |
| wound-thigh-bandage | survival | 1000 | 213 | 100.0% | 0 |
| knockout-hidden-recovery | survival | 891 | 195 | 100.0% | 0 |
| wound-shoulder-bandage | survival | 919 | 189 | 100.0% | 0 |
| travel-warning-forest | survival | 965 | 177 | 100.0% | 0 |
| sabotage-dumped-rope | social | 704 | 171 | 100.0% | 0 |
| travel-warning-mountains | survival | 889 | 168 | 100.0% | 0 |
| travel-warning-swamp | survival | 894 | 167 | 100.0% | 0 |
| wound-side-bandage | survival | 840 | 166 | 100.0% | 0 |
| ruins-hazard-2 | hazard | 1045 | 165 | 100.0% | 0 |
| travel-warning-tundra | survival | 916 | 165 | 100.0% | 0 |
| travel-warning-desert | survival | 832 | 161 | 100.0% | 0 |
| ruins-hazard-1 | hazard | 1049 | 157 | 100.0% | 0 |
| sabotage-spoiled-rations | social | 659 | 153 | 100.0% | 0 |
| knockout-restrained-recovery | survival | 647 | 144 | 100.0% | 0 |
| gear-coil-wire-opening | opening | 644 | 126 | 100.0% | 0 |
| ruins-life-8 | survival | 505 | 121 | 100.0% | 0 |
| sabotage-revenge-false-watch | social | 380 | 117 | 100.0% | 0 |
| weapon-bow-opening | opening | 606 | 111 | 100.0% | 0 |

High-stakes scenes (elimination, betrayal, theft, revenge) that most often get **no** interview:

| Event template | High-stakes occurrences | Without interview |
| --- | --- | --- |
| weapon-dagger-final-converge-1 | 35 | 97.1% |
| weapon-spear-final-converge-1 | 38 | 94.7% |
| weapon-scythe-final-converge-1 | 37 | 94.6% |
| weapon-broadsword-final-converge-1 | 36 | 94.4% |
| final-converge-forest-tundra | 36 | 94.4% |
| weapon-bow-final-converge-2 | 33 | 93.9% |
| weapon-capitol-bow-final-converge-1 | 47 | 93.6% |
| weapon-bow-final-converge-0 | 62 | 93.5% |
| weapon-slingshot-final-converge-0 | 43 | 93.0% |
| weapon-whip-final-converge-0 | 50 | 92.0% |
| weapon-machete-final-converge-1 | 36 | 91.7% |
| final-converge-mountains-forest | 36 | 91.7% |
| weapon-scythe-final-converge-0 | 42 | 90.5% |
| weapon-throwing-knives-final-converge-1 | 41 | 90.2% |
| final-converge-tundra-mountains | 51 | 90.2% |
| final-converge-mountains-ruins | 209 | 90.0% |
| final-converge-tundra-ruins | 208 | 89.9% |
| weapon-crossbow-final-converge-0 | 49 | 89.8% |
| boardwalk-plank-collapse | 145 | 89.0% |
| weapon-club-final-converge-1 | 36 | 88.9% |

Exit interviews by cause of death:

| Cause | Exit interviews | Scene-specific | Distinct lines | Most used line share |
| --- | --- | --- | --- | --- |
| combat | 4054 | 0.0% | 21 | 8.8% |
| hazard | 1283 | 0.0% | 21 | 9.4% |

## 5. Scenario context gaps in event prose

### Weather

Of 153 non-announcer events that happen inside a biome under active weather or evacuation, 39.9% mention weather at all (baseline in open biomes: 1.1%). The rest read as if the storm/heat/blizzard were not happening:

| Key | Count | Example |
| --- | --- | --- |
| forest\|arena-forest-escape | 26 | The forest fire drives Emma along the exit trail into The Center Podium. |
| mountains\|arena-mountains-escape | 24 | Following the boundary markers, Tobi reaches The Center Podium ahead of the mountain rockfall. |
| tundra\|arena-tundra-escape | 17 | Kowalik takes the marked escape route from the tundra freeze into The Center Podium. |
| forest\|arena-forest-casualty | 6 | Skizzo doubles back through the forest looking for a gap in the fire. Smoke fills the narrow trail, and Skizzo collapses before reaching the exit, dying from smoke inhalation. |
| mountains\|arena-mountains-casualty | 4 | AMyriad reaches a mountain switchback just as the rockfall crosses the path. A falling slab knocks him into the ravine; the fall is fatal. The exit remains below, beyond reach. |
| swamp\|desert-life-2 | 3 | Flurris slips past a breach in a low retaining wall into The Swamp. |
| desert\|unarmed-attacker-withdraws | 2 | Chaos starts a fight at a boundary marker. Kowalik gets clear with a bleeding cut on the shoulder and stands their ground. Chaos abandons the fight and crosses into The Desert. |
| forest\|ruins-life-2 | 2 | Adur crosses through a turnstile wedged open with rubble into The Forest. |
| tundra\|swamp-life-2 | 1 | Skizzo detours past a bank reinforced with woven branches into The Tundra. |
| tundra\|ruins-life-2 | 1 | Waiting for a podium camera to turn away, Gulliver then crosses the exposed exit apron into The Tundra. |
| swamp\|tundra-life-2 | 1 | Emma squeezes past a line of orange poles above the drifts and reaches The Swamp. |
| tundra\|unarmed-attacker-withdraws | 1 | Ary starts a fight at a boundary marker. Rick gets clear with a bleeding cut on the shoulder and stands their ground. Ary abandons the fight and crosses into The Tundra. |
| swamp\|mountains-life-2 | 1 | Tobi takes a dip behind a pile of stones into The Swamp. |
| forest\|tundra-life-2 | 1 | Guest27 detours past a row of exposed dark stones into The Forest. |
| mountains\|ruins-life-2 | 1 | Waiting for a podium camera to turn away, Shadz then crosses the exposed exit apron into The Mountains. |
| swamp\|unarmed-attacker-withdraws | 1 | Flurris starts a fight at a boundary marker. Joshi gets clear with a bleeding cut on the shoulder and stands their ground. Flurris abandons the fight and crosses into The Swamp. |

### Time of day

Night events using daytime words (185 of 87,240):

| Key | Count | Example |
| --- | --- | --- |
| desert-hazard-1 | 116 | Tobi walks across the desert through the midday heat, searching for a water checkpoint. Disoriented, Tobi circles the same dune until collapsing. Heatstroke proves fatal before shelter is found. |
| encounter-night-rope-contest | 40 | Before dawn in The Center Podium, Skizzo is coiling the rescue rope when Deaclaw tries to take it. The fight leaves Skizzo fatally injured. Deaclaw leaves with the rope. |
| blanket-shared-night | 29 | Beneath a supply shelter in The Center Podium, Gulliver comes upon Siegfried shivering. Sharing his camp supply, they sit back to back and watch opposite approaches until dawn. |

Day events using night words (0 of 105,352):

| Key | Count | Example |
| --- | --- | --- |

### Terrain from another biome (non-travel scenes)

| Key | Count | Example |
| --- | --- | --- |
| swamp←tundra\|swamp-life-1 | 26 | Kowalik leans against an old piling and waits for a cloud of tiny insects to drift away from the raised path. |

### Injury continuity

57,057 events involve a player already bleeding or sprained; 3.4% describe sprinting/leaping/climbing with no reference to the injury.

| Key | Count | Example |
| --- | --- | --- |
| ruins-hazard-escape | 100 | [bleeding-side] Kowalik feels a ruined balcony shift underfoot and climbs through the nearest window before the outer edge falls away. |
| sabotage-dumped-rope | 83 | [bleeding-thigh] Fauna leaves a coil of rope beside Shadz in The Center Podium. From the path, Fauna sees Shadz throw it onto a lower ledge. Retrieving it would mean a long climb, so Fauna leaves it b |
| mountains-wolves-escape | 74 | [bleeding-side] The lower path in The Mountains fills with wolves. Suggs scrambles up a steep shelf and waits safely above the pack before climbing down. |
| arena-contest-1 | 72 | [bleeding-thigh] Deaclaw tries to climb a steep cut bank in The Center Podium rather than face Emma. Emma stamps on the reaching fingers; the fall onto the hard footing below kills Deaclaw. |
| knockout-hidden-anonymous | 71 | [bleeding-side] Someone jumps Gulliver near a set of steps in The Desert. Gulliver blacks out before recognizing them. The attacker leaves him hidden beneath the steps. |
| forest-boar-escape | 68 | [bleeding-side] In The Forest, Ary steps too close to a boar in the undergrowth. A quick climb onto a fallen tree keeps the tusks out of reach until it moves on. |
| knockout-hidden-recovery | 62 | [bleeding-shoulder] The first thing Jokin sees after waking in The Center Podium is the underside of a structure. Jokin waits until the dizziness eases, then climbs out into the open. |
| arena-contest-4 | 61 | [bleeding-shoulder] Suggs tries to cut off Joshi by climbing a loose rubble heap in The Desert. Joshi rushes its base and pushes Suggs backward into a deep excavation; the fall is fatal. |
| ruins-contest-2 | 57 | [bleeding-thigh] Deaclaw climbs onto a low broadcast platform in The Center Podium to see past Chaos. Chaos kicks the reaching hands away, and the backward fall onto a jagged anchor bolt kills him. |
| drainage-shaft-fall | 56 | [bleeding-thigh] Luvy tries to jump the drainage shaft in The Center Podium instead of circling it. The far edge crumbles under the landing foot, and Luvy falls to death inside the shaft. |
| swamp-hazard-2 | 55 | [bleeding-thigh] Suggs follows a reed channel into deep swamp mud. Each attempt to climb out sinks her farther, until the water closes overhead. Suggs drowns. |
| ruins-contest-1 | 50 | [bleeding-thigh,bleeding-side] Rick tries to climb a ticket booth in The Center Podium to get above Solus. Solus catches a heel and pulls; the fall onto the booth's concrete base kills Rick. |
| final-beacon-5 | 47 | [bleeding-side,bleeding-shoulder] A climb in The Forest is timed by lights running up the wall. Fauna takes a lower exit when the lights stall. Suggs stays on the wall as its rungs retract and dies in |
| final-beacon-6 | 42 | [bleeding-shoulder] AMyriad and Gulliver circle a sunken rest area in The Mountains, each trying to force the other down into it. AMyriad jumps in first, catches Gulliver's trailing leg from below, an |
| ruins-trap-escape | 42 | [bleeding-knee] Luvy knocks a support from a ruined balcony, but Marcos grips a window frame and climbs into the building before the floor falls. |

### Dead players named in prose (outside callbacks)

| Key | Count | Example |
| --- | --- | --- |

### "Last/final N" wording that does not match the living count

| Key | Count | Example |
| --- | --- | --- |

### Capitalised "The" in biome names mid-sentence

158,950 events render e.g. "in The Tundra" because `{biome}` inserts the display name verbatim.

| Key | Count | Example |
| --- | --- | --- |
| arena-contest-N | 11135 | Emma feints toward the closing gate in The Center Podium, then catches Gulliver's ankle with an outstretched foot. Gulliver trips beneath the gate. Emma rolls away as it falls, killing Gulliver. |
| ruins-contest-N | 4031 | Jokin tries to circle Adur across a row of ruined seats in The Center Podium. Adur sweeps the legs from the far aisle, and Jokin falls onto a broken seat mounting with fatal results. |
| opening-route-N | 3582 | Marcos and Rick find an exit together and head into The Forest. |
| final-beacon-N | 2801 | At the old relay course in The Center Podium, a padded marker rolls loose between Tobi and Ary. Each takes an end and tries to hold the lane. Tobi dislodges the marker from the track, and the struggle |
| sabotage-false-cache-lead | 2717 | In The Center Podium, Adur sends Tobi to look for supplies at a painted marker. There is no cache. When Tobi returns empty-handed, Adur admits making up the whole lead to get some time alone. |
| sabotage-locked-out | 2657 | Luvy steps outside a shelter in The Swamp to check the approach. Marcos slides the door shut behind him. After hearing Marcos claim the shelter for him, Luvy finds cover nearby. |
| travel-roam-ruins | 2304 | Deaclaw follows the old power-relay corridor below the stand and comes out in The Desert. |
| night-noise-on-watch | 2247 | In The Forest, Rick watches a moth repeatedly strike a camera housing. Following its tiny circuit makes it harder to keep track of the surrounding dark. |
| knockout-abandoned | 1777 | Gulliver and AMyriad fight in The Center Podium after crossing paths. AMyriad blacks out during the struggle. Gulliver hears movement nearby and takes off. |
| supply-bag-feint | 1755 | Chaos tries to pin AMyriad's sleeve in a folding bench in The Desert. AMyriad slips an arm free before the hinge closes and abandons the bench to the attacker. |

### Item names inserted without an article

Words preceding `{item}` in raw wordings. Item names are bare ("bandage", "camp supply"), so `takes {item}` reads "takes bandage".

| Key | Count | Example |
| --- | --- | --- |
| takes | 5660 | Joshi sends Solus sprawling beside the water cache with a trip. Before Solus can rise, Joshi forces the heavy tank onto the fallen tribute. Solus dies; Joshi takes camp supply. |
| with | 5076 | Beside the opening scramble for tools, Kowalik tears an iron bar from its rack. Kowalik kills Flurris with a blow to the head, leaves the bar on the ground, and goes with camp supply. |
| claims | 4518 | Tobi slips beneath the fight for the central supplies and claims rations. |
| collects | 1807 | Gulliver reaches for the supply crate alongside Adur. Pulling a sharpened scrap from within, Adur delivers a fatal chest wound, then drops the bent scrap beside the body and collects lantern. |
| gathers | 1711 | A heavy tank stands over Siegfried after Akesel trips the approaching tribute at the water cache. Akesel tips it from the stand, fatally crushing Siegfried, then gathers water flask. |
| finds | 1639 | Solus finds bow and arrows in a long padded tube in The Center Podium. |
| grabs | 894 | Kowalik grabs camp supply, already planning for the first cold night. |
| chooses | 842 | Fauna chooses rescue rope over a dramatic entrance. Sensible television. |
| secures | 832 | Akesel secures water flask while louder contestants argue about strategy. |
| rescues | 803 | Tobi rescues lantern from a toppled supply crate. |
| carrying | 597 | Akesel wins the struggle at the supply crate by taking the sharpened scrap inside. A stab to the chest kills Deaclaw, and the scrap stays lodged in the body. Akesel leaves the crate carrying rations. |
| off | 592 | Skizzo reaches the tools as Joshi frees an iron bar from the rack. The blow to the head kills Skizzo. The bar bends in Joshi’s grip and is thrown aside; Joshi carries off rations. |
| only | 571 | A sharpened scrap lies inside the central supply crate. Adur grabs it as Suggs reaches for the lid and stabs Suggs in the chest. The wound is fatal. The scrap splinters in the struggle, and Adur walks |
| claim | 563 | The heavy tank above the water cache tips under Skizzo's shove. Akesel, tripped by Skizzo moments before, cannot get clear. The tank lands with fatal force, leaving Skizzo to claim lantern. |
| find | 504 | Solus follows a sponsor beacon in The Center Podium and opens the delivered case to find fire starter. |

## 6. Callbacks appended to events

| Callback | Occurrences | Games | Example |
| --- | --- | --- | --- |
| death-site-callback | 793 | 20.8% | oardwalk channel and drives Ary into the gap. The current carries him beneath the decking to drown. At the channel beneath the boardwalk, Ary has met an end at the very spot where Skizzo died earlier. |
| past-season-callback | 706 | 10.7% |  Jokin shuts the door in his face and refuses to open it. Marcos spends the rest of the stop under an overhang. Marcos once finished a season as the last survivor. There is a long way to go this time. |
| grudge-callback | 26 | 0.8% | Adur turns as Shadz lunges. The dagger hits him in the chest. The wound is fatal. After Adur is killed, Rick blames Shadz and swears to get even. |

## 7. Scenario pools under most pressure

Phase × category × biome cells ranked by plays per distinct wording seen across all 3200 games. High ratios mean a returning viewer meets the same lines season after season.

| Phase\|category\|biome | Plays | Templates | Distinct wordings | Plays per wording |
| --- | --- | --- | --- | --- |
| night\|announcement\|forest | 1442 | 3 | 7 | 206 |
| day\|announcement\|forest | 1403 | 3 | 7 | 200 |
| night\|announcement\|swamp | 1392 | 3 | 7 | 199 |
| night\|announcement\|tundra | 1371 | 3 | 7 | 196 |
| day\|announcement\|mountains | 1358 | 3 | 7 | 194 |
| night\|announcement\|mountains | 1336 | 3 | 7 | 191 |
| day\|announcement\|swamp | 1330 | 3 | 7 | 190 |
| night\|announcement\|desert | 1290 | 3 | 7 | 184 |
| day\|announcement\|desert | 1255 | 3 | 7 | 179 |
| day\|announcement\|tundra | 1326 | 3 | 8 | 166 |
| opening\|opening\|ruins | 42200 | 60 | 278 | 152 |
| finale\|finale\|ruins | 7271 | 108 | 146 | 50 |
| opening\|opening\|tundra | 1354 | 4 | 28 | 48 |
| opening\|opening\|mountains | 1338 | 4 | 28 | 48 |
| opening\|opening\|swamp | 1304 | 4 | 28 | 47 |
| opening\|opening\|forest | 1303 | 4 | 28 | 47 |
| day\|hazard\|ruins | 2298 | 6 | 50 | 46 |
| opening\|opening\|desert | 1221 | 4 | 28 | 44 |
| day\|social\|ruins | 13516 | 64 | 340 | 40 |
| night\|social\|ruins | 14143 | 69 | 380 | 37 |
| night\|hazard\|ruins | 1340 | 6 | 50 | 27 |
| day\|survival\|ruins | 16029 | 238 | 697 | 23 |
| night\|survival\|ruins | 11719 | 172 | 543 | 22 |
| day\|conflict\|ruins | 38866 | 295 | 1888 | 21 |
| day\|hazard\|swamp | 821 | 9 | 50 | 16 |

## 8. Returning viewer (10-season campaigns, lore carry-over)

Share of each season's lines that the viewer already heard in an earlier season of the same campaign.

| Season | Campaigns | Event wordings already seen | Confessionals already heard | Announcer lines already heard | Past-season callbacks per game |
| --- | --- | --- | --- | --- | --- |
| 1 | 40 | 0.0% | 0.0% | 0.0% | 0.0 |
| 2 | 40 | 6.3% | 18.4% | 5.7% | 1.9 |
| 3 | 40 | 12.2% | 28.2% | 14.6% | 2.0 |
| 4 | 40 | 17.8% | 38.1% | 19.1% | 1.7 |
| 5 | 40 | 23.2% | 39.9% | 18.0% | 1.9 |
| 6 | 40 | 25.9% | 45.2% | 24.8% | 2.1 |
| 7 | 40 | 30.5% | 47.5% | 38.0% | 2.0 |
| 8 | 40 | 31.6% | 49.9% | 34.0% | 2.0 |
| 9 | 40 | 35.2% | 56.1% | 41.7% | 2.1 |
| 10 | 40 | 38.8% | 56.8% | 41.0% | 1.9 |
