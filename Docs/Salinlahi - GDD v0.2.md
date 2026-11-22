# Salinlahi: Ang Unang Pilipino — Game Design Document v0.2

**Document status:** Polished pre-production draft (v0.2). Builds on the team's v0.1 Working GDD and the Project Brief; every \[LOCKED\] decision from v0.1 is kept unless this document flags a historical-accuracy reason to adjust it.

**Academic context:** 4th-Year BS Computer Science integration project for Life and Works of Rizal.

**Platform and engine:** Standalone Windows PC build, Unity 6.3, Universal Render Pipeline (URP).

**Target playtime:** 5 minutes of play, plus a self-paced Educational Summary.

**Status tags used in this document:** \[LOCKED\] agreed by the team in v0.1. \[PROPOSED\] new in v0.2, needs team approval. \[TBD\] still open. \[VERIFY\] fact to confirm against a printed source before it ships.

## 0\. Summary of v0.2

The v0.1 design is strong and ready for a greybox once four decisions are closed (section 12). v0.2 makes three kinds of change. First, it corrects the historical timeline: the standard accounts place the writing of Mi Último Adiós in the hours Rizal spent alone on the afternoon of December 29, 1896, before his mother and sister Trinidad visited at about 4:00 PM, so the game now ends with the family's arrival instead of at night. Second, it fixes the stanza mechanic so that the order the player assembles is the poem's real order. Third, it fills the \[TBD\] memory slots with four documented crossroads and adds the specs a team needs to start building: a minute-by-minute pacing plan, a data-driven Unity architecture, UI and audio specs, an asset list, a risk register and a production plan.

* **Timeline fix:** The setting moves from "Night of December 29" to the afternoon of December 29, 1896, in Rizal's death cell in Fort Santiago. The closing beat is footsteps at the door and the line "There is something inside."  
* **Stanza fix:** Each memory unlocks a real stanza of Mi Último Adiós, chosen so that sorting the memories by date also puts the stanzas in the order they appear in the poem.  
* **Content fill:** Four memories with real dilemmas: leaving for Spain (1882), the Noli in Berlin (1887), the return from Hong Kong (1892), and the Katipunan's visit to Dapitan (1896).  
* **Build readiness:** Pacing plan, finite state machine with transitions, ScriptableObject data model, renderer approach for Unity 6.3, accessibility rules, and milestone exit criteria.

## 1\. Game at a Glance

| Item | Definition |
| :---- | :---- |
| Logline | On the last afternoon of his life, José Rizal sits alone in his death cell in Fort Santiago. Each object around him opens a memory of a choice that shaped a nation, and each choice gives him one stanza of the farewell poem he must hide before his family arrives. |
| Genre | Short first-person narrative experience with light physical interaction (no combat, no fail state). |
| Audience | Filipino senior high school and college students taking the Rizal course, plus the course panel. Designed for players with little or no gaming experience. |
| Player role | Rizal himself, seen through his eyes and hands at his writing desk. |
| Session | One sitting of about 5 minutes; replayable for presentations with a debug skip menu. |
| Core verb | Press and hold to act on an object (one verb for the whole game). |
| Signature moment | The room burns away like parchment and reopens as a memory; at the end, the player folds the finished poem into the alcohol stove (cocinilla). |
| Title meaning | Ang Unang Pilipino: Rizal's role in forming a shared Filipino identity. Salinlahi: the generation the poem was left for. |

## 2\. Design Pillars and Experience Goals

### Design pillars

Every feature must serve at least one pillar. A feature that serves none is cut.

1. **Choose like Rizal.** Each memory is a real decision Rizal faced, made with the player's own hands. The player learns what the choice cost him, not just that it happened.  
2. **Remember, don't recite.** History is carried by objects, light, sound and short lines of text. No screen in the playable section shows more than two lines of text at once.  
3. **One room, one life, one poem.** A single small room holds the whole biography. Every memory returns to the desk and adds to one artifact: the poem.

### Experience goals

