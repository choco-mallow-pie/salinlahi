# **Salinlahi: Ang Unang Pilipino — Working GDD & Technical Spec**

**Document Status:** Playable browser vertical slice. The Unity 6.3 URP specification remains the port target.

**Academic Context:** 4th-Year Computer Science × *Life and Works of Rizal* Integration Project

**Target Platform & Engine:** Standalone PC Build — Unity 6.3 (3D Universal Render Pipeline / URP)

**Playable implementation:** Desktop browser, Vite, TypeScript, Three.js and Web Audio. All five locations, interactive geometry, textures and effects are prepared locally. The archival portrait and fonts ship with the game.

**Target Playtime:** \~5 Minutes (Complete Playable Vertical Slice)

## **1\. Project Overview & Academic Rationale**

### **Project Mandate**

Create an original interactive deliverable that helps future generations learn about, connect with, and remember Dr. José Rizal’s life, works, and ideals.

### **Core Thematic Anchor**

The title—***Salinlahi: Ang Unang Pilipino***—centers on two linked ideas: how Rizal helped forge a shared Filipino national identity (*Ang Unang Pilipino*), and how he consciously passed that torch to future generations (*salinlahi*) even on the eve of his execution.

### **4th-Year CS Integration Rationale**

* **Cross-Disciplinary Engineering:** Applies senior CS competencies—finite state management, custom URP rendering passes/shaders, spatial audio, and diegetic UI—to Philippine historical education rather than producing a passive essay or video.  
* **Active Historical Empathy:** Spatial, tactile gameplay puts players inside Rizal’s decisions instead of presenting textbook dates as static text dumps.  
* **Controlled Vertical-Slice Scope:** A 5-minute runtime built around a single hub environment keeps 3D asset production realistic for a student team while preserving visual polish and stability.

## **2\. Premise, Setting & Visual Direction**

* **Anchor Setting \[LOCKED\]:** Rizal’s prison cell in **Fort Santiago, Manila — Night of December 29, 1896**.  
* **Narrative Framing \[LOCKED\]:** On his final night, Rizal sits at his small writing desk composing *Mi Último Adiós*. Looking at personal objects around the cell triggers playable memory flashes of defining moments from his life—culminating in assembling the poem and hiding it inside his alcohol stove (*cocinilla*) for the next generation.  
* **Environment Strategy \[LOCKED\]:**  
  * **Primary Hub:** One sparse, historically grounded stone-and-plaster prison cell with a cot, trunk, arched doorway, writing desk, oil lamp, *cocinilla* and four memory props.
  * **Memory Stages:** Floating **micro-dioramas** (only a spotlighted desk or focal prop surrounded by dark atmospheric fog—no full secondary rooms).  
* **Visual & Audio Direction:**  
  * Grounded 19th-century Philippine aesthetic driven by URP dynamic lighting (warm oil-lamp key light, dramatic doorway light shafts, post-processing volume profiles).  
  * Subtle ambient soundscape (night crickets, distant Fort Santiago footsteps/bells, paper rustling, scratching quill) that crossfades into era-specific ambience during flashbacks.  
  * English and Tagalog throughout. L or the language control changes the current line, object labels, instructions and historical record immediately. The original poem remains in Spanish. C toggles captions and M toggles sound.

## **3\. Core Gameplay Loop & Mechanics**

### **End-to-End Playable Flow**

**Title Screen → Fort Santiago Cell Hub → Focus Hero Prop → Parchment-Burn Transition → Micro-Diorama & Physical Dilemma (+ "What-If Echo" if ahistorical) → Return to Cell & Unlock Stanza → Repeat for All Four Props → Chronological Stanza Assembly on Desk Paper → Hide Completed Poem in the *Cocinilla* → Educational Summary & Credits**

### **Core Mechanics Breakdown**

1. **Prop Focus & Diegetic Memory Tracking**  
   * Clicking or focusing on a hero object in the cell initiates its flashback.  
   * **Post-Completion Hover State:** Once a memory is completed, hovering over that cell prop displays a clean floating label with the **historical event title and year**, serving as an organic reference tool for the final ordering task.  
