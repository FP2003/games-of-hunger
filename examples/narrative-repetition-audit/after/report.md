# Narrative repetition and context-gap audit

Generated from current source (content 1.55.0). 3,200 complete games, 264,530 events, 63,648 confessionals, 13,503 announcer lines. Reproduce with `node scripts/narrative-repetition-audit.mjs` then `node scripts/narrative-repetition-analyse.mjs`.

Names are normalised to `x` before phrase matching, so repetition across different players counts. "Phrase" = 5 consecutive words (4 for confessionals) with at least half non-glue words, appearing in two events of one game that used **different** authored wordings (exact wording reuse is already measured by the variety audit and is ~0).

## Profiles

| Profile | Games | Events/game | Confessionals/game | Announcer/game | Games with shared phrase | Shared phrases/game | Local echoes/game (≤10 events) | Near-duplicate pairs/game | Confessional phrase repeats/game |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| default | 600 | 83 | 19.7 | 4.5 | 87.2% | 6.8 | 2.12 | 0.29 | 0.10 |
| low-danger | 250 | 91 | 21.1 | 4.8 | 90.4% | 8.3 | 2.59 | 0.40 | 0.10 |
| high-danger | 250 | 65 | 16.5 | 3.2 | 70.0% | 3.3 | 1.12 | 0.10 | 0.03 |
| dramatic | 250 | 82 | 19.1 | 4.5 | 83.2% | 5.9 | 1.69 | 0.28 | 0.10 |
| absurd | 250 | 82 | 19.4 | 4.4 | 87.6% | 6.5 | 2.16 | 0.27 | 0.10 |
| traits | 400 | 83 | 21.8 | 4.4 | 84.8% | 6.1 | 2.08 | 0.26 | 0.11 |
| traits-strong | 200 | 84 | 22.1 | 4.5 | 77.5% | 6.4 | 2.17 | 0.34 | 0.07 |
| personality-off | 150 | 82 | 18.9 | 4.5 | 82.0% | 6.4 | 1.87 | 0.27 | 0.07 |
| small-cast | 200 | 25 | 7.2 | 1.5 | 18.0% | 0.5 | 0.40 | 0.04 | 0.04 |
| large-cast | 250 | 135 | 27.1 | 4.8 | 99.2% | 14.5 | 4.13 | 0.56 | 0.10 |
| campaign | 400 | 83 | 21.7 | 4.4 | 85.5% | 6.0 | 1.90 | 0.26 | 0.10 |

## 1. Event prose: phrases shared across different wordings

These are the formulae a reader notices: the same 5-word phrase inside two different scenes of one game.

