import './style.css';
import './berlin-echo.css';
import { berlinEchoCopy, type BerlinEchoBeat } from './berlin-echo';
import './hold-skip.css';
import { fort, memories, read, type Language } from './history';
import { cards } from './dialogue';
import { poemSpread, type PoemView } from './poem';
import { notebookHud, notebookSpread, type NotebookSection, type NotebookProgress } from './notebook';

export type Marker = {
  key: string;
  x: number;
  y: number;
  label: string;
  detail: string;
  subtle: boolean;
  pulse: boolean;
};

export type View = {
  state: string;
  lang: Language;
  muted: boolean;
  captions: boolean;
  hasSave: boolean;
  standing: boolean;
  walkingMode: boolean;
  canChangeMode: boolean;
  canReplay: boolean;
  showLocation: boolean;
  studyingStove: boolean;
  locked: boolean;
  speed: number;
  place: string;
  heading: string;
  objective: string;
  hint: string;
  evidenceTitle: string;
  evidenceText: string;
  evidenceSource: string;
  page: number;
  paused: boolean;
  holdSeconds: number;
  notebookReady: boolean;
  notebookOpen: boolean;
  notebookSection: NotebookSection;
  notebookProgress: NotebookProgress;
  poem?: PoemView;
  ready: boolean;
};

const paths = {
  sound: '<path d="M4 9h4l5-4v14l-5-4H4zM16 8a6 6 0 0 1 0 8m2.5-10.5a9 9 0 0 1 0 13"/>',
  silent: '<path d="M4 9h4l5-4v14l-5-4H4zM17 9l5 6m0-6-5 6"/>',
  captions:
    '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M10.2 10a2.5 2.5 0 1 0 0 4m7.1-4a2.5 2.5 0 1 0 0 4"/>',
  arrow: '<path d="M3 12h17m-6-6 6 6-6 6"/>',
  clock: '<circle cx="12" cy="12" r="8.2"/><path d="M12 7v5l3 2"/>',
  feather:
    '<path d="M3 21c4-6 7-10 15-15M6.8 15.7C5.2 8.8 11.5 3.2 21 2c-.6 2.7-1.5 5.1-2.8 7l-4.3.7 2.6 1.1c-2 2.7-5.3 4.5-9.7 4.9Z"/>',
  paper: '<path d="M5 2.5h9L19 8v13.5H5zM14 3v5h5M8.3 12h7.5m-7.5 3h6"/>',
  book: '<path d="M2 5c3.6-.9 7.5-.4 10 1.6C14.5 4.6 18.4 4.1 22 5v14c-3.6-.9-7.5-.4-10 1.6C9.5 18.6 5.6 18.1 2 19zm10 1.6v14"/>',
  eye: '<path d="M1.5 12s4.1-6 10.5-6 10.5 6 10.5 6-4.1 6-10.5 6S1.5 12 1.5 12Z"/><circle cx="12" cy="12" r="2.5"/>',
  mouse: '<rect x="5.5" y="2.2" width="13" height="19.6" rx="6.5"/><path d="M12 4.7V9"/>',
  replay: '<path d="M5 8a8 8 0 1 1-1 7M5 3v5h5"/>',
  link: '<path d="M5 19 18 6M7 6h11v11"/>',
};

