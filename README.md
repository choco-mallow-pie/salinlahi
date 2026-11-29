# Salinlahi · Ang Unang Pilipino

A five-minute first-person history game about José Rizal. Begin in the death cell at Fort Santiago on the afternoon of 29 December 1896. A proof sheet takes you to Berlin, where a friend offers to pay the printer. A sealed envelope takes you to a clinic in Hong Kong, where Rizal must decide what to leave behind before sailing for Manila. The visit ends when his family carries the farewell out of the cell.

## Play locally

Use Node.js 22.12 or newer and a desktop browser with WebGL 2. From the project root run `npm ci` and `npm run dev`, then open the local address printed by Vite. `npm run build` creates the static site in `dist/`, and `npm run preview` serves that build. The models, images, typefaces and voice tracks ship with the game.

### Faster local development preview

`npm run dev` now defaults to a lightweight GPU-backed preview: a maximum 1280-pixel render edge, 30 FPS (10 FPS when paused), smaller shadow maps, and fewer shadow updates. UI stays at the browser's native resolution. The reduced workload does not change story rules, save data, or hold durations.

- Normal editing: open the Vite URL as usual.
- Full visual review: append `?quality=full` to the URL.
- Lightweight mode on a production build: append `?quality=lite`.
- Production builds and existing `?qa=1` tests default to the original full-quality settings; explicit quality parameters override the default.

The renderer requests a high-performance WebGL GPU in either mode. Enable hardware acceleration in your browser and, on hybrid-GPU Windows laptops, assign the browser to the high-performance GPU in Windows Graphics settings. The browser/OS ultimately decides which GPU is used. This change reduces CPU/GPU work and render-target memory, but does not move browser rendering to the Vite server.

Start standing in first person. Use WASD to move and the mouse to look; hold E or the left mouse button on an object for 0.8 seconds to act, or release early to cancel. Click the view to recapture the mouse if the browser releases it. Press G to sit or stand, H for contextual guidance, and R to replay the last completed voice line. In seated mode, drag to look, focus visible objects with the arrow keys, and hold Space to act. The HUD shows only a reticle, contextual prompts, temporary location/guidance text and subtitles. Look speed and perspective are accessible in Settings.

L switches English and Filipino, C toggles captions, and M toggles sound. P pauses. **Hold Escape for 0.8 seconds** to skip an active voice line; during the Fort Santiago opening it skips the full introduction and unlocks the two memory props immediately. A short Escape tap still opens Pause (or backs out of an inspection); Escape also closes the journal normally. The pause menu offers 0.5, 0.8 or 1.2 second holds, a look-speed slider, and **Clear progress and start over** (confirmation required; preferences are retained). In either memory, hold the proof or the envelope to return to Fort Santiago. Partly explored rooms, completed choices and heard dialogue persist in this browser after reloading.

Select **New Game** to begin immediately, or **Continue** to resume a saved visit. **Settings** opens the same preference and reset controls available during gameplay. After examining the hidden evidence, look at either destination to hear Rizal weigh its cost. The Berlin drawer and Hong Kong bell each create a different afternoon that stays as you left it. Reopen the drawer or lift the ledger to undo it. In the cell, writing, folding, finding the stove’s hollow, tucking the poem, closing the lid and the handoff each have their own physical action. The family leaves before the notebook becomes available. Its eight pages turn at your pace.
### Living memories

Hold the proof sheet or envelope from your current viewpoint. The transition now captures that exact object-relative perspective rather than forcing a cinematic close-up or widening the camera on arrival. The room dissolves around the matched object in about two seconds. The standing/seated camera inherits the arriving pose, including its field of view. If an unusual angle would place the player inside furniture or outside the destination's navigable space, the destination position is adjusted to the nearest safe point without changing the matched rotation or zoom; that exceptional transition uses a room dissolve rather than a false silhouette lock.

Fort Santiago keeps its existing grade. Berlin retains silver-blue shadows and Hong Kong a jade-and-ivory palette, but both memories now share a dreamlike visual language: asymmetric ink-like lobes that fold in and out at different rates, broken smoky filaments, gentle peripheral refraction and faint displaced optical echoes. The irregular contours remain distinct while the slower motion, translucent darkness and softened haze preserve the room details. The centre remains sharp and the screen-space effect never moves the camera. The existing WebGL composite shader uses no extra post-processing pass or full-size framebuffer; only peripheral memory pixels use two additional room texture reads, with weaker displacement in lite mode; during a matched transition, silhouette checks protect the object from the displaced samples. The effect follows the room transition, stops while paused and leaves HUD and subtitles unaffected. The system reduced-motion preference freezes the dream effect, reduces the static displacement and retains the simple transition blend.

The isolated shader/transition regression is `node tests/memory-look.mjs`; close standing entry into Berlin and proof alignment are checked with `node tests/berlin-proof-match.mjs`; the full-scene GPU regression is `node tests/match-render.mjs`. Earlier recorded screenshots and match metrics in `artifacts/three-scenes` predate this camera and dream treatment.

## Screenplay and design