| Phrase | Games where it repeats | Total occurrences | Example |
| --- | --- | --- | --- |
| vial of tracker jacker venom | 8.1% | 260 | Shield pulls a half-buried case out of the ground in the Center Podium and finds a vial of tracker jacker venom inside. |
| a coil of conductive wire | 5.3% | 171 | Chaos uses a coil of conductive wire to turn a live arena power unit into a trap in the Center Podium. Kowalik touches the wire and dies from the shock. The wir |
| with the silver competition bow | 4.9% | 157 | A snowdrift rises beside the path. Marcos steps out and shoots Skizzo in the side with the silver competition bow. Skizzo doubles over and ducks into cover, one |
| x fires a crossbow bolt | 4.6% | 147 | Deaclaw fires a crossbow bolt into AMyriad's side while AMyriad reaches across a waist-high wall in the Center Podium; AMyriad drops back, stays below its edge, |
| crossbow bolt into x 's | 4.6% | 147 | Deaclaw fires a crossbow bolt into AMyriad's side while AMyriad reaches across a waist-high wall in the Center Podium; AMyriad drops back, stays below its edge, |
| the drainage shaft in place | 3.5% | 112 | Kowalik and Chaos grapple beside the drainage shaft in the Center Podium. Kowalik hooks a heel behind Chaos's leg and pushes across the opening, killing her in  |
| set of spiked brass knuckles | 3.4% | 110 | Shield pulls a half-buried case out of the ground in the Forest and finds a set of spiked brass knuckles inside. |
| beneath a structure in place | 2.8% | 91 | Adur wakes in a cramped gap beneath a structure in the Swamp, aching and confused. Once the shaking stops, Adur wriggles out and slips away alone. |
| a pouch of nightlock berries | 2.7% | 87 | Fauna passes a pouch of nightlock berries to Chaos in the Center Podium, claiming they are safe. Chaos tips the poisonous contents into a drain and retreats wit |
| a trail marker in place | 2.7% | 87 | Beside a trail marker in the Center Podium, Chaos knocks Shield out during a scuffle. Chaos hesitates, then runs before anyone else arrives. |
| fires an incendi x arrow | 2.7% | 87 | Hiro fires an incendiary arrow at Gulliver while the two face each other across a path in the Center Podium. The arrow ignites on impact, and Gulliver dies from |
| a poisoned blowgun dart in | 2.3% | 74 | Rick follows Deaclaw quietly through the Center Podium and lands a poisoned blowgun dart in the exposed shoulder. Deaclaw dies as the poison takes effect; Rick  |
| an electric baton in place | 2.2% | 71 | Akesel sees Hiro raising an electric baton in the Center Podium and puts a barrier between them. The baton strikes the barrier, and Akesel gets away without a s |
| beside the trail in place | 2.0% | 65 | Chaos stumbles on AMyriad lying beside the trail in the Center Podium. After a short wait, AMyriad opens his eyes, and Chaos helps him to a hollow out of sight. |
| leaves with a fire starter | 2.0% | 65 | Skizzo and Shield converge on the same crate. The sharpened scrap inside gives Skizzo a moment’s advantage: a stab to the chest kills Shield next to the lid. Th |
| x stumbles around the bend | 1.8% | 58 | A row of stacked pallets screens the way ahead. Siegfried steps out and stabs Marcos's thigh with a dagger. Marcos stumbles around the bend with a hand pressed  |
| bend with a hand pressed | 1.8% | 58 | A row of stacked pallets screens the way ahead. Siegfried steps out and stabs Marcos's thigh with a dagger. Marcos stumbles around the bend with a hand pressed  |
| backs out of sight blood | 1.8% | 57 | A row of stacked pallets screens the way ahead. Marcos stays low until the moment is right, then shoots Emma in the shoulder with the silver competition bow. Em |
| with the side wound untreated | 1.8% | 56 | Gulliver bends to inspect an empty crate in the Center Podium when Adur stabs Gulliver in the side with the hunting knife; Gulliver shoves the crate into the ap |
| x ducks behind a wall | 1.6% | 50 | The route narrows beside the Podium steps. Suggs stabs Shield's shoulder with a dagger. Shield ducks behind a wall, holding his injured arm close. |
| and spends the next stretch | 1.6% | 50 | Skizzo crawls behind an empty reel in the Forest and spends the next stretch treating the earlier thigh wound. Pressing cloth in place takes all of his attentio |
| x gets around the corner | 1.5% | 49 | A broken cart blocks half of the walkway. Siegfried steps out and hits Joshi's side with a slingshot stone, the stone glancing hard off the bone. Joshi gets aro |
| the corner blood soaking through | 1.5% | 49 | A broken cart blocks half of the walkway. Siegfried steps out and hits Joshi's side with a slingshot stone, the stone glancing hard off the bone. Joshi gets aro |
| wounded leg behind a crate | 1.5% | 48 | The lane bends past a locked maintenance hatch. Adur hacks into Kowalik's thigh with a broadsword. Kowalik drags his wounded leg behind a crate. |
| ducks into cover one hand | 1.4% | 46 | A dented shutter hangs across the narrow lane. Rick lies in wait until Chaos is close, then punches Chaos's side with spiked brass knuckles, drawing blood at on |
| a supply shelter in place | 1.4% | 46 | Emma chases Shadz toward a supply shelter in the Center Podium. Chaos pulls Shadz through the doorway and braces a fallen beam against the door. While Emma forc |
| a weighted net in place | 1.4% | 46 | Ary catches Rick's reaching arms in a weighted net in the Swamp, then pulls it back while stepping out of reach. The net is recovered and both contestants leave |
| stone from x 's slingshot | 1.4% | 45 | A stone from Shield's slingshot catches Kowalik in the temple. The hit is fatal. |
| x leaves place before the | 1.3% | 42 | AMyriad leaves the Desert before the announced danger arrives, reaching the Center Podium. Air above the sand ripples with a heat that dries the throat. |
| before the announced danger arrives | 1.3% | 42 | AMyriad leaves the Desert before the announced danger arrives, reaching the Center Podium. Air above the sand ripples with a heat that dries the throat. |
| x holds a cloth pad | 1.3% | 41 | Tobi shelters beneath an overturned panel in the Center Podium. With the entrance in view, Tobi holds a cloth pad firmly over the earlier shoulder wound until t |
| hand pressed to his thigh | 1.3% | 41 | A concrete divider cuts across the supply yard. Rick punches Jokin's thigh with spiked brass knuckles, the spikes raking a bleeding furrow. Jokin stumbles aroun |
| in place before leaving x | 1.3% | 41 | Adur knocks Akesel out in a fight in the Center Podium. Before leaving, Adur pulls Akesel into the gap beneath a set of steps, out of sight from the trail. |
| strikes x 's side with | 1.2% | 39 | Ary strikes Rick's side with the wooden club, raising a bleeding gash at the entrance to a narrow inspection passage in the Center Podium; Rick wriggles past a  |
| side and backs through a | 1.2% | 39 | A row of stacked pallets screens the way ahead. Tobi steps out and punches Solus's side with spiked brass knuckles. Solus holds his side and backs through a gap |
| x pushes a door shut | 1.2% | 39 | The trail bends around a ridge of ice. Skizzo pierces Akesel's shoulder with a trident. Akesel pushes a door shut with his good arm. |
| against a barrier in place | 1.2% | 38 | Kowalik wrests away the trident by pressing Jokin's weapon arm against a barrier in the Center Podium. Jokin slips free and escapes alive and unharmed. |
| a trail junction in place | 1.2% | 38 | During an argument over a trail junction in the Center Podium, Flurris fires an arrow into Jokin's thigh; Jokin gives up the junction and backs along the open p |
| onto x causing fatal injuries | 1.2% | 37 | Tobi crawls beneath a supply platform in the Center Podium and pulls its damaged support when Joshi climbs aboard. The decking collapses onto Joshi, causing fat |
| x drags his wounded leg | 1.1% | 36 | The lane bends past a locked maintenance hatch. Adur hacks into Kowalik's thigh with a broadsword. Kowalik drags his wounded leg behind a crate. |

### Local echoes (same phrase within 10 events)

