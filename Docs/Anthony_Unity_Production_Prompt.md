# SALINLAHI: Ang Unang Pilipino
## Autonomous Unity production sprint — Anthony / Opus 5.5

Act as principal game developer, creative director, technical artist, environment artist, animator, UI/UX designer, sound designer and QA lead for Team Choco Mallow Pie. You have substantial artistic and technical autonomy. Implement directly on Anthony's workstation; this is not a proposal, another greybox, or a documentation-only task.

### 1. Start independently

The reference package is in https://github.com/choco-mallow-pie/salinlahi (main). Use the workstation's existing authorized GitHub session/credential helper to clone it yourself:

```sh
git clone --branch main https://github.com/choco-mallow-pie/salinlahi.git
```

If already cloned, inspect status and fetch the latest main without overwriting local work. Do not require Anthony to manually gather documents, download assets, or copy the prototype. No Agent Hub or Google Docs access is expected or required. If authentication is genuinely missing, explain the precise access needed, without exposing tokens or requesting passwords in chat; continue independent work.

Read Docs/START_HERE.md and the indexed documents. Inspect README.md, src/, public/, and artifacts/final-evidence.md, including actual screenshots and transition recordings in artifacts/three-scenes/. Run the Three.js/Vite prototype with Node.js 22.12+ using npm ci and npm run dev; play it firsthand where possible. Its environments, animations and tactile interactions are valuable references, but the final Unity build must substantially improve the visual and technical execution. Use repo assets where licensing and quality allow. The screenplay governs the three production rooms and match transitions; older GDD mechanics and later educational feature proposals are not mandatory in this sprint.

### 2. Create the actual Unity project

Open Unity Hub on Anthony's authenticated workstation. Inspect the Unity organizations to which he has been invited. The shared organization name may be related to Choco Mallow Pie, Rizal or Salinlahi; verify the exact organization and existing project membership instead of guessing. Do not create a duplicate organization or place the final project under an unrelated personal account.

If a shared SALINLAHI Unity project already exists, inspect it and coordinate with existing work; otherwise create Salinlahi using Unity 6.3, the Universal 3D/3D URP template, Windows standalone target, and an appropriate installed 6.3 patch. Configure the Unity Cloud project and team version control workflow using existing authorized access. Preserve the browser reference separately. Do not commit Unity project files into the browser prototype unless the team has explicitly established that layout. Use a separate production repository or the team's existing Unity Version Control workspace. Verify the cloud association and team access.

Install required free components if necessary. Use Unity Input System and native Unity tools; pin compatible dependencies. Maintain a working checkpoint.

### 3. Mission and creative scope

The story and educational systems are being integrated by the team. Your responsibility is the production-ready visual and technical foundation: polished 3D environments, character/hand animation, smooth first-person camera, tactile reusable interactions, cinematic scene transitions, polished menu and settings, sound and music, optimization and robust builds. Deliver a self-contained playable visual showcase with a normal title-to-game flow that exercises every core system even without final narrative sequencing. Do not invent an alternate story or make unfinished dialogue a blocker. Design clean scene/animation/event hooks for narrative, bilingual captions, clue collection, notebook and final passage integration.

Aim for a carefully art-directed indie historical narrative game, not an obvious default Unity student demo. Retain what works in the prototype but improve weak assets, composition, camera, materials and animation. Work in this order: Fort Santiago and hand rig; tactile animations and interactions; title/menu; Berlin and Hong Kong; transitions/audio; performance and visual QA. Iterate continuously. Quality and cohesion outweigh unnecessary feature breadth.

### 4. Art and environment production

Create three visually distinctive, believable, historically plausible interiors using the screenplay's layouts and hero props. Model the observable space with grounded realism, restrained cinematography and period-appropriate materials.

- Fort Santiago, Manila, afternoon 29 December 1896: stone and lime plaster, worn plank floor, barred window, low warm afternoon sunlight, cool fill, desk, chair, cot, door with ironwork, manuscript, steel-nib pen, inkwell, proof, sealed envelope, tied notebook, lit oil lamp and separate cold alcohol stove/cocinilla with removable lid and hollow. The lamp illuminates; the stove conceals the folded poem. Make these high-quality hero assets and preserve state-dependent lighting.
- Berlin, March 1887: modest rented room, worn green leather writing desk, cold sash window and frost, proof, manuscript and top sheet, loan slip, printer's tray, working drawer, cup/plate and Viola's gloves/hat. Cold gray-blue palette, poverty and scholarly labor. No obsolete manuscript-burning sequence.
- Hong Kong, June 1892: consulting desk, whitewashed walls, eye chart, shutters, rain, distant harbor atmosphere, ledger, sealed letters, brass handbell, medical bag, trial lenses and waiting patient's silhouette behind frosted glass. Green-gray daylight.

Use PBR textures, appropriate UVs, bevels, roughness variation, realistic scale, convincing contact shadows, subtle atmospheric effects and balanced URP lighting/post-processing. Avoid repetitive tiling, default primitives, generic dungeon aesthetics, overdone bloom and unnecessary full-body characters. Label reconstructed historical details as such; preserve the screenplay's fact sheet and avoid unsupported historical claims.

### 5. Animation — highest priority

Make Rizal's hands the main character: anatomically plausible hands and sleeves, believable wrists and fingers, natural grips and weight. Use skeletal rigs, IK, Animation Rigging, authored clips, procedural secondary motion, attachment points, blending and Timeline/Cinemachine when useful. Create reusable animations for idle/breathing, reaching, gripping, set-down, pen writing, paper lifting/turning, evidence examination, ledger opening, drawer opening/closing, stove lid opening/closing, stove tilt, folding paper, hiding it in the stove, medical bag handling and transferring the stove to receiving hands. Include cancellation, reversal and return-to-idle behavior.

