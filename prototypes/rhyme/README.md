# Prototype A — The Rhyme That Answers

A standalone, isolated browser study of the four-fragment poem-completion design. It uses the existing Salinlahi reference scene artwork and recorded dramatized reflections. It does not change the production runtime.

## Run

From the worktree root:

```sh
python3 -m http.server 8080
```

Open http://127.0.0.1:8080/prototypes/rhyme/ in a browser.

Explore Berlin and Hong Kong in either order. Examine the objects, make the historical choices, return to the Fort Santiago desk, and move the four unlocked half-lines from Talaang Aklat into the poem. Match the written/rhyming endings; contextual glosses are available. Click a strip and then a gap, use the keyboard, or drag with a mouse. Hints and unsuccessful attempts carry no penalty. After completing both memories and all four placements, write the last line and hand the concealed farewell to the family. Reloading preserves progress; Start over clears this prototype's own save.

This is a prototype, not a historical manuscript reconstruction. Poem text and punctuation are provisional pending a canonical-edition check; glosses, paper props, memory-to-stanza links and inner dialogue are interpretive. The optional Spanish pronunciation uses the browser speech synthesizer, not newly recorded Spanish audio. English text is always present; the prototype does not yet implement a Filipino localization.

## Automated checks

With the repository's Playwright dependencies installed and Chromium available:

```sh
node prototypes/rhyme/test.mjs
```

If Playwright is installed elsewhere, set PLAYWRIGHT_PATH to that installation's absolute directory.

Coverage: Berlin-first desktop and Hong-Kong-first 390px viewport, actual mouse drag, keyboard placement, partial return, reversible what-if choices, incorrect placement and recovery, hints, cancellation, reload persistence, finale, Record and reset. Both routes passed with no uncaught browser errors. Tests run with sound muted and reduced motion; voice quality and comprehension with human participants remain untested.