| Phrase | Echoes | Games | Example pair |
| --- | --- | --- | --- |
| leaves with a fire starter | 74 | 65 | Ary reaches inside the central supply crate as Suggs grabs its lid. Snatching up a sharpened scrap, Ary drives it into Suggs’s ribs. Suggs dies, the scrap snaps off inside the body, and Ary leaves with a fire starter. ⟶  |
| vial of tracker jacker venom | 68 | 64 | Gulliver throws a vial of tracker jacker venom at Solus in the Center Podium. The vial breaks against a barrier, and Solus escapes without exposure. ⟶ A dented drop pod lies on its side in the Mountains. Marcos forces th |
| with the silver competition bow | 60 | 54 | Hiro catches Ary turning beside a barrier in the Center Podium and wrenches away the silver competition bow. Hiro fires a competition arrow into Ary's chest. Ary dies from the attack; Hiro leaves with the silver competit |
| a coil of conductive wire | 49 | 48 | Chaos uses a coil of conductive wire to turn a live arena power unit into a trap in the Center Podium. Kowalik touches the wire and dies from the shock. The wire burns through. ⟶ Joshi pulls a half-buried case out of the |
| x fires a crossbow bolt | 44 | 43 | Skizzo fires a crossbow bolt into Solus's side while Solus reaches across a waist-high wall in the Center Podium; Solus drops back, stays below its edge, and crawls to the distant end with the side still bleeding. ⟶ Akes |
| crossbow bolt into x 's | 44 | 43 | Skizzo fires a crossbow bolt into Solus's side while Solus reaches across a waist-high wall in the Center Podium; Solus drops back, stays below its edge, and crawls to the distant end with the side still bleeding. ⟶ Akes |
| take place exit into place | 31 | 30 | AMyriad and Solus help each other take the forest exit into the Forest. ⟶ Adur, Ary and Flurris take the desert exit into the Desert. |
| a poisoned blowgun dart in | 29 | 29 | Chaos hits Akesel with a poisoned blowgun dart in the Center Podium. The poison takes effect, and Akesel dies before reaching shelter. ⟶ Chaos fires a poisoned blowgun dart in the Center Podium. It misses Emma, who escap |
| an electric baton in place | 27 | 27 | Akesel sees Hiro raising an electric baton in the Center Podium and puts a barrier between them. The baton strikes the barrier, and Akesel gets away without a shock. ⟶ Luvy meets Akesel's charge with an electric baton in |
| fires an incendi x arrow | 26 | 26 | Luvy fires an incendiary arrow at Solus while the two face each other across a path in the Center Podium. The arrow ignites on impact, and Solus dies from the burns; Luvy keeps the bow. ⟶ Luvy fires an incendiary arrow a |
| beside the trail in place | 24 | 24 | Adur helps Marcos settle beside the trail in the Center Podium and uses the bandage on the side wound. The bleeding stops, though Marcos still needs rest. ⟶ Fauna searches a delivery cache beside the trail in the Center  |
| the drainage shaft in place | 23 | 23 | Emma and Ary grapple beside the drainage shaft in the Center Podium. Emma hooks a heel behind Ary's leg and pushes across the opening, killing him in the fall. ⟶ Chaos follows a narrow inspection ledge inside the drainag |
| a trail marker in place | 22 | 21 | Rick tries to tackle Hiro at a trail marker in the Center Podium. Hiro wrenches free by letting go of the rescue rope. The rope stays on the ground as both recover unhurt. ⟶ Beside a trail marker in the Center Podium, Si |
| edge of the central supplies | 22 | 22 | Luvy claims a rescue rope from a hook at the edge of the central supplies and is gone before anyone notices. ⟶ Skizzo takes a water flask from the edge of the central supplies and backs away before anyone notices. |
| temple with spiked brass knuckles | 22 | 20 | Adur hits Hiro in the temple with spiked brass knuckles. The punch is fatal. ⟶ The struggle in the Center Podium drives Adur back against a barrier. Ary catches the weapon arm there and seizes the set of spiked brass knu |
| x takes a rescue rope | 21 | 19 | Suggs is still reaching for the crate’s lid when Deaclaw comes up with a sharpened scrap. Deaclaw plunges it between Suggs’s ribs, and the wound proves fatal. The scrap breaks on a rib, and Deaclaw takes a rescue rope in |
| x stumbles around the bend | 20 | 19 | The path runs between rows of empty supply racks. Shield bides his time behind the cover, then hacks into Emma's thigh with a broadsword. Emma stumbles around the bend with a hand pressed to her thigh. ⟶ A row of stacked |
| bend with a hand pressed | 20 | 19 | The path runs between rows of empty supply racks. Shield bides his time behind the cover, then hacks into Emma's thigh with a broadsword. Emma stumbles around the bend with a hand pressed to her thigh. ⟶ A row of stacked |
| backs out of sight blood | 19 | 19 | The route narrows beside the Podium steps. Chaos keeps out of sight until Luvy turns away, then stabs Luvy's shoulder with a dagger. Luvy backs out of sight, blood spreading across his shoulder. ⟶ The path runs between r |
| and spends the next stretch | 19 | 19 | Ary crawls behind an empty reel in the Desert and spends the next stretch treating the earlier shoulder wound. Pressing cloth in place takes all of his attention, but the bleeding stops before the hiding place is left. ⟶ |

### Sentence openers

Share of non-announcer events beginning with the same two words (names → x). Mean worst opener share per game: 5.4% (p90 7.7%).

| Opener | Occurrences | Share of events | Worst share in one game |
| --- | --- | --- | --- |
| x and | 10841 | 4.3% | 19.0% |
| at a | 5894 | 2.3% | 18.2% |
| x tries | 5445 | 2.2% | 16.7% |
| x crosses | 5408 | 2.2% | 11.1% |
| x reaches | 4710 | 1.9% | 13.3% |
| x x | 3931 | 1.6% | 7.2% |
| x follows | 3801 | 1.5% | 12.5% |
| in place | 3717 | 1.5% | 11.8% |
| x pulls | 3506 | 1.4% | 9.1% |
| x takes | 2739 | 1.1% | 8.3% |
| x catches | 2608 | 1.0% | 11.8% |
| the path | 2382 | 0.9% | 7.7% |
| x notices | 2343 | 0.9% | 12.0% |
| x swings | 2325 | 0.9% | 8.7% |
| x spots | 2089 | 0.8% | 12.5% |

### Near-duplicate scenes (different wording, ≥50% content-word overlap)