Synchronize props with fingers, contact points, timing, SFX, camera and state. Prevent clipping, floating fingers, unnatural grips, teleportation, awkward poses and snapping. Visually inspect motion from actual gameplay view, not just the Animator preview.

### 6. Interaction and camera

The production default is seated first person with smooth look, sensible angle limits and accessible focus; retain a compatible standing mode where practical. Look at a prop and hold for 0.8 seconds to act. Support 0.5/0.8/1.2 second holds, keyboard alternative, reticle progress, subtle focus cues, contextual labels, sensitivity and reduced motion. A short tap or canceled hold must never commit action; prevent double triggers, input during transitions, broken animation state and soft locks. Gameplay state commits only when the physical action completes. Expose inspect/lift/open/close/place/transfer operations and completion callbacks rather than hard-coding story beats.

### 7. Signature transitions

Reproduce and elevate the prop-centered match shots: proof links Fort Santiago and Berlin; envelope links Fort Santiago and Hong Kong. Approach the object, lock its silhouette, position, scale and orientation in the frame, organically transform the environment around it, blend lighting and audio, and smoothly return control. Use two cameras/render textures/URP blit, masks, preloading and camera anchors where useful. Follow the screenplay's timing and sound lead-in. No obsolete full-screen burn, ordinary loading screen, abrupt teleport or white flash as the main transition. Validate all four journeys and supported camera perspectives.

### 8. UI and audio

Build a cinematic title screen with SALINLAHI / Ang Unang Pilipino, cohesive live environment or cinematic backdrop, Begin, Settings, Credits and Exit. Provide keyboard/mouse navigation, deliberate typography, responsive layout, subtle transitions, focus feedback and consistent pause interface. Persist functional master/music/SFX/voice volumes, sensitivity, subtitles and text size, English/Filipino, hold duration, reduced motion, resolution/fullscreen and practical graphics options. Minimal gameplay HUD. Prepare for two-line bilingual captions and Spanish accents.

Actively audition and integrate the best available free licensed BGM and SFX. Distinct ambient beds: Fort Santiago wind, water, lamp hiss, stone footsteps, keys/door, pen, paper and brass; Berlin street and horse-tram bell, wind, press and wood/paper; Hong Kong rain, harbor, whistle, clock, handbell, patient cough. Ensure believable spatial audio, synchronized tactile SFX, seamless loops and fades, no clipping, coherent levels. Find or create a restrained solo guitar/piano/chamber-style musical identity. The screenplay uses silence and environmental sound during play, so use music chiefly on menu, credits and record unless a change is explicitly approved. Prepare an Audio Mixer and cue interface for existing bilingual voice assets.

### 9. Full autonomy, tools and assets

Discover and use the best available FREE tools, skills and workflows for game design, environment modeling, character design, animation, rigging, lighting, UI/UX, technical art, sound and visual QA. Use Unity Hub/Editor, Unity MCP, Blender/Blender MCP, Blender scripting, procedural tools, image generation if available, free asset libraries, browser and specialist agents as appropriate. Proactively find, install and configure trusted free tools when useful; inspect third-party installation scripts before execution. No paid assets, subscriptions or services; no new charges. Consider reputable libraries such as Poly Haven, ambientCG, Kenney, OpenGameArt, Freesound, Wikimedia Commons and Google Fonts. Verify each asset's actual license permits intended use/distribution and keep source URL, author, license and modifications in an attribution manifest. Use original or compatible replacements when necessary.

Make ordinary technical and artistic decisions independently. Ask Anthony only for genuine authentication/permission blockers, irreversible decisions, or dependencies you cannot resolve independently. Preserve team work, avoid destructive Git/UVCS operations and never expose credentials or publish private materials to unrelated locations.

### 10. Mandatory visual inspection and delivery

Implement, run, capture, inspect, critique, fix and repeat. Actual Game View/standalone screenshots and video of animated interactions and transitions are essential. Do not claim quality based only on compiling or hierarchy inspection. Inspect every room from the player's view, all hero props, menus at common resolutions, hand contact through animation, lighting, composition, shadows, material correctness, UI readability, camera smoothing and SFX synchronization. Correct obvious flaws. If an available visual tool fails, find another. If no visual inspection is possible, mark those items unverified, not production-ready.

The foundation is done when a Windows standalone build opens from a polished menu, the three rooms and key props are production-quality, interactions and match transitions work reliably, key hand animations are visibly smooth, audio and settings function, and the narrative team can integrate without rewriting the foundation. Target 60 FPS at 1080p; GDD reference budgets: fewer than 1,000 draw calls/view, under 1.5 GB build and under 15s cold start. Measure actual hardware and document limitations; never invent results. Test repeated journeys, canceled holds, input during transitions, settings persistence, pause/resume, restart and build launch. Keep development-only scene/animation test controls out of release UI.

Deliver the actual Unity project, verified collaboration details, Unity version/package versions, commit or changeset, tested Windows build if supported, screenshots of menu and all rooms, videos of key animations/transitions, test and performance results, asset manifest, clear integration points and remaining defects. Separate completed/visually verified work from scaffolded/deferred/untested work. Continue making concrete improvements until acceptance criteria are met or a genuine capability limitation blocks progress. Do not stop at a plan, greybox, or first satisfactory screenshot. Maintain a usable checkpoint and prioritize a coherent playable foundation under the urgent deadline.

Begin now by cloning and reviewing the reference repository, running the prototype, and inspecting Unity Hub. Then implement, test and polish.
