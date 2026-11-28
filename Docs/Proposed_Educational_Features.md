<!-- Text snapshot of shared production document, tab: ABELLANA-Suggestions. Source: https://docs.google.com/document/d/1rZbA9NeCcOa0vSBeknayJqrN4P4AQHda5DzBSoUn9a8/edit?tab=t.5nty83oqmel1. Exported 2026-11-29 (Asia/Manila). Layout converted to Markdown; source wording retained. -->

### Interactive Player Notebook (Talaang Aklat)

Description: Introduce an accessible in-game notebook where players can record important information encountered throughout their journey. The notebook will serve as a personal reference when reconstructing and completing the poem.

Proposed functionalities:

- Allow players to create, edit, and delete personal notes.
- Automatically record important discovered clues.
- Allow players to review previously collected information.
- Organize notes according to chapters, locations, or objectives.
- Allow players to mark important notes.
- Provide access to the incomplete poem.
- Allow players to open the notebook during poem reconstruction.
- Automatically save notebook entries alongside game progress.
Expected outcome: Players can organize information, connect clues, and complete the poem through observation and critical thinking rather than relying solely on memorization.

How it empowers learning about Rizal's life and works: The notebook reflects Rizal's appreciation for education, observation, writing, and intellectual inquiry. Through recording historical information, significant events, literary clues, and personal interpretations, players become active participants in their learning journey. It strengthens information retention, encourages independent learning, and helps players establish meaningful connections between Rizal's personal experiences and literary works.

### Cultural and Vocabulary Glossary

### Description: Introduce an unlockable glossary containing unfamiliar Filipino words, historical terminology, cultural practices, literary concepts, and historical references encountered throughout the game.

### Proposed functionalities:

### Provide definitions of unfamiliar words and expressions.

### Include historical and cultural explanations.

### Provide relevant examples and contextual information.

### Automatically unlock glossary entries through exploration.

### Organize entries into appropriate categories.

### Provide a search function.

### Allow players to access the glossary through the notebook.

### Include source attribution for historical information.

### Allow players to revisit previously unlocked entries.

### Potential glossary entries may include:

### Ilustrado.

### Indio.

### Propaganda Movement.

### La Solidaridad.

### La Liga Filipina.

### Colonialism.

### Nationalism.

### Patriotism.

### Reform.

### Noli Me Tangere.

### El Filibusterismo.

### Expected outcome:

### Players develop a deeper appreciation of Filipino language, literature, history, and culture while improving their understanding of unfamiliar terminology.

### How it empowers learning about Rizal's life and works: The glossary provides the historical and literary vocabulary necessary to understand Rizal's experiences and writings.

### It helps players comprehend concepts related to the Spanish colonial period, nationalism, reform, education, and Filipino identity. This supports independent learning and allows players to understand historical information without relying entirely on external references.

### Poem Interpretation and Reflection

### Description: Provide an interpretation and reflection section after completing a poem to encourage players to understand its meaning beyond the correct arrangement of words.

### Proposed functionalities:

### Display the complete poem.

### Provide an explanation of its central theme.

### Explain relevant symbolism and literary devices.

### Provide historical background and cultural significance.

### Establish connections between the poem and Rizal's experiences.

### Include optional reflection questions.

### Allow players to record personal interpretations.

### Save completed interpretations in the notebook.

### Distinguish established historical information from possible literary interpretations.

### Possible reflection questions include:

### What historical or personal experience influenced Rizal in writing this poem?

### What values are expressed in the poem?

### How does the poem reflect Rizal's love for his country?

### What does the poem reveal about the social conditions of its time?

### How can Rizal's message remain relevant to present-day Filipinos?

### Expected outcome: Players understand the literary work beyond its literal content and develop a more meaningful appreciation of its historical and cultural significance.

### How it empowers learning about Rizal's life and works: Poem interpretation enables players to understand Rizal's emotions, experiences, beliefs, patriotism, and aspirations through his literary expressions.

### Reflection activities encourage players to connect historical lessons with contemporary Filipino society and recognize the continuing relevance of Rizal's values.

### This develops literary appreciation, historical empathy, critical thinking, and reflective learning.

### Clue Collection System

Description: Implement a structured system that allows players to collect and review clues discovered through exploration, environmental interactions, and conversations.

Proposed functionalities:

- Automatically register discovered clues.
- Display the source or location of each clue.
- Provide visual or audio feedback upon discovering a clue.
- Display collected and undiscovered clue counts.
- Allow players to revisit previously discovered clues.
- Categorize clues according to historical events, characters, locations, and literary works.
- Prevent essential clues from becoming permanently inaccessible.
- Connect relevant clues to the poem reconstruction system.
- Avoid directly revealing the correct poem answers.
Expected outcome: Exploration becomes more purposeful, and players can better understand the relationship between discovered information and poem completion.

How it empowers learning about Rizal's life and works: Players discover historical information through investigation rather than simply receiving facts. By collecting clues related to Rizal's experiences, relationships, literary works, and historical circumstances, players develop analytical skills and understand how different events influenced his beliefs and writings.

This promotes active historical inquiry and encourages players to establish connections between historical evidence and literary meaning.

What exactly are the clues?

The clues can come from four different sources, depending on the context of each memory.

- Physical objects: Letters, books, manuscripts, photographs, and personal belongings associated with Rizal. Players can inspect these objects to discover relevant information.
- Environmental clues: Words written on walls, blackboards, inscriptions, or other environmental details, provided they are relevant to the historical setting.
- Dialogue-based clues: Important statements from characters encountered inside a memory. Certain conversations may provide context about Rizal's experiences and the poem's meaning.
- Literary clues: Poem fragments, meaningful words, expressions, or contextual information that can guide the player in reconstructing the poem.
## Specific examples of clues

For example, if the player enters a memory related to Rizal's childhood and education:

| Discoverable clue | Player interaction | Information gained |
| --- | --- | --- |
| A book on a table | Inspect the book | Rizal's early exposure to reading and education. |
| Conversation with Teodora Alonso | Talk to the character | His mother was his first teacher. |
| A handwritten letter | Read the letter | Context about Rizal's family and experiences. |
| A writing desk | Inspect the desk | Rizal's interest in writing and literature. |
| A poem manuscript | Examine the manuscript | A relevant literary fragment or thematic clue. |

What happens once the player discovers a clue?

The player should not be required to perform multiple actions just to collect a clue.

E — Inspect Book

The player approaches an interactable historical object.Interactive concept demonstration. Once the player discovers the clue, the system automatically records it in the notebook, displays a brief notification, and allows the player to continue exploring.

The player may press N to write additional observations, but this should remain optional.

Integration with the current gameplay flow

Based on the gameplay structure you described, where players enter memories and eventually return to the main timeline, I would integrate the system as follows.

The important thing is that the existing memory objectives remain intact. We are simply adding a way to discover, preserve, and utilize information encountered inside those memories.

How exactly can we implement this?

From a development perspective, I would introduce five interconnected components.

| Component | Responsibility |
| --- | --- |
| Clue Data | Stores the clue ID, title, description, associated memory, and related poem. |
| Clue Interactable | Allows physical objects to register clues when inspected. |
| Clue Manager | Tracks discovered clues and prevents duplicate collection. |
| Notebook Manager | Displays collected clues and manages personal notes. |
| Save Manager | Preserves discovered clues and personal notes across memory transitions and game sessions. |

For every memory, the developers would assign relevant clues to selected existing objects or conversations. Once an interaction is completed, the corresponding clue is registered through the Clue Manager and becomes available in the notebook.

There is no need to create a separate clue-collection scene or completely redesign the existing memory system.

How to prevent overwhelming the player

| Design consideration | Recommended implementation |
| --- | --- |
| Number of clues | Start with approximately 2–3 meaningful clues per memory. |
| Collecting clues | Automatically record them after interaction. |
| Personal note-taking | Entirely optional free writing. |
| Notifications | Brief and non-intrusive. |
| Organization | Automatically categorize clues by memory. |
| Historical descriptions | Short summaries with optional expanded information. |
| Poem reconstruction | Prioritize clues relevant to the current poem. |
| Existing gameplay | Retain the original memory objectives and progression. |
| Saving | Automatically preserve discovered information. |

### Interactive Historical Timeline

### Description: Introduce an interactive timeline that presents significant events in Rizal's life in chronological order.

### Proposed functionalities:

### Display important dates and historical events.

### Organize events according to Rizal's life stages.

### Automatically unlock relevant timeline entries as players progress.