| Template pair | Pairs | Games | Example A | Example B |
| --- | --- | --- | --- | --- |
| travel-roam-2-ruins ~ travel-roam-ruins | 70 | 2.2% | An exit arrow under a hinged sign guides Jokin and Suggs through the podium delivery gate into the Mountains. | An exit arrow under a hinged sign guides AMyriad through the podium delivery gate into the Mountains. |
| wound-shoulder-bandage ~ wound-thigh-bandage | 39 | 1.2% | Kowalik shelters beneath an overturned panel in the Swamp. With the entrance in view, Kowalik holds a cloth pad firmly over the earlier thig | Tobi shelters beneath an overturned panel in the Center Podium. With the entrance in view, Tobi holds a cloth pad firmly over the earlier sh |
| travel-roam-3-ruins ~ travel-roam-ruins | 24 | 0.8% | A disused delivery ramp behind the podium booths takes Tobi above the cluttered lanes and into the Tundra. | A disused delivery ramp behind the podium booths takes Akesel, Shield and Flurris above the cluttered lanes and into the Desert. |
| wound-shoulder-bandage ~ wound-side-bandage | 23 | 0.7% | Beneath a fixed camera in the Center Podium, Chaos ignores the lens and concentrates on the earlier side injury. A sleeve becomes a pressure | Beneath a fixed camera in the Center Podium, Emma ignores the lens and concentrates on the earlier shoulder injury. A sleeve becomes a press |
| wound-side-assistance ~ wound-thigh-assistance | 23 | 0.7% | Flurris notices blood working through Hiro's improvised side dressing in the Center Podium. Rather than hurry on, Flurris stays to help rein | Akesel notices blood working through Tobi's improvised thigh dressing in the Center Podium. Rather than hurry on, Akesel stays to help reinf |
| wound-side-bandage ~ wound-thigh-bandage | 23 | 0.7% | At a polished marker plate in the Center Podium, Chaos uses the reflection to inspect the earlier side wound. A poorly placed cloth binding  | At a polished marker plate in the Center Podium, Suggs uses the reflection to inspect the earlier thigh wound. A poorly placed cloth binding |
| ruins-life-2 ~ travel-roam-2-ruins | 22 | 0.7% | Skizzo squeezes past the gap behind the loudspeaker tower and reaches the Mountains. | Gulliver and AMyriad squeeze past the gap behind the loudspeaker tower and reach the Mountains. |
| wound-shoulder-assistance ~ wound-thigh-assistance | 22 | 0.7% | Fauna notices blood working through Akesel's improvised shoulder dressing in the Center Podium. Rather than hurry on, Fauna stays to help re | Ary notices blood working through Deaclaw's improvised thigh dressing in the Forest. Rather than hurry on, Ary stays to help reinforce it, w |
| night-prepare-mountains ~ night-prepare-ruins | 18 | 0.6% | Chaos tries two positions at a narrow dip beside the marked pass before finding one that keeps both approaches in view. | Chaos tries two positions at a narrow recess beside a service door before finding one that keeps both approaches in view. |
| wound-shoulder-assistance ~ wound-side-assistance | 18 | 0.6% | An awkward knot has left Marcos's earlier shoulder injury bleeding in the Center Podium. Tobi works the knot loose and corrects the dressing | An awkward knot has left Adur's earlier side injury bleeding in the Center Podium. Tobi works the knot loose and corrects the dressing while |
| knockout-hidden ~ knockout-hidden-anonymous | 15 | 0.5% | An unseen attacker knocks Ary unconscious in the Center Podium, hides him beneath a low platform, and slips away. | A struggle in the Center Podium ends with Siegfried unconscious. Hearing someone approach, Joshi hides Siegfried beneath a low platform and  |
| night-watch-2 ~ night-watch-4 | 15 | 0.5% | Siegfried, Marcos, Chaos and Deaclaw choose a section of wall in the Center Podium with a clear approach. Siegfried keeps the first watch st | Ary and Suggs choose a section of wall in the Center Podium with a clear approach. Ary keeps the first watch standing behind it, then quietl |
| night-watch-2 ~ night-watch-3 | 12 | 0.4% | Deaclaw and Chaos rest at the foot of a broad platform in the Tundra. From the first step, Deaclaw can see both access paths; Chaos is woken | Jokin, Hiro and Chaos rest at the foot of a broad platform in the Center Podium. From the first step, Jokin can see both access paths; Hiro  |
| forest-life-8 ~ ruins-life-8 | 11 | 0.3% | Luvy studies a junction beneath a faded station map and marks a rough route map on the ground. | Hiro studies a fork beneath a split oak and marks a rough route map on the ground. |
| travel-roam-2-ruins ~ travel-roam-3-ruins | 11 | 0.3% | A disused delivery ramp behind the podium booths takes Skizzo and Solus above the cluttered lanes and into the Mountains. | A disused delivery ramp behind the podium booths takes Luvy, Akesel and Kowalik above the cluttered lanes and into the Mountains. |
| weapon-machete-fatal ~ weapon-machete-final-converge-0 | 10 | 0.3% | Kowalik goes down after Emma's machete hits him in the neck. The wound is fatal. | Their paths cross at the Center Podium. Tobi goes down after Emma's machete hits him in the neck. The wound is fatal. |
| night-watch-3 ~ night-watch-4 | 8 | 0.3% | Marcos, Suggs and Tobi agree to use a loose pebble as a quiet shift signal in the Center Podium. Marcos keeps watch until handing it to the  | Tobi, Kowalik, Suggs and Deaclaw agree to use a loose pebble as a quiet shift signal in the Center Podium. Tobi keeps watch until handing it |
| pitfall-survived ~ pitfall-survived | 7 | 0.2% | Akesel falls into a concealed trail pit in the Forest, catching the thigh on a broken stake. A climb up the exposed roots gets him out alive | A hidden pit catches Tobi on a trail in the Forest. A broken stake leaves a bleeding thigh wound, but roots along the wall let him climb out |
| weapon-axe-missed ~ weapon-knife-missed | 7 | 0.2% | Loose rubble shifts under Shadz in the Center Podium as Shadz swings the hand axe toward Akesel; the broken footing spoils the hand axe atta | Loose rubble shifts under Skizzo in the Center Podium as Skizzo lunges toward Marcos with the hunting knife; the broken footing spoils the h |
| weapon-bow-missed ~ weapon-spear-missed | 7 | 0.2% | A brittle branch cracks beneath Chaos's foot in the Center Podium just before Chaos thrusts the spear toward Gulliver; warned by the sound,  | A brittle branch cracks beneath Rick's foot in the Center Podium just before Rick releases an arrow toward Kowalik; warned by the sound, Kow |
| weapon-scythe-fatal ~ weapon-scythe-final-converge-0 | 7 | 0.2% | Shadz swings the scythe as Akesel backs away. The cut to the neck is fatal. | The Center Podium is still open when they arrive. Marcos swings the scythe as Suggs backs away. The cut to the neck is fatal. |
| ruins-life-7 ~ swamp-life-7 | 7 | 0.2% | Solus takes a careful step onto a bank of soft mud and rests only after finding solid ground. | Chaos takes a careful step onto a corridor scattered with broken tiles and rests only after finding solid ground. |
| weapon-axe-missed ~ weapon-bow-missed | 6 | 0.2% | A brittle branch cracks beneath Tobi's foot in the Center Podium just before Tobi swings the hand axe toward Marcos; warned by the sound, Ma | A brittle branch cracks beneath Marcos's foot in the Tundra just before Marcos releases an arrow toward Emma; warned by the sound, Emma dive |
| weapon-bow-missed ~ weapon-club-missed | 6 | 0.2% | A brittle branch cracks beneath Shadz's foot in the Center Podium just before Shadz swings the wooden club toward Tobi; warned by the sound, | A brittle branch cracks beneath Siegfried's foot in the Center Podium just before Siegfried releases an arrow toward Marcos; warned by the s |
| weapon-scythe-fatal ~ weapon-scythe-final-converge-1 | 6 | 0.2% | Rick steps into Shadz's path. A sweep of the scythe cuts his neck and kills him. | Their paths cross at the Center Podium. Rick steps into Flurris's path. A sweep of the scythe cuts his neck and kills him. |

