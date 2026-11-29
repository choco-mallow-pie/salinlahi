import * as T from 'three';
import { CameraRig, type Framing } from './camera';
import { bi, fort, memories, read, type Language, type Line } from './history';
import { cards, dialogue, type CueId } from './dialogue';
import { Soundscape } from './sound';
import { captionCards, nextCaptionCard } from './voice';
import { Stage } from './stage';
import { PreviewCadence, selectQuality } from './preview-quality';
import { GameUI, recordText, type Marker } from './ui';
import type { NotebookSection } from './notebook';
import { earnedFragments, fragment, fragmentIds, poemComplete, verses, type FragmentId } from './poem';
import { EscapeSkipHold } from './hold-skip';
import { BERLIN_ECHO_VOICE_AT, BERLIN_ECHO_REWIND_AT, BERLIN_ECHO_END_AT, berlinEchoBeat, type BerlinEchoBeat } from './berlin-echo';

const quality = selectQuality(location.search, import.meta.env.DEV);
const previewCadence = new PreviewCadence();

type State =
  | 'TitleScreen'
  | 'HubExploration'
  | 'MatchTransition'
  | 'MemoryDiorama'
  | 'FamilyVisit'
  | 'EducationalSummary';
type MemoryState = { phase: number; echoed: boolean; visited: boolean; burned?: boolean; fireSeen?: boolean };
type Visit = {
  memories: MemoryState[];
  lidOpen: boolean;
  hollow: boolean;
  step: number;
  room: number;
  penRest: boolean;
  record: boolean;
  page: number;
  notebookReady: boolean;
  returnAfter: number | null;
  heard: CueId[];
  poemPlaced: FragmentId[];
  poemSeen: FragmentId[];
};
type Target = {
  key: string;
  object: T.Object3D;
  label: Line;
  detail: Line;
  subtle: boolean;
  box: T.Box3;
  center: T.Vector3;
  pin: T.Vector3;
};
type Held = {
  key: string;
  since: number;
  method: 'pointer' | 'keyboard';
  code: string;
  pointer: number;
  proxy: boolean;
};
type Evidence = { target: Target; title: Line; text: Line; byline: Line };
const saveKey = 'salinlahi.visit.2';
const fresh = (): Visit => ({
  memories: [0, 1].map(() => ({ phase: 0, echoed: false, visited: false, burned: false, fireSeen: false })),
  hollow: false,
  lidOpen: false,
  step: 0,
  room: 0,
  penRest: false,
  record: false,
  page: 0,
  notebookReady: false,
  returnAfter: null,
  heard: [],
  poemPlaced: [],
  poemSeen: [],
});
function restore(): Visit | null {
  try {
    const v = JSON.parse(localStorage.getItem(saveKey) || 'null');
    const range = (n: number, max: number) => Number.isInteger(n) && n >= 0 && n <= max;
    if (
      !v ||
      !Array.isArray(v.memories) ||
      v.memories.length !== 2 ||
      !range(v.room, 2) ||
      !range(v.step, 5) ||
      typeof v.hollow !== 'boolean' ||
      !v.memories.every(
        (m: MemoryState) =>
          m && range(m.phase, 3) && typeof m.echoed === 'boolean' && typeof m.visited === 'boolean'
      )
    )
      return null;
    if (v.penRest === undefined) {
      v.penRest = true;
      v.notebookReady = v.step === 4 && (v.record || v.heardFarewell);
      if (v.notebookReady) v.step = 5;
      if (v.step >= 3) v.lidOpen = false;
      v.memories.forEach((m: MemoryState) => {
        if (m.phase === 3) m.echoed = false;
      });
    }
    if (v.step > 0 && v.memories.some((m: MemoryState) => m.phase !== 3)) return null;
    if (v.step >= 3 && !v.hollow) return null;
    const value: Visit = { ...fresh(), ...v };
    value.heard = Array.isArray(v.heard)
      ? [...new Set<CueId>(v.heard.filter((id: CueId) => id in dialogue))]
      : [];
    value.page = range(v.page, 7) ? v.page : 0;
    // Existing mid-finale and completed saves never regress behind the new puzzle.
    const earned = earnedFragments(value.memories);
    value.poemPlaced = value.step > 0 ? [...fragmentIds] : earned.filter(id => Array.isArray(v.poemPlaced) && v.poemPlaced.includes(id));
    value.poemSeen = earned.filter(id => Array.isArray(v.poemSeen) && v.poemSeen.includes(id));
    value.memories.forEach((m, i) => {
      // The burn is an imagined animation, never a permanent saved loss.
      // Reloading in mid-echo restores the pages and shows the recovery prompt.
      m.fireSeen = i === 0 && (m.fireSeen === true || m.burned === true);
      if (i === 0 && m.burned === true) m.echoed = false;
      m.burned = false;
    });
    return value;
  } catch {
    return null;
  }
}
const canvas = document.querySelector<HTMLCanvasElement>('#world')!;
const ui = new GameUI(document.querySelector<HTMLElement>('#ui')!, action);
const sound = new Soundscape();
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const ray = new T.Raycaster(),
  pointer = new T.Vector2(),
  projection = new T.Vector3();
let saved = restore(),
  visit = saved ?? fresh();
let lang: Language = 'en',
  captions = true,
  speed = 1,
  holdSeconds = 0.8;
try {
  const prefs = JSON.parse(localStorage.getItem('salinlahi.preferences') || '{}');
  lang = prefs.lang === 'tl' ? 'tl' : 'en';
  captions = prefs.captions !== false;
  sound.setMuted(prefs.muted === true);
  if ([0.5, 0.8, 1.2].includes(prefs.holdSeconds)) holdSeconds = prefs.holdSeconds;
  if (typeof prefs.speed === 'number') speed = T.MathUtils.clamp(prefs.speed, 0.45, 1.55);
} catch {}
let stage: Stage,
  rig: CameraRig,
  ready = false,
  pendingBegin = false;
let state: State = 'TitleScreen',
  current = 0,
  entering = true,
  soundMoved = false,
  standing = false;
let age = 0,
  time = 0,
  idle = 0,
  lastFrame = performance.now(),
  lastStep = 0;
let evidence: Evidence | null = null,
  held: Held | null = null;
let pointerStart: { x: number; y: number; id: number } | null = null,
  dragged = false,
  locking = false,
  lockDenied = false;
let ignoreLockMotion = false,
  focusKey: string | null = null,
  keyboardKey: string | null = null;
let studyingStove = false,
  notebookOpen = false,
  notebookSection: NotebookSection = 'fort',
  paused = false,
  restartArmed = false,
  firstArrival = false;
let poemOpen = false, poemSelected: FragmentId | null = null, poemTarget: FragmentId | null = null;
let poemHelp = false, poemFeedback = '', poemFresh: FragmentId[] = [];
let poemAttempts: Partial<Record<FragmentId, number>> = {};
const poemReady = () => complete() && poemComplete(visit.poemPlaced);
let motion: 'fold' | 'tuck' | null = null,
  motionAge = 0,
  afterVoice = 0;
let justFinished = false,
  autoReturn = false,
  quietFor = 0,
  finalRest = 0,
  arrivalWait = 0,
  entryReady = false;
let sentryHeard = false,
  sentryAt = -1,
  coughHeard = false,
  hintAt = -1,
  alternateUntil = 0,
  gazeSoundKey = '';
const evidencePointer = new T.Vector2();
const escapeSkip = new EscapeSkipHold();
let berlinEchoElapsed: number | null = null;
let berlinEchoVoiced = false;
let berlinEchoRewound = false;
function currentBerlinBeat(): BerlinEchoBeat | null {
  if (state !== 'MemoryDiorama' || current !== 0) return null;
  if (berlinEchoElapsed !== null) return berlinEchoBeat(berlinEchoElapsed);
  const p = progress();
  return p.phase === 2 && p.fireSeen && !p.echoed ? 'recovered' : null;
}
let subtitleCard = -1,
  subtitleChangedAt = 0,
  touchUntil = 0,
  touchText = '';
let currentCue: CueId | null = null,
  lastCue: CueId | null = null,
  speechEnded = false,
  speechAge = 0;
let cueToken = 0,
  queue: CueId[] = [];
let active: Target[] = [],
  targets = new Map<string, Target>(),
  markers: Marker[] = [],
  lastHint = '';
let helpUntil = 0;
let frozen = false,
  freeze: { state: State; age: number } | null = null;
const frameTimes: number[] = [];
const tr = (a: string, b: string) => (lang === 'en' ? a : b);
const line = (s: Line) => read(s, lang);
const locked = () => document.pointerLockElement === canvas;
const foot = () =>
  standing &&
  ['HubExploration', 'MemoryDiorama'].includes(state) &&
  !studyingStove &&
  !evidence &&
  !motion &&
  visit.step !== 4;