* **First minute:** Quiet and intimate. The player understands where they are, when it is, and what is at stake, without a tutorial screen.  
* **Memories:** A sense of weight. The ahistorical option is tempting and understandable, and the What-If Echo makes the player feel what would have been lost.  
* **Ending:** Stillness and recognition. The player leaves knowing the poem, how it left the cell, and who it was written for.

### Learning objectives

These are written so they can be checked in playtesting (section 11). After one playthrough, a player can:

1. Put the four memories (1882, 1887, 1892, 1896\) in chronological order.  
2. Describe one real choice Rizal made in at least two of the memories and what it cost him.  
3. State when and where Mi Último Adiós was written and how it reached his family.  
4. Explain in their own words why the game is called Salinlahi.

## 3\. Setting and Historical Framing

### Anchor setting \[LOCKED, timing adjusted\]

Fort Santiago, Manila, the afternoon of December 29, 1896\. At about 6:00 AM that day Rizal was read the notice that he would be executed the next morning, and he was then moved to the room that served as his death cell. Standard timelines record a stretch of time alone in the early afternoon, when he had lunch, wrote letters and is believed to have written his farewell poem on a small sheet of paper and hidden it in his alcohol stove. At about 4:00 PM his mother visited, and as his sister Trinidad left he told her in English that there was something inside the stove. \[VERIFY exact hours against Zaide or the NHCP timeline.\]

The game takes place in that window of time alone. This keeps the v0.1 premise (Rizal composing the poem and hiding it in the cocinilla) and makes it match the record. It also gives the art team a better lighting stage: low afternoon sun through a small barred window turning amber over five minutes, with the oil lamp lit near the end as the room darkens.

### Historical accuracy review of v0.1

| v0.1 element | Issue | v0.2 change |
| :---- | :---- | :---- |
| "Night of December 29" | The stove reached Trinidad during the family visit at about 4:00 PM, so the poem was hidden before night. | Set the game in the afternoon; end with footsteps and the family's arrival. |
| "Prison cell" | On December 29 Rizal was moved from the cell he had used since November 3 to a death cell. | Call the hub his death cell in Fort Santiago. Keep it sparse. \[VERIFY room details for set dressing.\] |
| Stanzas sorted by life chronology | Mi Último Adiós is a farewell to the country, not a biography, and its 14 stanzas have a fixed order. | Use four real stanzas whose order in the poem matches the order of the memories (section 5). |
| Echo line "No spark reaches 1896" | Implies one man caused the Revolution, which historians would challenge and the panel may flag. | Echo lines describe a personal loss, not a counterfactual about the whole nation (section 4). |
| Alcohol stove vs. lamp | Popular retellings call it a lamp; it was a small alcohol stove (cocinilla) used to warm food. | Use "alcohol stove (cocinilla)" everywhere, including UI and subtitles. The oil lamp stays as a separate light source. |
| Inner-voice lines | Rizal's spoken thoughts are dramatized. | Add a credits line: "Rizal's inner voice is dramatized; events and the poem are historical." |

### Historical integrity guardrails \[PROPOSED\]

* **Only documented events.** Every memory, date and object comes from standard biographies and is logged in a Fact Sheet with its source before the content is built.  
* **Avoid contested material.** Leave out the retraction controversy, the marriage question with Josephine Bracken, the poem "Sa Aking Mga Kabata" (its authorship is disputed), and weakly documented childhood anecdotes. Josephine is honored through the last stanza, where Rizal calls her "dulce extranjera".  
* **Respect every side of 1896\.** The Dapitan memory is about Rizal keeping his word of honor. It does not judge the Katipunan or the Revolution.  
* **No depiction of the execution.** The game ends before December 30\. The Educational Summary states the date and place of his death in text only.  
* **Instructor review.** The Rizal course instructor reviews the Fact Sheet and all on-screen text before the content-complete milestone.

## 4\. Core Gameplay

### End-to-end flow \[LOCKED, v0.2 additions marked\]

Title Screen → Intro caption (date, place, time) → Death-cell hub → Focus a memory prop → Parchment-burn transition → Micro-diorama and physical dilemma (+ What-If Echo if ahistorical) → Burn back to the cell, stanza slip appears on the desk → Repeat for all four props, in any order → Assemble the stanzas on the desk paper → Write the closing stanza \[PROPOSED\] → Fold the poem into the cocinilla → Footsteps and the family's arrival \[PROPOSED\] → Educational Summary → Credits