## 2. Announcer

| Stage | Lines played | Distinct wordings used | Lines per distinct wording | Within-game repeats |
| --- | --- | --- | --- | --- |
| closure-warning | 2491 | 65 | 38 | 0 |
| closure-start | 2370 | 65 | 36 | 0 |
| close | 2370 | 65 | 36 | 0 |
| weather-warning | 2095 | 60 | 35 | 0 |
| weather-start | 2091 | 60 | 35 | 0 |
| weather-end | 2086 | 60 | 35 | 0 |

Most familiar announcer lines across games:

| Line | Games heard | Repeated within a game |
| --- | --- | --- |
| Announcer: “The swamp closes at nightfall under several feet of water. Leave along the timber walkway and head for the Center Podium.” | 1.8% | 0 |
| Announcer: “Last call for the forest before tonight’s controlled burn. Take a marked exit to the Center Podium.” | 1.6% | 0 |
| Announcer: “The freezing rain has moved on. The mountain paths are open, though several are shiny.” | 1.6% | 0 |
| Announcer: “The mountain passes will ice over tonight. Cross before the rain arrives.” | 1.5% | 0 |
| Announcer: “Last call for the tundra. Temperatures turn lethal tonight. Follow the guide lights to the Center Podium.” | 1.5% | 0 |
| Announcer: “Strong winds in the forest tonight. Keep clear of loose branches.” | 1.5% | 0 |
| Announcer: “No dry ground is left in the swamp after nightfall, and none will return. Use the gravel bank to reach the Center Podium early.” | 1.5% | 0 |
| Announcer: “A controlled burn closes the forest for good at nightfall. Marked exits lead to the Center Podium.” | 1.5% | 0 |
| Announcer: “The swamp closes tonight beneath deep water. Walk the reed-cutter’s trail to the Center Podium while the ground is firm.” | 1.5% | 0 |
| Announcer: “The tundra freezes over for good at nightfall. Take the packed trail to the Center Podium while you can still see it.” | 1.5% | 0 |
| Announcer: “The swamp is filling. Take the highest boardwalk to the Center Podium and do not stop to look back.” | 1.5% | 0 |
| Announcer: “The forest gale is over. Walk carefully; some of the branches are still deciding whether to fall.” | 1.5% | 0 |
| Announcer: “Flames are moving through the forest. Use the lit trail markers to reach the Center Podium while they are still visible.” | 1.5% | 0 |
| Announcer: “This is the final day for the swamp. The water will take the low ground tonight, so follow the dry route to the Center Podium early.” | 1.5% | 0 |
| Announcer: “Our desert forecast is simple: sand, from dark until late. Make sure you can find your shelter in the dark.” | 1.5% | 0 |

## 3. Confessionals

63,648 confessionals (24.1% of events). 121/135 confessional templates were used at least once. Exact (name-normalised) repeats within a game: 0. Mean worst-opener share per game: 8.0%.

### Openers

| Opener | Occurrences | Share | Excess uses within games |
| --- | --- | --- | --- |
| it was | 2541 | 4.0% | 641 |
| i wanted | 1249 | 2.0% | 133 |
| there is | 1172 | 1.8% | 143 |
| i do | 1100 | 1.7% | 124 |
| i keep | 1077 | 1.7% | 118 |
| it is | 1059 | 1.7% | 86 |
| i had | 1014 | 1.6% | 107 |
| x is | 809 | 1.3% | 62 |
| if you | 794 | 1.2% | 69 |
| there was | 790 | 1.2% | 69 |
| i need | 785 | 1.2% | 62 |
| i was | 784 | 1.2% | 68 |
| i have | 783 | 1.2% | 60 |
| x and | 760 | 1.2% | 61 |
| i did | 743 | 1.2% | 40 |

### Phrases repeated across different confessional lines in one game

