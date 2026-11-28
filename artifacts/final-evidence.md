# Salinlahi production playtest

This build follows Fable’s screenplay through three playable places. Fort Santiago is the present on 29 December 1896. The player can visit Berlin in March 1887 and Hong Kong in June 1892 in either order. Both memories feed the family visit back in the cell. [Production screenplay](../Docs/Salinlahi_Production_Screenplay.md)

## What the browser exercised

| Route | Inputs and observations |
| --- | --- |
| Berlin first | Held the pen, listened to the arrival, lifted the manuscript sheet by clicking and holding the exposed 3D mesh, read the printer’s estimate, heard Rizal weigh the loan, and put the proof in the tray. The trip back started on its own. After inspecting the stove, the player uncovered the Hong Kong letters, heard the cost of leaving, and entrusted them to the doctor. [Timed run](three-scenes/playthrough.json) |
| Hong Kong first | Left the clinic with the ledger lifted, returned, read the instructions, rang the bell and reloaded. The letter remained covered until the player lifted the ledger again. The runner took Berlin’s drawer alternative, left, returned and opened it. Each true destination became usable after the player reversed the imagined choice. [Revisit run](three-scenes/revisit/playthrough.json) · [Hong Kong](three-scenes/revisit/hong-kong-what-if.png) · [Berlin](three-scenes/revisit/berlin-what-if.png) |
| Final passage | Wrote the last line, folded the page, tucked it into the cold stove, closed the lid and handed the stove to the family. One route first discovered the hollow after folding and revisiting the finished Berlin desk. The notebook became available after the departure and 15 seconds of silence. The test held all eight pages, went back one, closed the cover, revisited Hong Kong, and used two holds on the pen to start again. [Family visit](three-scenes/family-visit.png) · [Empty desk](three-scenes/after-the-visit.png) · [Open notebook](three-scenes/historical-record.png) |

The test exercised 18 distinct spoken cues and decoded all 36 English and Filipino MP3s. The production treats the private voice as dramatization. The two languages share the Spanish last line, the whispered English warning and the relative’s response. Stock synthetic voices perform the dialogue. A fluent Filipino listener’s assessment of phrasing and a first-time student’s account of what Rizal risked remain human playtest questions. [Voice credits](../public/voice/credits.txt)

At 390 × 844 pixels, the two Filipino subtitle cards for F06 displayed for about three seconds each, within the viewport.

The timed route (recorded before the title-menu overhaul) uses real audio playback and scripted intervals for looking around. The revisit run includes both alternatives, extra journeys, a language change, a pause and a reload. Below, time ends when the player can open the notebook. The record can be read indefinitely.

| Measured from setting down the pen | Family receives the stove | Notebook offered |
| --- | --- | --- |
| Berlin first | 3:48 | 4:23 |
| Revisit and reload route | 4:31 | 5:04 |

## Camera and rendering

The proof occupied 40% of frame height during the locked interval. The envelope occupied 30% of frame width. All four journeys stayed within 0.000001 pixel of their locked vertex positions. Sound enters at 1.5 seconds, the visible change begins at 2.0 seconds, and control returns at 4.8 seconds on entry or 4.4 on return. The regression also covered portrait resizing, reduced motion, and the player’s standing position and direction on return. The player could step sideways immediately after standing. [Four transitions on video](three-scenes/match-motion.webm) · [Frame comparisons](three-scenes/match-shots.jpg) · [Measurements](three-scenes/match-metrics.json)

The hardware-backed desktop inspection passed on Intel UHD Graphics. Both images contained nonblank WebGL output and produced zero page or console errors. The inspector reported 64–66 resident textures against its reference budget of 60. Its counts cover all three rooms. The screenshots of the opening, evidence, alternatives, stove and notebook show the actual browser game. [Title inspection](three-scenes/desktop-title.json) · [Cell inspection](three-scenes/desktop-cell.json) · [Twelve scene details](three-scenes/scene-objects.jpg) · [Afternoon light](three-scenes/afternoon-light.jpg)

## Reproduce

From a clean checkout run `npm ci` and `npm run build`. Run `npm run dev` in one terminal. In another, run `npm run qa -- --paced` for the Berlin-first route or `npm run qa -- --explore` for the alternate route. Set `GAME_URL` if Vite serves a different URL. The camera regression starts its own local server with `node tests/match-render.mjs`. Each command uses Playwright with installed Chrome on Windows or its Chromium browser elsewhere. [Game inputs and sources](../README.md)
