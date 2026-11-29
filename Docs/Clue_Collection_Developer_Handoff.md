<!-- Text snapshot of shared production document, tab: Proposed Finale: Reconnecting Rizal's Memories. Source: https://docs.google.com/document/d/1rZbA9NeCcOa0vSBeknayJqrN4P4AQHda5DzBSoUn9a8/edit?tab=t.u46ees8aqpg9. Exported 2026-11-29 (Asia/Manila). Layout converted to Markdown; source wording retained. -->

# SALINLAHI — Clue Collection, Talaang Aklat, and Ang Huling Pahina

Developer handoff — gameplay-focused and repository-grounded

Status: Feature proposal. The repository was reviewed read-only; no files were changed.

> **30 November 2026 decision:** The finale and poem-reconstruction exclusions below describe the earlier proposal. For the current selected prototype direction, see [Ang Huling Pahina — The Rhyme That Answers](Ang_Huling_Pahina_Rhyme_Spec.md). It supersedes conflicting finale guidance; retain the clue journal and historical guardrails where compatible. This is a design decision, not proof of implementation.

## 1. Locked-in settings and current game route

Berlin and Hong Kong are the two locked-in memory settings. Fort Santiago is the shared hub and ending scene, not a third memory destination.

| Setting | In-game label and date | Existing events |
| --- | --- | --- |
| Berlin | Berlin, Germany · March 1887 | The player lifts a manuscript sheet, examines the printer’s estimate and Viola’s loan, then chooses the printer’s tray or the drawer what-if. |
| Hong Kong | Hong Kong · June 1892 | The player lifts the clinic ledger, examines two sealed letters, then chooses Dr. Marques’s bag or the handbell what-if. |
| Fort Santiago | Manila · 29 December 1896 | The hub frames both memories. At the end, the player writes the poem’s last line, folds it, hides it in the alcohol stove, and hands it to an unnamed family member. |