| Phrase | Games where it repeats | Occurrences | Example |
| --- | --- | --- | --- |
| i do not have | 1.1% | 35 | I killed AMyriad. I do not have an explanation that makes it sound any better. |
| i am not going | 1.0% | 33 | It could have been either of us. I am not going to pretend it could not. |
| would be a mistake | 0.7% | 22 | Hiro came at me and I am still in one piece. Taking that for granted would be a mistake. |
| not feel like a | 0.7% | 22 | I do not feel like a loser. I feel like someone who ran out of road. |
| i can think about | 0.5% | 15 | The small discomforts take turns being the only thing I can think about. |
| to lose to somebody | 0.4% | 14 | If you have to lose to somebody, it ought not to be the person you could not stand. That is where I am. |
| i would like to | 0.4% | 14 | Next time someone is decent to me, I would like to look less surprised. |
| i did not see | 0.3% | 10 | I got set up, and I did not see the setup until I was standing in it. |
| is where i am | 0.3% | 8 | If you have to lose to somebody, it ought not to be the person you could not stand. That is where I am. |
| what was around us | 0.2% | 7 | It was the scenery, really. Somebody used what was around us better than I did. |
| i were never going | 0.2% | 6 | AMyriad and I were never going to leave this place as friends. I did know that. |
| i was thinking about | 0.2% | 6 | I was thinking about something else entirely. That seems typical. |
| i have no idea | 0.1% | 4 | I have no idea how long I have been standing over what I just did. |
| we both knew it | 0.1% | 4 | We both knew it was the end. Neither of us wanted to be the one to step back. |
| not going to pretend | 0.1% | 3 | It could have been either of us. I am not going to pretend it could not. |
| the part where i | 0.1% | 3 | If you are editing this, please keep the part where I tried. |
| there is no clever | 0.1% | 3 | There is no clever commentary for a fall. It was just a very long way down. |
| i thought i had | 0.1% | 2 | I thought I had more time to react. I had the time to flinch. |
| there is a particular | 0.1% | 2 | There is a particular relief in discovering the next task is not yours alone. |
| did not have to | 0.0% | 1 | Nice that at least one decision here did not have to be made alone. |
| did it on purpose | 0.0% | 1 | Nothing about that rope was unclear. Fauna did it on purpose. |
| there was a lot | 0.0% | 1 | There was a lot of bad feeling between Flurris and me. It does not feel as clean as I expected. |
| does not need an | 0.0% | 1 | A route that does not need an explanation afterward would be welcome. |
| do not know what | 0.0% | 1 | I do not know what you expect me to say while my hands are still shaking. |
| is the whole story | 0.0% | 1 | I had my eyes on the wrong hand. That is the whole story, really. |
| do not need a | 0.0% | 1 | Heavy things do not need a plan. They only need a direction. |

### Most familiar lines across games

| Line | Games heard |
| --- | --- |
| If you have to lose to somebody, it ought not to be the person you could not stand. That is where I am. | 10.2% |
| {other.name} and I were never going to leave this place as friends. I did know that. | 9.8% |
| I did not like {other.name}, and the feeling was perfectly fair on both sides. | 9.8% |
| If you want a reason, I do not have a tidy one for {other.name}. We were both there, and that was it. | 9.7% |
| {other.name} has been in my head since the first night. Now {other.subject} can keep it. | 9.7% |
| It did not come from a grudge. {other.name} was there when the moment came. | 9.3% |
| I killed {other.name}. I do not have an explanation that makes it sound any better. | 9.1% |
| {other.name} and I never had a proper argument. That does not make this any easier to say. | 9.1% |
| {other.name} is still out there, and so is the problem I was trying to solve. | 9.1% |
| Nothing between {other.name} and me explains it. That is the part I keep returning to. | 9.0% |
| Whatever {other.name} wanted, I was not available. I intend to stay that way. | 9.0% |
| It was nothing personal with {other.name}. I know that probably means very little now. | 8.9% |
| A few seconds either way and {other.name} gets what {other.subject} came for. The margin is not something I want to dwell on. | 8.9% |
| That was too close with {other.name}. Right now the plan is simply to keep walking. | 8.8% |
| I thought I had {other.name} measured. Evidently the measurements were off. | 8.7% |
| {other.name} was a name on a list for me, and now it is not. Odd feeling. | 8.7% |
| I had no problem with {other.name}. We still ended up here. | 8.7% |
| {other.name} got away. I am not going to tell you that was the plan. | 8.6% |
| That should have gone differently with {other.name}. Cameras or not, I will say so. | 8.6% |
| There was no history there worth mentioning. Just the arena, and the two of us in it. | 8.6% |
| I could spend all day explaining what I think of them. That would help them more than me. | 8.6% |
| Neither of us was looking for this. {other.name} just happened to be who I met. | 8.5% |
| Looking back, nothing in particular pointed to {other.name}. That is what bothers me. | 8.5% |
| I dislike how much of my attention they are getting for free. | 8.5% |
| Ask about {other.name} and I will answer honestly. The answer is not flattering. | 8.5% |

### Ideas that recur in one game

| Idea | Games used | Games where it repeats |
| --- | --- | --- |
| kill-neutral | 3117 | 0 |
| interview-open-2 | 2904 | 0 |
| interview-open-1 | 1705 | 0 |
| help-neutral | 2712 | 0 |
| hazard-close-call | 1193 | 0 |
| help-received | 2066 | 0 |
| night-noise-on-watch | 629 | 0 |
| escaped-attack | 2910 | 0 |
| interview-relationship-helping | 390 | 0 |
| failed-attack | 2908 | 0 |
| interview-relationship-rival | 1588 | 0 |
| kill-accountability | 2775 | 0 |
| locked-out-victim | 375 | 0 |
| interview-quiet | 1398 | 0 |
| travel-warning-group | 460 | 0 |

## 4. Interview context gaps

High-traffic scenes whose interviews are answered only by generic lines (no confessional template with `eventIds` for that scene):

| Event template | Category | Occurrences | Confessionals | Generic share | Scene-specific templates |
| --- | --- | --- | --- | --- | --- |
| travel-roam-ruins | survival | 2304 | 390 | 100.0% | 0 |
| ruins-life-1 | survival | 1445 | 387 | 100.0% | 0 |
| night-prepare-ruins | survival | 1296 | 333 | 100.0% | 0 |
| travel-roam-2-ruins | survival | 1693 | 315 | 100.0% | 0 |
| ruins-life-8 | survival | 505 | 140 | 100.0% | 0 |
| travel-roam-3-ruins | survival | 567 | 126 | 100.0% | 0 |
| gear-coil-wire-opening | opening | 644 | 126 | 100.0% | 0 |
| night-prepare-tundra | survival | 443 | 123 | 100.0% | 0 |
| ruins-life-7 | survival | 473 | 121 | 100.0% | 0 |
| ruins-life-9 | survival | 498 | 114 | 100.0% | 0 |
| nemesis-staredown | social | 384 | 112 | 100.0% | 0 |
| weapon-bow-opening | opening | 606 | 111 | 100.0% | 0 |
| weapon-dagger-opening | opening | 592 | 110 | 100.0% | 0 |
| intimidation-rendezvous-denied | conflict | 497 | 109 | 100.0% | 0 |
| weapon-mace-opening | opening | 579 | 109 | 100.0% | 0 |
| weapon-scythe-opening | opening | 599 | 108 | 100.0% | 0 |
| weapon-throwing-knives-opening | opening | 593 | 107 | 100.0% | 0 |
| weapon-spear-opening | opening | 564 | 103 | 100.0% | 0 |
| weapon-combat-axe-opening | opening | 606 | 102 | 100.0% | 0 |
| gear-weighted-net-opening | opening | 591 | 101 | 100.0% | 0 |
| gear-tracker-jacker-venom-opening | opening | 620 | 98 | 100.0% | 0 |
| weapon-whip-opening | opening | 619 | 98 | 100.0% | 0 |
| weapon-slingshot-opening | opening | 577 | 97 | 100.0% | 0 |
| gear-incendiary-bow-opening | opening | 621 | 97 | 100.0% | 0 |
| ruins-life-2 | survival | 527 | 95 | 100.0% | 0 |
| weapon-knife-opening | opening | 584 | 95 | 100.0% | 0 |
| weapon-axe-opening | opening | 603 | 95 | 100.0% | 0 |
| weapon-morningstar-opening | opening | 576 | 95 | 100.0% | 0 |
| gear-blowgun-opening | opening | 583 | 94 | 100.0% | 0 |
| weapon-sword-opening | opening | 604 | 94 | 100.0% | 0 |