### Controls \[PROPOSED: seated desk camera\]

v0.1 left camera and controls open. v0.2 recommends a seated, fixed-position first-person camera at the writing desk.

* **Look:** Move the mouse to look around the cell within limits (about 140 degrees left to right). Cinemachine handles the limits and smoothing.  
* **Act:** Press and hold the left mouse button for 0.8 seconds on a highlighted object. A ring fills around the reticle; releasing early cancels. This is the single verb for props, dilemma choices, stanza slips and the cocinilla.  
* **Why seated:** Rizal at his desk is the historical image. It removes walking, collision and navigation bugs, it suits non-gamers, and it means the team never needs a full Rizal character model (only hands and sleeves).  
* **Keyboard and controller:** Optional. Arrow keys cycle focus between highlighted objects and Space holds to act, which also covers players who cannot use a mouse well.

### Prop focus and memory tracking

* Unvisited memory props have a faint warm rim light. After 10 seconds without input, the nearest unvisited prop pulses once.  
* Completed props lose the rim light and show a hover label with the event title and place (for example "The Noli in Berlin"). \[TBD\] whether the year is also shown: showing it makes the ordering task easy; hiding it makes it a real recall test. v0.2 recommends showing the place only and printing the year on the stanza slip.

### Physical dilemmas

Each memory runs 45 to 55 seconds and presents two physical objects. One stands for what Rizal actually did; the other for a choice he could reasonably have made. No dialogue menus and no multiple choice. One line of context text and one line of inner voice are the maximum before the choice.

### The What-If Echo \[LOCKED, wording rule added\]

* If the player picks the ahistorical option, the action plays briefly, the lighting turns cold, and one line describes what would have been lost.  
* Rizal's inner voice pulls back, the burn shader reverses for a moment, the ahistorical object grays out, and the player completes the historical choice.  
* **Wording rule \[PROPOSED\]:** Echo lines describe a personal or immediate loss, never a claim about the fate of the whole nation. v0.1's "No spark reaches 1896" becomes "The ashes cool. No one in Manila will ever read these pages."  
* The Echo adds about 5 seconds. Players who choose the historical option first skip it, so a playthrough takes 4:40 to 5:00 depending on choices.

### Poem assembly and the closing stanza

* Each completed memory leaves a torn slip on the desk with one stanza in Rizal's hand, the year and the place.  
* When all four slips are on the desk, the blank paper invites the player to arrange them. The camera moves to a top-down view of the desk; the player holds a slip to pick it up and holds over a line on the paper to place it.  
* When the four slips are in order, they settle into place and the poem's real order is confirmed with a soft chime. A wrong order is not punished: misplaced slips gently slide back off the paper, and the hover labels on the props stay available.  
* **Closing stanza \[PROPOSED\]:** The player then holds on the quill, and Rizal writes the last stanza live on screen: "Adiós, padres y hermanos, trozos del alma mía". This stanza names his family, his childhood friends and Josephine, which carries the v0.1 Memory 4 theme of farewell without a contested scene.

### Climax at the cocinilla

The poem folds itself small. The player holds on the cocinilla to open it, then holds the folded paper over it to place it inside. The lid closes. Footsteps and keys sound in the corridor; the door begins to open in warm light, and the screen holds on one subtitle: "There is something inside." Fade to the Educational Summary.

## 5\. Memories and Stanza Mapping \[PROPOSED\]

The four memories are listed in chronological order. In the hub the player can visit them in any order, which is what makes the final arrangement a real task. Sorted by date, the four stanzas fall in the same order as in Mi Último Adiós (stanzas 4, 5, 9 and 11), and the closing stanza (14) is written last. \[VERIFY stanza numbers against the NHCP text.\]

