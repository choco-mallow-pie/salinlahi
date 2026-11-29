# SALINLAHI — production reference index

This repository is the self-contained reference package for the Unity production team. No access to Agent Hub or Google Docs is required.

## Read in this order

1. [Anthony's Unity production sprint](Anthony_Unity_Production_Prompt.md) — implementation assignment.
2. [Project brief](Project_Brief.md) and [official course requirements](Official_Course_Requirements.md).
3. [Production screenplay](Salinlahi_Production_Screenplay.md) — governing narrative, tactile interactions, locations, transition direction and audio cues.
4. [GDD v0.2](Salinlahi%20-%20GDD%20v0.2.md) — complementary technical and design guidance. Its four-memory, stanza-sorting and full-screen burn design is superseded where the screenplay differs.
5. [Ang Huling Pahina — rhyme-based clue-to-poem specification](Ang_Huling_Pahina_Rhyme_Spec.md) — selected prototype direction as of 30 November 2026; content verification and review pending. It supersedes the older finale options, not the surrounding screenplay. [Clue collection handoff](Clue_Collection_Developer_Handoff.md) and [proposed educational features](Proposed_Educational_Features.md) remain historical proposals for context.
6. [Browser prototype README](../README.md), [prior playtest evidence](../artifacts/final-evidence.md), [scene evidence](../artifacts/three-scenes/), [source code](../src/) and [local assets](../public/).

## Run the browser reference

Use Node.js 22.12 or newer and a desktop browser with WebGL 2.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Exercise both memory orders, inspect the props and animations, and study the actual rendered transitions. Use this as a reference, not the Unity implementation or the final visual standard.

The private repository should be cloned using an already-authorized team GitHub account. Do not embed credentials in links or files. The production Unity project belongs in the verified shared Unity organization; preserve the browser reference separately.