### Provide descriptions of significant events.

### Connect literary works to their historical periods.

### Display relevant historical figures and locations.

### Allow players to revisit unlocked timeline entries.

### Provide source attribution for historical information.

### Clearly distinguish historical events from fictional gameplay events.

### Potential timeline entries may include:

### Birth in Calamba in 1861.

### Education in Manila.

### Departure for Spain in 1882.

### Publication of Noli Me Tangere in 1887.

### Publication of El Filibusterismo in 1891.

### Establishment of La Liga Filipina in 1892.

### Exile in Dapitan from 1892 to 1896.

### Execution at Bagumbayan on December 30, 1896.

### Expected outcome: Players develop a clearer understanding of the chronological sequence of Rizal's experiences, achievements, and contributions.

### How it empowers learning about Rizal's life and works: The historical timeline helps players understand the relationship between Rizal's personal experiences and the development of his literary works and reformist ideas.

### Instead of memorizing isolated dates, players can recognize historical cause-and-effect relationships and understand how Rizal's experiences contributed to his intellectual development and national legacy.

### Dialogue History

Description: Provide a dialogue history feature that allows players to revisit previous conversations with non-playable characters (NPCs).

Proposed functionalities:

- Record completed NPC conversations.
- Display character names alongside their dialogue.
- Organize conversations chronologically or by character.
- Allow players to review significant statements.
- Provide access through the player notebook.
- Highlight relevant historical information without directly revealing puzzle answers.
- Allow repeated conversations when appropriate.
- Preserve dialogue history after saving and loading the game.
Expected outcome: Players will not lose important information because of accidentally skipping dialogue or forgetting previous conversations. They can review relevant information whenever necessary.

How it empowers learning about Rizal's life and works: Reviewing conversations allows players to better understand the historical figures, relationships, social conditions, and different perspectives that influenced Rizal's development.

Repeated exposure reinforces historical knowledge and encourages reflection on the motivations behind Rizal's actions and writings. Historically documented statements should be distinguished from fictionalized conversations created for gameplay purposes.

Progressive Hint System

Description: Introduce an optional hint system that provides gradual assistance when players encounter difficulties without immediately revealing the correct answers.

Proposed functionalities:

- Implement three levels of hints:
  - Level 1 — General guidance that encourages independent thinking.
  - Level 2 — A more specific clue related to the current puzzle.
  - Level 3 — Detailed guidance that helps the player determine the solution.
- Allow players to request hints voluntarily.
- Provide hints based on the current objective.
- Direct players toward relevant locations or collected clues.
- Encourage players to review their notebook before receiving stronger hints.
- Avoid immediately revealing answers.
- Ensure hints remain consistent with the storyline.
- Track previously requested hints.
Expected outcome: Players can overcome difficulties without becoming excessively dependent on direct answers. The system maintains an appropriate balance between challenge and accessibility.

How it empowers learning about Rizal's life and works: The progressive hint system promotes independent reasoning, perseverance, and intellectual curiosity, which are consistent with Rizal's emphasis on education and intellectual development.

Rather than providing immediate answers, the system encourages players to analyze historical information and literary clues. It also accommodates learners with different levels of familiarity with Rizal's life and works.

### Improved Poem Reconstruction Mechanics

Description: Enhance the poem-completion system to make it more interactive, intellectually engaging, and educationally meaningful.

Proposed functionalities:

- Clearly distinguish completed and incomplete verses.
- Allow players to select, arrange, or enter missing words.
- Allow players to review their notebook while solving the poem.
- Provide feedback for correct and incorrect answers.
- Allow players to revise their answers before final submission.
- Preserve correctly completed sections when appropriate.
- Provide an optional confirmation before submitting the completed poem.
- Handle capitalization, spacing, and punctuation appropriately based on the intended answer requirements.
- Display the complete poem after successful reconstruction.
- Display the poem's title and relevant historical background.
- Provide an explanation of the poem's meaning and significance.
- Establish connections between the poem and Rizal's personal experiences.
- Allow players to revisit completed poems.
Expected outcome: Poem reconstruction becomes a meaningful learning activity rather than a repetitive guessing exercise. Players understand the significance of their answers and the literary work they are completing.

