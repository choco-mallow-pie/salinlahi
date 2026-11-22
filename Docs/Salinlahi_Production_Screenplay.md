# SALINLAHI: Ang Unang Pilipino

**Production screenplay. Five minutes, first person, three places.**

|  |  |
| :---- | :---- |
| You are | José Rizal: his eyes, his hands, his voice at the distance of a breath. |
| Places | Fort Santiago, Manila, 29 December 1896 (the present). Berlin, March 1887, and Hong Kong, June 1892 (memories, in either order). |
| Input | Look. Hold for 0.8 seconds. Nothing else. |
| Language | English or Filipino, chosen before the first hold. Spanish verse is spoken in Spanish in both. |
| Length | 5:00 from the first input, then a record with no clock. |
| Builds | Three.js browser slice (notes marked ▸3). Notes for the later Unity build are marked ▸U. |

**Kept from GDD v0.2:** the afternoon visit; captions of two lines at most; the cancellable 0.8-second hold; what-if beats whose cost is personal; the unhurried record.

**Replaced:** stanza slips that arrived on their own (everything here is uncovered by hand); sorting by date (there is no ordering task); the full-screen burn (rooms change by match shot, and nothing ever covers the whole frame).

**Reading key**

- **\[HOLD → object\]** a completed hold. **\[TAP\]** anything shorter. **\[GAZE → object\]** the reticle comes to rest on it.  
- **F01, B03, H05…** are spoken cues, written out in §8. **T00–T23** are on-screen text, in §9, and are never recorded. **AUD\_…** are sound cues, listed in §3.  
- Words in `code` are saved state. State is written when a hand finishes moving, never by a timer.

---

## 1\. Beat sheet, 0:00–5:00

Timed with Berlin first. Hong Kong first swaps rows 6–13 with rows 15–22 and changes nothing else. Each row's seconds are split into what the player **listens** to, what the player **discovers** by looking and holding, **silence** in which nothing is said or asked, and time the game **holds the camera**.

| \# | Time | Place | What happens | Cue | Listen | Discover | Silence | Camera held |
| :---- | :---- | :---- | :---- | :---- | :---- | :---- | :---- | :---- |
| 1 | 0:00–0:03 | Fort Santiago | First input: hold on the pen. Pen down. Sound opens. His eyes lift. Card. | · | · | · | · | 3 |
| 2 | 0:03–0:10 |  | He says what tomorrow is and who is coming. | F01 | 7 | · | · | · |
| 3 | 0:10–0:14 |  | A sentry passes the door and stops. | · | 4 | · | · | · |
| 4 | 0:14–0:22 |  | He rehearses what to tell them, and risks something ordinary. | F02 | 8 | · | · | · |
| 5 | 0:22–0:36 |  | The table is the player's: proof, envelope, the stove's crooked lid. | · | · | 14 | · | · |
| 6 | 0:36–0:41 | → Berlin | Match shot on the proof. A tram bell arrives before the picture. | · | · | · | · | 5 |
| 7 | 0:41–0:51 | Berlin | Card. The printer, the money, the friend. | B01 | 8 | 2 | · | · |
| 8 | 0:51–1:02 |  | Lift the top sheet. A slip was under it. | B02 | 4 | 7 | · | · |
| 9 | 1:02–1:15 |  | Raise the slip to the window and read it. | B03 | 7 | 6 | · | · |
| 10 | 1:15–1:25 |  | Eyes go to the drawer and the tray. He names what it costs. | B04 | 8 | 2 | · | · |
| 11 | 1:25–1:35 |  | Hold on the tray. Proof and slip go to the printer. | B05 | 7 | 3 | · | · |
| 12 | 1:35–1:38 |  | The room after the decision. A press, very far off. | · | · | · | 3 | · |
| 13 | 1:38–1:42 | → Fort Santiago | Match shot back on the proof. The sentry arrives before the picture. | · | · | · | · | 4 |
| 14 | 1:42–1:59 | Fort Santiago | The sun has moved. The stove: lid off, hollow tilted to the lamp. | F03 | 7 | 10 | · | · |
| 15 | 1:59–2:04 | → Hong Kong | Match shot on the envelope. A steam whistle arrives before the picture. | · | · | · | · | 5 |
| 16 | 2:04–2:14 | Hong Kong | Card. Home, the Governor, the cost. | H01 | 8 | 2 | · | · |
| 17 | 2:14–2:24 |  | Lift the ledger. Two letters were under it. | H02 | 4 | 6 | · | · |
| 18 | 2:24–2:38 |  | Turn them to the light and read what is written across them. | H03 | 8 | 6 | · | · |
| 19 | 2:38–2:48 |  | Eyes go to the bell and the bag. A sentence he does not finish. | H04 | 7 | 3 | · | · |
| 20 | 2:48–2:58 |  | Hold on the bag. The letters are entrusted. | H05 | 7 | 3 | · | · |
| 21 | 2:58–3:01 |  | A patient is still waiting behind the glass. | · | · | · | 3 | · |
| 22 | 3:01–3:05 | → Fort Santiago | Match shot back on the envelope. | · | · | · | · | 4 |
| 23 | 3:05–3:12 | Fort Santiago | The sun is on the page. Nothing is asked. | · | · | · | 7 | · |
| 24 | 3:12–3:23 |  | Hold on the page. He writes the last line. | F04 | 8 | 3 | · | · |
| 25 | 3:23–3:32 |  | Hold again. Folded in four. | F05 | 7 | 2 | · | · |
| 26 | 3:32–3:43 |  | Into the stove. Lid on. | F06 | 6 | 5 | · | · |
| 27 | 3:43–3:53 |  | Steps that do not stop. Keys. The bolt. The door. Hands, waiting. | · | 10 | · | · | · |
| 28 | 3:53–4:03 |  | Hold on the stove. He gives it across. | F07 | 8 | 2 | · | · |
| 29 | 4:03–4:07 |  | The hands close on it. | F08 | 2 | · | 2 | · |
| 30 | 4:07–4:15 |  | The door. The bolt. Steps going away. | · | 8 | · | · | · |
| 31 | 4:15–4:30 |  | The lamp, and the place where the stove stood. | · | · | · | 15 | · |
| 32 | 4:30–5:00 |  | The notebook is offered. The record, at the reader's own pace. | · | · | 30 | · | · |
|  |  |  | **Totals: 300 s** | 18 cues | **143** | **106** | **30** | **21** |

**Slack.** Row 32 is the reserve. A what-if adds about 10 s to row 11 or row 20\. A stove hollow found only in the final passage moves F03 from row 14 to just after row 25\. In every case the stove has changed hands by 4:30 and the notebook is offered inside five minutes. The record itself is not timed.

---

## 2\. The hand

One input does four things. Each is its own hold. The first three always come in this order; the fourth is available at any time.

1. **Lift** a cover. What was under it can now be seen, and stays seen.  
2. **Examine** what was found. It comes up to reading distance. Only now can it be read, and only now does he speak of it.  
3. **Apply** it. With the evidence in his hand, hold on a destination. This is the decision.  
4. **Travel.** Hold on the matched prop to cross between the cell and a memory.

| Place | Cover (lift) | Evidence (examine) | True destination (apply) | Imagined destination | Travel prop |
| :---- | :---- | :---- | :---- | :---- | :---- |
| Berlin | top sheet of the manuscript | the loan slip | printer's tray | desk drawer | the proof |
| Hong Kong | clinic ledger | two sealed letters | Dr. Marques's bag | handbell | the envelope |
| Fort Santiago | stove lid | the hollow | the stove, then the family's hands | none | proof and envelope |