| Memory | Cell prop | Time and place | Dilemma (ahistorical vs. historical) | Stanza unlocked |
| :---- | :---- | :---- | :---- | :---- |
| A. The Departure | Travel trunk | Manila, May 1882 | Stay in Manila and finish at the University of Santo Tomas quietly vs. leave secretly for Spain with his brother Paciano's help | 4: "Mis sueños cuando apenas muchacho adolescente" (My dreams when I was barely a youth) |
| B. The Noli in Berlin | Quill and manuscript | Berlin, early 1887 | Burn the manuscript in the stove vs. cut the chapter "Elías y Salomé" to lower the printing cost | 5: "Ensueño de mi vida, mi ardiente vivo anhelo" (Dream of my life, my burning, living desire) |
| C. The Return | Sealed letter | Hong Kong, June 1892 | Stay in Hong Kong with his family and his eye practice vs. sail to Manila knowing he may be arrested | 9: "Ora por todos cuantos murieron sin ventura" (Pray for all those who died in misfortune) |
| D. The Word of Honor | Medical bag | Dapitan, June 1896 | Accept the Katipunan's offer to help him escape vs. keep the word of honor he gave the Spanish authorities | 11: "Y cuando ya mi tumba de todos olvidada" (And when my grave, forgotten by all) |

### Memory A: The Departure (1882)

* **Diorama:** A dark pier, a ship's rail, a lantern, and the trunk half packed. A letter from home lies on top.  
* **Context line:** "Manila, 1882\. Paciano says Europe can teach what Manila will not."  
* **Objects:** The letter from home (stay) and the ship ticket in the name José Mercado (leave). \[VERIFY the ship name and the alias.\]  
* **Echo line:** "The trunk is unpacked. Madrid, Paris, Heidelberg stay names on a map."  
* **Why it matters:** Europe is where Rizal finished his studies and wrote the Noli; leaving without telling his parents was a real cost.

### Memory B: The Noli in Berlin (1887) \[v0.1 worked example\]

* **Diorama:** A cold rented room, a stove, a stack of handwritten pages, cold blue light.  
* **Context line:** "Berlin, winter. No money left for printing."  
* **Objects:** The stove door (burn the manuscript, reflecting his real moment of despair) and the red pencil over the draft (cut "Elías y Salomé").  
* **Echo line:** "The ashes cool. No one in Manila will ever read these pages."  
* **Burn-out beat:** A knock at the door. Subtitle: "Máximo Viola arrives from Barcelona." His loan paid for the first 2,000 copies, printed in Berlin in March 1887\. \[VERIFY\]

### Memory C: The Return (1892)

* **Diorama:** A desk by a window over Hong Kong harbor, two envelopes, a ship's horn in the distance.  
* **Context line:** "Hong Kong, 1892\. Family safe, the clinic busy, and news of arrests at home."  
* **Objects:** The clinic ledger (stay) and the sealed letters marked to be opened after his death (go).  
* **Echo line:** "The ship sails without him. The letters stay sealed in a drawer."  
* **Why it matters:** Rizal wrote letters to his parents and to the Filipino people before sailing, knowing the risk. Days after founding La Liga Filipina in Manila he was arrested and exiled to Dapitan. \[VERIFY dates: letters June 20, arrival June 26, Liga July 3, arrest July 6.\]

### Memory D: The Word of Honor (1896)

* **Diorama:** A lamplit table in Dapitan with a medical bag and a visitor seen only in silhouette.  
* **Context line:** "Dapitan, 1896\. A visitor from Manila brings a plan."  
* **Objects:** A lantern at the window signaling a waiting boat (escape) and the medical bag, packed for the post as an army doctor in Cuba that he had volunteered for (keep his word). The visitor is Dr. Pío Valenzuela, sent by Andrés Bonifacio. \[VERIFY\]  
* **Echo line:** "The boat slips into the dark. His word, given freely, is broken."  
* **Framing note:** Accounts of what Rizal told Valenzuela about the uprising differ, so the scene stays on the escape offer, which Rizal refused because he had given his word. Neither the Katipunan nor the visitor is shown as wrong.

### Data per memory

Each memory is one MemoryDefinition asset (section 7\) holding: ID, title, place, year, cell prop reference, diorama anchor, context line, inner-voice line, both choice objects, Echo line, stanza text in Spanish, stanza translations, stanza number in the poem, and the summary card text with its source.