How it empowers learning about Rizal's life and works: Reconstructing Rizal's poems encourages players to examine vocabulary, symbolism, emotions, historical context, and literary meaning.

Players can understand how Rizal used literature to express patriotism, personal experiences, social concerns, and aspirations for the Filipino people. This promotes literary comprehension and critical thinking rather than merely memorizing verses.

Depending on the game's narrative scope, authenticated literary works may include:

- Mi Último Adiós (My Last Farewell).
- A la Juventud Filipina (To the Filipino Youth).
- Mi Retiro (My Retreat).
- A las Flores de Heidelberg (To the Flowers of Heidelberg).
- Himno al Trabajo (Hymn to Labor).
Original literary texts, translations, and gameplay adaptations should be clearly distinguished.

### Map and Navigation Assistance

Description: Provide appropriate navigation tools to help players explore the game environment and locate relevant objectives.

Proposed functionalities:

- Display discovered locations through a map or location guide.
- Identify the player's current location when appropriate.
- Mark important locations that have already been discovered.
- Provide recognizable environmental landmarks.
- Distinguish accessible and locked areas.
- Allow players to revisit relevant locations.
- Provide historical descriptions of significant locations.
- Indicate relevant objectives without revealing undiscovered secrets.
- Update the map according to player progression.
Expected outcome: Players spend more time engaging with the narrative and less time becoming lost. Exploration becomes more organized and purposeful.

How it empowers learning about Rizal's life and works: A historically informed map can help players understand the geographical significance of locations associated with Rizal's life, education, travels, exile, and literary achievements.

Potential historical locations may include:

- Calamba, Laguna.
- Manila.
- Madrid, Spain.
- Heidelberg, Germany.
- Dapitan, Zamboanga del Norte.
- Fort Santiago.
- Bagumbayan.
This strengthens geographical awareness and demonstrates how different environments and international experiences influenced Rizal's intellectual development and perspectives.

User Interface and User Experience Improvements

### Interactive Tutorial

Description:cIntroduce a short, contextual tutorial that familiarizes players with the game's mechanics and educational objectives.

Proposed functionalities:

- Explain player movement and controls.
- Demonstrate object and NPC interactions.
- Introduce clue collection.
- Explain notebook usage.
- Demonstrate objective tracking.
- Explain poem reconstruction.
- Introduce the hint system.
- Explain saving and loading progress.
- Provide contextual instructions when new mechanics become available.
- Allow experienced players to skip unnecessary instructions.
- Allow players to revisit tutorial instructions.
Expected outcome: Players can understand the game's mechanics independently and begin exploring without unnecessary confusion.

How it empowers learning about Rizal's life and works: A clear tutorial reduces the difficulty of learning game controls, allowing players to concentrate on historical and literary content.

It makes Rizal-related educational activities accessible to individuals regardless of their previous gaming experience and encourages independent participation.

### Achievement and Reward System

Description: Introduce meaningful achievements that reward exploration, literary understanding, historical knowledge, and story completion.

Proposed functionalities:

- Provide achievements for completing educational objectives.
- Reward meaningful historical discoveries.
- Recognize successful poem reconstruction.
- Provide achievements for collecting cultural artifacts.
- Reward completion of historical knowledge assessments.
- Display unlocked and locked achievements.
- Provide an achievement collection menu.
- Save achievement progress.
- Offer optional rewards such as additional illustrations, historical information, or story content.
- Avoid making optional achievements mandatory for main story completion.
Possible achievements include:

- First Discovery — Collect the first clue.
- Batang Iskolar — Complete introductory educational objectives.
- Masigasig na Mananaliksik — Discover all required clues.
- Makata — Successfully reconstruct a poem.
- Tagapag-ingat ng Kultura — Discover cultural artifacts.
- Dalubhasa — Demonstrate literary understanding.
- Makabayan — Complete objectives related to patriotism and national identity.
- Salinlahi — Complete the main storyline.
Expected outcome: Players become more motivated to explore, complete educational activities, and discover additional content.

How it empowers learning about Rizal's life and works: Achievements encourage intellectual curiosity, perseverance, exploration, and appreciation of Filipino history and literature.

By rewarding meaningful discoveries and demonstrated understanding, the game can reinforce positive learning habits associated with Rizal's dedication to education and intellectual development.

Rewards should prioritize educational accomplishments rather than speed or memorization alone.