**What earns nothing**

- **A tap.** Every object answers a tap with a small touch of its own (listed with each scene) and saves nothing.  
- **Time.** No state changes on a timer. After 10 s without a completed hold, the scene's one idle hint appears, once per visit, and the light swells once on whatever can be used next.  
- **A Next button.** There is none, in play or in the record.  
- **Clicking a caption.** Captions are not buttons. A caption leaves when its line has been spoken.  
- **Lifting without examining.** Destinations stay inert until the evidence has been read at reading distance.

**The ring.** It closes around the reticle in 0.8 s. Let go early and it opens again: the hand withdraws, the object settles, nothing is saved. While a cue is being heard for the first time the ring will not start; looking is always free. The longest cue is 8 s. Hold length can be set to 0.5 or 1.2 s in the pause menu, as in v0.2; every timing here assumes 0.8.

**What-if.** A hold on the imagined destination plays the alternative as a physical state of the room, in colder light, under one two-line caption that names who pays. The game does not undo it. It stands, through departure and return, until the player takes the route back by hand. While it stands, the true destination is inert.

**Leaving and returning.** Every object keeps the state it was left in (tables in §4 to §7). Cues already heard do not replay on entry. Examining a thing again replays its cue 6 dB down.

**Seated and standing.** Both existing rigs are supported and no input is added. Everything is placed for the chair: every target sits within 70° either side of straight ahead (v0.2's 140° arc), no lower than the table's apron and no higher than the eye, and is at least 3° wide from the seat. Doors and windows may sit outside the arc because nothing is ever held on them. Standing changes the vantage and nothing else. A match shot takes the camera from wherever the player is and gives it back to the same rig in the next room.

**Captions.** Two lines, 52 characters a line, on screen at least 3 s (v0.2). A cue that needs more breaks into two cards at ‖. For verse, Spanish is on the first line and a gloss in the chosen language on the second.

**State.** One plain object, written on hold completion, mirrored one-to-one in the Unity build.

```
state = {
  cell:     { phase: 'arrival' | 'hub' | 'final' | 'handed',
              pen:   'hand' | 'rest',
              page:  'open' | 'complete' | 'folded' | 'hidden',
              stove: { lid: 'on' | 'off', hollowSeen: false, holds: false, here: true },
              proof: 'P0' | 'P1' | 'P2',
              envelope: 'E0' | 'E1' | 'E2' },
  berlin:   { lifted: false, examined: false, whatIf: false, done: false },
  hongKong: { lifted: false, examined: false, whatIf: false, done: false },
  heard:    [ ]   // cue IDs that have been spoken once in full
}
```

▸3 Keep `state` in memory and copy it to `sessionStorage` on every change, so an accidental reload restores the room. The first completed hold is also the user gesture that unlocks the audio context; nothing sounds before it.

---

## 3\. Match shots and sound

A room is entered and left on one object. The camera goes to that object, stops, and the world changes around it. The object does not move in the frame, and no frame is ever fully covered.

|  | A in | A out | B in | B out |
| :---- | :---- | :---- | :---- | :---- |
| Journey | Fort Santiago → Berlin | Berlin → Fort Santiago | Fort Santiago → Hong Kong | Hong Kong → Fort Santiago |
| Selected prop | **PROOF.** One proof sheet of the Noli's title page, about 15 × 23 cm, lower right corner curled | the same sheet where it actually lies: on the desk, or in the printer's tray after B05 | **ENVELOPE.** Sealed, red wax, seal side up, about 12 × 19 cm | the same envelope; in Hong Kong it never moves |
| What it is on arrival | the proof on his Berlin desk | the facsimile on the cell table | his sealed letter to the Governor-General | the sealed letter on the cell table |
| Lock, in the prop's own space | camera 40° above the surface, long edge upright, sheet fills 40% of frame height | same | camera 40° above the surface, long edge level, envelope fills 30% of frame width | same |
| Incoming sound, 0.5 s ahead of the picture | **AUD\_BER\_TRAM** | **AUD\_FS\_SENTRY** | **AUD\_HK\_WHISTLE** | **AUD\_FS\_SENTRY** |
| Melt, outward from the prop | plank becomes green desk leather; lamp amber drains as window grey rises from frame left; plaster becomes wallpaper; the bars' shadows thin into the cross of a sash window | the reverse | plank becomes dark polished wood and a blotter; amber gives way to rain green from frame right; plaster becomes whitewash and an eye chart; the bars' shadows turn into shutter slats | the reverse |
| Only on this journey | on the first visit the hold turns the proof face-up before the dolly | after B05 the slip lying on the proof thins away with Berlin; it belongs to that room | · | · |

**Timing, every journey**

| Seconds | Picture | Sound |
| :---- | :---- | :---- |
| 0.0 | the hold completes on the prop | the prop's own touch |
| 0.0–1.2 | dolly from the player's camera to the lock pose, eased at both ends | outgoing bed unchanged |
| 1.2–1.5 | **lock.** Camera frozen. Focus tightens until only the prop is sharp | outgoing bed dips 3 dB |
| 1.5 | nothing changes yet | **incoming cue starts** |
| 2.0–3.6 in, 2.0–3.2 out | **melt.** It starts at the prop's contact shadow and spreads outward. The prop's silhouette, framing, angle and scale do not change by a pixel; only the light on it cross-fades | outgoing bed gone by 2.8; incoming bed full by 3.0 |
| next 0.3 | the new room holds, the prop still locked |  |
| next 0.9 | **release.** The camera eases to the seat or standing mark of the rig in use. Focus opens. The card appears |  |
| 4.8 in, 4.4 out | input returns |  |

After a commit (B05, H05) the return journey starts by itself, three seconds after the cue's last word: the decision was the hold. Before a commit, the player leaves by **\[HOLD → proof\]** or **\[HOLD → envelope\]** inside the memory; T11 labels it on gaze.

▸3 Give each room its own `Scene`. The lock pose is a constant matrix in the prop's local space. Dolly the live camera to `prop.matrixWorld × lock`, and place a second camera in the incoming room at `propIn.matrixWorld × lock`. Render both rooms to targets and blend them with a noise mask that grows from the prop's screen position. Inside the prop's silhouette, blend by time, not by the mask, so its edge never shifts. Start the incoming gain ramp 0.5 s before the mask leaves zero. Fill figures above assume a 60° vertical field of view.

▸U Same matrices with two cameras and one full-screen blit. Do not reuse the v0.2 burn pass: it covers the frame.

**Sound cues**

| Cue | What it is | Where |
| :---- | :---- | :---- |
| AUD\_FS\_BED | lamp hiss, wind in the window embrasure, water far off, one bird | the cell, always |
| AUD\_FS\_SENTRY | three boot steps on stone and a halt, through a door | 0:10; incoming cue of both returns |
| AUD\_FS\_ARRIVAL | the same steps without the halt, lighter feet behind them, keys, a bolt, a hinge | once, when the stove lid closes over the page |
| AUD\_FS\_LEAVE | hinge, bolt, steps going away to nothing | after F08 |
| AUD\_BER\_BED | wind in a sash window, a street below | Berlin |
| AUD\_BER\_TRAM | a horse-tram bell struck twice, iron wheels on wet stone | incoming cue of A in; faint on the cell proof while it is P1 |
| AUD\_BER\_PRESS | a platen press far away: iron, paper, iron | Berlin, from B05 on |
| AUD\_HK\_BED | rain on shutters, a wall clock, the harbour far off | Hong Kong |
| AUD\_HK\_COUGH | one cough behind glass | Hong Kong, 4 s after release |
| AUD\_HK\_WHISTLE | one long low steam whistle over water | incoming cue of B in; nearer after H05; faint on the cell envelope while it is E1 |
| AUD\_HK\_BELL | brass handbell, three strokes | the what-if only |

**Voice in the mix.** Dry, centred, close, and the same in every room. Three rooms, one mouth: the voice never takes on a room's acoustics. **Music.** None in play. v0.2's guitar figure is heard once, under the record.

---

## 4\. Fort Santiago: the afternoon

**INT. DEATH CELL, FORT SANTIAGO, MANILA. AFTERNOON, 29 DECEMBER 1896\.**

**Set.** Stone to shoulder height, lime plaster above, a plank floor. A narrow plank table and a chair. A cot behind the chair, never used. One barred window, high on the left wall. One door in the right wall with a grated wicket at head height. Positions are by clock from the chair; 12 is straight across the table.

| Object | Where | As first seen |
| :---- | :---- | :---- |
| PAGE | 12, near | one small sheet, about 9.5 × 15 cm, both sides in a small neat hand with no corrections; the last line on the reverse is blank |
| PEN, rest, inkwell | 1, near | steel-nib pen, in his right hand before the first input |
| PROOF | 11, middle | face-down, askew, the print ghosting through |
| ENVELOPE | 1, middle | seal up, askew |
| NOTEBOOK | 12, far edge | closed, tied with tape. It is the record, and inert until the end |
| OIL LAMP | 10, far left corner | lit |
| ALCOHOL STOVE | 2, far right corner | cold; its lid sits a little crooked; a covered tin plate and a spoon beside it |
| Window | 9, high | barred |
| Door | 3, 2.2 m | shut |

**Two brass things that must never be confused**

|  | Oil lamp | Alcohol stove |
| :---- | :---- | :---- |
| Place | far left corner, alone | far right corner, beside the plate and spoon |
| Shape | tall and narrow: brass font, glass chimney, 34 cm | squat and wide: a brass drum, three pot prongs, a small domed lid, 11 cm |
| State | lit, always | cold, always |
| Light | the room's amber key | none of its own; it only reflects |
| Sound | a faint hiss | silent, until brass clicks on brass |
| Under the hand | a tap leans the flame; a hold warms his palm at the glass and nothing more. It never opens | the lid lifts; the hollow can be examined; it takes the page |
| Word | lamp, *lampara* | stove, *kalan*. Never "lamp", in any caption or label |

**Light.** Two sources that do not mix. Low sun through the bars: a hard warm shaft that lays the bars' shadows on the table. The lamp: a soft amber pool on the near table and on his hands. Stone and plaster take a cool grey fill. The sun is read from state, never from a clock. It moves only when he does.

| Light | When | Where the sun lies |
| :---- | :---- | :---- |
| L0 | no memory finished | across the proof and the envelope |
| L1 | one memory finished | on the unfinished one only; the finished one is in shade |
| L2 | both finished | on the page and the pen |
| L3 | page folded | on the stove's brass |
| L4 | stove closed over the page | gone from the table; corridor light from the door falls on the stove and the waiting hands |
| L5 | stove given | no sun. The lamp only, pooled on the notebook |

**Sound.** AUD\_FS\_BED under everything. The pen, the lid, paper: close and dry.

**By ten seconds**

| Where | T01; stone, bars |
| :---- | :---- |
| When | T01; the low sun |
| Who needs something | his family, who are coming this afternoon (F01) |
| What it might cost | every word will be said under guard (F01), and at 0:10 the guard is heard |

**Action**

Before any input the frame is already the cell. We are looking down at two hands on a plank table. The right hand holds a pen over a small written sheet. There is no sound. Lower left, small: **T00**.

**\[HOLD → pen\]** *The first input.* The ring closes. He lays the pen in its rest: wood on wood, the first sound of the piece. `pen = rest`. AUD\_FS\_BED opens under it over 1.5 s. The game lifts his eyes from the page to the room in 2 s and gives the camera to the player. **T01** comes up lower left and stays 4 s.

0:03 **F01.** He says it to the barred light, not to us.

0:10 AUD\_FS\_SENTRY at the door: three steps, a halt, keys settling on a belt. Nothing in the room moves.

0:14 **F02.** On "eaten" his right hand travels an inch toward the stove, and stops.

0:22 `phase = hub`. The table is the player's. What the hand can do here, in any order:

- **\[HOLD → proof\]** He turns it face-up, `proof = P1`, and Match A in begins (§5).  
- **\[HOLD → envelope\]** `envelope = E1`, and Match B in begins (§6).  
- **\[HOLD → lid\]** He lifts the small domed lid and lays it dome-down beside the stove. `stove.lid = off`. Under it is a cup of dark. That is all the lift gives.  
- **\[HOLD → stove\]**, lid off. He tilts the stove toward the lamp. The lamp's light slides into the cup and shows it: clean, dry, a thumb deep. **F03.** `stove.hollowSeen = true`. He sets it down. This can happen now, between the memories, or in the final passage. A second **\[HOLD → lid\]** puts the lid back; either way the stove stays as it was left.  
- **\[HOLD → page\]** His hand goes to the pen, stops, and comes back to lie flat on the page. No words. The last line waits for both memories.  
- **\[HOLD → lamp\]** His palm warms at the glass and withdraws.

**Props and states, Fort Santiago**

| Prop | Visible states, in order | A tap gets | A hold does |
| :---- | :---- | :---- | :---- |
| PEN | in his hand; in its rest; in his hand while writing; in its rest | the nib ticks on the rest | the first input. After the ending, two holds begin the afternoon again |
| PAGE | open, last line blank; complete; folded in four in his left hand; inside the stove | a corner lifts and falls | hub: the refusal above. Final passage: first hold writes (F04), second folds (F05) |
| OIL LAMP | lit | the flame leans | his palm warms at the glass |
| LID | on, crooked; off, dome-down beside the stove; on, seated square | brass ticks | on and off |
| ALCOHOL STOVE | hollow dark; hollow seen; page inside; in the relative's hands; gone, a pale ring on the plank | the pot prongs ring faintly | lid off, hollow not yet seen: examine (F03). Lid off, hollow seen, folded page in hand: conceal (F06). Lid on, page inside, hands waiting: give (F07) |
| PLATE | covered | the cover rattles | nothing |
| PROOF | **P0** face-down, askew, in the sun; **P1** face-up, squared, in the sun, the tram bell faint when looked at; **P2** face-up, a pencilled press mark in its margin, in shade, silent. Label T09 while P0 or P1, T12 once P2 | a corner lifts | Match A in |
| ENVELOPE | **E0** seal up, askew, in the sun; **E1** squared, in the sun, the whistle faint when looked at; **E2** squared, in shade, silent. Label T10 while E0 or E1, T13 once E2 | his thumb rests on the wax | Match B in |
| NOTEBOOK | closed and tied; open | the tape stays tied | after the stove is given: opens the record |
| DOOR | shut; open a body's width; shut | nothing | nothing |

**Card.** T01. **Idle hint.** T04. It is true in every phase because the light always lies on what can be used next.

**Revisit**

| Coming back | What is found |
| :---- | :---- |
| from an unfinished memory | light unchanged. That prop is now squared and still in the sun (P1 or E1), and its memory is faint when looked at |
| from a finished memory | the sun has left that prop (P2 or E2). After the first, L1. After the second, L2, and §7 begins |
| during the final passage | page, pen, lid and stove exactly as left. A folded page is set down by the stove before any journey. From lid-closed to door-closed only the stove is live |
| after the stove is given | lamp only. No stove; a pale ring. The notebook, the proof and the envelope are live, and the pen |

On any return there is no card and no cue: F01 and F02 are heard once in a session. The hint may fire once per visit.

---

## 5\. Berlin

**INT. A RENTED ROOM, BERLIN. DAY, MARCH 1887\.**

**Set.** A writing desk with a worn green leather top, under a sash window with frost in its corners. A chair by the door. No lamp, no fire, no stove of any kind: in this piece the word *stove* means one object. The cold is carried by his breath, the frost, and the wind in the sash.

| Object | Where | As first seen |
| :---- | :---- | :---- |
| PROOF | 11, middle | face-up, at the lock pose: NOLI ME TÁNGERE, title-page proof |
| MANUSCRIPT | 12, near | a thick stack of handwritten pages, its ribbon untied, the TOP SHEET lying on it |
| PRINTER'S TRAY | 2, right edge | a shallow wooden tray with a paper label in German script; empty |
| DRAWER | 1 to 2, at the desk's near edge, just under the top | ajar 3 cm; empty; seen from above |
| Plate and cup | 1, far | the heel of a loaf; the cup empty |
| GLOVES AND HAT | 3, on the chair by the door | a man's, not his. Máximo's |

**Light.** One source: the window, cold grey-blue from frame left, its cross-shadow lying over the desk. No practical lights.

**Sound.** AUD\_BER\_BED. The tram bell that brought us fades down the street in the first three seconds.

**By ten seconds**

| Where | T02; the tram bell; snow light |
| :---- | :---- |
| When | T02; breath showing |
| Who needs something | the printer wants paying, and the book cannot move without money (B01) |
| What it might cost | a friend's money, which he has not yet agreed to take (B01, and the gloves on the chair) |

**Action**

The camera is released to the desk chair. **T02**, 3 s. His breath shows once.

\+0:02 **B01.** On "offers" the gloves are at the edge of the frame for anyone who looks right.

**\[HOLD → top sheet\]** He lifts it by its corner and lays it face-down to the left of the stack. `berlin.lifted = true`. On the second page lies a narrow slip of paper, squared to the margin as if it had been put there to be out of sight. **B02.**

**\[HOLD → slip\]** It rises to reading distance and he turns it to the window. A printer's estimate. In ink: *2.000 ejemplares*. Below, in pencil, his own hand: *Viola — préstamo*. **B03.** `berlin.examined = true`. When the player's eyes leave it, the slip stays between his fingers at the lower left of the frame. The drawer and the tray are now live.

**\[GAZE → drawer\]** or **\[GAZE → tray\]**, slip in hand, first time only: **B04.** His hand hovers between the two. The ring will not start until he has finished.

**\[HOLD → tray\]** *The commit.* He takes up the proof, pencils his initials and a stroke in its margin, lays the slip on it, and slides both into the tray. He squares the tray to the desk edge, where a printer's boy would find it. **B05**, said to the gloves on the chair. `berlin.done = true`. AUD\_BER\_PRESS begins, a long way off. Three seconds in which nothing happens. Then Match A out starts from the proof in the tray, with no further input.

**\[HOLD → drawer\]** *The what-if.* He squares the manuscript, lays it in the drawer, and pushes the drawer to a finger's width. Page edges show in the gap. `berlin.whatIf = true`. The window light drops two stops colder. A street door closes somewhere below. The chair by the door is bare: no gloves, no hat. **T07.** The tray is inert.

- *Route back:* **\[HOLD → drawer\]** It comes open; the pages return to the desk; the light comes back; the gloves are on the chair as if they had never left, because they had not. `berlin.whatIf = false`. No cue. B04 is not repeated.

**\[HOLD → proof\]** at any point before the commit: T11, then Match A out.

**Props and states, Berlin**

| Prop | Visible states, in order | A tap gets | A hold does |
| :---- | :---- | :---- | :---- |
| PROOF | on the desk, face-up; in the tray, initialled, the slip lying on it | a corner lifts | returns to Fort Santiago |
| TOP SHEET | on the stack; face-down to the left of the stack | a corner lifts | lifts (B02) |
| LOAN SLIP | hidden; lying on the second page; at reading distance; between his fingers, low left; on the proof in the tray | it slides a little | examines (B03) |
| MANUSCRIPT | on the desk, ribbon untied; in the drawer (what-if) | the ribbon stirs | nothing directly |
| DRAWER | ajar 3 cm, empty; a finger's width, page edges showing (what-if) | it knocks on its stop | slip examined: the what-if. In the what-if: the route back |
| PRINTER'S TRAY | empty; holding proof and slip, squared to the desk edge | hollow wood | slip examined: the commit (B05) |
| GLOVES AND HAT | on the chair; absent (what-if); on the chair | nothing | nothing |

**Card.** T02. **Idle hint.** T05; the window light swells once on the next usable object, and on drawer and tray together when it is time to decide.

**Revisit.** Match A in as before; T02 for 2 s; B01 is never heard twice.

| Left as | Found as | Live |
| :---- | :---- | :---- |
| nothing lifted | top sheet on the stack | top sheet |
| lifted | top sheet aside, slip on the second page | slip |
| examined | slip lying by his right hand, where he set it down to leave | slip, drawer, tray. B04 fires on the first gaze if it was not heard |
| what-if standing | cold light, pages in the drawer, the chair bare. T07 is not shown again | the drawer |
| finished | proof and slip in the tray, the press far off, gloves on the chair | the slip (B03, quieter). Drawer and tray answer with a touch only |

In every state **\[HOLD → proof\]** returns to Fort Santiago.

---

## 6\. Hong Kong

**INT. THE EYE CLINIC, HONG KONG. DAY, JUNE 1892\.**

**Set.** A consulting desk of dark polished wood with a blotter. Whitewashed walls, an eye chart, a wall clock. A shuttered window on the right, rain behind it. On the left a door with frosted glass, and on the glass the seated shadow of a patient.

| Object | Where | As first seen |
| :---- | :---- | :---- |
| ENVELOPE | 11, middle | seal up, at the lock pose. His letter to the Governor-General, sealed and ready for the mail boat |
| CLINIC LEDGER | 12, near | closed, cloth-bound, a pencil in its gutter |
| HANDBELL | 2, near | brass, wooden handle, by his right hand |
| DR. MARQUES'S BAG | 2, far, on a side chair drawn up to the desk | a doctor's leather bag, open; a brass tag: *L. P. Marques* |
| Trial lenses and tape | 1, far | a case of lenses, open; a roll of linen tape beside it |
| LUNCH TIN | 10, far | sent from home, still tied in its cloth |
| SHADOW ON THE GLASS | 9 | seated |

**Light.** One source: rain light through the slats, green-grey from frame right, laid in bars across the desk. No practical lights.

**Sound.** AUD\_HK\_BED. The whistle that brought us dies away over the water. At \+0:04, AUD\_HK\_COUGH from behind the glass.

**By ten seconds**

| Where | T03; rain; the eye chart |
| :---- | :---- |
| When | T03 |
| Who needs something | people at home, punished for his name (H01); and a patient, heard behind the glass at \+0:04 |
| What it might cost | he has told the Governor he is coming, whatever it costs (H01); the sealed letter is under his eyes |

**Action**

The camera is released to the consulting chair. **T03**, 3 s.

\+0:02 **H01.** The second card is said to the envelope.

**\[HOLD → ledger\]** He lifts it away with both hands and lays it open at today's page on his right: a column of hours and names, and the next line not yet ticked. `hongKong.lifted = true`. Where the ledger lay there are two smaller envelopes, side by side, seal up. **H02.**

**\[HOLD → letters\]** He turns the upper one over and raises both, fanned, to the slatted light. Each is addressed in his hand, and across each front runs one more line of writing. **H03** says what it is. `hongKong.examined = true`. A tap on either seal: his thumb rests on the wax, and lifts. Nothing in this game opens them. When the player's eyes leave them the letters stay in his hand at the lower left of the frame. The bell and the bag are now live.

**\[GAZE → bell\]** or **\[GAZE → bag\]**, letters in hand, first time only: **H04.** The sentence does not end. The ring will not start until he has stopped speaking.

**\[HOLD → bag\]** *The commit.* He ties the two letters crosswise with a length of the linen tape, lays them in the bag, and buckles the strap over them. **H05**, said to the brass tag. `hongKong.done = true`. He closes the ledger on the line he did not tick. Behind the glass the shadow is still seated, still waiting. AUD\_HK\_WHISTLE, nearer now. Three seconds. Then Match B out starts from the envelope, with no further input.

**\[HOLD → bell\]** *The what-if.* He slides the letters back onto the desk, draws the open ledger over them, and rings. AUD\_HK\_BELL. `hongKong.whatIf = true`. The shadow stands. The door handle begins to turn. The light goes flatter and greener, the clock gets louder, and out on the water the whistle sounds once and thins away seaward. He sets the bell down on the ledger's open page. **T08.** The bag is inert.

- *Route back:* **\[HOLD → ledger\]** He lifts it off the letters a second time. The bell is back by his right hand, the shadow is seated, the whistle is where it was. `hongKong.whatIf = false`. No cue. H04 is not repeated.

**\[HOLD → envelope\]** at any point before the commit: T11, then Match B out.

**Props and states, Hong Kong**

| Prop | Visible states, in order | A tap gets | A hold does |
| :---- | :---- | :---- | :---- |
| ENVELOPE | on the desk, seal up. It does not move | his thumb rests on the wax | returns to Fort Santiago |
| CLINIC LEDGER | closed over the letters; open at today's page, to the right; (what-if) open, drawn back over the letters, the bell standing on it; closed and squared (finished) | the cover lifts a finger and drops | lifts (H02). In the what-if: the route back |
| TWO LETTERS | hidden; seal up, side by side; faces up at reading distance; in his hand, low left; (what-if) under the ledger; tied crosswise in the bag | thumb on the wax; nothing opens | examines (H03) |
| HANDBELL | by his right hand; (what-if) rung, then standing on the ledger page; by his right hand | one muffled knock of the clapper | letters examined: the what-if |
| DR. MARQUES'S BAG | open, empty; strap buckled over the letters | the buckle clicks | letters examined: the commit (H05) |
| SHADOW ON THE GLASS | seated; (what-if) standing, the handle turning; seated | nothing | nothing |
| LUNCH TIN | tied in its cloth | the knot shifts | nothing |

**Card.** T03. **Idle hint.** T06; the slat light swells once on the next usable object, and on bell and bag together when it is time to decide.

**Revisit.** Match B in as before; T03 for 2 s; H01 is never heard twice; the cough is heard once per visit.

| Left as | Found as | Live |
| :---- | :---- | :---- |
| nothing lifted | ledger closed on the desk | ledger |
| lifted | ledger open to the right, two letters seal up | letters |
| examined | letters lying faces up by his right hand | letters, bell, bag. H04 fires on the first gaze if it was not heard |
| what-if standing | flat green light, ledger over the letters, bell on the page, shadow standing. T08 is not shown again | the ledger |
| finished | bag buckled, ledger closed, shadow seated, whistle near | nothing but looking. Bell and bag answer with a touch only |

In every state **\[HOLD → envelope\]** returns to Fort Santiago.

---

## 7\. Fort Santiago: the final passage

Begins when `berlin.done` and `hongKong.done` are both true and the camera has been released from the second return. `phase = final`. Light L2.

**Action**

The sun has reached the page. The pen lies in it. For seven seconds the room asks for nothing.

**\[HOLD → page\]** He takes the pen from its rest, dips it, and writes the one line the page was missing. The nib is the only sound. **F04**: the first card to himself, then the Spanish at the speed of the pen. There are no corrections on the manuscript and there are none here; he changes his mind aloud, never on paper. The pen goes back to its rest. `page = complete`.

**\[HOLD → page\]** He folds it: once across, once again. Four. **F05.** The folded page stays in his left hand at the lower left of the frame. `page = folded`. Light L3: the sun is on the stove's brass.

If the lid is on: **\[HOLD → lid\]**. If the hollow has not been seen: **\[HOLD → stove\]** and **F03**, exactly as in §4.

**\[HOLD → stove\]**, folded page in hand. He presses it into the hollow with two fingers. It fits with nothing to spare. **F06.** `page = hidden`, `stove.holds = true`.

**\[HOLD → lid\]** The lid goes on and seats square: one brass click. `stove.lid = on`. This hold opens the corridor. Light L4.

AUD\_FS\_ARRIVAL. The sentry's steps again, and this time they do not stop. Lighter feet behind them. Keys. The bolt. The door opens a body's width and corridor light comes in low across the floor and up onto the right corner of the table. A guard's shadow stays on the jamb. In the doorway, figures against the light: skirts, a bowed head, no face that can be read. One of them comes to the corner of the table. We see two hands and the edge of a sleeve. The hands wait, open.

**\[HOLD → stove\]** He lifts it by its base and gives it across the corner of the table. **F07**: the first card at ordinary volume, a brother fussing, pitched for the door; then his head inclines an inch and the second card is barely voiced. The hands close round the brass. **F08.**

The hands withdraw with the stove. The figures turn. AUD\_FS\_LEAVE. `phase = handed`, `stove.here = false`. Light L5.

**Fifteen seconds.** The lamp. The plate, still covered. On the plank, a pale ring where the stove stood. Nothing is said and nothing is asked. The player may look anywhere.

Then the lamp, the only light left, is seen to rest on the notebook that has been at the far edge of the table since the first frame. **T14** appears beside it.

**The record.** **\[HOLD → notebook\]** The tape comes away and the cover opens flat on the table. The camera does not move and the room stays visible around the book. Eight pages, T15 to T22: a heading, two sentences, a source. **\[HOLD → right-hand page\]** turns forward, **\[HOLD → left-hand page\]** turns back, **\[HOLD → cover\]** closes it. No page turns itself and nothing counts the reading.

**Ways back.** With the notebook open or shut:

- **\[HOLD → proof\]** Match A in, to Berlin as it was finished.  
- **\[HOLD → envelope\]** Match B in, to Hong Kong as it was finished.  
- **\[HOLD → pen\]** T23 appears. A second **\[HOLD → pen\]** begins the afternoon again: every state returns to its first value and the frame is the two hands and the page. This is the last input the piece knows.

---

## 8\. Cue table

**Voice.** One actor for Rizal. Microphone at 10 to 15 cm, no room on it, at a level a guard outside the door would not hear. Breaths stay in. A dash is a real stop: one thought breaks and another takes its place, and the listener must hear which. Do not smooth the breaks and do not act them. Nothing is projected except the first card of F07. The Spanish line is recorded once and used in both languages.

‖ marks a caption break. **Main route: 18 cues, 227 spoken English words, plus the six Spanish words of F04.**

| ID | Speaker | English | Filipino | Delivery |
| :---- | :---- | :---- | :---- | :---- |
| F01 | Rizal | Tomorrow at dawn, the firing squad. This afternoon, my family— under guard, a few minutes. | Bukas ng madaling-araw, babarilin ako. ‖ Ngayong hapon, ang pamilya ko— may bantay, ilang minuto lang. | Arrival. Flat and factual, to the window. The dash is where the thought of them stops him. "A few minutes" lighter than "firing squad". |
| F02 | Rizal | What do I say to them? That I'm at peace— no. I'll ask if they've eaten. | Ano'ng sasabihin ko sa kanila? Na panatag na ang loob ko— hindi. ‖ Itatanong ko kung kumain na sila. | Doubt. Rehearsing. "At peace" is a speech he hears himself making; the "no" is small and a little amused. The last sentence slower and warmer: that is the risk. |
| B01 | Rizal | The Noli is finished. I can't pay the printer. ‖ Máximo will— Máximo offers. I haven't said yes. | Tapos na ang Noli. Wala akong pambayad sa imprenta. ‖ Si Máximo ang magbabayad— nag-aalok si Máximo. Hindi pa ako pumapayag. | Entry. Cold, hungry, pleased with the book. "Will" presumes; he hears it and corrects himself to "offers". The last sentence goes to the gloves. |
| B02 | Rizal | The printer's estimate— where I wouldn't have to look. | Ang kuwenta ng imprenta— isiningit ko kung saan hindi ko makikita. | Lift. Wry. Caught hiding from his own arithmetic. |
| B03 | Rizal | Two thousand copies. Below, in my pencil: Viola— a loan. Not a gift. | Dalawang libong sipi. Sa ibaba, sulat-lapis ko: Viola— pautang. Hindi regalo. | Evidence. He reads. The pencilled line is slower than the inked one. "Not a gift" is as much his friend's tact as his own. |
| B04 | Rizal | Taking it costs me— say it— my pride. The drawer costs nothing, and prints nothing. | Kapag tinanggap ko, ang kapalit— sabihin na— ang amor propio ko. ‖ Sa kahon, walang kapalit, at walang malilimbag. | Hesitation. He has to push the word out between two stops, and it comes quietly. Then he weighs, eyes going from drawer to tray. |
| B05 | Rizal | Print it. Máximo, I'll owe you— gladly. No. Not gladly. But I will. | Ilimbag na. Máximo, uutang ako sa iyo— nang maluwag sa loob. ‖ Hindi. Hindi maluwag. Pero uutang ako. | Commit. Decided on "Print it." He tries to be gracious, hears that it is not true, and says the true thing. "But I will" is a promise. |
| H01 | Rizal | At home, others are punished for my name. ‖ This letter tells the Governor I'm coming— whatever it costs. | Sa atin, iba ang pinarurusahan dahil sa pangalan ko. ‖ Sabi ng sulat na ito sa Gobernador: uuwi ako— anuman ang kapalit. | Entry. Steady, a doctor giving a prognosis. The dash before "whatever" is the only place it gives. |
| H02 | Rizal | Under today's patients— the two I wrote yesterday. | Sa ilalim ng mga pasyente ngayong araw— ang dalawang isinulat ko kahapon. | Lift. Light, almost offhand. He knew exactly where they were. |
| H03 | Rizal | One for my family. One for the Filipinos. To be opened after my death. | Isa para sa pamilya ko. Isa para sa mga Pilipino. ‖ Bubuksan pagkamatay ko. | Evidence. The two addresses evenly. The instruction read like the label on a bottle. |
| H04 | Rizal | My parents are safe here. I could ring for the next patient, and stay, and— | Ligtas dito ang mga magulang ko. ‖ Puwede kong tawagin ang susunod na pasyente, manatili, at— | Hesitation. Warm on "safe". He lets himself see it. The sentence stops in mid-air: do not let the pitch fall on "and". |
| H05 | Rizal | Keep these for me, Doctor. If I die— after. Open them after. | Pakitago mo ito, Doktor. Kung mamatay ako— pagkamatay ko. Saka mo buksan. | Commit. Practical, one colleague to another. "If I die" trips him; "after" is level and final; the repeat is gentler. |
| F03 | Rizal | My supper stove. Under the lid— nothing. Or rather: room. One page, folded small. | Ang kalan ko, pang-init ng hapunan. Sa ilalim ng takip— wala. ‖ O, mas tama: may puwang. Isang pahina, tiniklop nang maliit. | Stove hollow. His attention is in his fingers. "Nothing" is a small disappointment; "or rather" brightens; "folded small" is nearly a plan. |
| F04 | Rizal | One line left. Something grander— no. Only this. ‖ ¡Adiós, queridos seres, morir es descansar\! | Isang taludtod na lang. Sana mas matayog— hindi. Ito lang. ‖ ¡Adiós, queridos seres, morir es descansar\! | Writing. First card dry: a craftsman refusing an ornament. The Spanish at the speed of the pen, unperformed. Do not lift the last word. |
| F05 | Rizal | A title— let them give it one. Folded in four. Small as nothing. | Pamagat— sila na ang bahala. Tiklop sa apat. Maliit, parang wala. | Folding. He begins to think of a title and lets it go without regret. He counts the folds. "Nothing" pleases him. |
| F06 | Rizal | Into the stove, not the lamp. Who searches a supper stove? | Sa kalan, hindi sa lampara. ‖ Sino'ng maghahalughog sa pang-init ng hapunan? | Hiding. Quick and practical. The question has a dry half-smile in it. |
| F07 | Rizal | Have you eaten? Take the stove— warm Mother's supper on it. ‖ There is something inside. | Kumain na ba kayo? Iuwi mo ang kalan— ipag-init mo ng hapunan si Inay. ‖ There is something inside. | Handoff. First card at ordinary volume: a brother fussing, said so the guard hears every word. A beat. Second card in English in both versions, almost without breath, lips hardly moving. |
| F08 | Waiting relative (a woman of the family; not named) | …Pepe. | …Pepe. | A caught breath, then his name, low. Not a sob. She has understood. Identical in both versions. |

**Caption notes.** F04, second card: line two is the gloss, "Farewell, dear ones— to die is to rest." / "Paalam, mga minamahal— ang mamatay ay pamamahinga." F07, second card, Filipino version: line two reads "(May laman ito sa loob.)"

---

## 9\. On-screen text

Never recorded. Captions T07 and T08 are set in italics with no speaker. Labels appear on gaze after half a second, on one line.

| ID | Use | English | Filipino |
| :---- | :---- | :---- | :---- |
| T00 | before the first input | SALINLAHI / Hold to set the pen down. | SALINLAHI / Pindutin nang matagal para ibaba ang pluma. |
| T01 | card, Fort Santiago | Fort Santiago, Manila — the death cell / 29 December 1896, afternoon | Fort Santiago, Maynila — selda ng hinatulan / 29 Disyembre 1896, hapon |
| T02 | card, Berlin | Berlin — a rented room / March 1887 | Berlin — isang inuupahang silid / Marso 1887 |
| T03 | card, Hong Kong | Hong Kong — the eye clinic / June 1892 | Hong Kong — ang klinika sa mata / Hunyo 1892 |
| T04 | idle hint, Fort Santiago | Hold on what the light is resting on. / Let go early to change your mind. | Pindutin nang matagal ang tinatamaan ng liwanag. / Bitawan agad kung magbago ang isip. |
| T05 | idle hint, Berlin | Lift the page. Read the slip. / Then choose: the drawer or the tray. | Iangat ang pahina. Basahin ang papel. / Saka pumili: ang kahon o ang bandeha. |
| T06 | idle hint, Hong Kong | Lift the ledger. Read the envelopes. / Then choose: the bell or the doctor's bag. | Iangat ang talaan. Basahin ang mga sobre. / Saka pumili: ang kampanilya o ang maletin. |
| T07 | what-if, Berlin | The pages are safe in the drawer, unread. / Máximo goes home with his offer still in his coat. | Ligtas sa kahon ang mga pahina, walang nakababasa. / Umuwi si Máximo, dala pa rin ang alok niya. |
| T08 | what-if, Hong Kong | A patient comes in. The mail boat goes out. / At home, others go on answering for his name. | Pumasok ang pasyente. Umalis ang barko. / Sa atin, iba pa rin ang nananagot sa pangalan niya. |
| T09 | label, cell proof (P0, P1) | Noli me tángere — a proof sheet | Noli me tángere — pruweba ng limbag |
| T10 | label, cell envelope (E0, E1) | A sealed letter | Isang selyadong sulat |
| T11 | label, matched prop inside a memory | Back to Fort Santiago | Balik sa Fort Santiago |
| T12 | label, cell proof (P2) | Berlin, March 1887 — the Noli goes to press | Berlin, Marso 1887 — ipinalimbag ang Noli |
| T13 | label, cell envelope (E2) | Hong Kong, June 1892 — two letters left in safekeeping | Hong Kong, Hunyo 1892 — dalawang sulat, ipinatago |
| T14 | label, notebook | The Record | Ang Tala |
| T15 | record, page 1 | **BERLIN, 1887\.** Máximo Viola offered the loan that paid for the first 2,000 copies of *Noli me tángere*. Rizal thanked him with a galley proof and a copy of the book. *Source: National Museum of the Philippines.* | **BERLIN, 1887\.** Inalok ni Máximo Viola ang pautang na ipinambayad sa unang 2,000 sipi ng *Noli me tángere*. Bilang pasasalamat, binigyan siya ni Rizal ng pruweba ng limbag at isang sipi ng aklat. *Sanggunian: National Museum of the Philippines.* |
| T16 | record, page 2 | **HONG KONG, 20 JUNE 1892\.** Rizal sealed two letters, one to his family and one to the Filipinos. He left them with Dr. Lourenço Pereira Marques, to be opened after his death. *Source: Epistolario Rizalino, vol. III.* | **HONG KONG, 20 HUNYO 1892\.** Sinelyuhan ni Rizal ang dalawang sulat, isa sa pamilya niya at isa sa mga Pilipino. Ipinatago niya ang mga ito kay Dr. Lourenço Pereira Marques, para buksan pagkamatay niya. *Sanggunian: Epistolario Rizalino, tomo III.* |
| T17 | record, page 3 | **HONG KONG, 21 JUNE 1892\.** He wrote to Governor-General Despujol that he was coming to answer the charges himself, because others were being persecuted on his account. He travelled on the same mail boat as the letter. *Source: the letter, as published by Ambeth Ocampo.* | **HONG KONG, 21 HUNYO 1892\.** Sumulat siya kay Gobernador-Heneral Despujol: uuwi siya para siya mismo ang sumagot sa mga paratang, dahil iba ang inuusig nang dahil sa kanya. Sumakay siya sa barkong may dala ng sulat ding iyon. *Sanggunian: ang sulat, ayon sa paglalathala ni Ambeth Ocampo.* |
| T18 | record, page 4 | **FORT SANTIAGO, 29 DECEMBER 1896\.** His family visited him the day before he died. He left them a small alcohol stove with an untitled poem folded inside. *Sources: Intramuros Administration; National Parks Development Committee.* | **FORT SANTIAGO, 29 DISYEMBRE 1896\.** Dinalaw siya ng pamilya isang araw bago siya namatay. Iniwan niya sa kanila ang isang maliit na kalang de-alkohol na may nakatiklop na tulang walang pamagat sa loob. *Mga sanggunian: Intramuros Administration; National Parks Development Committee.* |
| T19 | record, page 5 | **A STOVE, NOT A LAMP.** The stove warmed food; the lamp gave light. Retellings often swap them, and they also differ on which sister carried the stove out. *Sources: the same two.* | **KALAN, HINDI LAMPARA.** Pang-init ng pagkain ang kalan; pang-ilaw ang lampara. Madalas silang mapagpalit sa mga salaysay, at magkakaiba rin ang sinasabi kung sinong kapatid ang nag-uwi ng kalan. *Mga sanggunian: ang dalawa ring iyon.* |
| T20 | record, page 6 | **BAGUMBAYAN, 30 DECEMBER 1896\.** Rizal was shot at 7:03 in the morning, where Rizal Park is now. Others later gave the poem the title it carries, *Mi último adiós*. *Sources: National Parks Development Committee; Intramuros Administration.* | **BAGUMBAYAN, 30 DISYEMBRE 1896\.** Binaril si Rizal nang 7:03 ng umaga, sa kinalalagyan ngayon ng Rizal Park. Iba ang nagbigay sa tula ng pamagat nito, *Mi último adiós*. *Mga sanggunian: National Parks Development Committee; Intramuros Administration.* |
| T21 | record, page 7 | **WHAT WE STAGED.** Rizal's spoken thoughts here are invented, except the poem's last line and the whisper at the door. The proof and envelope on his table, the loan slip, the bell and the doctor's bag are staging, and no one knows the hour he wrote. | **ANG AMING ITINANGHAL.** Kathang-isip ang mga sinasabi ni Rizal dito, maliban sa huling taludtod ng tula at sa bulong sa may pinto. Pagtatanghal lamang ang pruweba at sobre sa mesa niya, ang papel ng pautang, ang kampanilya at ang maletin; at walang nakaaalam kung anong oras siya sumulat. |
| T22 | record, page 8 | **WAYS BACK.** The proof returns you to Berlin, and the envelope to Hong Kong. The pen begins the afternoon again. | **MGA DAANG PABALIK.** Ibinabalik ka ng pruweba sa Berlin, at ng sobre sa Hong Kong. Sinisimulan muli ng pluma ang hapon. |
| T23 | label, pen, after the ending | Begin the afternoon again | Simulan muli ang hapon |

---

## 10\. Playtest notes

**Who and how.** Eight to ten students who have not yet met Rizal in class and who rarely play games. Split them evenly across seated and standing, English and Filipino, Berlin first and Hong Kong first. Say nothing while they play. Log every completed hold, every cancelled hold, every tap, and the time of each state change.

**What to watch**

| Check | Pass |
| :---- | :---- |
| Run time, first input to notebook offered | 4:20 to 5:10 |
| Finishes without spoken help | every tester |
| Idle hints fired | at most one per scene, on average |
| Tap test: one extra tester is told to click as fast as possible for 30 s in each room | the log shows no state change |
| Ten-second test: a separate run is paused 10 s after each release and the tester is asked where, when, who needs something and what it might cost | 8 in 10 give three of the four |
| Lift is not understanding: after play, ask what was under each cover and what it said | 8 in 10, both rooms |
| What-if | at least half try one; everyone who does finds the route back with no more than T05 or T06 |
| Stove before the end | 6 in 10 lift the lid before the final passage; nobody holds on the lamp after F06 |
| Match shots | nobody says "loading" or "cut"; 8 in 10 can name the object that carried them; 6 in 10 can say what they heard first |
| The voice | 7 in 10 can repeat one place where he changed his mind |
| The fifteen seconds | watch hands and eyes. If more than three testers look away from the screen, cut the silence to ten |

**Learning checks.** On paper, straight after play, with no prompting.

| \# | Question | Looking for | Pass |
| :---- | :---- | :---- | :---- |
| 1 | Put the three places in the order they happened. | Berlin 1887, Hong Kong 1892, Fort Santiago 1896 | 8 in 10 |
| 2 | Who offered the money to print the Noli, and what did Rizal say taking it would cost him? | Máximo Viola; his pride, or owing a friend | 8 in 10 name him; 6 in 10 name the cost |
| 3 | His family was safe in Hong Kong. Why did he go back? | others were being punished on his account; he went to answer for himself | 7 in 10 |
| 4 | What did he leave with a friend in Hong Kong, and what was written on them? | two sealed letters; to be opened after his death | 7 in 10 |
| 5 | How did the farewell poem leave the cell? | inside the alcohol stove he used to warm food, not the lamp, carried out by his family. Accept "his sister" or "his family"; do not mark any named sister right or wrong | 9 in 10 say stove |
| 6 | Name one thing in the game that is documented and one that was invented. | any correct pair from page 7 of the record | 7 in 10 |
| 7 | In your own words, why is it called *Salinlahi*? | open; collect the answers, do not score them | · |

**Before recording.** A fluent speaker reads every Filipino line aloud and changes anything that sounds translated. A Spanish reader checks F04. File names follow the IDs: `SAL_F01_EN`, `SAL_F01_FIL`, and one `SAL_F04_ES` shared by both. F08 is a second voice, an adult woman, with nothing in it that marks her as older or younger than he is.

---

## 11\. Fact sheet

**Documented, and where**

| \# | In the game | What the record supports | Source |
| :---- | :---- | :---- | :---- |
| 1 | Berlin: a friend's loan prints the Noli | Viola offered to lend the sum for a first printing of 2,000 copies while Rizal was living on very little in Berlin. In thanks Rizal gave him a galley proof and a copy. | National Museum of the Philippines, [Maximo Viola](https://rizal.nationalmuseum.gov.ph/scholar/maximo-viola/) |
| 2 | Berlin: the month and the printer's imprint | The Museum page gives the year only. "March 1887" and the imprint on the proof follow the standard course account. | none of the listed sources; verify (below) |
| 3 | Hong Kong: the letter on the desk | On 21 June 1892 Rizal wrote to Governor-General Despujol from Hong Kong. His parents, relatives, friends and even strangers had been persecuted on his account; he was coming to face the charges himself; people had warned him of the danger; he was travelling on that mail boat. | Ambeth Ocampo, [21 June 1892](https://ambethocampo.com/21-june-1892/) |
| 4 | Hong Kong: two sealed letters | Dated 20 June 1892, one to his parents, brothers, sisters and friends, one to the Filipinos; left sealed with Dr. Lourenço Pereira Marques (also written Lorenzo P. Márquez), to be opened after his death. | [Epistolario Rizalino, vol. III](https://www.cervantesvirtual.com/s3/BVMC_OBRAS/9ba/d25/afa/bed/46f/ebf/4b7/7ef/a68/3db/c2/mimes/9bad25af-abed-46fe-bf4b-77efa683dbc2.pdf); cross-checked with the [joserizal.ph chronology](http://www.joserizal.ph/tr50.html) (added) |
| 5 | Hong Kong: clinic and family | From December 1891 to June 1892 he lived with his family at Rednaxela Terrace and kept an eye clinic on D'Aguilar Street. | Philippine Consulate General in Hong Kong, [Rizal Day 2024](https://dfa.gov.ph/dfa-news/events/rizal-day-2024/35997-ph-consulate-general-commemorates-rizal-day-2024-at-historic-sites-where-dr-jose-rizal-lived-practiced-medicine-in-hong-kong) (added) |
| 6 | Fort Santiago: the cell and the sentence | Held in the fort from 3 November 1896\. The death sentence was read to him at 6:00 a.m. on 29 December. | Intramuros Administration, [Museo ni Rizal](https://intramuros.gov.ph/mnr/) |
| 7 | Fort Santiago: the visit | His mother came on 29 December with Trinidad and Lucia. The stove changed hands late that afternoon, with a remark in English that the guards would not follow. | National Parks Development Committee, [Light and Sound Complex](https://npdc.gov.ph/light-and-sound-complex/) |
| 8 | The stove | An alcohol stove, a gift from the Pardo de Tavera family, with the untitled poem hidden inside. Intramuros names Narcisa as the sister who received it. NPDC names Trinidad, and calls the object a lamp and a stove in the same passage. | the two pages above |
| 9 | The poem | Spanish; fourteen stanzas of five lines; untitled by Rizal. The manuscript is about 9.5 × 15 cm, written on both sides without corrections, and was folded in four. | [Project Gutenberg no. 18600](https://www.gutenberg.org/ebooks/18600); Ambeth Ocampo, [Haggling over the 'Ultimo Adios'](https://opinion.inquirer.net/122068/haggling-over-the-ultimo-adios) (added) |
| 10 | 30 December, in the record only and never shown | Shot at Bagumbayan, now Rizal Park, at 7:03 a.m. | NPDC; Intramuros Administration |

**Invented dialogue.** Every line in §8 is written for this game, including his reluctance over the loan, the question about supper and the relative's reply. Three things inside those lines are not ours: the Spanish in F04 is the poem's own last line; the second card of F07 is the reported remark, whose wording varies between tellings; and "to be opened after my death" in H03 gives the reported instruction in English. His reasons in H01 and H04 are taken from the letter of 21 June (row 3), not from the two sealed letters, which the game never opens.

**Reconstructed props**

- *Fort Santiago.* The proof and the sealed envelope are not recorded in the cell; they are there to carry the two memories. The notebook is ours. So are the table, its layout, the lamp's design, and the stove's exact form and the place inside it where the paper sat.  
- *Berlin.* The loan slip and its wording, the top sheet, the drawer, the printer's tray and its label, the press mark on the proof, Viola's gloves and hat.  
- *Hong Kong.* The ledger, the bell, the lunch tin, Dr. Marques's bag and its tag, the linen tape, the lettering on all three envelopes, and the Governor's letter lying on that desk.

**Time compression**

- *The poem.* The exact hour of composition is uncertain. Tradition places it on 29 December, and the Intramuros page says only that he finished it in his cell. The game lets the player write its last line just before the visit and shows writing, folding, hiding and giving in about a minute.  
- *The visit.* Several relatives came. The game shows one pair of hands and one exchange, and does not choose between the accounts of who took the stove or at what moment.  
- *Berlin.* Viola's offer, the printer's price and the press run are folded into one sitting at one desk. The galley proof Rizal later gave Viola appears here as the sheet he sends to press.  
- *Hong Kong.* Letters dated 20 June and a letter dated 21 June share one desk and one moment. Entrusting the two letters to Dr. Marques becomes placing them in his bag.

**Left open on purpose.** The hour the poem was written. Which sister received the stove. The date Viola reached Berlin: the Museum page says he visited in February 1887, and the same page quotes a letter of 25 December 1886 that mentions Christmas spent with him.

**Still to verify before content lock**

1. *Epistolario Rizalino III.* The PDF would not open while this was written. Row 4 rests on the chronology. Add page numbers, and take the Spanish wording of the instruction from the volume before the envelopes are lettered.  
2. *Project Gutenberg no. 18600\.* The catalogue page opened and the text file did not. The last line was checked against a second printing; match its spelling and punctuation to the edition the team ships.  
3. *Berlin.* The month, and the printer's imprint on the title-page proof, against a first-edition facsimile.  
4. *The stove.* Model it on the object shown at Museo ni Rizal Fort Santiago, not on the description in §4.  
5. *The room.* The Intramuros page describes his cell as a converted storeroom of the barracks. The furniture here is ours.