## 6\. Pacing Plan (Target 5:00)

| Time | Beat | Player action | Notes |
| :---- | :---- | :---- | :---- |
| 0:00 to 0:20 | Title and intro caption | Click to start | Caption: "Fort Santiago, Manila. December 29, 1896\. Tomorrow morning he will be executed." |
| 0:20 to 0:40 | Hub orientation | Look around | Inner voice: "It must be finished before they let my family in." Props glow faintly. |
| 0:40 to 4:00 | Memories A to D | Four memories in any order | About 50 seconds each: burn-in 3 s, context 8 s, choice 20 to 25 s, optional Echo 5 s, burn-out 3 s, slip appears 4 s. |
| 4:00 to 4:30 | Poem assembly | Arrange four slips | Top-down desk view. |
| 4:30 to 4:45 | Closing stanza | Hold on the quill | Stanza 14 is written on screen. |
| 4:45 to 5:00 | Cocinilla and arrival | Place the poem | Footsteps, door opening, final subtitle, fade. |
| After 5:00 | Educational Summary | Self-paced | Not counted in the 5-minute target. |

**Cut plan if playtests run long:** Memory C is the first cut, because the game still works with three memories (stanzas 4, 5 and 11 keep the poem order). Its data asset stays in the project so the cut is one checkbox.

## 7\. Technical Architecture (Unity 6.3 URP)

### Systems

| System | Approach | Rationale |
| :---- | :---- | :---- |
| Parchment-burn transition | URP Full Screen Pass Renderer Feature with a Shader Graph Fullscreen material: noise dissolve with an ember edge, driven by one global float \_BurnProgress (0 to 1). | Unity 6 includes this renderer feature, so no custom render pass code is needed for the first version. A custom ScriptableRendererFeature written for the Render Graph API is a stretch goal for the CS showcase. |
| Scene layout | One scene. The cell is at the world origin; each diorama sits far away (for example 500 units) inside fog and its own culling bounds. The camera teleports at \_BurnProgress \= 1\. | No scene loading and no stutter. All content is visible and editable in one place. |
| Game state machine | Explicit finite state machine in C\#; each state is a class with Enter, Tick and Exit (table below). | Linear and convergent, so there is one ending. Easy to test, debug and explain to the panel. |
| Content data | ScriptableObjects: MemoryDefinition per memory and a GameConfig with hold time, idle hint delay and the memory list. | Writers and designers edit text and order without touching code. Cutting a memory is a data change. |
| Events | ScriptableObject event channels (for example OnMemoryCompleted, OnEchoTriggered, OnPoemLocked). | Keeps UI, audio and lighting separate from game logic. |
| Input | Input System package with one action map: Look, Act (hold), Next/Previous focus, Pause. | Mouse, keyboard and controller from one map. Hold interaction is built in. |
| Camera | Cinemachine: one seated camera with look limits, one top-down desk camera, one camera per diorama, blended by priority. | Smooth, bug-free camera moves without custom code. |
| Lighting and mood | Baked lighting for the cell and dioramas plus one real-time shadowed key light (sun, later the oil lamp). One post-processing Volume profile per era, blended by weight. | Distinct mood per memory at low GPU cost: blue Berlin, humid green Hong Kong, warm Dapitan lamplight, amber cell. |
| Audio | Audio Mixer with snapshots per state (Hub, Memory, Echo, Climax); 2 to 3 second crossfades. | Sound changes follow the state machine automatically. |
| Text and language | Unity Localization package: String Tables for English and Filipino; TextMeshPro with one font asset that covers Spanish accents. | Language toggle without code changes. |
| Presentation tools | Debug panel (F1 in development builds): jump to any memory, complete all, reset, show timer. | Lets the team demo any section to the panel in seconds. |

### State machine