function icon(name: keyof typeof paths, className = '') {
  return `<svg class="icon ${className}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;
}

// A bookplate fleuron with eight principal rays, alluding to the Philippine sun.
function sun() {
  const rays = Array.from(
    { length: 8 },
    (_, i) =>
      `<g transform="rotate(${i * 45} 22 22)"><path d="M22 1v9m-2.55-4.6.85 4.1m4.25-4.1-.85 4.1"/></g>`
  ).join('');
  return `<svg class="archive-sun" viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-linecap="round" aria-hidden="true">${rays}<circle cx="22" cy="22" r="9.6"/><circle cx="22" cy="22" r="7.3" stroke-width=".65"/><path d="m22 16 1.15 4.75L28 22l-4.85 1.25L22 28l-1.15-4.75L16 22l4.85-1.25z" fill="currentColor" stroke="none"/></svg>`;
}

function esc(value: string) {
  return value.replace(
    /[&<>"']/g,
    (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!
  );
}

function primary(action: string, label: string, glyph: keyof typeof paths = 'arrow') {
  return `<button type="button" class="primary-action" data-action="${action}" id="${action}"><span>${esc(label)}</span>${icon(glyph)}</button>`;
}

function passage(value: string) {
  return esc(value).replace(/\n/g, '<br>');
}

function paperGrain() {
  const c = document.createElement('canvas');
  c.width = c.height = 112;
  const ctx = c.getContext('2d')!;
  const tile = ctx.createImageData(c.width, c.height);
  let seed = 1896;
  for (let i = 0; i < tile.data.length; i += 4) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    const gray = seed >>> 24;
    tile.data[i] = tile.data[i + 1] = tile.data[i + 2] = gray;
    tile.data[i + 3] = 26;
  }
  ctx.putImageData(tile, 0, 0);
  return `url(${c.toDataURL()})`;
}

type Action = (name: string, value?: string) => void;

function holdButton(key: string, label: string) {
  return `<button type="button" class="hold-word" data-hold="${key}" aria-label="${esc(label)}">${esc(label)}</button>`;
}
function title(v: View) {
  const en = v.lang === 'en';
  return `<section class="main-menu" aria-labelledby="game-title">
    <div class="menu-masthead">${sun()}<span>CHOCO MALLOW PIE <i></i> ${en ? 'PRESENTS' : 'INIHARAP'}</span></div>
    <div class="menu-content">
      <div class="menu-kicker"><span></span>${en ? 'An interactive historical experience' : 'Isang interaktibong karanasang pangkasaysayan'}</div>
      <h1 id="game-title">Salinlahi<span>Ang Unang Pilipino</span></h1>
      <div class="menu-divider" aria-hidden="true"><i></i><b></b><i></i></div>
      <p class="menu-intro">${en ? 'Enter the last afternoon of José Rizal. Discover the memories, choices and words that live on.' : 'Pasukin ang huling hapon ni José Rizal. Tuklasin ang mga alaala, pasya at salitang nananatili.'}</p>
      <nav class="menu-actions" aria-label="${en ? 'Main menu' : 'Pangunahing menu'}">
        <button type="button" class="menu-choice menu-new" id="new-game" data-action="new-game" ${v.ready ? '' : 'disabled'}><span class="menu-index">01</span><span class="menu-label"><strong>${en ? 'New Game' : 'Bagong Laro'}</strong><small>${en ? 'Begin the afternoon' : 'Simulan ang hapon'}</small></span>${icon('arrow')}</button>
        <button type="button" class="menu-choice" id="begin" data-action="begin" ${v.ready && v.hasSave ? '' : 'disabled'}><span class="menu-index">02</span><span class="menu-label"><strong>${en ? 'Continue' : 'Magpatuloy'}</strong><small>${v.hasSave ? (en ? 'Resume your saved visit' : 'Ituloy ang na-save na pagdalaw') : (en ? 'No saved visit' : 'Walang na-save na pagdalaw')}</small></span>${icon('arrow')}</button>
        <button type="button" class="menu-choice" id="menu-settings" data-action="settings"><span class="menu-index">03</span><span class="menu-label"><strong>${en ? 'Settings' : 'Mga Setting'}</strong><small>${en ? 'Language, audio & controls' : 'Wika, tunog at mga kontrol'}</small></span>${icon('arrow')}</button>
      </nav>
      ${!v.ready ? `<p class="menu-loading" role="status"><i></i>${en ? 'Preparing the experience…' : 'Inihahanda ang karanasan…'}</p>` : ''}
    </div>
    <footer class="menu-footer"><div><span>${en ? 'LIFE AND WORKS OF RIZAL' : 'BUHAY AT MGA AKDA NI RIZAL'}</span><small>${en ? 'A historical reconstruction' : 'Isang rekonstruksiyong pangkasaysayan'}</small></div><span class="menu-folio">1896</span></footer>
    <div class="menu-scene-caption"><span class="menu-scene-rule"></span><div><small>${en ? 'THE LAST AFTERNOON' : 'ANG HULING HAPON'}</small><strong>Fort Santiago</strong><span>${en ? 'Manila · 29 December 1896' : 'Maynila · 29 Disyembre 1896'}</span></div></div>
  </section>`;
}
const recordCards = [cards.T15, cards.T16, cards.T17, cards.T18, cards.T19, cards.T20, cards.T21, cards.T22];
const recordSources = [
  [['National Museum of the Philippines', memories[0].source]],
  [['Epistolario Rizalino, III, pp. 346–348', memories[1].source]],
  [['21 June 1892 · Ambeth Ocampo', 'https://ambethocampo.com/21-june-1892/']],
  [
    ['Intramuros Administration', fort.source],
    ['National Parks Development Committee', fort.visitSource],
  ],
  [
    ['Intramuros Administration', fort.source],
    ['National Parks Development Committee', fort.visitSource],
  ],
  [
    ['National Parks Development Committee', fort.visitSource],
    ['Mi último adiós', 'https://www.gutenberg.org/ebooks/18600'],
  ],
  [],
  [],
];
export function recordText(page: number, lang: Language) {
  const text = read(recordCards[page], lang);
  const end = text.indexOf('. '),
    rest = text.slice(end + 2);
  const credit = rest.search(/\s(?:Sources?|Mga sanggunian|Sanggunian):/i);
  return {
    title: text.slice(0, end + 1),
    body: credit < 0 ? rest : rest.slice(0, credit),
    source: credit < 0 ? '' : rest.slice(credit).trim(),
  };
}
function summary(v: View) {
  const en = v.lang === 'en',
    text = recordText(v.page, v.lang);
  return `<article class="record-folio" aria-labelledby="folio-title" aria-live="polite"><div class="folio-line"><span>${esc(read(cards.T14, v.lang))}</span><i></i><span>${v.page + 1} / 8</span></div>
    <h1 id="folio-title">${esc(text.title)}</h1><p>${esc(text.body)}</p>
    ${recordSources[v.page].length ? `<div class="folio-sources">${recordSources[v.page].map(([label, url]) => `<a href="${esc(url)}" target="_blank" rel="noreferrer">${esc(label)} ${icon('link')}</a>`).join('')}</div>` : ''}
    <nav aria-label="${en ? 'Notebook' : 'Kuwaderno'}">${v.page > 0 ? holdButton('bookLeft', en ? '↶ Left page' : '↶ Kaliwang pahina') : '<i></i>'}
    ${holdButton('bookClose', en ? 'Cover' : 'Pabalat')}${v.page < 7 ? holdButton('bookRight', en ? 'Right page ↷' : 'Kanang pahina ↷') : '<i></i>'}</nav>
    </article>`;
}
function pauseMenu(v: View) {
  const en = v.lang === 'en';
  const titleScreen = v.state === 'TitleScreen';
  return `<section class="pause-shade"><div role="dialog" aria-modal="true" aria-labelledby="pause-title" class="pause-page">
    <div class="settings-heading"><span>${en ? 'SALINLAHI / PREFERENCES' : 'SALINLAHI / MGA KAGUSTUHAN'}</span><h1 id="pause-title">${en ? 'Settings' : 'Mga Setting'}</h1><p>${en ? 'Make the experience your own.' : 'Iangkop ang karanasan sa iyong kagustuhan.'}</p></div>
    <div class="settings-group"><h2>${en ? 'Experience' : 'Karanasan'}</h2>
      <div class="setting-row"><span>${en ? 'Language' : 'Wika'}</span><button type="button" class="setting-toggle" data-action="lang" aria-label="${en ? 'Switch to Filipino' : 'Lumipat sa Ingles'}">${en ? 'English' : 'Filipino'}</button></div>
      <div class="setting-row"><span>${en ? 'Sound' : 'Tunog'}</span><button type="button" class="setting-toggle" data-action="mute" aria-pressed="${!v.muted}">${v.muted ? (en ? 'Off' : 'Patay') : (en ? 'On' : 'Bukas')}</button></div>
      <div class="setting-row"><span>${en ? 'Subtitles' : 'Mga subtitle'}</span><button type="button" class="setting-toggle" data-action="captions" aria-pressed="${v.captions}">${v.captions ? (en ? 'On' : 'Bukas') : (en ? 'Off' : 'Patay')}</button></div>
    </div>
    <div class="settings-group"><h2>${en ? 'Controls' : 'Mga kontrol'}</h2>
      <label>${en ? 'Hold duration' : 'Tagal ng pagdiin'} <select id="hold-duration">${[0.5, 0.8, 1.2].map((length) => `<option value="${length}" ${length === v.holdSeconds ? 'selected' : ''}>${length.toFixed(1)} s</option>`).join('')}</select></label>
      <label>${en ? 'Look speed' : 'Bilis ng lingon'} <input id="look-speed" type="range" min="0.45" max="1.55" step=".05" value="${v.speed}"></label>
      ${v.canChangeMode ? `<div class="setting-row"><span>${en ? 'Perspective' : 'Pananaw'}</span><button type="button" class="setting-toggle" data-action="mode">${v.walkingMode ? (en ? 'Standing' : 'Nakatayo') : (en ? 'Seated' : 'Nakaupo')}</button></div>` : ''}
      <p class="settings-keyguide">${en ? 'WASD · Move / Mouse · Look / Hold E or left mouse · Act / F · Journal / G · Stand or sit / H · Guidance / R · Replay / Hold Esc · Skip speech / P · Pause' : 'WASD · Galaw / Mouse · Tingin / Diinan ang E o kaliwang mouse · Kumilos / F · Talaan / G · Tayo o upo / H · Gabay / R · Ulitin / Diinan ang Esc · Laktawan / P · Hinto'}</p>
      ${v.canChangeMode ? `<button class="setting-link" type="button" data-action="guidance">${en ? 'Show current objective' : 'Ipakita ang layunin'}</button>` : ''}
      ${v.canReplay ? `<button class="setting-link" type="button" data-action="listen">${en ? 'Replay last voice line' : 'Pakinggan muli ang huling sinabi'}</button>` : ''}
    </div>
    <div class="settings-group settings-save"><h2>${en ? 'Saved progress' : 'Na-save na progreso'}</h2><p>${en ? 'Your preferences are kept when you restart.' : 'Mananatili ang iyong mga setting kapag nagsimula muli.'}</p>
    <button type="button" data-action="start-over" class="restart-visit">${en ? 'Clear progress and start over' : 'Burahin ang progreso at magsimula muli'}</button></div>
    <button type="button" data-action="pause" id="resume-pause">${titleScreen ? (en ? 'Back to main menu' : 'Bumalik sa menu') : (en ? 'Resume' : 'Magpatuloy')} <kbd>Esc</kbd></button></div></section>`;
}
function immersiveView(v: View) {
  const tr = (a: string, b: string) => v.lang === 'en' ? a : b;
  const exploration = v.state === 'HubExploration' || v.state === 'MemoryDiorama';
  const evidence = v.evidenceTitle
    ? `<aside class="evidence-leaf" aria-label="${tr('Object in hand', 'Bagay na hawak')}"><small>${esc(v.evidenceSource)}</small><h2>${esc(v.evidenceTitle)}</h2><p>${esc(v.evidenceText)}</p><button class="quiet-action" data-action="lower">${tr('Lower it', 'Ibaba')}${icon('arrow')}</button></aside>`
    : '';
  const navigation = v.studyingStove && !v.evidenceTitle
    ? `<button class="quiet-action contextual-action" data-action="wide">${icon('replay')}${tr('Back to the desk', 'Balik sa mesa')}</button>`
    : v.notebookReady && v.state === 'HubExploration'
      ? `<div class="contextual-action">${holdButton('notebook', read(cards.T14, v.lang))}</div>`
      : '';
  return `<section class="chapter-view immersive-view" aria-label="${esc(v.heading)}">
    ${exploration ? `<div class="location-tag" ${v.showLocation ? '' : 'hidden'}><span></span><p>${passage(v.place)}</p></div>` : ''}
    ${v.standing ? `<div id="reticle" aria-hidden="true"><b></b></div>${v.locked ? '' : `<button class="capture-look" data-action="lock">${tr('Click to look', 'I-click para lumingon')}</button>`}` : ''}
    ${evidence}${navigation}
    <div class="subtitle-dock"><div id="subtitle" aria-live="polite" aria-atomic="true" hidden><small></small><span></span></div></div>
    <p class="idle-hint" role="status" hidden></p></section>`;
}
export class GameUI {
  private root: HTMLElement;
  private view: HTMLElement;
  private header: HTMLElement;
  private layer: HTMLElement;
  private tip: HTMLElement;
  private hud: HTMLElement;
  private notebook: HTMLElement;
  private skipRoot: HTMLElement;
  private echoRoot: HTMLElement;
  private echoKey = '';
  private hudKey = '';
  private notebookWasOpen = false;
  private nodes = new Map<string, HTMLButtonElement>();
  private headerKey = '';

  constructor(root: HTMLElement, action: Action) {
    this.root = root;
    root.classList.add('game-interface');
    root.style.setProperty('--print-grain', paperGrain());
    root.innerHTML =
      '<div id="game-view"></div><header id="game-header"></header><div id="world-markers"></div><div id="marker-tip" role="tooltip" hidden><strong></strong><small></small></div><aside id="journal-hud"></aside><div id="journal-overlay"></div><aside id="dialogue-skip" hidden aria-label="Skip dialogue"><kbd>Esc</kbd><span></span><i aria-hidden="true"></i></aside><aside id="berlin-echo" role="status" aria-live="polite" aria-atomic="true" hidden></aside>';
    this.view = root.querySelector('#game-view')!;
    this.header = root.querySelector('#game-header')!;
    this.layer = root.querySelector('#world-markers')!;
    this.tip = root.querySelector('#marker-tip')!;
    this.hud = root.querySelector('#journal-hud')!;
    this.notebook = root.querySelector('#journal-overlay')!;
    this.skipRoot = root.querySelector('#dialogue-skip')!;
    this.echoRoot = root.querySelector('#berlin-echo')!;
    root.addEventListener('click', (e) => {
      const button = (e.target as Element).closest<HTMLButtonElement>('button[data-action]');
      if (button && !button.disabled) action(button.dataset.action!, button.dataset.value);
    });
    root.addEventListener('dragstart', (e) => {
      const strip = (e.target as Element).closest<HTMLElement>('[data-poem-strip]');
      if (!strip || !e.dataTransfer) return;
      e.dataTransfer.setData('application/x-salinlahi-fragment', strip.dataset.poemStrip!);
      e.dataTransfer.effectAllowed = 'move';
    });
    root.addEventListener('dragover', (e) => {
      if ((e.target as Element).closest('[data-poem-gap]') && e.dataTransfer?.types.includes('application/x-salinlahi-fragment')) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
      }
    });
    root.addEventListener('drop', (e) => {
      const gap = (e.target as Element).closest<HTMLElement>('[data-poem-gap]');
      const id = e.dataTransfer?.getData('application/x-salinlahi-fragment');
      if (gap && id) { e.preventDefault(); action('poem-drop', id + ':' + gap.dataset.poemGap); }
    });
    root.addEventListener('change', (e) => {
      if (e.target instanceof HTMLSelectElement && e.target.id === 'hold-duration')
        action('holdTime', e.target.value);
    });
    root.addEventListener('input', (e) => {
      if (e.target instanceof HTMLInputElement && e.target.id === 'look-speed')
        action('speed', e.target.value);
    });
  }

  render(v: View) {
    const en = v.lang === 'en';
    const tr = (a: string, b: string) => (en ? a : b);
    this.root.dataset.state = v.state;
    this.root.dataset.paused = String(v.paused);
    this.root.dataset.notebookOpen = String(v.notebookOpen);
    const journalAvailable = v.ready && !v.paused &&
      (v.state === 'HubExploration' || v.state === 'MemoryDiorama');
    this.hud.hidden = !journalAvailable;
    if (this.hudKey !== v.lang) {
      this.hud.innerHTML = notebookHud(v.lang);
      this.hudKey = v.lang;
    }
    this.view.inert = v.notebookOpen;
    this.header.inert = v.notebookOpen;
    this.layer.inert = v.notebookOpen;
    this.hud.inert = v.notebookOpen;
    this.root.lang = v.lang === 'tl' ? 'fil' : 'en';
    this.root.dataset.walking = String(v.standing);
    this.root.dataset.locked = String(v.locked);
    const headerKey = [v.state, v.lang, v.locked, v.paused].join('/');
    const focused = document.activeElement as HTMLElement | null;
    const activeId = focused?.id;
    const activeAction = focused?.dataset.action;
    if (this.headerKey !== headerKey) {
      this.headerKey = headerKey;
      const showPause = v.state !== 'TitleScreen' && v.state !== 'MatchTransition' && !v.paused && !v.locked;
      this.header.innerHTML = showPause
        ? `<button id="pause" type="button" class="utility-button immersive-pause" data-action="pause" aria-label="${tr('Settings', 'Mga Setting')} (P)" title="${tr('Settings', 'Mga Setting')} (P)"><span aria-hidden="true">Ⅱ</span></button>`
        : '';
    }
    if (v.paused) this.view.innerHTML = pauseMenu(v);
    else if (v.state === 'TitleScreen') this.view.innerHTML = title(v);
    else if (v.state === 'EducationalSummary') this.view.innerHTML = summary(v);
    else if (v.state === 'MatchTransition') this.view.replaceChildren();
    else this.view.innerHTML = immersiveView(v);
    const justClosedNotebook = this.notebookWasOpen && !v.notebookOpen;
    this.notebookWasOpen = v.notebookOpen;
    if (v.notebookOpen) {
      const oldScroll = this.notebook.querySelector<HTMLElement>('.poem-desk')?.scrollTop ?? 0;
      this.notebook.innerHTML = v.poem ? poemSpread(v.lang, v.poem) : notebookSpread(v.lang, v.notebookSection, v.notebookProgress);
      const desk = this.notebook.querySelector<HTMLElement>('.poem-desk');
      if (desk) desk.scrollTop = oldScroll;
      if (!v.poem && v.state === 'HubExploration' && v.notebookProgress.fort.step === 0) {
        this.notebook.querySelector('.journal-footer')?.insertAdjacentHTML('beforeend',
          '<button type="button" id="journal-poem" class="journal-ink-action" data-action="poem-open">' + tr('Open the poem →', 'Buksan ang tula →') + '</button>');
      }
      const previous = activeId
        ? this.notebook.querySelector<HTMLElement>('#' + CSS.escape(activeId))
        : null;
      (previous ?? this.notebook.querySelector<HTMLElement>('#journal-close'))?.focus({ preventScroll: true });
    } else {
      this.notebook.replaceChildren();
      if (justClosedNotebook) {
        this.hud.querySelector<HTMLElement>('#journal-trigger')?.focus({ preventScroll: true });
      } else if (v.paused) {
        const previous = activeId ? this.view.querySelector<HTMLElement>('#' + CSS.escape(activeId)) :
          activeAction ? this.view.querySelector<HTMLElement>('[data-action="' + activeAction + '"]') : null;
        (previous ?? this.view.querySelector<HTMLElement>('#resume-pause'))?.focus({ preventScroll: true });
      } else if (v.state === 'TitleScreen' && activeId === 'resume-pause') {
        this.view.querySelector<HTMLElement>('#menu-settings')?.focus({ preventScroll: true });
      } else if (activeId) document.getElementById(activeId)?.focus({ preventScroll: true });
      else if (activeAction)
        this.view.querySelector<HTMLElement>('[data-action="' + activeAction + '"]')?.focus({ preventScroll: true });
    }
    this.hint(v.hint);
  }

  skipIndicator(visible: boolean, progress: number, lang: Language) {
    this.skipRoot.hidden = !visible;
    if (!visible) return;
    this.skipRoot.querySelector('span')!.textContent =
      lang === 'en' ? 'Hold to skip dialogue' : 'Diinan para lampasan ang diyalogo';
    this.skipRoot.style.setProperty('--skip-progress', (progress * 100).toFixed(1) + '%');
  }

  memoryEcho(beat: BerlinEchoBeat | null, lang: Language) {
    const key = beat ? beat + '/' + lang : '';
    if (this.echoKey === key) return;
    this.echoKey = key;
    this.echoRoot.hidden = beat === null;
    if (!beat) {
      this.echoRoot.replaceChildren();
      return;
    }
    const copy = berlinEchoCopy(beat, lang);
    this.echoRoot.dataset.beat = beat;
    // Fixed bilingual copy: no player-controlled HTML is inserted here.
    this.echoRoot.innerHTML = '<div class="berlin-echo-sheet">' +
      '<p class="berlin-echo-heading">' + esc(copy.kicker) + '</p>' +
      '<p class="berlin-echo-message">' + esc(copy.message) + '</p>' +
      '<small class="berlin-echo-note">' + esc(copy.note) + '</small>' +
      '</div>';
  }

  caption(speaker: string, text: string) {
    const box = this.view.querySelector<HTMLElement>('#subtitle');
    if (!box) return;
    box.hidden = !text;
    box.querySelector('small')!.textContent = speaker;
    let caption = text;
    if (caption.length > 52 && !caption.includes('\n')) {
      const breaks = Array.from(caption.matchAll(/ /g), (m) => m.index!).filter(
        (i) => i <= 52 && caption.length - i - 1 <= 52
      );
      const middle = caption.length / 2;
      const split = breaks.sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle))[0];
      if (split !== undefined) caption = caption.slice(0, split) + '\n' + caption.slice(split + 1);
    }
    box.querySelector('span')!.textContent = caption;
  }

  hideLocation() {
    const location = this.view.querySelector<HTMLElement>('.location-tag');
    if (location) location.hidden = true;
  }

  hint(text: string) {
    const hint = this.view.querySelector<HTMLElement>('.idle-hint');
    if (hint) {
      hint.hidden = !text;
      hint.textContent = text;
    }
  }

  markers(items: Marker[], focused: string | null, held: string | null, progress: number) {
    const centered = this.root.dataset.walking === 'true' && this.root.dataset.locked === 'true';
    for (const item of items) {
      let node = this.nodes.get(item.key);
      if (!node) {
        node = document.createElement('button');
        node.type = 'button';
        node.dataset.marker = item.key;
        node.innerHTML = '<span class="marker-ring"><i></i></span><span class="hold-arc"></span>';
        this.layer.append(node);
        this.nodes.set(item.key, node);
      }
      node.className =
        'object-marker' +
        (item.subtle ? ' discreet' : '') +
        (item.pulse ? ' guide-pulse' : '') +
        (focused === item.key ? ' focused' : '') +
        (held === item.key ? ' holding' : '');
      node.style.transform = 'translate3d(' + Math.round(item.x) + 'px,' + Math.round(item.y) + 'px,0)';
      node.setAttribute('aria-label', item.label);
      node.tabIndex = centered ? -1 : 0;
      if (held === item.key) node.style.setProperty('--held', (progress * 360).toFixed(1) + 'deg');
    }
    for (const [key, node] of this.nodes)
      if (!items.some((item) => item.key === key)) {
        node.remove();
        this.nodes.delete(key);
      }
    const item = items.find((item) => item.key === (held ?? focused));
    this.root.dataset.aiming = String(!!item && centered);
    this.root.dataset.holding = String(!!held && centered);
    if (held && centered) this.root.style.setProperty('--reticle-held', (progress * 360).toFixed(1) + 'deg');
    this.tip.hidden = !item;
    if (!item) return;
    const label = this.tip.firstElementChild!,
      detail = this.tip.lastElementChild!;
    if (label.textContent !== item.label) label.textContent = item.label;
    const instruction = centered ? (this.root.lang === 'fil' ? 'Diinan ang E o mouse' : 'Hold E / mouse') : item.detail;
    if (detail.textContent !== instruction) detail.textContent = instruction;
    if (centered) {
      this.tip.style.transform = '';
      return;
    }
    const half = this.tip.offsetWidth / 2 + 6;
    const x = Math.max(half, Math.min(innerWidth - half, item.x));
    const y = Math.max(10, item.y - this.tip.offsetHeight - 24);
    this.tip.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px) translateX(-50%)';
  }
}