2. **Physical Dilemma Interaction (Inside Micro-Dioramas)**  
   * Each memory presents **two physical objects**. Inspect either, then touch one to act. Viewed at the pace of the four narration cues, a memory and its return to the cell take about 45–60 seconds.
   * *Worked Prototype Example (Berlin, 1887 — Noli Me Tángere):* Starving and out of funds, the player faces two hotspots on the desk:  
     * **Lamp Flame / Fireplace:** Burn the manuscript (reflecting Rizal’s real moment of despair before Máximo Viola’s loan).  
     * **Red Pencil / Draft Pages:** Cut a chapter (*"Elias and Salome"*) to afford printing and push forward.  
3. **The 5-Second "What-If Echo" (Non-Punitive Error Handling)**  
   * If the player chooses the ahistorical option, the game **never** shows a red *"Incorrect / Try Again"* screen.  
   * The page flares and chars, the light turns cold, and the player reads a single consequence of the imagined choice. In Berlin a reader in Manila loses the chance to open that page.
   * Rizal’s imagined reply begins before the parchment burn reverses. The alternative object turns gray, and the player can carry out the documented choice.
4. **Chronological Poem Assembly (*Mi Último Adiós*)**  
   * Completing each memory deposits a torn handwritten **stanza slip** on Rizal’s desk representing that chapter of his life.  
   * Once all memories are cleared, clicking the blank paper opens a top-down writing view where the player arranges the stanzas in **chronological order** (able to glance back/hover over the cell props if needed) to complete the final manuscript.  
5. **Tactile Climax (The *Cocinilla*)**  
   * Locking the correct order folds the completed poem. The player’s final manual interaction is placing the folded sheet inside the **alcohol stove (*cocinilla*)**, echoing Rizal’s parting clue to his sister Trinidad (*"There is something inside"*).

## **4\. Playable Memories**

*Four memory beats at roughly 45–60 seconds each, with time to explore the cell, read and arrange the slips, and hide the farewell. Players set their own reading pace.*

| Slot | Status | Cell Hero Prop | Historical Era & Location | Core Dilemma (Ahistorical vs. Historical) | Unlocked Stanza Theme |
| :---- | :---- | :---- | :---- | :---- | :---- |
| **Memory 1** | Locked | A gilt moth-fable reader | Calamba, childhood in the 1860s | Snuff the wick or follow Teodora Alonso’s reading of the moth fable | IV · A child learning to see |
| **Memory 2** | Locked | Quill and manuscript draft | Berlin, March 1887 | Feed the draft to the flame or mark “Elías y Salomé” with the red pencil to shorten the book for printing | III · The first light of a public voice |
| **Memory 3** | Locked | Framed school slate | Talisay, Dapitan, 1892–1896 | Turn the compass toward an imagined escape by sea or take the chalk and finish teaching a pupil | XII · Something of the teacher lives on in the pupil |
| **Memory 4** | Locked | A folded family letter | Fort Santiago, 29 December 1896 | Lower the brass snuffer over the lamp or take up the pen and write the farewell | XIV · Leaving one’s words with family |

The player can visit the four memories in any order. An echo lasts five seconds of active time. Its opening consequence gives way to an imagined first-person response before the burn runs backwards. The other object remains actionable. Each completed choice deposits one corresponding poem slip.

| Memory | First line of the echo | Rizal’s imagined response |
| --- | --- | --- |
| Calamba | The wick goes dark halfway through the story. | Wait, Inay. I want to hear what happens to the little one. |
| Berlin | A reader in Manila will never turn this page. | I can part with a chapter. Let the rest reach home. |
| Dapitan | The school bell finds an empty place at the table. | I gave my word. Besides, a boy is waiting to show me his work. |
| Fort Santiago | There is nothing in the stove for a sister to find. | Trining, there is still a little light. Give me a moment. |

**Historical interpretation**