| State | Enters when | Exits to |
| :---- | :---- | :---- |
| Title | Game starts | Intro (Start pressed) |
| Intro | Start pressed | Hub (caption finished or skipped) |
| Hub | Intro ends or a memory ends | BurnIn (memory prop held) or Assembly (all memories complete and paper held) |
| BurnIn | Memory prop held | Memory (\_BurnProgress reaches 1, camera teleported) |
| Memory | Camera arrives in diorama | Echo (ahistorical object held) or BurnOut (historical object held) |
| Echo | Ahistorical object held | Memory, with the ahistorical object disabled |
| BurnOut | Historical object held | Hub (slip placed on desk, memoryCompleted set) |
| Assembly | Paper held with four slips | ClosingStanza (order correct) |
| ClosingStanza | Order locked | Climax (quill held) |
| Climax | Stanza written | Arrival (poem placed in cocinilla) |
| Arrival | Lid closed | Summary (fade complete) |
| Summary | Fade complete | Credits, then Title |

Tracked state: memoryCompleted\[\], echoTriggered\[\], stanzaOrder\[\], and playtime per state. The playtime log is written to a local file in development builds and feeds the pacing check in section 11\.

### Main scripts

* GameStateMachine, GameState (base class) and one class per state  
* MemoryDefinition and GameConfig (ScriptableObjects)  
* Focusable, HoldToAct and ReticleUI  
* BurnTransitionController (drives \_BurnProgress and the camera teleport)  
* DilemmaController and WhatIfEchoController  
* PoemAssemblyBoard and StanzaSlip  
* CocinillaClimax  
* SubtitleSystem, AudioStateController and DebugPanel

### Performance budget

* 60 frames per second at 1920×1080 on the actual presentation computer, tested by the end of the greybox milestone.  
* Under 1,000 draw calls in any view; one real-time shadowed light at a time.  
* Build size under 1.5 GB; cold start to Title Screen under 15 seconds.

## 8\. Art Direction

* **Look:** Grounded realism with restraint. Few props, each one well made. Stone, lime plaster, worn wood, paper and brass.  
* **Cell palette:** Warm gray stone, amber sunlight that lowers and reddens over the five minutes, then the oil lamp's gold.  
* **Memory palettes:** 1882 night harbor in deep blue with lantern orange; 1887 Berlin in cold gray-blue; 1892 Hong Kong in humid green-gray daylight; 1896 Dapitan in warm lamplight with tropical night outside.  
* **Dioramas:** Each sits on a small island of floor in black fog, lit by one key light. The edges burn away like paper, matching the transition.  
* **People:** No full human models. Rizal is seen only as hands and sleeves. Others appear as silhouettes, shadows on the wall, or voices.  
* **Handwriting:** Stanza slips use a script font close to 19th-century hand, but subtitles and labels always use a clean sans-serif.

## 9\. Audio Direction

| Layer | Hub (cell) | Memories | Climax and arrival |
| :---- | :---- | :---- | :---- |
| Ambience | Distant city, birds, a guard's steps, wind at the window | 1882 harbor water and ropes; 1887 stove ticks and street; 1892 harbor and ship horn; 1896 insects and sea | Ambience thins to silence before the footsteps |
| Interaction | Paper, quill scratch, wood, brass lid | One sound per choice object; Echo has a low, cold swell | Paper fold, stove lid, keys, door |
| Music | Solo piano or guitar motif, very sparse | The same motif in each era's color | Full motif once, then silence |
| Voice | Inner voice, 1 to 2 lines per beat | Optional single lines | Only the final line |

Voice is optional for the vertical slice. If recorded, use one actor for Rizal's inner voice in the selected language, and keep every line under 8 seconds.

## 10\. UI, Language and Accessibility

### Language \[PROPOSED\]

* **Interface and subtitles:** English by default with a Filipino toggle on the Title Screen and in the pause menu.  
* **The poem:** Always shown in Rizal's original Spanish, with the translation in the selected language beneath it. The Spanish text is in the public domain.  
* **Translations:** Use public-domain translations where possible (for example Charles Derbyshire's English translation and Andrés Bonifacio's Tagalog translation) or translations made by the team and checked by a fluent speaker. \[VERIFY that the chosen translations are public domain and credit them.\]

### UI rules