const canChangeMode = () => ready && ['HubExploration', 'MemoryDiorama'].includes(state) &&
  !evidence && !motion && !studyingStove && berlinEchoElapsed === null && visit.step !== 4;
const complete = () => visit.memories.every((m) => m.phase === 3);
const memory = () => memories[current];
const progress = () => visit.memories[current];
const memoryCue = (n: number): CueId => ((current === 0 ? 'B0' : 'H0') + n) as CueId;
const heard = (id: CueId) => visit.heard.includes(id);
const speakingFirst = () => !!currentCue && !heard(currentCue);
const canSkipDialogue = () => ready && !paused && !notebookOpen && (
  (state === 'HubExploration' && firstArrival) ||
  (!!currentCue && ['HubExploration', 'MemoryDiorama', 'FamilyVisit'].includes(state))
);

function save() {
  saved = visit;
  try {
    localStorage.setItem(saveKey, JSON.stringify(visit));
  } catch {}
}
function savePrefs() {
  try {
    localStorage.setItem(
      'salinlahi.preferences',
      JSON.stringify({ lang, captions, muted: sound.muted, speed, holdSeconds })
    );
  } catch {}
}
function spokenCard() {
  if (!currentCue) return 0;
  return nextCaptionCard(captionCards[lang][currentCue].length, subtitleCard,
    speechAge - subtitleChangedAt, sound.voiceStatus.card, speechEnded);
}
function caption() {
  const card = spokenCard();
  if (subtitleCard !== card) subtitleChangedAt = speechAge;
  subtitleCard = card;
  const text = currentCue && captions ? captionCards[lang][currentCue][card].text : '';
  ui.caption(
    currentCue === 'F08' ? tr('A woman in the doorway', 'Isang babae sa may pinto') : 'José Rizal',
    text
  );
}
function silence() {
  ++cueToken;
  queue = [];
  currentCue = null;
  speechEnded = false;
  afterVoice = 0;
  sound.stopVoice();
  caption();
}
function nextLine() {
  currentCue = queue.shift() ?? null;
  speechAge = afterVoice = subtitleChangedAt = 0;
  subtitleCard = -1;
  speechEnded = false;
  if (currentCue) {
    lastCue = currentCue;
    const token = ++cueToken;
    sound.voice(
      currentCue,
      lang,
      () => {
        if (token === cueToken) speechEnded = true;
      },
      heard(currentCue)
    );
  }
  caption();
}
function say(...ids: CueId[]) {
  queue.push(...ids.filter((id) => id !== currentCue && !queue.includes(id)));
  if (!currentCue) nextLine();
}
function once(...ids: CueId[]) {
  say(...ids.filter((id) => !heard(id)));
}
function speechTick(dt: number) {
  if (!currentCue) return;
  speechAge += dt;
  if (spokenCard() !== subtitleCard) caption();
  if (!speechEnded || speechAge < 3) return;
  if (captions && (subtitleCard < captionCards[lang][currentCue].length - 1 ||
      speechAge - subtitleChangedAt < 3)) return;
  if (!heard(currentCue)) {
    visit.heard.push(currentCue);
    save();
  }
  afterVoice += dt;
  if (afterVoice >= 0.35) nextLine();
}
// Escape held during the opening bypasses the entire introductory sequence;
// in later scenes it bypasses the current queued speech, not the physical choice.
function skipDialogue() {
  if (!canSkipDialogue()) return;
  const opening = state === 'HubExploration' && firstArrival;
  const skipping = [...(currentCue ? [currentCue] : []), ...queue];
  if (opening) skipping.push('F01', 'F02');
  for (const id of skipping) if (!heard(id)) visit.heard.push(id);
  silence();
  if (opening) {
    firstArrival = false;
    sentryHeard = true;
    sentryAt = age;
    ui.hideLocation();
  }
  if (autoReturn) quietFor = 2.25;
  idle = 0;
  save();
  refresh();
  updateTargets();
}
function escapeTap() {
  if (evidence) action('lower');
  else if (studyingStove) action('wide');
  else action('pause');
}
function heading() {
  if (state === 'MemoryDiorama') return line(memory().title);
  if (visit.step === 5) return line(cards.T14);
  if (visit.step >= 3) return tr('At the door', 'Sa may pintuan');
  return complete() ? tr('For my family', 'Para sa pamilya ko') : line(fort.title);
}
function objective() {
  if (touchUntil > time) return touchText;
  if (state === 'MemoryDiorama') {
    if (progress().echoed) return progress().burned ? '' : alternateUntil > time ? line(current === 0 ? cards.T07 : cards.T08) : '';
    return line(memory().objectives[progress().phase]);
  }
  if (state === 'FamilyVisit' || visit.step >= 4 || arrivalWait > 0 || finalRest > 0) return '';
  if (studyingStove)
    return tr('Under the lid, a dark brass cup.', 'Sa ilalim ng takip, may madilim na tasang tanso.');
  if (visit.step === 3)
    return visit.lidOpen ? tr('The lid lies beside the stove.', 'Katabi ng kalan ang takip.') : '';
  if (visit.step === 2)
    return tr(
      'Folded twice, it fits in his palm. Footsteps in the corridor.',
      'Kasya sa palad ang nakatiklop na papel. May mga yabag sa pasilyo.'
    );
  if (visit.step === 0 && complete() && !poemReady())
    return tr('The remembered words are in Talaang Aklat. Look at the poem.', 'Nasa Talaang Aklat ang mga naalalang salita. Tingnan ang tula.');
  if (visit.step === 1 || complete())
    return tr('The afternoon light reaches the page.', 'Tumatama sa pahina ang liwanag ng hapon.');
  return tr(
    'Your family will be here this afternoon. A guard will hear every word.',
    'Dadalaw ang pamilya mo ngayong hapon. Maririnig ng bantay ang bawat salita.'
  );
}
function hint() {
  if (state !== 'HubExploration' && state !== 'MemoryDiorama') return '';
  if (
    paused ||
    evidence ||
    motion ||
    held ||
    currentCue ||
    firstArrival ||
    visit.step >= 4 ||
    finalRest > 0 ||
    arrivalWait > 0
  )
    return '';
  if (hintAt < 0 && idle >= 10) hintAt = time;
  return hintAt >= 0 && time - hintAt < 6
    ? line(state === 'HubExploration' ? cards.T04 : current === 0 ? cards.T05 : cards.T06)
    : '';
}
function hudHint() {
  if (paused || evidence || motion || berlinEchoElapsed !== null || !['HubExploration', 'MemoryDiorama'].includes(state)) return '';
  // Keep consequences and tactile observations, but don't pin objectives to the screen.
  if (touchUntil > time || alternateUntil > time) return objective();
  if (helpUntil > time) {
    const relevant = candidates().filter(a => guides(a.key)).map(a => line(a.label));
    if (relevant.length) return relevant.join(' / ') + '\n' +
      tr('Look at the object and hold to act.', 'Tumingin sa bagay at diinan para kumilos.');
    if (visit.notebookReady && state === 'HubExploration') return line(cards.T14);
    return objective() || line(state === 'HubExploration' ? cards.T04 : current === 0 ? cards.T05 : cards.T06);
  }
  if (state === 'HubExploration' && firstArrival && age < 5 && !currentCue)
    return tr('WASD to move · Mouse to look · Hold E to interact', 'WASD para gumalaw · Mouse para lumingon · Diinan ang E');
  return hint();
}
function refresh() {
  const text = hudHint();
  const poemTitle = state === 'HubExploration' && firstArrival && sentryHeard && age - sentryAt < 4;
  ui.render({
    state,
    lang,
    muted: sound.muted,
    captions,
    hasSave: !!saved,
    standing: foot(),
    walkingMode: standing,
    canChangeMode: canChangeMode(),
    canReplay: !!lastCue && !currentCue && heard(lastCue),
    showLocation: poemTitle || (age < 5 && ['HubExploration', 'MemoryDiorama'].includes(state)),
    studyingStove,
    locked: locked(),
    speed,
    place: line(poemTitle ? cards.T01b : state === 'MemoryDiorama' ? (current === 0 ? cards.T02 : cards.T03) : cards.T01),
    heading: heading(),
    objective: objective(),
    hint: text,
    evidenceTitle: evidence ? line(evidence.title) : '',
    evidenceText: evidence ? line(evidence.text) : '',
    evidenceSource: evidence ? line(evidence.byline) : '',
    page: visit.page,
    paused,
    holdSeconds,
    notebookReady: visit.notebookReady,
    notebookOpen,
    notebookSection,
    poem: poemOpen ? { earned: earnedFragments(visit.memories), placed: visit.poemPlaced, fresh: poemFresh, selected: poemSelected, target: poemTarget, help: poemHelp, feedback: poemFeedback, muted: sound.muted } : undefined,
    notebookProgress: {
      berlin: visit.memories[0],
      hongKong: visit.memories[1],
      fort: { step: visit.step, hollow: visit.hollow },
    },
    ready,
  });
  lastHint = text;
  caption();
  ui.memoryEcho(currentBerlinBeat(), lang);
}
function cancelHold() {
  held = null;
}
function cancelInputs() {
  cancelHold();
  pointerStart = null;
  dragged = false;
  keyboardKey = null;
  if (ready) {
    rig.dragging = false;
    rig.keys.clear();
  }
}
function setState(s: State) {
  escapeSkip.cancel();
  if (s !== 'MemoryDiorama') berlinEchoElapsed = null;
  if (notebookOpen) {
    notebookOpen = false;
    closePoem();
    sound.visibility(paused || document.hidden);
  }
  studyingStove = false;
  state = s;
  age = 0;
  idle = 0;
  helpUntil = 0;
  focusKey = null;
  hintAt = -1;
  gazeSoundKey = '';
  evidence = null;
  cancelInputs();
  if (!foot() && s !== 'MatchTransition' && locked()) document.exitPointerLock();
  ui.markers([], null, null, 0);
  markers = [];
  active = [];
  refresh();
}
function setupTargets() {
  const w = stage.world,
    hold = bi('Hold · release early to cancel', 'Diinan · bitawan agad para kanselahin');
  function add(key: string, object: T.Object3D, label: Line, detail: Line = hold, subtle = false) {
    targets.set(key, {
      key,
      object,
      label,
      detail,
      subtle,
      box: new T.Box3(),
      center: new T.Vector3(),
      pin: new T.Vector3(),
    });
  }
  add('restart', w.pen, cards.T23);
  add('notebook', w.notebook, cards.T14, bi('Hold to open the cover', 'Diinan para buksan ang pabalat'));
  add('bookLeft', w.bookLeaves[0], bi('Turn the left page', 'Buklatin ang kaliwang pahina'));
  add('bookRight', w.bookLeaves[1], bi('Turn the right page', 'Buklatin ang kanang pahina'));
  add('bookClose', w.bookLeaves[2], bi('Close the notebook', 'Isara ang kuwaderno'));
  add('lamp', w.lamp, bi('Warm your hand', 'Painitin ang kamay'));
  add('waitPage', w.paper, bi('Rest your hand on the page', 'Ipatong ang kamay sa pahina'));
  memories.forEach((m, i) => {
    add(
      'hub' + i,
      w.hub[i],
      i === 0 ? cards.T09 : cards.T10,
      bi('Hold to enter the memory', 'Diinan para balikan ang alaala')
    );
    add('return' + i, w.twins[i], cards.T11, bi('Hold to return', 'Diinan para bumalik'), true);
    add('cover' + i, w.covers[i], m.cover, bi('Hold to lift', 'Diinan para iangat'));
    add('clue' + i, w.clues[i], m.clue, hold, true);
    add('hesitate' + i, w.choices[i][0], m.hesitate, bi('Hold to try it', 'Diinan para subukan'), true);
    add(
      'commit' + i,
      w.choices[i][1],
      m.commit,
      bi('Hold to place it here', 'Diinan para ilagay rito'),
      true
    );
    add(
      'undo' + i,
      i === 0 ? w.choices[0][0] : w.covers[1],
      i === 0
        ? bi('Open the drawer', 'Buksan ang kahon')
        : bi('Lift the ledger again', 'Iangat muli ang talaan')
    );
  });
  add('burn0', w.brazier,
    bi('Feed the manuscript to the fire', 'Ihulog ang manuskrito sa apoy'),
    bi('Hold to imagine destroying the Noli', 'Diinan upang isipin ang pagsunog sa Noli'));
  add('undoFire0', w.brazier,
    bi('Reconsider the fire — restore the pages', 'Magbago ng pasya — ibalik ang mga pahina'),
    bi('Hold to step back from this imagined outcome', 'Diinan upang bawiin ang kathang-isip na pasya'));
  add('stove', w.lid, bi('Lift the stove lid', 'Iangat ang takip ng kalan'));
  add('replaceLid', w.lid, bi('Set the lid back', 'Ibalik ang takip'));
  add('closeLid', w.lid, bi('Close the stove', 'Isara ang kalan'));
  add('hollow', w.hollow, bi('Examine the hollow', 'Suriin ang puwang'), hold, true);
  add('compose', w.paper, bi('Restore the poem', 'Ibalik ang mga salita'), bi('Hold to examine the manuscript and Talaang Aklat', 'Diinan para suriin ang manuskrito at Talaang Aklat'));
  add('write', w.paper, bi('Write the last line', 'Isulat ang huling taludtod'));
  add('fold', w.paper, bi('Fold the farewell', 'Tiklupin ang tula'));
  add('tuck', w.hollow, bi('Hide the page inside', 'Itago sa loob ang pahina'));
  add('family', w.stove, bi('Give her the stove', 'Iabot sa kaniya ang kalan'));
}
function candidates() {
  if (motion || paused || notebookOpen || berlinEchoElapsed !== null || !ready) return [];
  const byKey = (keys: string[]) => keys.map((key) => targets.get(key)!);
  if (state === 'TitleScreen') return [];
  if (state === 'EducationalSummary')
    return byKey([
      'hub0',
      'hub1',
      'restart',
      'bookClose',
      ...(visit.page > 0 ? ['bookLeft'] : []),
      ...(visit.page < 7 ? ['bookRight'] : []),
    ]);
  if (state === 'HubExploration') {
    if (firstArrival || finalRest > 0 || arrivalWait > 0 || evidence) return [];
    if (visit.step === 5) return byKey(visit.notebookReady ? ['hub0', 'hub1', 'notebook', 'restart'] : []);
    if (visit.step === 3 && !visit.lidOpen) return byKey(['family']);
    if (studyingStove)
      return byKey(visit.hollow && visit.step === 2 ? ['tuck', 'replaceLid'] : ['hollow', 'replaceLid']);
    const keys = ['hub0', 'hub1', 'lamp'];
    if (visit.step === 0) keys.push(poemReady() ? 'write' : 'compose');
    if (visit.step === 1) keys.push('fold');
    if (visit.step === 3) keys.push('closeLid');
    else if (visit.lidOpen) keys.push(visit.hollow && visit.step === 2 ? 'tuck' : 'hollow', 'replaceLid');
    else keys.push('stove');
    return byKey(keys);
  }
  if (state !== 'MemoryDiorama') return [];
  const p = progress(),
    keys = ['return' + current];
  if (evidence) return byKey(keys);
  if (p.echoed) keys.push(current === 0 && p.burned ? 'undoFire0' : 'undo' + current);
  else if (p.phase === 0) keys.push('cover' + current);
  else if (p.phase < 3) {
    keys.push('clue' + current);
    if (p.phase === 2) keys.push(...(current === 0 && p.fireSeen ? [] : ['hesitate' + current]), 'commit' + current, ...(current === 0 && !p.fireSeen ? ['burn0'] : []));
  } else if (current === 0) keys.push('clue0');
  return byKey(keys);
}
function bounds(a: Target) {
  a.object.updateWorldMatrix(true, true);
  a.box.setFromObject(a.object).getCenter(a.center);
  a.pin.copy(a.center);
  a.pin.y = Math.min(a.box.max.y + 0.008, a.center.y + 0.02);
}
function intersect(x: number, y: number) {
  ray.setFromCamera(pointer.set(x, y), stage.camera);
  let nearest: Target | null = null,
    distance = foot() ? 3.7 : Infinity;
  for (const a of active) {
    if (!ray.ray.intersectsBox(a.box)) continue;
    const h = ray.intersectObject(a.object, true)[0];
    if (h && h.distance < distance) {
      distance = h.distance;
      nearest = a;
    }
  }
  return nearest;
}
function underPointer() {
  if (foot() && locked()) return intersect(0, 0)?.key ?? null;
  return rig.hasMouse ? (intersect(rig.mouse.x, rig.mouse.y)?.key ?? null) : null;
}
function guides(key: string) {
  if (state === 'MemoryDiorama') {
    const p = progress();
    if (p.echoed) return current === 0 && p.burned ? false : key === 'undo' + current;
    if (p.phase === 2 && current === 0 && p.fireSeen) return key === 'commit0';
    if (p.phase === 2) return key === 'hesitate' + current || key === 'commit' + current;
    return key === (p.phase === 0 ? 'cover' : p.phase === 1 ? 'clue' : 'return') + current;
  }
  if (state !== 'HubExploration') return false;
  if (!complete())
    return (key === 'compose' && earnedFragments(visit.memories).some(id => !visit.poemPlaced.includes(id))) || (key === 'hub0' && visit.memories[0].phase < 3) || (key === 'hub1' && visit.memories[1].phase < 3);
  const next =
    visit.step === 0
      ? (poemReady() ? 'write' : 'compose')
      : visit.step === 1
        ? 'fold'
        : visit.step === 2
          ? !visit.lidOpen
            ? 'stove'
            : visit.hollow
              ? 'tuck'
              : 'hollow'
          : visit.lidOpen
            ? 'closeLid'
            : 'family';
  return key === next;
}
function updateTargets() {
  active = candidates();
  for (const a of active) bounds(a);
  const hovered =
    !locked() && !rig.dragging && rig.hasMouse
      ? document.querySelector<HTMLElement>('[data-marker]:hover')?.dataset.marker
      : null;
  const k = keyboardKey ?? hovered ?? (!rig.dragging ? underPointer() : null);
  focusKey = active.some((a) => a.key === k) ? k! : null;
  if (
    state === 'MemoryDiorama' &&
    !evidence &&
    progress().phase === 2 &&
    !progress().echoed &&
    !speakingFirst() &&
    focusKey &&
    /^(commit|hesitate|burn)/.test(focusKey)
  )
    once(memoryCue(4));
  if (state === 'HubExploration' && focusKey && focusKey !== gazeSoundKey && /^hub/.test(focusKey)) {
    const i = Number(focusKey.slice(-1));
    if (visit.memories[i].visited && visit.memories[i].phase !== 3) sound.play(i ? 'harbor' : 'tram', 0.18);
  }
  gazeSoundKey = focusKey ?? '';
  markers = [];
  for (const a of active) {
    if (foot() && locked() && focusKey !== a.key) continue;
    projection.copy(a.pin).project(stage.camera);
    if (Math.abs(projection.x) > 0.975 || Math.abs(projection.y) > 0.94 || Math.abs(projection.z) >= 1)
      continue;
    markers.push({
      key: a.key,
      x: ((projection.x + 1) * innerWidth) / 2,
      y: ((1 - projection.y) * innerHeight) / 2,
      label:
        a.key === 'hub0' && visit.memories[0].phase === 3
          ? line(cards.T12)
          : a.key === 'hub1' && visit.memories[1].phase === 3
            ? line(cards.T13)
            : a.key === 'restart' && restartArmed
              ? tr('Hold again to begin the afternoon', 'Diinan muli para magsimula')
              : line(a.label),
      detail: line(a.detail),
      subtle: a.subtle || ['lamp', 'waitPage', 'replaceLid'].includes(a.key),
      pulse: (hintAt >= 0 && time - hintAt < 3 && guides(a.key)) ||
        (state === 'MemoryDiorama' && current === 0 && !!progress().fireSeen && !progress().echoed && a.key === 'commit0'),
    });
  }
  ui.markers(markers, focusKey, held?.key ?? null, held ? Math.min(1, (time - held.since) / holdSeconds) : 0);
  canvas.style.cursor = rig.dragging ? 'grabbing' : focusKey && !foot() ? 'pointer' : '';
}
function updateArt(snap = false) {
  visit.memories.forEach((m, i) => {
    stage.world.setMemory(i, m.phase, m.echoed, m.visited, m.burned);
    stage.setMemoryLight(i, m.echoed);
  });
  stage.world.setFort(visit.step, visit.lidOpen, visit.penRest, visit.record ? visit.page : -1);
  stage.world.setPoemDraft(visit.poemPlaced, visit.step);
  stage.setAfternoon(
    visit.memories.map((m) => m.phase === 3),
    visit.step,
    visit.step >= 3 && !visit.lidOpen
  );
  if (visit.record) {
    const { title, body, source } = recordText(visit.page, lang);
    stage.world.inscribeRecord(visit.page, title, body, source);
  }
  if (snap) {
    stage.world.tick(3);
    stage.letter.mesh.visible = false;
    if (visit.step === 2 && !visit.room) stage.fold(1);
  }
  stage.invalidateShadows();
}
function memoryEntry() {
  entryReady = true;
  coughHeard = false;
  autoReturn = visit.returnAfter === current;
  quietFor = 0;
  setState('MemoryDiorama');
}
function resumeUnfinished() {
  const p = progress().phase;
  once(memoryCue(1));
  if (p >= 1) once(memoryCue(2));
  if (p >= 2) once(memoryCue(3));
  if (p === 3) once(memoryCue(4), memoryCue(5));
}
function begin(capture = false) {
  if (state !== 'TitleScreen') return;
  if (!ready) {
    pendingBegin = true;
    return;
  }
  const resumed = visit.penRest;
  visit.penRest = true;
  if (resumed) sound.unlock();
  else sound.beginAfternoon();
  silence();
  standing = true;
  rig.spawnStanding(visit.room);
  rig.sensitivity = speed;
  current = Math.max(0, visit.room - 1);
  stage.setRoom(visit.room);
  sound.location(visit.room, visit.memories[0].phase === 3);
  updateArt(resumed);
  if (visit.room) memoryEntry();
  else if (visit.record) setState('EducationalSummary');
  else if (visit.step === 4) {
    setState('FamilyVisit');
    once('F07', 'F08');
  } else if (visit.step === 5 && !visit.notebookReady) {
    setState('FamilyVisit');
    quietFor = 0;
  } else {
    setState('HubExploration');
    firstArrival = !heard('F02') && visit.step === 0 && !visit.memories.some((m) => m.visited);
    sentryHeard = false;
    sentryAt = -1;
    if (!firstArrival && visit.step >= 1 && visit.step <= 3) {
      once('F04');
    }
    if (visit.hollow && !heard('F03')) once('F03');
    if (visit.step === 3 && !visit.lidOpen) {
      sound.play('arrival');
      arrivalWait = 10;
    }
  }
  if (foot() || resumed || reducedMotion.matches) rig.update(framing(), 0, stage.room, null, true);
  save();
  refresh();
  if (capture && foot()) lock();
}
function match(id: number, incoming: boolean) {
  if (id !== 0 && id !== 1) return;
  if (incoming) visit.memories[id].visited = true;
  if (!incoming && autoReturn) justFinished = true;
  visit.record = false;
  restartArmed = false;
  autoReturn = false;
  quietFor = 0;
  alternateUntil = 0;
  silence();
  lastCue = null;
  evidence = null;
  entering = incoming;
  current = id;
  soundMoved = false;
  // Freeze the exact visible source before changing its visited prop appearance.
  save();
  stage.letter.mesh.visible = false;
  stage.startMatch(id, incoming, reducedMotion.matches, standing);
  setState('MatchTransition');
}
function showEvidence(target: Target, title: Line, text: Line, byline: Line) {
  evidence = { target, title, text, byline };
  evidencePointer.copy(rig.mouse);
  if (locked()) document.exitPointerLock();
  cancelInputs();
  refresh();
}
function lowerEvidence() {
  evidence = null;
  studyingStove = false;
  cancelInputs();
  refresh();
}
function startAgain() {
  silence();
  saved = null;
  visit = fresh();
  current = 0;
  lastCue = null;
  motion = null;
  standing = false;
  restartArmed = false;
  finalRest = arrivalWait = quietFor = alternateUntil = 0;
  berlinEchoElapsed = null;
  berlinEchoVoiced = berlinEchoRewound = false;
  try {
    localStorage.removeItem(saveKey);
  } catch {}
  sound.location(0, false);
  sound.endAfternoon();
  escapeSkip.cancel();
  stage.setRoom(0);
  rig.reset();
  updateArt(true);
  setState('TitleScreen');
  rig.update('title', 0, 0, null, true);
}
function apply(target: Target) {
  if (!candidates().includes(target) || speakingFirst()) return;
  idle = 0;
  cancelHold();
  const key = target.key;
  if (key.startsWith('hub')) {
    match(Number(key.slice(-1)), true);
    return;
  }
  if (key.startsWith('return')) {
    match(current, false);
    return;
  }
  if (key === 'restart') {
    if (restartArmed) {
      startAgain();
      return;
    }
    restartArmed = true;
    touchText = tr('Hold the pen once more to begin again.', 'Diinan muli ang pluma upang magsimula.');
    touchUntil = time + 6;
    refresh();
    return;
  }
  restartArmed = false;
  if (key === 'notebook') {
    visit.record = true;
    sound.play('record');
    setState('EducationalSummary');
  } else if (key.startsWith('book')) {
    sound.play('paper');
    if (key === 'bookClose') {
      visit.record = false;
      setState('HubExploration');
    } else visit.page = Math.max(0, Math.min(7, visit.page + (key === 'bookRight' ? 1 : -1)));
  } else if (state === 'MemoryDiorama') {
    const m = memory(),
      p = progress();
    if (key.startsWith('cover')) {
      p.phase = 1;
      sound.play('paper');
      once(memoryCue(2));
    } else if (key.startsWith('clue')) {
      p.phase = Math.max(2, p.phase);
      sound.play('paper');
      say(memoryCue(3));
      showEvidence(
        target,
        m.clueTitle,
        current === 1 ? bi(read(m.clueText, 'en') + '\n\nThe clinic ledger recalls the patients and family Rizal could have stayed with.', read(m.clueText, 'tl') + '\n\nAng talaan ng klinika ay paalala ng mga pasyente at pamilyang maaari niyang makasama.') : m.clueText,
        current === 0
          ? bi('Berlin · printer’s estimate', 'Berlin · kuwenta ng imprenta')
          : bi('Hong Kong · 20 June 1892', 'Hong Kong · 20 Hunyo 1892')
      );
    } else if (key === 'burn0') {
      if (!heard(memoryCue(4))) return;
      p.echoed = true;
      p.burned = true;
      p.fireSeen = true;
      berlinEchoElapsed = 0;
      berlinEchoVoiced = berlinEchoRewound = false;
      alternateUntil = 0;
      sound.play('ember');
      sound.play('paper', .12);
    } else if (key.startsWith('hesitate')) {
      if (!heard(memoryCue(4))) return;
      p.burned = false;
      p.echoed = true;
      alternateUntil = time + 8;
      sound.play(current === 0 ? 'drawer' : 'patientBell');
      if (current === 1) sound.play('harbor', 0.45);
    } else if (key.startsWith('undo')) {
      const wasFire = !!p.burned;
      p.echoed = false;
      p.burned = false;
      alternateUntil = 0;
      sound.play(wasFire ? 'rewind' : current === 0 ? 'drawer' : 'paper');
    } else if (key.startsWith('commit')) {
      if (!heard(memoryCue(4))) return;
      p.burned = false;
      p.phase = 3;
      visit.returnAfter = current;
      autoReturn = true;
      quietFor = 0;
      sound.play(current === 0 ? 'press' : 'harbor');
      once(memoryCue(5));
      sound.location(stage.room, visit.memories[0].phase === 3);
    }
  } else if (key === 'lamp' || key === 'waitPage') {
    stage.world.gesture(key === 'lamp' ? 'lamp' : 'page');
    touchText =
      key === 'lamp'
        ? tr('The glass warms his palm.', 'Umiinit ang palad niya sa salamin.')
        : tr(
            'His hand stops at the pen. The last line is still blank.',
            'Huminto ang kamay niya sa pluma. Blangko pa ang huling taludtod.'
          );
    touchUntil = time + 3;
  } else if (key === 'stove') {
    visit.lidOpen = true;
    studyingStove = true;
    sound.play('stove');
    if (locked()) document.exitPointerLock();
    cancelInputs();
  } else if (key === 'replaceLid' || key === 'closeLid') {
    studyingStove = false;
    visit.lidOpen = false;
    sound.play('stove');
    if (key === 'closeLid') {
      sound.play('arrival');
      arrivalWait = 10;
    }
  } else if (key === 'hollow') {
    visit.hollow = true;
    stage.world.gesture('hollow');
    say('F03');
    showEvidence(
      target,
      bi('Inside the supper stove', 'Sa loob ng kalan'),
      bi('Brass. Clean and dry, a thumb deep.', 'Tanso. Malinis at tuyo. Isang hinlalaki ang lalim.'),
      bi('Fort Santiago', 'Fort Santiago')
    );
  } else if (key === 'compose') {
    openPoem();
    return;
  } else if (key === 'write') {
    if (!poemReady()) return;
    visit.step = 1;
    sound.play('ink');
    once('F04');
    showEvidence(
      target,
      bi('The last line', 'Ang huling taludtod'),
      bi('¡Adiós, queridos seres, morir es descansar!', '¡Adiós, queridos seres, morir es descansar!'),
      bi('The untitled farewell', 'Ang tulang walang pamagat')
    );
  } else if (key === 'fold') {
    visit.step = 2;
    motion = 'fold';
    motionAge = 0;
    sound.play('fold');
    // Revised screenplay: folding is silent except for the physical sound.
    stage.fold(0);
  } else if (key === 'tuck') {
    studyingStove = false;
    visit.step = 3;
    motion = 'tuck';
    motionAge = 0;
    stage.pickUpLetter();
    sound.play('paper');
    // Revised screenplay: concealment is silent except for the physical sound.
  } else if (key === 'family') {
    visit.step = 4;
    quietFor = 0;
    sound.play('stove');
    setState('FamilyVisit');
    once('F07', 'F08');
  }
  updateArt();
  save();
  refresh();
  updateTargets();
}
function framing(): Framing {
  if (state === 'TitleScreen') return 'title';
  if (evidence || studyingStove) return 'inspect';
  if (state === 'FamilyVisit' && visit.step === 4) return 'family';
  if (visit.step === 5 && visit.room === 0) return visit.notebookReady && foot() ? 'foot' : 'empty';
  if (motion === 'tuck') return 'stove';
  if (motion === 'fold') return 'desk';
  if (foot()) return 'foot';
  return state === 'MemoryDiorama' ? 'memory' : 'seat';
}
function tick(dt: number) {
  if (paused || notebookOpen) return;
  if (state === 'MatchTransition') {
    if (!soundMoved && age >= 1.0) {
      soundMoved = true;
      sound.play(entering ? (current === 0 ? 'tram' : 'harbor') : 'sentry');
      sound.location(entering ? current + 1 : 0, visit.memories[0].phase === 3);
    }
    if (stage.updateMatch(age)) {
      visit.room = entering ? current + 1 : 0;
      rig.adoptMatchView(stage.room, standing);
      updateArt();
      if (entering) memoryEntry();
      else {
        visit.returnAfter = null;
        setState('HubExploration');
        if (!visit.step && justFinished) {
          once(current === 0 ? 'R01' : 'R02');
          touchText = tr('Fresh ink waits in Talaang Aklat. Hold the manuscript to restore the words.', 'May sariwang tinta sa Talaang Aklat. Diinan ang manuskrito upang ibalik ang mga salita.');
          touchUntil = time + 8;
        }
        if (visit.step === 2) stage.fold(1);
      }
      justFinished = false;
      save();
      refresh();
    }
    return;
  }
  stage.world.tick(dt);
  speechTick(dt);
  if (berlinEchoElapsed !== null && state === 'MemoryDiorama' && current === 0) {
    berlinEchoElapsed += dt;
    if (!berlinEchoVoiced && berlinEchoElapsed >= BERLIN_ECHO_VOICE_AT) {
      berlinEchoVoiced = true;
      // This recorded, bilingual regret line was previously never played.
      once('B06');
    }
    if (!berlinEchoRewound && berlinEchoElapsed >= BERLIN_ECHO_REWIND_AT) {
      berlinEchoRewound = true;
      const p = progress();
      p.echoed = false;
      p.burned = false;
      sound.play('rewind');
      updateArt();
      save();
      updateTargets();
    }
    if (berlinEchoElapsed >= BERLIN_ECHO_END_AT) {
      berlinEchoElapsed = null;
      idle = 0;
      refresh();
      updateTargets();
    }
  }
  ui.memoryEcho(currentBerlinBeat(), lang);
  if (firstArrival && state === 'HubExploration') {
    if (age >= 3) once('F01');
    // The revised opening has three cards. Wait for the actual voice/captions
    // instead of assuming the old ten-second recording duration.
    if (heard('F01') && !currentCue && !sentryHeard) {
      sentryHeard = true;
      sentryAt = age;
      sound.play('sentry');
      refresh();
    }
    if (sentryHeard && age - sentryAt >= 0.85 && !heard('F02') && currentCue !== 'F02') {
      ui.hideLocation();
      once('F02');
    }
    if (heard('F02') && !currentCue) {
      firstArrival = false;
      idle = 0;
      refresh();
    }
  }
  if (state === 'MemoryDiorama') {
    if (age >= 2 && entryReady) {
      entryReady = false;
      resumeUnfinished();
    }
    if (current === 1 && age >= 4 && !coughHeard) {
      coughHeard = true;
      sound.play('cough');
    }
    if (autoReturn && heard(memoryCue(5)) && !currentCue) {
      quietFor += dt;
      if (quietFor >= 3) {
        justFinished = true;
        match(current, false);
        return;
      }
    }
  }
  if (finalRest > 0 && (finalRest = Math.max(0, finalRest - dt)) === 0) refresh();
  if (arrivalWait > 0 && (arrivalWait = Math.max(0, arrivalWait - dt)) === 0) refresh();
  if (touchUntil > 0 && time >= touchUntil) {
    touchUntil = 0;
    refresh();
  }
  if (alternateUntil > 0 && time >= alternateUntil) {
    alternateUntil = 0;
    refresh();
  }
  if (motion) {
    motionAge += dt;
    const k = Math.min(1, motionAge / (motion === 'fold' ? 1.5 : 1.35));
    if (motion === 'fold') stage.fold(k);
    else stage.tuck(k);
    if (k >= 1) {
      motion = null;
      stage.invalidateShadows();
      refresh();
    }
  }
  if (state === 'FamilyVisit' && !currentCue && !queue.length) {
    if (visit.step === 4 && heard('F08')) {
      visit.step = 5;
      quietFor = 0;
      sound.play('leave');
      updateArt();
      save();
      refresh();
    } else if (visit.step === 5 && (quietFor += dt) >= 23) {
      visit.notebookReady = true;
      save();
      setState('HubExploration');
    }
  }
  let at: T.Vector3 | null = null;
  if (studyingStove || evidence) {
    const target = evidence?.target ?? targets.get('hollow')!;
    bounds(target);
    at = target.center;
  }
  const lookStep = dt;
  rig.update(framing(), Math.min(lookStep, 0.09), stage.room, at);
  updateTargets();
  if (held) {
    const target = active.find((a) => a.key === held?.key);
    if (
      !target ||
      (!held.proxy && !markers.some((m) => m.key === held?.key)) ||
      (!held.proxy && held.method === 'pointer' && focusKey !== held.key)
    )
      cancelHold();
    else if (time - held.since >= holdSeconds) apply(target);
  }
  if (age >= 5 && age - dt < 5 && !(state === 'HubExploration' && firstArrival && sentryHeard && age - sentryAt < 4)) ui.hideLocation();
  const text = hudHint();
  if (text !== lastHint) {
    lastHint = text;
    ui.hint(text);
  }
}
function lock() {
  if (!foot() || locked() || locking || typeof canvas.requestPointerLock !== 'function') return;
  locking = true;
  try {
    const req = canvas.requestPointerLock();
    req?.catch(() => {
      locking = false;
      lockDenied = true;
      refresh();
    });
  } catch {
    locking = false;
    lockDenied = true;
  }
}
function closePoem() {
  poemOpen = false;
  poemSelected = poemTarget = null;
  poemHelp = false;
  poemFeedback = '';
  poemFresh = [];
  window.speechSynthesis?.cancel();
}
function openPoem() {
  if (state !== 'HubExploration' || visit.step !== 0 || paused || evidence || studyingStove || motion || firstArrival || speakingFirst()) return;
  escapeSkip.cancel();
  poemOpen = notebookOpen = true;
  poemSelected = poemTarget = null;
  poemHelp = false;
  poemFeedback = '';
  poemFresh = earnedFragments(visit.memories).filter(id => !visit.poemSeen.includes(id));
  visit.poemSeen.push(...poemFresh);
  cancelInputs();
  if (locked()) document.exitPointerLock();
  sound.visibility(true);
  lastFrame = performance.now();
  save();
  refresh();
}
function poemSpeak(text: string) {
  if (sound.muted || !window.speechSynthesis) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'es-ES';
    utterance.rate = .82;
    const voice = window.speechSynthesis.getVoices().find(v => v.lang.toLowerCase().startsWith('es'));
    // Do not mispronounce the original using an unrelated locale.
    if (!voice) return;
    utterance.voice = voice;
    window.speechSynthesis.speak(utterance);
  } catch {}
}
function poemAction(name: string, value?: string) {
  if (!poemOpen) return;
  const earned = earnedFragments(visit.memories);
  if (name === 'poem-pick') {
    const f = fragment(value);
    if (!f || !earned.includes(f.id) || visit.poemPlaced.includes(f.id)) return;
    poemSelected = poemSelected === f.id ? null : f.id;
    poemTarget = null;
    poemFeedback = '';
  } else if (name === 'poem-cancel') {
    poemSelected = poemTarget = null;
    poemFeedback = '';
  } else if (name === 'poem-hint') {
    poemHelp = !poemHelp;
    poemFeedback = poemHelp ? tr('Compare the ending sound groups: IDA, EN, ENTE, OR.', 'Ihambing ang mga tunog: IDA, EN, ENTE, OR.') : '';
  } else if (name === 'poem-hear') {
    const a = fragment(poemSelected ?? undefined), b = fragment(poemTarget ?? undefined);
    if (a && b) poemSpeak(b.anchor + '. ' + a.ending);
    return;
  } else if (name === 'poem-place' || name === 'poem-drop') {
    const [dropped, destination] = name === 'poem-drop' ? (value ?? '').split(':') : [poemSelected ?? '', value];
    const a = fragment(dropped), b = fragment(destination);
    if (!b || visit.poemPlaced.includes(b.id)) return;
    if (!a || !earned.includes(a.id) || visit.poemPlaced.includes(a.id)) {
      poemFeedback = tr('Lift a strip from Talaang Aklat first.', 'Pumili muna ng papel sa Talaang Aklat.');
    } else if (a.id !== b.id) {
      poemSelected = a.id;
      poemTarget = b.id;
      const count = poemAttempts[a.id] = (poemAttempts[a.id] ?? 0) + 1;
      poemFeedback = tr('Try another place: ', 'Subukan ang ibang puwang: ') + b.anchor + ' … ' + a.ending + '.';
      if (count >= 2) {
        poemHelp = true;
        poemFeedback += ' ' + b.rhyme + ' / ' + a.rhyme + '.';
      }
      if (count >= 3) poemFeedback += tr(' Look for the line that rhymes with ', ' Hanapin ang taludtod na katugma ng ') + a.anchor + '.';
      poemSpeak(b.anchor + '. ' + a.ending);
    } else {
      visit.poemPlaced.push(a.id);
      poemFresh = poemFresh.filter(id => id !== a.id);
      poemSelected = poemTarget = null;
      poemFeedback = poemReady() ? tr('The manuscript is ready. Return to the desk and write the last line.', 'Handa na ang manuskrito. Bumalik sa mesa at isulat ang huling taludtod.') :
        tr('The ink settles into the page. ', 'Naisulat na ang tinta. ') + b.anchor + ' … ' + a.ending + '.';
      poemSpeak(verses.find(v => v.n === b.stanza)!.lines[b.line] + ' ' + a.text);
      updateArt();
      save();
    }
  } else return;
  refresh();
}
function action(name: string, value?: string) {
  if (name.startsWith('poem-')) {
    if (name === 'poem-open') openPoem();
    else poemAction(name, value);
    return;
  }
  if (name === 'start-over') {
    if (!paused) return;
    if (!window.confirm(tr(
      'Clear your saved story progress and start over? This cannot be undone. Your settings will be kept.',
      'Burahin ang na-save na progreso ng kuwento at magsimula muli? Hindi ito mababawi. Mananatili ang iyong mga setting.'
    ))) return;
    try {
      localStorage.removeItem(saveKey);
    } catch {
      window.alert(tr(
        'Could not clear saved progress. Check your browser storage permissions and try again.',
        'Hindi mabura ang progreso. Suriin ang pahintulot sa storage ng browser at subukang muli.'
      ));
      return;
    }
    // Reload instead of resetting selected fields: discard all transient
    // scene, transition, input and audio state from an interrupted visit.
    window.location.reload();
    return;
  }
  if (name === 'notebook-toggle') {
    escapeSkip.cancel();
    if (notebookOpen) {
      notebookOpen = false;
      closePoem();
      sound.visibility(paused || document.hidden);
      lastFrame = performance.now();
      refresh();
      return;
    }
    if (!ready || paused || !['HubExploration', 'MemoryDiorama'].includes(state) || motion || berlinEchoElapsed !== null) return;
    const useRecentMemory = state === 'MemoryDiorama' ||
      (visit.step === 0 && visit.memories[current].visited);
    notebookSection = useRecentMemory ? (current === 0 ? 'berlin' : 'hongKong') : 'fort';
    notebookOpen = true;
    cancelInputs();
    if (locked()) document.exitPointerLock();
    sound.visibility(true);
    lastFrame = performance.now();
    refresh();
    return;
  }
  if (name === 'notebook-section') {
    if (notebookOpen && (value === 'berlin' || value === 'hongKong' || value === 'fort')) {
      notebookSection = value;
      refresh();
    }
    return;
  }
  if (notebookOpen) return;
  if (name === 'new-game') {
    if (state !== 'TitleScreen' || paused || !ready) return;
    if (saved && !window.confirm(tr(
      'Start a new game? Your existing story progress will be replaced. Your settings will be kept.',
      'Magsimula ng bagong laro? Papalitan ang naunang progreso. Mananatili ang iyong mga setting.'
    ))) return;
    saved = null;
    visit = fresh();
    updateArt(true);
    begin(true);
    return;
  }
  if (name === 'settings') {
    if (state === 'TitleScreen' && !paused) action('pause');
    return;
  }
  if (state === 'TitleScreen') sound.prime();
  else if (!paused && name !== 'speed') sound.unlock();
  if (name === 'pause') {
    escapeSkip.cancel();
    paused = !paused;
    cancelInputs();
    if (paused && locked()) document.exitPointerLock();
    sound.visibility(paused || document.hidden);
    lastFrame = performance.now();
    refresh();
    return;
  }
  if (name === 'holdTime') {
    const n = Number(value);
    if ([0.5, 0.8, 1.2].includes(n)) {
      holdSeconds = n;
      savePrefs();
      refresh();
    }
    return;
  }
  if (name === 'lang') {
    lang = lang === 'en' ? 'tl' : 'en';
    if (currentCue) {
      const pending = [currentCue, ...queue];
      silence();
      say(...pending);
    }
    if (ready && visit.record) updateArt();
    savePrefs();
    refresh();
    return;
  }
  if (name === 'captions' || name === 'mute') {
    if (name === 'captions') captions = !captions;
    else sound.setMuted(!sound.muted);
    savePrefs();
    refresh();
    return;
  }
  if (name === 'speed') {
    const n = Number(value);
    if (Number.isFinite(n)) {
      speed = T.MathUtils.clamp(n, 0.45, 1.55);
      if (ready) rig.sensitivity = speed;
      savePrefs();
    }
    return;
  }
  if (name === 'mode') {
    if (!canChangeMode()) return;
    cancelInputs();
    standing = !standing;
    rig.resetPan();
    if (standing) {
      lockDenied = false;
      rig.standFromCamera(stage.room);
      if (!paused) lock();
    } else if (locked()) document.exitPointerLock();
    refresh();
    return;
  }
  if (name === 'guidance') {
    if (!['HubExploration', 'MemoryDiorama'].includes(state)) return;
    if (paused) action('pause');
    helpUntil = time + 6;
    refresh();
    return;
  }
  if (name === 'listen') {
    if (!currentCue && lastCue && heard(lastCue)) {
      if (paused) action('pause');
      say(lastCue);
    }
    return;
  }
  if (paused) return;
  if (name === 'begin' && saved) {
    begin(true);
    return;
  }
  if (!ready) return;
  if (name === 'lock') lock();
  else if (name === 'lower' && evidence) lowerEvidence();
  else if (name === 'wide' && studyingStove) {
    studyingStove = false;
    cancelInputs();
    refresh();
  }
}
function track(e: PointerEvent) {
  rig.hasMouse = true;
  rig.mouse.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
}
function startHold(key: string | null, method: Held['method'], code = '', pointerId = -1, proxy = false) {
  if (paused || notebookOpen || !key || held || speakingFirst() || !active.some((a) => a.key === key)) return;
  if (state === 'MemoryDiorama' && entryReady) return;
  if (state === 'MemoryDiorama' && /^(hesitate|commit|burn)/.test(key) && !heard(memoryCue(4))) {
    once(memoryCue(4));
    return;
  }
  idle = 0;
  held = { key, since: time, method, code, pointer: pointerId, proxy };
}
function controls() {
  document.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || !e.isPrimary) return;
    const el = e.target as HTMLElement;
    const marker = el.closest<HTMLElement>('[data-marker]');
    const proxy = el.closest<HTMLElement>('[data-hold]');
    if ((!marker && !proxy && el !== canvas) || paused || notebookOpen) return;
    if (state === 'TitleScreen') sound.prime();
    else sound.unlock();
    keyboardKey = null;
    if (!locked()) track(e);
    if (
      foot() &&
      !locked() &&
      !lockDenied &&
      !marker &&
      !proxy &&
      e.pointerType === 'mouse' &&
      typeof canvas.requestPointerLock === 'function'
    ) {
      lock();
      return;
    }
    updateTargets();
    pointerStart = { x: e.clientX, y: e.clientY, id: e.pointerId };
    dragged = false;
    startHold(
      proxy?.dataset.hold ?? marker?.dataset.marker ?? underPointer(),
      'pointer',
      '',
      e.pointerId,
      !!proxy
    );
    if (el === canvas && !locked()) canvas.setPointerCapture(e.pointerId);
  });
  document.addEventListener('pointermove', (e) => {
    if (!e.isPrimary || locked() || notebookOpen) return;
    track(e);
    if (
      evidence &&
      !paused &&
      !speakingFirst() &&
      !e.buttons &&
      e.target === canvas &&
      rig.mouse.distanceToSquared(evidencePointer) > 0.12
    ) {
      ray.setFromCamera(rig.mouse, stage.camera);
      if (!ray.intersectObject(evidence.target.object, true).length) lowerEvidence();
    }
    keyboardKey = null;
    if (!pointerStart || pointerStart.id !== e.pointerId) return;
    if (Math.hypot(e.clientX - pointerStart.x, e.clientY - pointerStart.y) > 7) {
      dragged = true;
      cancelHold();
    }
    if (
      dragged &&
      !paused &&
      (state === 'HubExploration' ||
        state === 'MemoryDiorama' ||
        (state === 'FamilyVisit' && visit.step === 5)) &&
      !evidence &&
      !motion
    ) {
      rig.dragging = true;
      rig.look(e.movementX, e.movementY, foot());
    }
  });
  // Locked mouse movement only enters through this listener. Ignore the warp
  // generated by desktop Chrome when it first takes ownership of the cursor.
  document.addEventListener('mousemove', (e) => {
    if (!locked() || !foot()) return;
    if (ignoreLockMotion) {
      ignoreLockMotion = false;
      return;
    }
    rig.look(e.movementX, e.movementY, true);
  });
  document.addEventListener('pointerup', (e) => {
    if (e.button !== 0 || !e.isPrimary) return;
    if (state === 'TitleScreen') sound.prime();
    if (held?.method === 'pointer' && held.pointer === e.pointerId) {
      if (state !== 'TitleScreen' && !dragged)
        sound.play(/stove|Lid|hollow|lamp|bell/i.test(held.key) ? 'stove' : 'paper', 0.18);
      cancelHold();
    }
    if (pointerStart?.id === e.pointerId) {
      pointerStart = null;
      dragged = false;
      rig.dragging = false;
    }
    if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
  });
  document.addEventListener('pointercancel', cancelInputs);
  document.addEventListener('pointerlockchange', () => {
    locking = false;
    ignoreLockMotion = locked();
    cancelInputs();
    refresh();
  });
  document.addEventListener('pointerlockerror', () => {
    locking = false;
    lockDenied = true;
    refresh();
  });
  document.addEventListener('pointerout', (e) => {
    if (!e.relatedTarget && !locked()) {
      rig.hasMouse = false;
      cancelHold();
    }
  });
  document.addEventListener('focusin', (e) => {
    const el = e.target as HTMLElement;
    keyboardKey = el.dataset.marker ?? null;
  });
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (notebookOpen) {
      if (poemOpen && e.code === 'Escape' && poemSelected && !e.repeat) { poemAction('poem-cancel'); e.preventDefault(); return; }
      if (!e.repeat && (e.code === 'KeyF' || e.code === 'Escape')) {
        action('notebook-toggle');
        e.preventDefault();
      } else if (!e.repeat && e.code === 'KeyP') {
        action('notebook-toggle');
        action('pause');
        e.preventDefault();
      }
      return;
    }
    if (e.code === 'KeyF' && !e.repeat &&
        !(e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement)) {
      action('notebook-toggle');
      e.preventDefault();
      return;
    }
    if (paused && e.code === 'Escape') {
      if (!e.repeat) action('pause');
      e.preventDefault();
      return;
    }
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
    if (e.code === 'KeyP') {
      if (!e.repeat) action('pause');
      e.preventDefault();
      return;
    }
    if (paused) return;
    if (e.code === 'Escape' && canSkipDialogue()) {
      if (!e.repeat) escapeSkip.press(performance.now());
      e.preventDefault();
      return;
    }
    if (state === 'TitleScreen') sound.prime();
    if (['KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code) && foot()) {
      e.preventDefault();
      rig.keys.add(e.code);
      return;
    }
    if (e.repeat) return;
    if (evidence && !speakingFirst() && e.code.startsWith('Arrow')) {
      lowerEvidence();
      updateTargets();
    }
    if (e.code === 'KeyL') action('lang');
    else if (e.code === 'KeyM') action('mute');
    else if (e.code === 'KeyC') action('captions');
    else if (e.code === 'KeyG') action('mode');
    else if (e.code === 'KeyH') action('guidance');
    else if (e.code === 'KeyR') action('listen');
    else if (e.code === 'Escape') escapeTap();
    else if (
      ['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown'].includes(e.code) &&
      !locked() &&
      markers.length
    ) {
      e.preventDefault();
      cancelHold();
      const step = ['ArrowLeft', 'ArrowUp'].includes(e.code) ? -1 : 1;
      const index = markers.findIndex((m) => m.key === keyboardKey);
      const next =
        index < 0 ? (step > 0 ? 0 : markers.length - 1) : (index + step + markers.length) % markers.length;
      keyboardKey = markers[next].key;
      document
        .querySelector<HTMLButtonElement>('[data-marker="' + keyboardKey + '"]')
        ?.focus({ preventScroll: true });
    } else if (['Space', 'KeyE', 'Enter'].includes(e.code) && (active.length || held)) {
      const button = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
      const proxy = button?.dataset.hold;
      if (button && !proxy && !button.dataset.marker && e.code !== 'KeyE') return;
      updateTargets();
      const key =
        proxy ??
        keyboardKey ??
        (locked() ? underPointer() : focusKey);
      if (key) {
        e.preventDefault();
        startHold(key, 'keyboard', e.code, -1, !!proxy || state === 'TitleScreen');
      }
    }
  });
  window.addEventListener('keyup', (e) => {
    rig.keys.delete(e.code);
    if (e.code === 'Escape' && escapeSkip.active) {
      const result = escapeSkip.release(performance.now());
      if (result === 'skip' && canSkipDialogue()) skipDialogue();
      else if (result === 'tap') escapeTap();
      e.preventDefault();
    }
    if (held?.method === 'keyboard' && held.code === e.code) cancelHold();
  });
  window.addEventListener('blur', () => {
    escapeSkip.cancel();
    cancelInputs();
  });
  document.addEventListener('visibilitychange', () => {
    escapeSkip.cancel();
    cancelInputs();
    lastFrame = performance.now();
    if (document.hidden) window.speechSynthesis?.cancel();
    sound.visibility(document.hidden || paused || notebookOpen);
  });
  window.addEventListener('resize', () => stage.resize());
}
function animate(now: number) {
  // In the lightweight preview, skip expensive scene, marker and render work
  // between frames. Gameplay still advances using actual elapsed seconds.
  if (!document.hidden && !previewCadence.shouldFrame(now, (paused || notebookOpen) ? quality.pausedFps : quality.fps)) {
    requestAnimationFrame(animate);
    return;
  }
  const real = Math.max(0, (now - lastFrame) / 1000);
  lastFrame = now;
  if (!document.hidden) {
    let dt = frozen || paused || notebookOpen ? 0 : Math.min(real, 0.25);
    if (freeze && state === freeze.state && age + dt >= freeze.age) {
      dt = Math.max(0, freeze.age - age);
      freeze = null;
      frozen = true;
    }
    if (real > 0 && real < 1 && !frozen) {
      frameTimes.push(real);
      if (frameTimes.length > 120) frameTimes.shift();
    }
    lastStep = dt;
    time += dt;
    age += dt;
    idle += dt;
    tick(dt);
    if (canSkipDialogue() && escapeSkip.consume(now)) skipDialogue();
    ui.skipIndicator(canSkipDialogue(), escapeSkip.progress(now), lang);
    if (state !== 'TitleScreen' && !paused && !notebookOpen) sound.tick();
    document.documentElement.style.setProperty(
      '--hold-fill',
      held ? Math.min(1, (time - held.since) / holdSeconds) * 100 + '%' : '0%'
    );
    stage.draw(time, reducedMotion.matches);
  }
  requestAnimationFrame(animate);
}
function diagnostics() {
  const snapshot = () => ({
    state,
    age,
    time,
    frameStep: lastStep,
    room: stage.room,
    current,
    visit: structuredClone(visit),
    lang,
    captions,
    muted: sound.muted,
    locked: locked(),
    standing,
    speed,
    focus: focusKey,
    held: held?.key,
    markers,
    matchProgress: stage.matchProgress,
    matchMix: stage.matchMix,
    matchAdjusted: stage.matchAdjusted,
    motion,
    evidence: !!evidence,
    cue: currentCue,
    paused,
    notebookOpen,
    notebookSection,
    poemOpen,
    poemEarned: earnedFragments(visit.memories),
    holdSeconds,
    firstArrival,
    entryReady,
    speakingFirst: speakingFirst(),
    canSkipDialogue: canSkipDialogue(),
    escapeProgress: escapeSkip.progress(performance.now()),
    autoReturn,
    finalRest,
    arrivalWait,
    quietFor,
    queued: [...queue],
    berlinEchoBeat: currentBerlinBeat(),
    berlinEchoElapsed,
    voice: sound.voiceStatus,
    audio: sound.status,
    audioEvents: { ...sound.events },
    frozen,
    position: stage.camera.position.toArray(),
    camera: stage.camera.quaternion.toArray(),
    fov: stage.camera.fov,
    walk: rig.walk.toArray(),
    draw: { ...stage.renderer.info.render },
    memory: { ...stage.renderer.info.memory },
    pixelRatio: stage.renderer.getPixelRatio(),
    quality: quality.name,
    renderSize: [canvas.width, canvas.height],
    fps:
      frameTimes.length /
      Math.max(
        0.001,
        frameTimes.reduce((a, b) => a + b, 0)
      ),
    aims: active.map((a) => {
      projection.copy(a.center).project(stage.camera);
      return {
        key: a.key,
        x: ((projection.x + 1) * innerWidth) / 2,
        y: ((1 - projection.y) * innerHeight) / 2,
      };
    }),
  });
  Object.assign(window, {
    __salinlahi: {
      snapshot,
      freezeAt(s: State, at: number) {
        freeze = { state: s, age: at };
      },
      resume() {
        freeze = null;
        frozen = false;
        lastFrame = performance.now();
      },
    },
  });
  Object.defineProperty(window, '__THREE_GAME_DIAGNOSTICS__', {
    configurable: true,
    get: () => ({ state, renderer: { ...stage.renderer.info.render, ...stage.renderer.info.memory } }),
  });
}
async function boot() {
  refresh();
  await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
  try {
    await document.fonts.load('32px "Manuscript Hand"');
    sound.prepare();
    stage = new Stage(canvas, quality);
    rig = new CameraRig(stage.camera, stage.world, () => sound.play('step'));
    rig.sensitivity = speed;
    stage.world.setFort(0, false, !!saved, -1);
    stage.world.tick(3);
    rig.update('title', 0, 0, null, true);
    await stage.warmup();
    setupTargets();
    ready = true;
    controls();
    refresh();
    if (new URLSearchParams(location.search).has('qa')) diagnostics();
    if (pendingBegin) begin();
    lastFrame = performance.now();
    requestAnimationFrame(animate);
  } catch (error) {
    console.error(error);
    const alert = document.createElement('p');
    alert.className = 'room-error';
    alert.setAttribute('role', 'alert');
    alert.textContent =
      'The 3D room could not open. Enable WebGL 2 or hardware acceleration and reload. / Hindi mabuksan ang silid. Paganahin ang WebGL 2 at i-reload ang pahina.';
    document.body.append(alert);
  }
}
const started = boot();
if (new URLSearchParams(location.search).has('qa')) {
  Object.assign(window, {
    __THREE_GAME_TEST_HOOKS__: {
      async setState(s: string) {
        await started;
        if (!ready) throw Error('Room failed to load');
        if (s === 'HubExploration' && state === 'TitleScreen') begin();
        if (s !== state) throw Error('Reach the scene through its objects');
        return { state: s };
      },
      setPausedForScreenshot(value: boolean) {
        frozen = value;
        lastFrame = performance.now();
      },
      // Opt-in QA only. Drive the exact same in-game target action without
      // relying on a 3D camera angle in headless software rendering.
      applyTarget(key: string) {
        if (!ready) throw Error('Room failed to load');
        const target = targets.get(key);
        if (!target || !candidates().includes(target) || speakingFirst())
          throw Error('Target is not actionable: ' + key);
        apply(target);
      },
    },
  });
}