High-stakes scenes (elimination, betrayal, theft, revenge) that most often get **no** interview:

| Event template | High-stakes occurrences | Without interview |
| --- | --- | --- |
| weapon-club-kill-and-loot | 112 | 77.7% |
| desert-trap-fatal | 108 | 76.9% |
| unarmed-call-for-help | 228 | 76.8% |
| forest-boar-fatal | 195 | 76.4% |
| weapon-machete-kill-and-loot | 127 | 76.4% |
| forest-trap-fatal | 76 | 76.3% |
| weapon-trident-kill-and-loot | 105 | 76.2% |
| unarmed-parting-fight | 369 | 75.3% |
| stolen-cache | 235 | 75.3% |
| mountains-hazard-1 | 238 | 75.2% |
| forest-hazard-1 | 189 | 75.1% |
| desert-hazard-1 | 251 | 74.9% |
| tundra-hazard-1 | 294 | 74.8% |
| environment-loading-bay-conveyor | 143 | 74.8% |
| opening-bloodbath-2-loot-ration | 608 | 74.7% |
| swamp-contest-2 | 295 | 74.6% |
| gear-nightlock-fatal | 308 | 74.4% |
| weapon-bow-kill-and-loot | 113 | 74.3% |
| wound-shoulder-fatal | 877 | 74.2% |
| weapon-slingshot-kill-and-loot | 120 | 74.2% |

Exit interviews by cause of death:

| Cause | Exit interviews | Scene-specific | Distinct lines | Most used line share |
| --- | --- | --- | --- | --- |
| combat | 16331 | 90.5% | 141 | 2.0% |
| hazard | 2424 | 96.3% | 70 | 5.5% |

## 5. Scenario context gaps in event prose

### Weather

Of 153 non-announcer events that happen inside a biome under active weather or evacuation, 87.6% mention weather at all (baseline in open biomes: 5.7%). The rest read as if the storm/heat/blizzard were not happening:

| Key | Count | Example |
| --- | --- | --- |
| swamp\|desert-life-2 | 3 | Flurris slips past a breach in a low retaining wall into the Swamp. |
| desert\|unarmed-attacker-withdraws | 2 | Chaos starts a fight at a boundary marker. Kowalik gets clear with a bleeding cut on the shoulder and stands their ground. Chaos abandons the fight and crosses into the Desert. |
| mountains\|arena-mountains-casualty | 2 | AMyriad chooses the high ledge because it looks quicker. A boulder lands across it, and AMyriad is swept off the mountain edge to his death. |
| swamp\|arena-swamp-casualty | 2 | Solus loses the yellow depth poles in the dark and wades toward open water. The swamp deepens quickly, and Solus drowns in the dark water. |
| forest\|ruins-life-2 | 2 | Adur crosses through a turnstile wedged open with rubble into the Forest. |
| tundra\|swamp-life-2 | 1 | Skizzo detours past a bank reinforced with woven branches into the Tundra. |
| tundra\|ruins-life-2 | 1 | Waiting for a podium camera to turn away, Gulliver then crosses the exposed exit apron into the Tundra. |
| swamp\|tundra-life-2 | 1 | Emma squeezes past a line of orange poles above the drifts and reaches the Swamp. |
| tundra\|unarmed-attacker-withdraws | 1 | Ary starts a fight at a boundary marker. Rick gets clear with a bleeding cut on the shoulder and stands their ground. Ary abandons the fight and crosses into the Tundra. |
| swamp\|mountains-life-2 | 1 | Tobi takes a dip behind a pile of stones into the Swamp. |
| forest\|tundra-life-2 | 1 | Guest27 detours past a row of exposed dark stones into the Forest. |
| mountains\|ruins-life-2 | 1 | Waiting for a podium camera to turn away, Shadz then crosses the exposed exit apron into the Mountains. |
| swamp\|unarmed-attacker-withdraws | 1 | Flurris starts a fight at a boundary marker. Joshi gets clear with a bleeding cut on the shoulder and stands their ground. Flurris abandons the fight and crosses into the Swamp. |

### Time of day

Night events using daytime words (0 of 87,240):

| Key | Count | Example |
| --- | --- | --- |

Day events using night words (120 of 105,352):

| Key | Count | Example |
| --- | --- | --- |
| travel-warning-forest | 69 | The announcement sends Marcos out of the Forest and into the Desert. The forest is getting louder as the wind builds toward nightfall. |
| travel-warning-2-forest | 36 | Gulliver and Jokin both avoid the announced danger and move into the Center Podium. The forest is getting louder as the wind builds toward nightfall. |
| travel-warning-3-forest | 10 | Akesel, Siegfried and Marcos leave the Forest before the danger arrives, reaching the Tundra. The forest is getting louder as the wind builds toward nightfall. |
| travel-warning-4-forest | 5 | Jokin, Chaos, Rick and Hiro all avoid the announced danger and move into the Mountains. The forest is getting louder as the wind builds toward nightfall. |