* Subtitles at least 32 px at 1080p, with a soft dark backing; maximum two lines; on screen at least 3 seconds.  
* No timers, no scores, no fail screens.  
* Highlights use light and outline, never color alone, so they work for color-blind players.  
* Pause menu: resume, subtitles on or off, text size, language, hold time (0.5, 0.8 or 1.2 seconds), restart.  
* Every caption and voice line can be skipped with a hold; nothing in the game requires fast reactions.

### Educational Summary

After the fade, the player sees five cards they move through at their own pace:

1. One card per memory: title, date, place, two or three sentences on what really happened, the stanza in Spanish with translation, and the source.  
2. A final card: the poem was untitled when Rizal hid it, it reached his family through the cocinilla, and Rizal was executed at Bagumbayan (now Rizal Park) on the morning of December 30, 1896\. An option to read the whole poem, with the player's four stanzas and the closing stanza highlighted.

Historical photographs of Rizal and the places can be used if they are public domain and credited. The credits list the Fact Sheet sources.

## 11\. Playtesting and Success Criteria

| Measure | Target | How we check |
| :---- | :---- | :---- |
| Completion without help | 100% of testers | Watch 5 or more testers who rarely play games |
| Playtime (excluding summary) | 4:30 to 5:30 | Debug playtime log |
| Ordering learned | 80% put the four memories in order | Short paper quiz after play |
| Objectives 2 to 4 | 70% correct answers | Same quiz, 3 short questions |
| Text load | No tester skips more than one caption out of impatience | Observation notes |
| Stability | Zero crashes or soft locks in 20 full runs | Test log on the presentation computer |

## 12\. Open Decisions

These four decisions block the greybox. v0.2 gives a recommendation for each so the team can approve or replace it in one meeting.

| Decision | Options | v0.2 recommendation |
| :---- | :---- | :---- |
| Camera and controls | Walking first-person vs. seated desk camera | Seated desk camera with press-and-hold (section 4). |
| Memory set | v0.1 drafts vs. v0.2 set A to D | v0.2 set, with Memory C as the cut candidate. |
| Year on hover labels | Show year vs. show place only | Place only; year printed on the stanza slip. |
| Language | English only, Filipino only, or toggle | English default with a Filipino toggle; poem always in Spanish with translation. |

## 13\. Production Plan

### Milestones

Dates are left for the team to set against the course deadline.

| Milestone | Exit criteria | Target date |
| :---- | :---- | :---- |
| M0 Pre-production lock | Section 12 decisions approved; Fact Sheet drafted; instructor has the memory list | \[TBD\] |
| M1 Greybox | Whole flow playable from Title to Summary with grey boxes, placeholder text and the state machine | \[TBD\] |
| M2 Vertical slice | Memory B finished to final quality: burn shader, Echo, lighting, audio, subtitles | \[TBD\] |
| M3 Content complete | All four memories, assembly, closing stanza, climax and summary in final text; instructor review done | \[TBD\] |
| M4 Polish and accessibility | Pause menu options, language toggle, performance budget met | \[TBD\] |
| M5 Playtest and fix | Section 11 targets met | \[TBD\] |
| M6 Final build | Signed-off build on the presentation computer, plus a recorded backup video | \[TBD\] |

### Workstreams

| Workstream | Scope | Owner |
| :---- | :---- | :---- |
| Systems programming | State machine, data assets, hold interaction, assembly board, debug panel | \[TBD\] |
| Rendering and tech art | Burn renderer feature, Volume profiles, lighting bakes, performance | \[TBD\] |
| Environment art | Cell, four dioramas, hero props | \[TBD\] |
| Narrative and history | Fact Sheet, all lines, stanza texts and translations, summary cards | \[TBD\] |
| Audio | Ambience, interaction sounds, music motif, voice | \[TBD\] |
| UI and QA | Subtitles, menus, localization tables, test passes and playtest runs | \[TBD\] |

### Asset list

