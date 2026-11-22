# Salinlahi playtest and visual evidence

Salinlahi is a desktop browser game about four objects in José Rizal’s prison cell. Players choose which memories to visit, recover four stanzas, order them on the writing desk and hide the farewell in an alcohol stove. The GDD records the historical sources, the choices made for the exhibit and the correspondence with Unity 6.3 URP. [Working GDD](<../Docs/Salinlahi - GDD.md>)

## Run and reproduce

From the project directory, run `npm ci` on a fresh checkout, then `npm run dev`. Open [the local game](http://127.0.0.1:5173/). The portrait, fonts, original geometry and sound are local. The game needs WebGL 2 and accepts the first player gesture to unlock Web Audio.

For the release build, run `npm run build` and `npm run preview`. The browser test defaults to the dev server. Set `GAME_URL` to the preview URL to test the built files. Run `npm run qa -- --paced` for a reading-paced visit or `npm run qa` for the same assertions with shorter reading pauses. The test uses installed Google Chrome on Windows or Playwright Chromium elsewhere.

## Assets and scene

The world builder places all five rooms in one scene at x = 0, 500, 1000, 1500 and 2000. Each location reuses the camera and light rig. The full-screen pass hides the camera teleport at full parchment coverage. Meshes, printed marks and material maps are built in the browser. The stereo ambience is synthesized locally before entry, and playback begins on the first gesture. The paid-service credential check found no keys and started no generation jobs. [World assembly](../src/world.ts) · [Surface materials](../src/art-materials.ts) · [Parchment pass](../src/parchment.ts) · [Web Audio](../src/sound.ts)

The title uses a bundled public-domain photograph of Rizal. The font directory includes the three families’ OFL licenses. [Portrait](../public/rizal.jpg) · [Archival image credit](https://commons.wikimedia.org/wiki/File:Jose_Rizal_full.jpg) · [Font files](../public/fonts)

## Player input and progression

The paced production run reached the historical record in **4 minutes 38.72 seconds** of active play. That included a reading pause for every stanza and a visit to every counterfactual. The run continued through Play Again and a fresh memory. TypeScript and Vite completed without errors or warnings. Headless Chrome recorded zero page errors, console errors, warnings or failed requests. All eighteen capture reports passed the director’s manifest check. [Recorded results](playtest/results.json)

- The browser entered through the title button, looked around from the desk, changed to first person, locked the pointer, walked into the desk and a wall, and aimed the reticle to enter a memory using E. It also clicked the actual Berlin chapter geometry.
- The route visited Berlin, Calamba, Fort Santiago and Dapitan. Every counterfactual acted on its object, delivered a consequence and a first-person response, and returned the player to the historical object. The test checked the spent object, the room lighting and the new slip. A second visit after replay chose a documented action directly.
- The browser changed English and Tagalog, captions and sound. A Web Audio analyser measured the output before and after mute. The end record has four facts, source links and credits in both languages.
- Each Spanish stanza has five lines and a reading in the selected language. The browser opened all four readers, consulted a dated cell prop, returned to the same arrangement, and exchanged slips using a drag, two clicks and an arrow key.
- Correct ordering folded the sheet. The stove waited for a separate click. The browser followed the sheet into the stove, observed the clue to Trinidad, reached the historical record and used Play Again. All memories, spent choices, loose slips and the order reset.
- A second full production playthrough made all four documented choices directly, put the stanzas in order, clicked the folded sheet itself and reached the same end. Its contact sequence shows the paper crossing the rim and disappearing into the bowl. [Placement sequence](playtest/stove-contact.png)

The echoes took 5.000 seconds of game time each. The first visible restored frames arrived at 5.0043, 5.0039, 5.0036 and 5.0037 seconds. The audio analyser measured 0.00369 RMS with sound on and zero after mute. This verifies signal and mute behaviour. Headphone balance remains a listening-test item.

## Screenshots

The eighteen 1440 × 900 captures use the same playthrough. Individual PNGs are full resolution. The motion strip samples the unpaused Berlin rewind and the final placement. A separate sequence follows the first-person approach to the desk. [Contact sheet](playtest/overview.jpg) · [Rewind and placement](playtest/motion.png) · [First-person movement](playtest/locomotion.png) · [Run results](playtest/results.json) · [Capture manifest](evidence.json)

| Moment | Captures |
| --- | --- |
| Opening and cell | [Title](playtest/title.png) · [Seated](playtest/cell-seated.png) · [First person](playtest/cell-first-person.png) · [Dated hover](playtest/completed-hover.png) |
| Parchment transition | [Ember edge](playtest/burn-edge.png) · [Covered teleport frame](playtest/burn-peak.png) |
| Four memories | [Calamba](playtest/calamba.png) · [Berlin](playtest/berlin.png) · [Dapitan](playtest/dapitan.png) · [Fort Santiago](playtest/fort-letter.png) |
| Berlin counterfactual | [Page catching fire](playtest/berlin-echo.png) · [Restored table and spent object](playtest/berlin-restored.png) |
| Writing and farewell | [Stanza assembly](playtest/assembly.png) · [Consulting the cell](playtest/glance.png) · [Paper fold](playtest/fold.png) · [Cocinilla](playtest/cocinilla.png) · [Trinidad’s clue](playtest/parting-clue.png) · [Historical record](playtest/summary.png) |
| Additional viewport | [Tagalog cell at 1280 × 720](playtest/tagalog-1280.png) · [Independent pixel inspection at 1280 × 720](inspector/desktop-HubExploration.png) |

## Rendering and coverage

At 1280 × 720 on Intel UHD graphics with the Direct3D 11 ANGLE backend, the independent inspector counted **88 draw calls, 84,631 triangles, 204 resident geometries and 57 textures** in the seated cell. Its desktop reference budgets are 300 calls, 750,000 triangles, 300 geometries and 60 textures. Measured pixel entropy was 5.19 bits, edge density 0.325, luminance contrast 101.6 and dominant colour share 0.204. [Inspector measurements](inspector/desktop-HubExploration.json)

At 1440 × 900 the Berlin choice table used 30 calls and 12,983 triangles. The ending used 49 calls and 71,853 triangles. The four acquired slips and folded sheet brought the final texture count to **62**, two above the inspector’s starting budget. Their separate maps preserve distinct handwritten pages. At the captured instants the seated cell averaged 38 frames per second over its recent frame window and Berlin averaged 60. These measurements include headless screenshot overhead. Full runs on Firefox, Safari and lower-end hardware remain unverified. [Seated cell measurements](playtest/cell-seated.json) · [Berlin measurements](playtest/berlin.json) · [Ending measurements](playtest/summary.json)

## Art review

The game began with a design document, so a before score is unavailable for every category. Scores use the installed Three.js graphics skill’s three reference scenes and its scale from 0 to 3. The four floating work surfaces are intentionally sparse to keep both choices legible.

| Category | Score | Evidence visible in play |
| --- | ---: | --- |
| Art direction | 3 | The manuscript, brass hardware, timber joinery, archival lettering and paper transitions belong to the same period exhibit. |
| Hero objects | 2.5 | The gilt reader, feather and inkstand, framed slate and tied family letter are distinguishable in the seated view. |
| Physical dilemmas | 2 | The two objects on each surface have distinct silhouettes and move when used. Hover gives the intended action in words. |
| Rewards and interactions | 2.5 | Torn slips appear on the desk, spent objects become grey and a dated hover helps solve the final arrangement. |
| Environment | 2 | The masonry doorway reveals a courtyard beyond a furnished cell. The memory tables use their rear space for fog and light. |
| Materials | 2.5 | Cut timber, slate, plated lamp parts, hammered brass, paper fibres and printed marks remain distinct at working distance. |
| Lighting | 2.5 | Bar shadows and warm lamplight anchor the cell. The blue Berlin and green Dapitan tables retain legible printed details. |
| Effects and motion | 2.5 | The ember edge covers the camera jump. The burning page, paper creases and final hand-guided movement carry the story. |
| Interface | 2.5 | Object labels stay with their props, and English and Tagalog fit the desk view and end record. |
| Performance evidence | 2.5 | Real-input progression, renderer counts, independent pixel inspection and motion samples cover active play. |

Average score **2.45 / 3**. Revisions made during visual QA include lifting the lamp shadow off the writing surface, reducing glare on the chimney glass, centring the first-person manuscript target and carrying the folded poem smoothly from the desk to the lip of the stove.