**Berlin fire playtest — 29 November 2026.** After lifting the manuscript sheet and reading Viola's printer estimate, Berlin offers the original drawer hesitation, a **lit iron brazier** to imagine destroying the manuscript, and the printer's tray for the historically documented outcome. Holding the brazier sends the manuscript into animated flames and leaves charred fragments. An explicit bilingual what-if sequence and Rizal's recorded regret (B06) explain what was lost. The imagined action then **rewinds automatically** to the intact manuscript, and a persistent in-world parchment prompt plus a pulsing printer's tray guides the player back to the documented decision. No second hold on the fire is needed; the book is never permanently destroyed. The burn is explicitly a **what-if**, not something Rizal did. The drawer remains reversible, as before. The screenplay's previous *no-fire* set description was superseded only for the interactive browser prototype, with the transition shaders unchanged.

**Opening pacing adjustment.** The Spanish phrase *Mi último adiós* has been removed from Rizal's opening voice because the poem was originally untitled. The existing actor recordings now stop at the previous sentence (the final title audio is not played); the bilingual caption and local dialogue snapshot reflect this adaptation. A shorter sentry pause starts the second thought sooner. The exhibition still explains that the poem received its familiar title later. The original connected screenplay was not edited by these local repository changes.

**Dialogue revision — 29 November 2026.** The active spoken script and captions follow the [revised Screenplay tab](https://docs.google.com/document/d/1rZbA9NeCcOa0vSBeknayJqrN4P4AQHda5DzBSoUn9a8/edit?tab=t.iyvqvl6bo0yb). The exact bilingual cue snapshot is [Dialogue_2026-11-29.json](Docs/Dialogue_2026-11-29.json), which supersedes the older screenplay's dialogue table. Both languages have updated, bundled MP3s and timed caption cards; F05 and F06 now contain no narration. The optional B06 and R01/R02 tracks remain prepared but are not yet triggered; the playable Berlin fire uses a reversible visual what-if, an ember sound and a bilingual consequence card. The 29 November voice synchronization originally changed dialogue only; the subsequent browser update adds the fire and faster introduction while preserving the other mechanics. Start a New Game to hear the revised opening from the beginning.


The team’s GDD v0.2 describes the broader Unity design. This browser edition counts Fort Santiago as one of its three scenes and uses two memories in either order. The player lifts covers, examines the evidence underneath, and uses it in a separate physical action. The closing words are written, folded and handed on in the cell.

- [Ang Huling Pahina — rhyme-based clue-to-poem design](Docs/Ang_Huling_Pahina_Rhyme_Spec.md) (selected prototype direction; not implemented)
- [Game design document v0.2](<Docs/Salinlahi - GDD v0.2.md>)
- [Screenplay prompt for Opus 5.5 Max](<Docs/Opus screenplay prompt.md>)
- [Production screenplay and bilingual voice cues](<Docs/Salinlahi_Production_Screenplay.md>)
- [Browser playtest and visual evidence](artifacts/final-evidence.md)

## Historical material

Rizal’s private voice, the family’s dialogue, the paper props and the arrangements of the rooms are dramatic reconstructions. The last visit compresses the afternoon. Historical accounts differ on which sister physically received the stove.

- Máximo Viola and the printing of *Noli Me Tángere*. [National Museum of the Philippines](https://rizal.nationalmuseum.gov.ph/scholar/maximo-viola/)
- Rizal’s letters 550 and 551 of 20 June 1892 occupy pages 346–348. On page 348 he asks for publication after his death. The game puts those words on reconstructed envelopes. [Epistolario rizalino, vol. III](https://www.cervantesvirtual.com/s3/BVMC_OBRAS/9ba/d25/afa/bed/46f/ebf/4b7/7ef/a68/3db/c2/mimes/9bad25af-abed-46fe-bf4b-77efa683dbc2.pdf)
- The family visit, the alcohol stove and the poem. [Intramuros Administration](https://intramuros.gov.ph/mnr/) · [National Parks Development Committee](https://npdc.gov.ph/light-and-sound-complex/) · [Spanish poem](https://www.gutenberg.org/ebooks/18600)
- The March 1887 printer and the typography of the title page. [Philippine Information Agency on the NHCP facsimile](https://pia.gov.ph/news/facsimile-copy-of-noli-me-tangere-now-released/) · [Biblioteca Virtual Miguel de Cervantes, original held in Madrid](https://www.letrasmexicanas.mx/portales/biblioteca_nacional_de_mexico/obra/noli-me-tangere-novela-tagala/)
- The period views and portrait. [Berlin, Library of Congress](https://www.loc.gov/item/2002713620/) · [Hong Kong, John Thomson, Wellcome Collection](https://wellcomecollection.org/works/fyzgdx28) · [Portrait of José Rizal](https://commons.wikimedia.org/wiki/File:Jose_Rizal_full.jpg)
- Rizal’s illustrated cover of the first edition of the Noli. [Public-domain scan](https://commons.wikimedia.org/wiki/File:Noli_Me_Tangere.jpg)
- The Intramuros doorway uses a cropped view of Calle Nueva in 1899. [Library of Congress](https://www.loc.gov/item/2003690127/)

### Interactive farewell (Prototype A)

This branch integrates the four-strip rhyme experiment into the real 3D game. Run the usual `npm run dev` and open the root URL. Hold the manuscript at the Fort Santiago desk (or open Talaang Aklat and choose Open the poem). The Berlin/Hong Kong evidence and committed choices unlock fragments; restore all four to enable writing the final line. The existing fold, stove and family handoff remain unchanged. The older standalone prototype is a reference only. Spanish wording and thematic connections are provisional; read-aloud uses an available Spanish browser voice.