| Asset | Use | Priority |
| :---- | :---- | :---- |
| Death cell shell: stone walls, barred window, arched wooden door | Hub | Must |
| Writing desk, chair, cot | Hub | Must |
| Paper sheets, quill, inkwell, four stanza slips, folded poem | Hub, assembly | Must |
| Oil lamp | Hub light | Must |
| Cocinilla (alcohol stove) with opening lid | Climax | Must |
| Travel trunk | Memory A prop | Must |
| Manuscript stack and red pencil | Memory B prop | Must |
| Sealed letters | Memory C prop | Must |
| Medical bag | Memory D prop | Must |
| Rizal hands and sleeves (first-person rig) | All | Must |
| Diorama kits: pier rail and lantern; Berlin stove and desk; Hong Kong window desk; Dapitan table and window with boat | Memories | Must |
| Visitor silhouettes | Memories B and D | Should |
| Corridor and door-opening light | Arrival | Should |
| Small details: rosary, books, plate from his last meal | Hub dressing | Could |

### Risks

| Risk | Likelihood | Impact | Mitigation |
| :---- | :---- | :---- | :---- |
| Four dioramas grow into four full rooms | High | High | One diorama template; greybox review before any final art; props reused across eras |
| Burn effect breaks with Unity 6.3 renderer changes | Medium | High | Start with the built-in Full Screen Pass feature; prototype in week one of M1 |
| Panel finds a historical error | Medium | High | Fact Sheet with sources; instructor review at M3; \[VERIFY\] tags cleared before M3 |
| Playtime runs over 5 minutes | Medium | Medium | Playtime log from M1; cut Memory C if needed |
| Non-gamers get stuck | Medium | Medium | Idle hints after 10 seconds; one verb; no fail states |
| Filipino text quality | Medium | Medium | Fluent speaker reviews all Filipino strings |
| Presentation computer cannot run the build | Low | High | Test on that computer at M1 and M4; bring the backup video |

## 14\. Decision Trail

Decisions 1 to 6 are carried over from v0.1. Decisions 7 to 11 are new in v0.2 and need team approval.

| \# | Decision | Status | Choice and reason |
| :---- | :---- | :---- | :---- |
| 1 | Anchor setting | LOCKED (timing adjusted) | Fort Santiago, December 29, 1896\. Strongest emotional hook and the smallest set to build. v0.2 moves the time to the afternoon to match the record. |
| 2 | Mechanics before rooms | LOCKED | Loop and interactions designed first so the team builds only the geometry players use. |
| 3 | Flashback pipeline | LOCKED | Full-screen parchment burn and floating micro-dioramas in one scene, with one interaction verb. |
| 4 | Loop archetype | LOCKED | Hybrid of Options A and D: burn dioramas, physical dilemmas and poem assembly. |
| 5 | Wrong choices | LOCKED (wording rule added) | 5-second What-If Echo and reverse burn; no fail screens and one ending. |
| 6 | Ordering climax | LOCKED (refined) | Stanzas of Mi Último Adiós assembled on the desk and hidden in the cocinilla. |
| 7 | Stanza mapping | PROPOSED | Real stanzas 4, 5, 9 and 11, so chronological order equals poem order; stanza 14 written live at the end. |
| 8 | Memory set | PROPOSED | 1882 departure, 1887 Berlin, 1892 return, 1896 Dapitan; each is a documented choice with a clear cost. |
| 9 | Controls | PROPOSED | Seated desk camera with press-and-hold; fewer bugs and no full character model. |
| 10 | Ending beat | PROPOSED | Family's footsteps and "There is something inside." Matches the record and gives the ending a human moment. |
| 11 | Integrity guardrails | PROPOSED | Fact Sheet, no contested material, no execution scene, instructor review. |

## 15\. Sources to Verify Against

Every \[VERIFY\] tag should be cleared against one of these before M3, and the Fact Sheet should record the page or link used.

* Gregorio F. Zaide and Sonia M. Zaide, José Rizal: Life, Works and Writings of a Genius, Writer, Scientist and National Hero (the standard course text).  
* National Historical Commission of the Philippines (NHCP) materials on Rizal and the Fort Santiago Rizal Shrine.  
* Intramuros Administration, Museo ni Jose Rizal Fort Santiago exhibit texts.  
* The Spanish text of Mi Último Adiós (public domain), cross-checked between two editions for stanza order.  
* Ambeth R. Ocampo's writing on Rizal for popular myths to avoid (for example the stove being called a lamp).