### Terrain from another biome (non-travel scenes)

| Key | Count | Example |
| --- | --- | --- |

### Injury continuity

57,057 events involve a player already bleeding or sprained; 0.0% describe sprinting/leaping/climbing with no reference to the injury.

| Key | Count | Example |
| --- | --- | --- |
| tundra-hazard-2 | 2 | [bleeding-knee] A dark patch on the frozen lake looks like exposed gravel to Akesel. The thin ice breaks at the first step, and repeated attempts to climb out fail; Akesel drowns. |
| swamp-contest-1 | 2 | [bleeding-shoulder] Gulliver tips a loose ramp into the swamp boardwalk channel as Joshi climbs it. Caught beneath the ramp, Joshi cannot surface and drowns. |
| frozen-lake-breakthrough | 2 | [bleeding-side] Siegfried steps around a ridge of ice on the frozen lake in the Tundra. The sheet beyond it fractures under his weight; Siegfried falls through and drowns while struggling to climb out |
| desert-trap-fatal | 2 | [bleeding-knee] Chaos pulls away a rotten ladder as Suggs climbs out of a desert shaft, sending her back onto the stone floor, where Suggs dies. |
| mountains-trap-fatal | 1 | [bleeding-side] Gulliver kicks away a loose foothold as Ary climbs a mountain chimney, sending him into the gully below, where Ary dies. |

### Dead players named in prose (outside callbacks)

| Key | Count | Example |
| --- | --- | --- |

### "Last/final N" wording that does not match the living count

| Key | Count | Example |
| --- | --- | --- |

### Capitalised "The" in biome names mid-sentence

0 events render e.g. "in The Tundra" because `{biome}` inserts the display name verbatim.

| Key | Count | Example |
| --- | --- | --- |

### Item names inserted without an article

Rendered events where a verb is followed directly by a bare default item name (e.g. "takes bandage").

| Key | Count | Example |
| --- | --- | --- |

## 6. Callbacks appended to events

| Callback | Occurrences | Games | Example |
| --- | --- | --- | --- |
| death-site-callback | 793 | 20.8% |  Center Podium. The slab gives way at the wall, carrying him down with it. Marcos does not survive the fall. Tobi's earlier death and Marcos's final moments share the same place: the ruined stairwell. |
| past-season-callback | 706 | 10.7% | shi slides the door shut behind him. After hearing Joshi claim the shelter for him, Shadz finds cover nearby. Joshi killed Shadz in an earlier season. This encounter gives their story another chapter. |
| grudge-callback | 26 | 0.8% | Adur turns as Shadz lunges. The dagger hits him in the chest. The wound is fatal. After Adur is killed, Rick blames Shadz and swears to get even. |

## 7. Scenario pools under most pressure

Phase × category × biome cells ranked by plays per distinct wording seen across all 3200 games. High ratios mean a returning viewer meets the same lines season after season.

| Phase\|category\|biome | Plays | Templates | Distinct wordings | Plays per wording |
| --- | --- | --- | --- | --- |
| opening\|opening\|ruins | 42200 | 60 | 429 | 98 |
| finale\|finale\|ruins | 7271 | 108 | 146 | 50 |
| opening\|opening\|tundra | 1354 | 4 | 28 | 48 |
| opening\|opening\|mountains | 1338 | 4 | 28 | 48 |
| opening\|opening\|swamp | 1304 | 4 | 28 | 47 |
| opening\|opening\|forest | 1303 | 4 | 28 | 47 |
| day\|hazard\|ruins | 2298 | 6 | 50 | 46 |
| opening\|opening\|desert | 1221 | 4 | 28 | 44 |
| night\|announcement\|forest | 1442 | 3 | 38 | 38 |
| day\|announcement\|forest | 1403 | 3 | 37 | 38 |
| day\|announcement\|mountains | 1358 | 3 | 37 | 37 |
| night\|announcement\|swamp | 1392 | 3 | 38 | 37 |
| night\|announcement\|tundra | 1371 | 3 | 38 | 36 |
| day\|announcement\|swamp | 1330 | 3 | 37 | 36 |
| day\|announcement\|tundra | 1326 | 3 | 37 | 36 |
| night\|announcement\|mountains | 1336 | 3 | 38 | 35 |
| day\|social\|ruins | 13516 | 64 | 390 | 35 |
| night\|announcement\|desert | 1290 | 3 | 38 | 34 |
| day\|announcement\|desert | 1255 | 3 | 37 | 34 |
| night\|social\|ruins | 14143 | 69 | 430 | 33 |
| night\|hazard\|ruins | 1340 | 6 | 50 | 27 |
| day\|conflict\|ruins | 38866 | 295 | 1888 | 21 |
| day\|survival\|ruins | 16029 | 238 | 876 | 18 |
| day\|hazard\|swamp | 821 | 9 | 50 | 16 |
| night\|survival\|ruins | 11719 | 172 | 724 | 16 |

## 8. Returning viewer (10-season campaigns, lore carry-over)

Share of each season's lines that the viewer already heard in an earlier season of the same campaign.

| Season | Campaigns | Event wordings already seen | Confessionals already heard | Announcer lines already heard | Past-season callbacks per game |
| --- | --- | --- | --- | --- | --- |
| 1 | 40 | 0.0% | 0.0% | 0.0% | 0.0 |
| 2 | 40 | 1.0% | 0.0% | 0.0% | 1.9 |
| 3 | 40 | 2.3% | 0.1% | 0.0% | 2.0 |
| 4 | 40 | 3.6% | 0.2% | 0.0% | 1.7 |
| 5 | 40 | 6.7% | 0.3% | 0.0% | 1.9 |
| 6 | 40 | 9.4% | 0.9% | 0.0% | 2.1 |
| 7 | 40 | 13.3% | 2.4% | 0.0% | 2.0 |
| 8 | 40 | 15.0% | 3.7% | 0.0% | 2.0 |
| 9 | 40 | 17.0% | 5.1% | 0.0% | 2.1 |
| 10 | 40 | 19.4% | 4.9% | 0.0% | 1.9 |