* Rizal describes his mother reading the fable and a moth falling into the oil. His account leaves the evening undated, so the exhibit uses a childhood decade. The cell objects and private inner voice are dramatic reconstructions. [Rizal, “My First Reading Lesson”](https://www.gutenberg.org/files/48438/48438-h/48438-h.htm)
* The novel appeared in Berlin with financial help from Máximo Viola. The manuscript preserves the omitted chapter. The red pencil makes a visible interaction cue in the game. Contemporary discussion of the original describes its markings in blue pencil. [Introduction to the National Library facsimile](https://xiaochua.net/2026/10/02/introduction-to-the-national-library-of-the-philippines-noli-me-tangere-mini-facsimile/) · [Manila Guardian, UP Diliman collection](https://repository.mainlib.upd.edu.ph/omekas/files/original/61288e9355ecd825678015ae2aa2094cc253b647.pdf)
* Rizal taught and treated patients at Talisay during his exile. The compass represents an imagined escape. The pupil, unfinished chalk line and conversation are original staging. [National Museum of the Philippines](https://rizal.nationalmuseum.gov.ph/essays/rizal-as-hero/)
* Rizal concealed his untitled farewell in an alcohol stove. The last night compresses the events of 29 December, including the family visit that afternoon. The clue to Trinidad follows the National Parks Development Committee account. The Fort Santiago museum names Narcisa as the recipient of the stove. The final record credits the family with carrying it out. [Museo ni Rizal](https://intramuros.gov.ph/mnr/) · [National Parks Development Committee](https://npdc.gov.ph/rizal-park/light-and-sound-complex/)
* The four slips contain complete stanzas from a single farewell written in 1896. Their pairing with earlier events and the sorting task are interpretive. The player sorts the memories by date. The original Spanish poem has its own stanza sequence. [Original Spanish text](https://www.gutenberg.org/ebooks/18600)

## **5\. Technical Architecture & Unity 6.3 URP Spec**

| System | Technical Approach | Engineering Rationale |
| :---- | :---- | :---- |
| **Parchment-Burn Transition** | **URP Full-Screen Pass Renderer Feature** \+ Shader Graph noise dissolve with glowing ember edge | Avoids running expensive dissolve shaders on every 3D mesh; creates a cohesive visual signature and strong CS/URP showcase. |
| **Scene & Memory Loading** | **Single Unity Scene** with spatial partitioning (Cell at world origin; Micro-Dioramas offset e.g. 500 units away inside dark fog/culling bounds) | Eliminates async scene-loading hiccups and transition stutter; camera teleports instantaneously during full-burn peak. |
| **Lighting & Mood Shifts** | Swappable **URP Post-Processing Volume Profiles** \+ per-diorama baked/mixed local lights | Distinct visual identity per era (cold Berlin blues, warm lamp amber, stark Fort Santiago shadows) at low GPU cost. |
| **Game State Machine** | **Linear-Convergent FSM** (HubExploration → TransitionBurnIn → MemoryDiorama → WhatIfEcho → TransitionBurnOut → PoemAssembly → CocinillaClimax → Summary) | Guarantees zero branching-ending explosion; tracks memoryCompleted\[\], echoTriggered\[\], and stanzaOrder\[\] cleanly. |
| **Controls & Accessibility** | Click the object or its marker. Tab switches between seated pan and first-person WASD with pointer lock, a center reticle and E or click. Dioramas and the writing desk receive their own camera framing. | Both hub control schemes can be tested during the same run. Slips support dragging, exchanging two by click and keyboard ordering. |

## **6\. Decision & Information Trail**

This log records every design choice made during pre-production brainstorming, the alternatives evaluated, and the rationale behind each lock.

### **Decision 1: Anchor Setting & Historical Moment**

* **Options Considered:**  
  1. *Last Night in Fort Santiago (Dec 29, 1896\)* — sparse stone cell, high emotional stakes.  
  2. *Exile Study in Dapitan (1892–1896)* — octagonal bamboo house highlighting Rizal as teacher/doctor.  
  3. *Boarding Room in Europe (Berlin 1887 / Ghent 1891\)* — writing *Noli*/*Fili* from afar.  
* **Decision** \[LOCKED\]**:** **Fort Santiago (Dec 29, 1896\)**.  
* **Rationale:** Strongest instant emotional hook, naturally justifies looking back across Rizal's life (*salinlahi*), and the historically sparse cell minimizes 3D modeling overhead while serving as a strong URP lighting stage.

### **Decision 2: Design Sequence (Mechanics Before Room Layouts)**

* **Tension Raised:** Flashback-heavy premises work naturally for films, but risk becoming passive *"walk → press E → read → fade"* cutscenes in games.  
* **Decision** \[LOCKED\]**:** Lock the **core gameplay loop and interaction mechanics first**, then design cell layout and diorama vignettes around those interactions.  
* **Rationale:** Keeps the project genuinely interactive and prevents building unnecessary room geometry before knowing how players engage with it.

### **Decision 3: Flashback Scope & Transition Pipeline**

* **Origin Idea:** Focusing on a cell object causes the background to burn/melt like parchment into a playable flashback scene.  
* **Risk Identified:** Modeling 4–5 complete historical rooms \+ separate custom minigames would effectively multiply scope into 5 mini-games and risk breaking the deadline.  
* **Decision** \[LOCKED\]**:** Implement the parchment burn as a **URP Full-Screen Pass Renderer Feature** teleporting the camera to **floating micro-dioramas** within the same Unity scene, sharing one consistent interaction verb.  
* **Rationale:** Delivers the exact visual wow-factor while keeping 3D environment work and debugging tightly scoped.

### **Decision 4: Gameplay Loop Archetype (Weighing 4 Models)**

* **Options Weighed:**  
  * *Option A (Scoped Pitch):* Parchment-burn dioramas \+ chronological paper ordering.  
  * *Option B (Tactile Desk Only):* Never leave the cell; inspect physical artifacts only (lowest asset risk, less visual variety).  
  * *Option C (In-Place Room Morph):* Cell walls/skybox morph in-place via world-space shaders (high shader complexity).  
  * *Option D (Dilemma-Driven Memories):* Memories culminate in real moral/historical choices Rizal faced.  
* **Decision** \[LOCKED\]**:** **Option A \+ D Hybrid** (Parchment-burn micro-dioramas \+ physical dilemmas \+ chronological paper assembly).  
* **Rationale:** Maximizes both CS/URP technical demonstration and Rizal course emotional resonance without inflating asset scope.

### **Decision 5: Handling "Wrong" Choices in Historical Dilemmas**

* **Tension Raised:** If players can pick a choice, how do we handle ahistorical choices without breaking history, creating branching-ending bloat, or feeling like a pop quiz?  
* **Decision** \[LOCKED\]**:** **5-Second "What-If Echo" \+ Reverse-Burn Rewind**.  
* **Rationale:** Lets players *feel* the historical weight of what would have been lost if Rizal had chosen differently, avoids punishing fail-screens, and keeps the state machine convergent (zero branching endings).

### **Decision 6: Reframing the Chronological Ordering Climax**

* **Tension Raised:** Plain chronological date-sorting on paper risked feeling like a dry quiz—and logically, Rizal wouldn't forget the order of his own life.  
* **Decision** \[LOCKED\]**:** Tie chronological ordering directly to **assembling unlocked stanzas of *Mi Último Adiós*** on the writing desk, followed by **manually hiding the folded poem inside the *cocinilla***.  
* **Rationale:** Preserves the original hover-hint \+ chronological synthesis mechanic for clear academic assessment while turning the ending into an emotionally grounded historical action.

## **7\. Browser Slice and Unity Port Map**

| Responsibility | Browser slice | Unity port |
| --- | --- | --- |
| Cell and four memories | One scene. Room groups sit at x = 0, 500, 1000, 1500 and 2000 metres. Only the active location draws. | One scene with five authored roots and local lighting profiles. |
| Render and mood | The composer grades the rendered scene and sweeps a reversible FBM ember edge over textured manuscript paper. The camera jumps at full coverage. Directional moonlight and the local lamp light share the cell. | URP Full Screen Pass, Volume profiles, Particle Systems and local light rigs. |
| Objects and actions | The cell shell, gate, cot, trunk, desk, lamp and stove surround four interactive roots. Each memory table carries two object roots with independent action pivots. | Prefabs with child interaction anchors, colliders and action animation clips. |
| Progression | One controller owns memory completion, echoes and ordering. Stanza positions survive a glance away. An ordered sheet folds, then waits for a separate, manual placement. | A scene-level state controller, shared interaction interface and one data asset per memory. |
| Camera and interface | The fixed camera pans and focuses. First-person movement slides against furniture and cell bounds. World labels follow projections. English and Tagalog share each content record. | Camera rigs, layer-filtered raycasts, world-space labels and localized views. |
| Audio | Five locally synthesized stereo beds crossfade. Paper, nib, chalk, flame, footsteps, bell and the final chime respond to events. | AudioMixer snapshots and event-bound AudioSources. |
| Ending | Four dated museum entries connect props with facts and themes. Credits distinguish historical verse, the archival portrait and authored inner voice. Play Again clears the exhibit. | An accessible, scrollable bilingual end panel. |