For historical labels, Berlin is in Germany; Hong Kong in 1892 was under British rule, not an independent country. Fort Santiago is in Manila, Philippines, during the Spanish colonial period. [Berlin.de: The Imperial Capital](https://www.berlin.de/en/history/8479394-8619314-the-imperial-capital.en.html), [Hong Kong Legislative Council: Historical Timeline](https://www.legco.gov.hk/en/education/understand/timeline.html), [Intramuros Administration: Fort Santiago](https://intramuros.gov.ph/sites/)

## 2. Gameplay goal

Make clue discovery and the Talaang Aklat playable during the Berlin and Hong Kong memories. Players can review discovered clues and write optional notes without leaving the current memory. At the end, Ang Huling Pahina connects those discoveries to the poem’s final line and its handoff in Fort Santiago.

Gameplay loop:Enter Berlin or Hong Kong → Discover existing evidence → Clue is recorded automatically → Open Talaang Aklat if desired → Review or write an optional note → Resume the same memory → Complete both memories → Finish the Fort Santiago ending → See the discoveries connect in Ang Huling Pahina

Preserve these boundaries:

- Keep Berlin and Hong Kong as the only memory destinations, visited in either order.
- Keep the current objectives, decisions, what-if routes, return props, poem-writing action, stove sequence, and family handoff.
- Record clues automatically; don’t require a separate collection action.
- Keep personal note-taking optional.
- Don’t add a separate mandatory quiz, stanza-sorting activity, or poem-reconstruction mechanic.
- Keep the five-minute story pacing as the target. Optional notebook use pauses play and may add player-chosen time.
## 3. Repository source of truth

Use the current browser game and its production screenplay for implementation:

- README.md documents the browser route, controls, and existing notebook timing.
- Docs/Salinlahi_Production_Screenplay.md specifies the Berlin and Hong Kong memories, Fort Santiago ending, timing, dialogue, and record pages.
- src/history.ts defines the two memories and their current evidence text.
- src/dialogue.ts contains bilingual dialogue and the existing record pages T15–T22.
- src/main.ts controls memory progression, evidence interactions, keyboard input, and local saves.
- src/ui.ts renders the evidence panel and current record.
- src/world.ts builds the current rooms and objects.
Older GDD material and src/stanzas.ts describe earlier concepts with additional memories and stanza text. The current runtime doesn’t use those as playable memories. Don’t add Calamba, Dapitan, a four-memory route, or stanza sorting to this feature.

## 4. Clue Collection System

### Description

Automatically record important discoveries made through the existing evidence and dialogue in Berlin and Hong Kong. Add the Fort Santiago stove and family handoff as finale discoveries. Don’t introduce new clue objects or locations.

### Proposed clue map

| Clue | Existing gameplay trigger | Record link | Poem connection and lesson |
| --- | --- | --- | --- |
| Máximo Viola’s loan | Berlin: after the player lifts the top sheet and examines the printer’s estimate slip. Record when the existing evidence panel appears. | T15; the memory’s source is the National Museum of the Philippines. | Contextual: this concerns publishing Noli Me Tángere, not a line in Mi Último Adiós. It shows how a friend helped Rizal’s writing reach readers. |
| Rizal’s return letter | Hong Kong: after the existing H01 dialogue has been heard. | T17; the screenplay cites Ambeth Ocampo’s publication of the letter. | Contextual: it explains Rizal’s decision to return. Don’t present it as the source of a poem line. |
| Two sealed letters | Hong Kong: after the player lifts the clinic ledger and examines the two letters beneath it. The game does not open them. | T16; Epistolario Rizalino, vol. III. | Thematic: the letter to Rizal’s family can be placed beside the poem’s farewell to loved ones. The letters are historical context, not evidence of what caused a particular line. |
| Poem in the stove | Fort Santiago: when the player examines the stove hollow. | T18–T19. | Direct story connection: the poem’s hiding place is part of the existing ending. Preserve the distinction between the alcohol stove and the lamp. |
| Farewell handed to family | Fort Santiago: after the existing handoff completes and the family member’s response is heard. | T18–T19. | Direct story connection: the poem leaves the cell with the family. The recipient remains unnamed; the lesson is that words and memory can pass between generations. |

The first three discoveries come from the locked-in Berlin and Hong Kong memories. The Fort Santiago items belong to the ending; they are not extra memory destinations.

### Historical-content limits

Keep discoveries tied to the evidence actually shown:

- The proof sheet and sealed envelope on the Fort Santiago table are travel props; the screenplay identifies them as staging.
- The Berlin loan slip is reconstructed, not a facsimile.
- The two sealed letters beneath the Hong Kong clinic ledger are separate from the Governor-General letter that begins that memory.
- The Hong Kong handbell is the existing what-if choice, not historical evidence.
- The family member receiving the stove is unnamed in the scene. Don’t add a sister’s name.
- T20’s Bagumbayan information is post-game record content, not a playable scene event.
- T21 explains staged material; T22 explains ways back. They are archive pages, not collectibles.
The production screenplay flags the exact Berlin month and printer’s imprint for verification. It also calls for checking the Spanish wording and page references for the Hong Kong letters. Don’t expand clue text beyond what the sources support. The repository lists the [National Museum account of Máximo Viola](https://rizal.nationalmuseum.gov.ph/scholar/maximo-viola/), [Epistolario Rizalino, vol. III](https://www.cervantesvirtual.com/s3/BVMC_OBRAS/9ba/d25/afa/bed/46f/ebf/4b7/7ef/a68/3db/c2/mimes/9bad25af-abed-46fe-bf4b-77efa683dbc2.pdf), [Ambeth Ocampo’s publication of the 21 June 1892 letter](https://ambethocampo.com/21-june-1892/), the [Intramuros Administration](https://intramuros.gov.ph/mnr/), and the [National Parks Development Committee](https://npdc.gov.ph/light-and-sound-complex/) as historical references.

## 5. How to implement the gameplay features

This blueprint targets the existing Vite, TypeScript, and Three.js browser build. The names below are proposed; adapt them to the project’s coding conventions.

### Step 1: Define clue content

Add stable clue definitions alongside the existing memory content in src/history.ts. Reuse the current bilingual Line type and existing source URLs.

ClueDefinition

- id: stable string

- sceneId: "berlin" | "hongKong" | "fort"

- trigger: existing interaction key or completed dialogue cue

- recordPageId: "T15" | "T16" | "T17" | "T18" | "T19"

- title: bilingual text

- summary: bilingual text

- sourceUrl: existing source, when applicable

- poemRelation: "contextual" | "thematic" | "direct"

- stagedContent: boolean

Suggested IDs:

berlin.violaLoan

hongKong.returnLetter

hongKong.sealedLetters

fort.stoveHollow

fort.familyHandoff

### Step 2: Record clues at existing gameplay events

Add a small idempotent helper in src/main.ts, or in a new src/notebook.ts helper module:

recordClue(clueId):

  if clueId is already in visit.discoveredClueIds:

    return

  add clueId

  save visit

  show a brief, non-blocking saved status

Connect it to these existing events:

- In Berlin, record berlin.violaLoan when the existing clue0 action displays the estimate evidence.
- In Hong Kong, record hongKong.returnLetter after H01 has finished playing. Record hongKong.sealedLetters when the existing clue1 action displays the letters.
- In Fort Santiago, record fort.stoveHollow when the existing hollow action opens the evidence panel.
- Record fort.familyHandoff when the current handoff finishes and the family response has played.
Record the clue before the existing save call for that interaction, or save immediately inside recordClue. This makes clue progress survive a reload without adding another player action.

### Step 3: Make Talaang Aklat available during play

Add a notebook-open state that is separate from the current gameplay state. Don’t replace or restart HubExploration or MemoryDiorama when the notebook opens.

- Unlock the notebook after the first clue is recorded.
- Add a visible notebook control in the game UI.
- Offer N as a proposed shortcut only if it doesn’t conflict with an existing binding. The visible control must also work for players who don’t use a keyboard.
- While open, pause scene movement and cancel any in-progress hold. Don’t advance dialogue or objectives behind the notebook.
- On close, restore the exact prior scene, camera, objective, and memory phase.
- Filter keyboard shortcuts so N and note editing don’t trigger gameplay actions while the notebook or a text field is active.
During play, show two sections:

- Discoveries / Mga Natuklasan
- My Notes / Sarili Kong Tala
After the Fort Santiago handoff, reveal the existing The Record / Ang Tala pages T15–T22 in the same notebook experience.

### Step 4: Connect the ending

Keep the current Fort Santiago ending intact. After the family handoff, present Ang Huling Pahina as a short concluding section in the notebook or ending UI.

For each discovered clue, show:

- Where it was found.
- Its concise summary and existing record-page link.
- Whether its connection to the poem is contextual, thematic, or direct.
- One learning takeaway.
Use a concise narration to connect those entries to the poem’s final line and handoff. Don’t ask the player to sort clues or answer a new quiz.

### Step 5: Add optional note editing

Let players create, edit, and delete notes from My Notes while the notebook is open. Notes should:

- Be clearly labeled as player-written.
- Have a reasonable length limit and a visible save state.
- Save automatically on a safe pause, close, or existing debounced-save event.
- Survive reload and the existing “begin again” action.
- Never affect objective completion, clue collection, or finale unlock.
### Step 6: Preserve current controls and feedback

Use the existing hold interaction for scene objects and the project’s existing pause and focus behavior. The notebook is a new optional UI control; N is a proposal, not an existing game control. Use a small status within the current evidence UI instead of a blocking clue popup.

## 6. Talaang Aklat

### Description

The existing The Record / Ang Tala opens after the family leaves and contains eight sourced pages, T15–T22. Preserve those pages and their historical caveats. The gameplay notebook adds live discoveries and optional personal notes before the ending; the existing record becomes available after the handoff.

### Proposed sections

- Discoveries / Mga Natuklasan: automatically recorded clues grouped under Berlin, Hong Kong, and the Fort Santiago ending.
- My Notes / Sarili Kong Tala: optional personal notes.
- The Record / Ang Tala: existing eight-page historical record, unlocked after the handoff.
Link discoveries to existing pages T15–T19. Don’t duplicate the historical summaries if a clear link to the relevant page is enough.

## 7. Ang Huling Pahina and poem connection

### Proposed finale flow

- Complete the Berlin and Hong Kong memories in either order.
- Return to Fort Santiago.
- Optionally review the collected clues in Talaang Aklat.
- Follow the existing ending: write the final line, fold it, inspect the stove, hide the page, close the lid, and hand the stove to the family.
- Present Ang Huling Pahina after the handoff.
- Connect discovered clues to their poem relationship and lesson.
- Let the player optionally write a final note.
The current browser game writes and hides the poem’s final line; it doesn’t reconstruct the poem or arrange stanzas. Don’t add a separate poem task. The [Spanish text of](https://www.gutenberg.org/ebooks/18600)[Mi Último Adiós](https://www.gutenberg.org/ebooks/18600) is the source if the team chooses to include further poem context.

## 8. Exact player flows

### Berlin memory

Enter Berlin using the proof → Hear the printer’s situation → Lift the top manuscript sheet → Examine the estimate slip → Automatically record Máximo Viola’s loan → Show saved status → Optionally open Talaang Aklat with N or the visible control → Review the clue or write a note → Close notebook and resume the same memory → Make the existing drawer/tray choice → Return to Fort Santiago

### Hong Kong memory

Enter Hong Kong using the envelope → Hear the existing return-letter dialogue → Automatically record the return-letter clue → Lift the clinic ledger → Examine the two sealed letters → Automatically record the letters clue → Optionally open Talaang Aklat → Review or write a note → Resume the same memory → Make the existing bell/bag choice → Return to Fort Santiago

The player can complete Berlin and Hong Kong in either order.

### Fort Santiago ending

Complete both memories → Optionally review clues → Write the poem’s last line → Fold it → Examine the stove hollow → Record the stove clue → Hide the page inside → Close the stove → Hand it to the unnamed family member → Record the handoff clue → Family leaves → Ang Huling Pahina connects the discoveries to the poem and lesson → Optionally write a final note → Browse the historical record

## 9. Five-minute pacing

Clue recording happens inside existing interactions. Notebook use is optional and pauses play.

| Approximate time | Existing gameplay | Feature integration |
| --- | --- | --- |
| 0:00–0:36 | Fort Santiago opening | Preserve the current opening. |
| 0:36–1:42 | First memory: Berlin or Hong Kong | Record clues automatically; notebook opens only if the player chooses. |
| 1:42–1:59 | Fort Santiago transition | Preserve the existing stove beat. |
| 1:59–3:05 | Second memory | Record remaining clues; optional notebook review. |
| 3:05–4:30 | Fort Santiago ending and handoff | Record stove and family handoff events. |
| Around 4:30–5:00 | Ang Huling Pahina and notebook offer | Present the conclusion without a forced quiz. |
| After the timed sequence | Record reading and optional writing | Continue at the player’s own pace. |

The screenplay says the record itself is not timed. Keep that rule. Optional notebook use may extend the player’s session without changing the core timed route.

## 10. Proposed technical contracts and persistence

The current browser game saves a Visit object to local storage under salinlahi.visit.2. It already tracks memory phases, room, step, notebook readiness, record page, and heard dialogue.

Extend Visit with:

discoveredClueIds: string[]

Keep personal notes in a separate local notebook key:

NotebookProfile

- notes: [{ id, text, createdAt, updatedAt }]

- bookmarkedClueIds: string[]

When loading an existing save, default missing discoveredClueIds to an empty list instead of invalidating the player’s run. Store notes separately so restarting the afternoon doesn’t erase them.

In src/ui.ts, extend the view data with:

notebookOpen: boolean

notebookTab: "discoveries" | "notes" | "record"

notebookAvailable: boolean

Add methods or actions for:

openNotebook()

closeNotebook()

selectNotebookTab(tab)

createNote(text)

updateNote(noteId, text)

deleteNote(noteId)

setBookmark(clueId, bookmarked)

The current save function silently catches local-storage errors. Show a non-blocking save status if a note cannot be saved; don’t claim it was saved when it wasn’t.

## 11. UI states and edge cases

| State | Expected behavior |
| --- | --- |
| First clue recorded | Unlock Talaang Aklat and show a brief, non-blocking introduction. |
| Evidence panel opened | Show clue text and a small saved status after recording. |
| Notebook opened in Berlin or Hong Kong | Pause the current interaction and resume it in the same state when closed. |
| Clue already recorded | Don’t duplicate it or repeat a disruptive notice. |
| Memory revisited | Preserve object state and collected clues. |
| What-if chosen, then undone | Keep discoveries; don’t score or punish the player. |
| Notebook opened before ending | Show Discoveries and My Notes. |
| Ending completed | Reveal The Record and Ang Huling Pahina. |
| Note being edited | Offer save, discard, or continue editing before closing. |
| Restart requested | Reset visit clue flags but retain personal notes. |
| Historical detail is uncertain | Keep the family member unnamed and preserve the caveat in T19. |
| Content is staged | Label it as staged or reconstructed, not an original artifact or quotation. |
| Save fails | Keep note text visible in the session and show that it remains unsaved. |

## 12. Acceptance criteria

- Berlin and Hong Kong remain the only memory destinations; Fort Santiago remains the hub and finale.
- Existing objectives, memory order, what-if paths, return props, poem writing, stove sequence, and family handoff remain intact.
- Clues are saved automatically from existing evidence or dialogue events.
- Clues persist through the local save and don’t duplicate on revisits.
- Talaang Aklat can be opened during both memories and returns the player to the same scene state.
- The saved status appears in the existing evidence interface without requiring another action.
- Notes can be created, edited, and deleted; they survive reload and “begin again.”
- The ending connects discoveries to the poem and its legacy without a separate mandatory quiz.
- No new memory destination, poem reconstruction, or stanza-sorting activity is added.
- Clue recording adds no required timed steps.
- Historical fact, dramatization, and interpretation remain distinct.
- The ending does not name the stove recipient.
## 13. Implementation priorities

Priority 0 — Preserve the route. Keep Berlin and Hong Kong as the two memories and Fort Santiago as the hub and finale.

Priority 1 — Define and record clues. Add stable IDs and connect them to existing evidence and dialogue events.

Priority 2 — Make Talaang Aklat playable. Add the notebook overlay, visible control, optional shortcut, pause/resume behavior, Discoveries, and My Notes.

Priority 3 — Add persistence. Save clue IDs with visit progress and personal notes separately.

Priority 4 — Connect the finale. Present Ang Huling Pahina after the existing handoff, linking discovered clues to poem context and learning lessons.

Priority 5 — Review content and localization. Verify details flagged in the screenplay and review English and Filipino text.

## 14. Sample original Filipino ending narration

Sa Berlin, nakita mong naipalimbag ang Noli sa tulong ng pautang ni Máximo Viola. Sa Hong Kong, ipinagbilin ni Rizal ang dalawang liham at piniling umuwi. Sa Fort Santiago, isinulat niya ang huling taludtod, itinago ang tula sa kalan, at iniabot ito sa kaniyang pamilya.

Nagpatuloy ang mga salita lampas sa selda. Ngayon, hawak mo ang tala ng mga pangyayaring iyon. Sa bawat salinlahi, may bagong mambabasang maaaring magtanong, umunawa, at magpasa ng alaala.

This is original proposed narration, not a Rizal quotation. Present it after the existing family handoff so it belongs to the playable ending without interrupting either memory.

## 15. Repository handling note

This document is based on a read-only review of the local SALINLAHI project. No repository files were edited, no tests were run, and nothing was committed or pushed. All feature additions remain proposals for the developer.

Correct gameplay flow for Mi Último Adiós:

Berlin clue → Hong Kong clues → Fort Santiago poem clue → arrange the dawn stanza → reveal the complete poem → show the lesson.

- Berlin: Save the printer’s note. It connects Rizal’s work to the effort needed to reach readers.
- Hong Kong: Save the return letter and sealed letters. They connect the story to Rizal’s choice to return and the messages he left.
- Fort Santiago: Save the hidden poem clue. This opens the poem activity.
At Fort Santiago, the player rearranges the five lines of the dawn stanza in their original order. The on-screen hint gives the sequence in plain language:

Sky begins to color → day arrives after night → the dawn needs red → Rizal offers his blood → new light shines.

The player doesn’t need prior knowledge of Rizal: the hint explains the order, and the poem’s original lines stay intact. The Berlin and Hong Kong clues give context; they do not determine the order of these lines. The original Spanish poem has this five-line stanza sequence, and the two English lines you mentioned appear consecutively in the cited translation. [Original Spanish poem](https://www.gutenberg.org/cache/epub/18600/pg18600-images.html), [English translation](https://thephilippineliterature.com/adios-patria-adorada-english-translation/).

Once the stanza is arranged, the game reveals the complete poem in its original order and closes by connecting the clues: Rizal’s words were prepared for readers, carried through the messages he left, and preserved in the poem.

## Finale UI: Ang Huling Pahina

The Berlin and Hong Kong clues provide context for Rizal’s life. The Fort Santiago clue opens the poem activity. The dawn imagery in the poem, explained by the on-screen hints, guides the line order.

### Clues saved during play

These appear in Talaang Aklat as the player encounters them. They are recorded automatically.

- Berlin · Printer’s estimate“The Noli Me Tangere needed financial support to reach readers.”Evidence: the printer’s estimate slip with “2.000 ejemplares” and “Viola — préstamo.”
- Hong Kong · Return letter“Rizal learned that others had been punished, but he chose to return.”
- Hong Kong · Sealed letters“Two messages were left: one for Rizal’s family and one for Filipinos, to be opened after his death.”
- Fort Santiago · Hidden poem“In this scene, Rizal hides the poem in the stove before it is handed on.”
When each clue is saved, briefly show “Clue added to Talaang Aklat” beside the notebook icon. Keep the existing evidence panel and scene choices in place.

### Finale screen copy

ANG HULING PAHINA

YOUR CLUES

Berlin — Printer’s estimate

Hong Kong — Return letter

Hong Kong — Sealed letters

Fort Santiago — Hidden poem

The first three clues show the work, choices, and messages behind

Rizal’s story. The hidden-poem clue opens the final page.

RESTORE THE DAWN STANZA

The lines are mixed up. Use the hints to put them in poem order.

Selecting Fort Santiago — Hidden poem opens the stanza activity. A short explanation remains visible:

Follow the images in the poem:

dawn breaks → day is announced → dawn needs color →

Rizal offers his blood → the new light is colored

### Exact prewritten poem cards

Use Charles Derbyshire’s translation consistently for all five cards. These are the authentic lines to rearrange:

- “I die just when I see the dawn break,”
- “Through the gloom of night, to herald the day;”
- “And if color is lacking my blood thou shalt take,”
- “Pour’d out at need for thy dear sake,”
- “To dye with its crimson the waking ray.”
Present them shuffled, for instance in this initial order:

- “Pour’d out at need for thy dear sake,”
- “I die just when I see the dawn break,”
- “To dye with its crimson the waking ray.”
- “And if color is lacking my blood thou shalt take,”
- “Through the gloom of night, to herald the day;”
The correct order is dawn breaks → day is heralded → color is needed → blood is offered → the crimson colors the waking ray. The complete stanza text and sequence are in [Derbyshire’s translation](https://upload.wikimedia.org/wikipedia/commons/0/0a/Rizal_and_education_%28IA_ahz9301.0001.001.umich.edu%29.pdf); the full poem’s original order is also preserved in [Project Gutenberg’s Spanish text](https://www.gutenberg.org/cache/epub/18600/pg18600-images.html).

### Hint controls

Keep the first instruction visible. Make additional help available through Need a hint?:

- Hint 1: “Follow the sunrise from its first light to the waking ray.”
- Hint 2: “The dawn breaks before the day is announced.”
- Hint 3: “After the day is announced, the poem asks for color, offers blood, and uses that crimson to color the waking ray.”
- Show order: Places all five cards correctly and continues.
The player can move each line with Earlier and Later buttons. Do not require dragging, typing, memorizing Rizal’s life, or answering a quiz. If the player makes a wrong move, show: “Follow the sunrise: the dawn breaks before the day is announced.” Allow retries without a score or penalty.

### Completion state

After the stanza is arranged, reveal the full poem in its verified order. Then show this prewritten reflection:

“The book needed support to reach readers. The letters carried Rizal’s choices and messages. The poem preserved his final words. Together, they show how ideas can continue through the people who read and carry them forward.”

Offer an optional notebook prompt: “What idea will you carry forward?” The player can write or skip. Keep the rearrangement and poem reveal inside the existing Fort Santiago finale so the five-minute story remains focused.

EXAMPLE FLOW

# SALINLAHI: Clue System and Finale Spec

## 1. Project fit

The active browser game has three places: Fort Santiago is the present-day hub and ending; Berlin and Hong Kong are memory scenes, playable in either order. Keep the existing memory choices, return props, family visit, stove actions, and five-minute story route.

The requested line-arranging activity is a new feature. The current browser screenplay explicitly says there is no ordering task. This proposal changes that one part of the design while preserving the rest of the existing route. The older GDD describes four memory scenes, including Manila and Dapitan; those are not part of the current browser edition.

The arrangement uses five already-written lines from the dawn stanza. It completes that stanza for the player to read. It does not reconstruct all 14 stanzas of Mi Último Adiós. If the game should offer the complete poem, add it as optional reading in the untimed notebook.

## 2. What each clue does

Use the evidence already in the scenes. The player finds and examines it through the existing hold interaction. The game records it automatically when that action completes.

| Place and existing event | What the player discovers | How it supports the ending |
| --- | --- | --- |
| Berlin: lift the top manuscript sheet and read the printer’s estimate | “2.000 ejemplares” and “Viola — préstamo”: Máximo Viola’s loan helped pay to print the Noli | Shows that getting an idea to readers can depend on people who support it |
| Hong Kong: lift the clinic ledger and examine the two sealed letters | One letter is for Rizal’s family; one is for Filipinos. They are to be opened after his death. The existing scene also tells the player he is returning despite the danger to people close to him. | Shows that Rizal prepared messages for others to receive after he was gone |
| Fort Santiago: open the stove and examine its hollow; later fold and hide the poem, then hand the stove to the family | The game reveals how the poem is preserved and passed on. The family member remains unnamed, as in the current scene. | Connects the clues to the poem’s journey out of the cell |

These clues give the stanza meaning and context. The dawn images in the stanza, together with the on-screen hint, give the player its line order. Berlin and Hong Kong do not secretly encode the poem’s sequence.

## 3. Player flow

- Begin in the Fort Santiago cell. Keep the existing first-person opening and controls.
- Travel to Berlin or Hong Kong using the existing proof or envelope. Either memory can come first.
- Examine the existing clue in each memory. The evidence panel appears, and the clue is saved automatically.
- Make the existing memory choice. Preserve the drawer/tray and bell/doctor’s-bag alternatives, including their current “what-if” effects.
- Return to Fort Santiago. Keep the existing stove, poem-writing, folding, hiding, and family handoff.
- After both memories are complete, open Ang Huling Pahina from the existing poem-page interaction. Present the arrangement as a short reading activity in the interface, separate from the historical manuscript action.
- Show the three found-clue summaries above the stanza. The player moves the pre-written lines earlier or later.
- Give a plain-language hint immediately. If the player is still stuck, offer Show the order; after 30 seconds, reveal the order automatically so the story stays within five minutes.
- Reveal the completed dawn stanza in order. Then return to the existing Fort Santiago action: Rizal writes the current final line, folds the page, hides it in the stove, and hands it to the family.
- After the family leaves, open the existing notebook, The Record / Ang Tala. Add a clue-summary page and an optional free-writing page. Notebook browsing remains untimed.
The player is arranging a stanza as a game activity. The interface should not imply that Rizal’s historical manuscript was found scrambled.

## 4. Sample finale UI

Ang Huling Pahina · Restore the dawn stanza

All five lines are provided. Follow the images in the stanza.

Clues found

- BERLIN · PRINTER’S ESTIMATE — A loan helped the book reach readers.
- HONG KONG · SEALED LETTERS — Messages were left for family and Filipinos.
- FORT SANTIAGO · THE STOVE — The poem was hidden and passed on.
HintFirst the dawn appears. Next it announces the day. Then the poem asks for color, offers blood, and colors the waking light.

Each line is a card with Earlier and Later buttons. Add a Show the order button. A wrong arrangement causes no penalty; the player can keep moving cards or reveal the answer.

### Exact line cards

Use one English translation consistently. Proposed English text: Charles Derbyshire’s translation. Keep Rizal’s Spanish original available on the completed-stanza view, consistent with the project’s Spanish poem and bilingual captions.

- “I die just when I see the dawn break,”
- “Through the gloom of night, to herald the day;”
- “And if color is lacking my blood thou shalt take,”
- “Pour’d out at need for thy dear sake,”
- “To dye with its crimson the waking ray.”
The intended order is 1 → 2 → 3 → 4 → 5:

- The sky begins to show dawn.
- Dawn announces the day through the night.
- The dawn needs color.
- The speaker offers his blood.
- Its crimson colors the waking light.
Do not mix this wording with another translation of Mi Último Adiós. The project already contains the Spanish dawn stanza in src/stanzas.ts; the English wording should be content-checked and approved before release. [Spanish poem in Project Gutenberg](https://www.gutenberg.org/ebooks/18600) · [Derbyshire English translation](https://www.joserizal.com/works/my-last-farewell/).

## 5. How the clues lead to the lesson

| Clue | Player understands | Connection to the ending |
| --- | --- | --- |
| Berlin printing estimate and loan | Rizal’s work reached readers with help from a friend | Ideas can travel through books and the people who help share them |
| Hong Kong letters | Rizal prepared messages for his family and the Filipino people | Words can carry a message beyond the writer’s lifetime |
| Fort Santiago stove and handoff | The poem was protected and entrusted to others | A message can survive when people preserve and pass it on |

Lesson for the player: Rizal’s ideas travelled through a published book, letters, and a poem entrusted to others. People helped carry those words forward.

This lesson is the game’s interpretation of the scenes. It is not presented as a quotation from Rizal.

## 6. Five-minute timing

The current production screenplay puts the Hong Kong return at about 3:05, then proceeds to writing, folding, hiding, and the family handoff. Insert a maximum 30-second stanza activity at that return point. If the player solves it earlier, continue immediately. If the player has not solved it after 30 seconds, show the correct order and continue.

That shifts the existing writing-and-handoff sequence by at most 23 seconds, because the current seven-second page pause is replaced by a 30-second activity. The existing 23-second quiet period after the family leaves can remain. The notebook becomes available before the five-minute mark; browsing it and optional writing remain untimed, as in the current design.

## 7. Implementation contracts

Use the current Three.js/Vite browser architecture and extend its existing state and UI. Do not create new memory locations or replace the scene objectives.

- Clue status: Derive Berlin and Hong Kong clue-found status from their existing memory progress (phase >= 2). Derive Fort’s stove clue from the existing hollow flag. These states already persist; avoid a second clue checklist that could disagree with them.
- Puzzle state: Add a saved order of five stable line IDs and a solved flag. Save the player’s order whenever it changes. Do not save translated line text as the order.
- Existing save: The game stores the visit under salinlahi.visit.2. Extend fresh() and restore() with defaults and validation for the new fields, so older saves continue. Keep the existing memory progress and notebook page when restoring.
- Unlock condition: Open the activity after both memories are completed, at the existing Fort page interaction before the current final-line writing action. If the player returns mid-activity, restore the same card order.
- Notebook: Keep its existing eight sourced pages. Add a clue-summary page and an optional free-writing page. The free-writing page must not gate the ending or affect the score. Store notes locally with a sensible length limit.
- Language: Keep EN/FIL switching. Store stable line IDs so changing language never changes the order. Display the original Spanish stanza on the completed view with the selected-language translation.
- Controls: Reuse the current interface conventions: mouse actions, arrow-key focus and Space, or the existing standing controls. Use visible Earlier/Later and Show the order buttons in the arrangement panel. The project has no N-key notebook control, so do not make N required.
- UI style: Build the panel with the current paper, ink, warm stone, amber, and serif/sans-serif styles. Keep the Fort scene visible behind it; do not use a full-screen burn or change the cell to a dawn scene. A subtle amber line reveal is enough.
- Sound and motion: Reuse the existing paper sound. Respect reduced-motion settings; the result must remain clear without animation.
- User text: Render optional notes as text, not HTML.
## 8. UI states and edge cases

Support these states: clue available; evidence open; clue saved; finale locked until both memories are complete; stanza ready; hint shown; order solved or revealed; finale resumed; notebook clue page; optional note page.

Handle these cases:

- Berlin and Hong Kong can be visited in either order.
- Re-examining a clue does not create duplicates.
- Wrong line placement never blocks progress or penalizes the player.
- A player can reveal the order immediately or wait for the 30-second fallback.
- A reload during the activity restores the saved order and clue status.
- Language switching preserves progress.
- Keyboard-only and reduced-motion play remain usable.
- If local storage is unavailable, keep progress for the current session and show no save error over the story.
- Do not name a particular family member as the stove recipient.
## 9. Acceptance criteria

- Berlin, Hong Kong, and Fort Santiago remain the only places used by this feature; Fort remains the present-day hub.
- Existing evidence actions, memory dilemmas, what-if outcomes, return props, poem-writing action, and family handoff still work.
- Berlin and Hong Kong remain visitable in either order.
- Examined clues are saved automatically and appear in the notebook clue page.
- The stanza activity appears only after both memories are complete.
- All five lines are supplied; the hint explains the intended sequence in plain language.
- The correct sequence is 1–2–3–4–5. The player can solve, request the order, or reach the 30-second reveal.
- The stanza reveal resumes the current Fort ending and does not replace the existing final-line writing, folding, hiding, or handoff.
- The timed story and activity fit within five minutes; notebook reading and free writing are untimed and optional.
- No mandatory quiz is added.
## 10. Implementation priorities

- Content lock: Approve the exact Spanish stanza and one English translation. The repo has more than one poem-related source: src/stanzas.ts is not imported by the current runtime, and the older GDD proposes a different four-memory stanza mapping.
- State integration: Add the puzzle order and solved flag with backward-compatible save restoration. Derive clue status from existing saved scene state.
- UI and hints: Add the paper-styled arrangement panel, Earlier/Later controls, clear hint, Show the order, and 30-second fallback.
- Ending and notebook: Resume the current Fort scene after the activity; add the clue recap and optional writing page to the existing Record.
- Review: Check the English and Filipino copy with fluent readers, then play through Berlin-first and Hong-Kong-first routes, including reload and reveal-order paths.
## 11. Proposed Filipino closing text

Closing card copy — original game text, not a Rizal quotation

In Berlin, Máximo Viola’s help brought Rizal’s book to the press. In Hong Kong, Rizal entrusted letters to his family and the Filipino people. In Fort Santiago, he hid an untitled poem in a stove and entrusted it to his family. A book, letters, and a poem carried his words forward. People help ideas endure when they preserve and share them.

For the game’s English setting, show this as a short closing card with an English translation. Treat both versions as new game-authored text, not historical dialogue.

## 12. Repository alignment checked

- README.md describes the current browser edition and controls.
- Salinlahi_Production_Screenplay.md defines the three-place, five-min"ute route and current no-ordering baseline.
- history.ts holds the Berlin and Hong Kong clue text.
- dialogue.ts holds the existing Fort, memory, and notebook copy.
- main.ts holds the visit state, clue interactions, Fort finale, and local save.
- ui.ts builds the current evidence and eight-page Record interface.
- stanzas.ts contains Spanish stanza excerpts; the current runtime does not import it.
- art-print.ts and stage.ts render the existing poem page.
This is a specification only. The repository was read-only throughout; no files were changed and nothing was pushed.
