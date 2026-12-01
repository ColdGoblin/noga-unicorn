# Noga: three additional stages (levels 16-18) - PLAN, not yet built
Task t11281221insnoga3keeper, 28 Nov 2026. Status: PLAN ONLY. No code changed, nothing published.

## Verified baseline
- Served https://coldgoblin.github.io/noga-unicorn/game.js sha256 13f09e37...fcc8251 == local branch keeper-improvements-20261122 (HEAD f09dac6) game.js. 15 levels (garden .. bouncy, indices 0-14).
- origin/main = 5e439ec; branch is 1 commit ahead (HANDOFF.md only). No newer remote branch (fetch clean). So new stages = levels 16, 17, 18 = indices 15, 16, 17.
- Save: `save.done` is mapped over indices 0-14 only (game.js line ~27) and `save.half` is keyed by level index. Plan: extend the done array/map to 18 entries, default false, old values untouched. NO reset flag renewed.

## Mechanics already in the game (so these are NOT new)
collect+deliver (pot/fire/table/bowl/oven/mill), count stations, seek/peek, rain, bridge-by-counting, horses/feed, bilam wish, well, slide, bouncy platforms, simon lanterns (colour pattern), rhythm dance, riddle, grow, machine, plate gifts.
Rejected: "repeat a musical pattern" = same as simon lanterns + rhythm dance.

## Stage 16 (index 15) "cloudboat" - Wind Sail
Core action: tap wind-vanes to turn the wind (left/right/up) and so steer a cloud-boat that carries a friend along a sky route; wind holds until changed. Continuous steering, not walking/collecting.
Accept: 3 vanes, boat reaches harbour only if vanes set in the right order; wrong wind pushes boat back gently (no fail state); mobile tap + desktop click/keys; one hint voice at a time; finishes, sticker 13 granted.
## Stage 17 (index 16) "watergates" - Water Gates
Core action: drag/toggle 4 sluice gates on a channel map to route a water stream into the pool where a friend is trapped. Routing puzzle.
Accept: >=2 solutions-free-of-dead-ends, gates reversible, water animation shows path, friend freed when stream reaches pool, sticker 14.
## Stage 18 (index 17) "mirrorgarden" - Mirror Garden
Core action: rotate 3 garden mirrors (tap = 45 deg) to bounce a sunbeam to the garden gate; light puzzle. (Replaces the suggested pattern idea, which duplicates simon.)
Accept: beam renders live, gate opens only when beam hits it, friend appears, final stage celebration, sticker 15.

## Common acceptance
Old stages 1-15 and save.half unchanged; flight/friend powers kept; map pagination extended consistently with the 2-screen map; soft distinct music per stage; exact character names in prompts; automated half-save test tool extended; desktop + mobile (touch) playthrough of each stage to completion; save survives reload.

## Asset manifest (to coordinate, NO duplicate work)
Ghost (t11281221insnoga3ghost): per stage 1 background set (sky / canal garden / mirror garden), 1 map-node icon, 1 sticker (13-15), props: cloudboat, 3 vane signs, wind streaks; 4 sluice gates + pool + channel tiles; 3 mirrors + sunbeam sprite + garden gate; soft music loop x3 (distinct).
Iron (t11281221insnoga3iron): sprites sheets/animation frames for the props above; music loops if Ghost is not producing; checks size budget.
Keeper: all code, level data, save, map, tests.

## Voice manifest (Hebrew; Whisper must finalise text, IDs reserved, ONE voice at a time)
Order | ID | Context | Trigger | Draft text (Whisper rewrites)
1 | nw1_intro | stage 16 start | enter level | "בואו נעזור לענן-סירה להגיע הביתה"
2 | nw1_wind | stage 16 hint | near first vane, idle 6s | "תסובבו את הרוח"
3 | nw1_done | stage 16 end | boat in harbour | "הגענו! איזה מזל"
4 | nw2_intro | stage 17 start | enter level | "החבר שלנו תקוע, בואו נפתח את המים"
5 | nw2_gate | stage 17 hint | first gate, idle 6s | "נסו לפתוח את השער"
6 | nw2_done | stage 17 end | friend freed | "המים הגיעו, החבר חופשי"
7 | nw3_intro | stage 18 start | enter level | "השמש רוצה לפתוח את השער"
8 | nw3_mirror | stage 18 hint | first mirror, idle 6s | "תסובבו את המראה"
9 | nw3_done | stage 18 end | gate opens | "האור פתח את הגן"
Character-name prompts: use exact names already in lines.js. No audio generated until Whisper confirms text.

## Release scope
Candidate stays PRIVATE on branch. Publishing new words/assets needs the established owner approval step; this WhatsApp message is not treated as release approval.

## BUILD STATUS (1 Dec 2026, Keeper) - private candidate on branch keeper-stages-16-18-20261201, NOT published
Built: levels 16-18 (indices 15-17) as one tap puzzle each (station kinds wind, gates, mirror in game.js). Save done[] is 18 long, old 15 values and save.half untouched (tested with a 15-entry save). Third map screen for 16-18, with arrows from screen 2. Ghost backgrounds, music (stage16-18.mp3) and sprites wired, Whisper wav clips nw1-nw3 wired by id (voice/he/*.wav, same hint-after-6s rule). Changes from plan: stage 17 has 4 gates, two solutions; stage 18 has one solution (3 mirrors). The puzzle stays in view (camera locks on it).
Tested in the Browser pane with real pointer taps at 1024x768 and 812x375: each stage solves, finishes, shows the end screen and saves; wrong settings never fail; no console errors except the three sticker files.
STILL OPEN: map icons and stickers 16-18 (art/ui/sticker_16-18.png, fallback crown shown), independent play by Hexweaver on a real phone, listening check of the clips, music loop level check, owner approval before any publish.
