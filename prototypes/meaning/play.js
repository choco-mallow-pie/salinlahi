'use strict';

const scene = document.querySelector('#scene');
const announcement = document.querySelector('#announcement');
const audio = document.querySelector('#reflection');
const resetDialog = document.querySelector('#reset-dialog');
const saveKey = 'salinlahi-meaning-b-v1';
const ids = Object.keys(memories);
const views = ['fort', 'poem', 'record', ...ids];
const initial = (muted = false) => ({
  view: 'fort', muted, final: 0, reflection: null,
  berlin: { stage: 0, echo: null, ink: false, placed: false },
  hongkong: { stage: 0, echo: null, ink: false, placed: false },
});

function load() {
  const progress = initial();
  try {
    const saved = JSON.parse(localStorage.getItem(saveKey));
    if (!saved) return progress;
    for (const id of ids) {
      const entry = saved[id];
      if (!Number.isInteger(entry?.stage) || entry.stage < 0 || entry.stage > 4) continue;
      const { stage } = entry;
      const echo = stage < 4 && memories[id].alternatives.some(([key]) => key === entry.echo) ? entry.echo : null;
      const ink = stage === 4 && entry.ink === true;
      progress[id] = { stage, echo, ink, placed: ink && entry.placed === true };
    }
    progress.view = views.includes(saved.view) ? saved.view : 'fort';
    progress.muted = saved.muted === true;
    if (progress[saved.reflection]?.ink) progress.reflection = saved.reflection;
    if (ids.every(id => progress[id].placed) && Number.isInteger(saved.final) && saved.final >= 0 && saved.final <= 6) {
      progress.final = saved.final;
    }
  } catch {
    // Privacy settings and damaged saves can still fall back to a playable desk.
  }
  return progress;
}

let state = load();
let selected = null;
let feedback = '';
let playbackFailed = false;
const freshInk = new Set();

function save() {
  try {
    localStorage.setItem(saveKey, JSON.stringify(state));
  } catch {
    document.querySelector('footer p').textContent = 'Save unavailable. Keep this tab open to preserve your place.';
  }
}

function action(label, name, classes = '', id = '') {
  return `<button class="${classes}" data-action="${name}" data-id="${id}">${label}</button>`;
}

function sceneHeader({ place, title, text, image, theme, extra = '' }) {
  return `<div class="cinema ${theme}" style="--scene-image:url('assets/${image}')">
    <div class="cinema-caption">
      <p class="eyebrow">${place}</p>
      <h1 id="scene-title" tabindex="-1">${title}</h1>
      <p class="intro">${text}</p>
      ${extra}
    </div>
  </div>`;
}

function reflectionPanel() {
  if (!state.reflection) return '';
  return `<blockquote class="reflection">
    <div class="reflection-heading">
      <strong>Rizal remembers ${memories[state.reflection].city}</strong>
      ${action('Play reflection', 'reflection', 'small-button')}
    </div>
    <p id="caption">${memories[state.reflection].captions.join(' ')}</p>
  </blockquote>`;
}

function fortView() {
  const ready = ids.every(id => state[id].placed);
  const finished = state.final === 6;
  return `${sceneHeader({
    place: 'Fort Santiago, Manila · 29 December 1896',
    title: 'Ang Huling<br>Pahina',
    text: finished ? 'His family carries the poem beyond the fort.' : 'My family will be here soon. Tomorrow the guards will take me to Bagumbayan. There’s still a little ink in the pen.',
    image: 'intramuros.webp', theme: 'fort',
  })}
  <section class="paper desk">
    <div class="section-heading"><h2>At the desk</h2><span class="ruled"></span></div>
    <p class="section-copy">${finished
      ? 'The paper has left the cell. You can read the restored passages and see how the story was reconstructed.'
      : 'Two objects bring back memories of the life behind the farewell. Pick up either one.'}</p>
    <div class="memory-list">
      ${ids.map(id => {
        const m = memories[id];
        const entry = state[id];
        const status = entry.ink ? 'In the notebook' : entry.stage ? 'In progress' : m.date;
        return `<button class="memory-card" data-view="${id}">
          <span class="object ${m.art}" aria-hidden="true"></span>
          <span><strong>${m.city}</strong><small>${m.artifact}</small></span>
          <span class="memory-state">${status}<span aria-hidden="true"> →</span></span>
        </button>`;
      }).join('')}
    </div>
    <div class="desk-actions">
      <button class="primary" data-view="poem">${finished ? 'Read the restored verses' : ready ? 'Return to the manuscript' : 'Open notebook &amp; poem'} <span aria-hidden="true">↗</span></button>
      <details class="stove-preview"><summary>Look at the cold stove</summary>
        <p>A small alcohol stove sits beside the lit oil lamp. Its metal is cold. Under the lid there’s a hollow just deep enough for folded paper.</p>
      </details>
    </div>
    ${reflectionPanel()}
  </section>`;
}

function memoryView(id) {
  const m = memories[id];
  const entry = state[id];
  const atChoice = entry.stage >= (id === 'berlin' ? 2 : 3);
  const echo = m.alternatives.find(([key]) => key === entry.echo);
  return `${sceneHeader({
    place: `${m.city} · ${m.date}`, title: m.title, text: m.intro, image: m.image, theme: id,
    extra: '<button class="back" data-view="fort">← Return to Fort Santiago</button>',
  })}
  <section class="paper memory">
    <div class="section-heading"><h2>${id === 'berlin' ? 'The printer’s proof' : 'The clinic desk'}</h2><span class="ruled"></span></div>
    <div class="evidence-display">
      <span class="object large ${id === 'berlin' ? 'proof' : 'ledger'} ${entry.stage ? 'opened' : ''}" aria-hidden="true"></span>
      <div>
        <p class="eyebrow">${entry.stage >= 2 ? 'Examined' : entry.stage ? 'Revealed' : 'On the desk'}</p>
        <p class="artifact-text">${entry.stage >= 2 ? m.paper : entry.stage ? (id === 'berlin' ? 'A slip under the top sheet' : 'Appointments and two sealed letters') : m.artifact}</p>
      </div>
    </div>
    ${entry.stage >= 2 ? `<p class="section-copy">${m.fact}</p>` : ''}
    ${id === 'hongkong' && entry.stage >= 3 ? '<p class="letters"><strong>Two sealed letters.</strong> One is for his family, the other for the Filipino people. He wrote them the day before the letter to the Governor-General, in case he never came back. Both stay sealed.</p>' : ''}
    ${echo ? `<article class="what-if"><h3>What if?</h3><p>${echo[2]}</p>
      ${action(echo[3], 'rewind', 'primary')}</article>` :
    entry.stage === 4 ? `<article class="outcome"><h3>${id === 'berlin' ? 'The book goes to press' : 'The letters stay in safe hands'}</h3><p>${m.outcome}</p>
      <button class="primary" data-view="fort">${entry.ink ? 'Return to Fort Santiago' : 'Return and write in the notebook'} <span aria-hidden="true">→</span></button></article>` :
    atChoice ? `<div class="choices">
      ${action(m.choose, 'commit', 'primary')}
      <div><p class="eyebrow">Imagine another choice</p>${m.alternatives.map(([key, label]) => action(label, 'echo', 'secondary', key)).join('')}</div>
    </div>` :
    `<div class="choices">${!entry.stage ? action(m.lift, 'lift', 'primary') :
      entry.stage === 1 ? action(m.evidence, 'evidence', 'primary') :
      action('Examine the two sealed letters', 'letters', 'primary')}</div>`}
  </section>`;
}

function stanza(id) {
  const m = memories[id];
  const entry = state[id];
  return `<article class="stanza ${entry.placed ? 'settled' : ''}" id="stanza-${id}">
    <p class="eyebrow">Stanza ${m.stanza}${entry.placed ? ' · Restored' : ''}</p>
    <p class="meaning">${m.context}</p>
    <div class="verse" lang="es">
      ${m.before.map(line => `<div>${line}</div>`).join('')}
      <div class="missing-line">${m.prefix}
        ${entry.placed ? `<span class="restored">${m.fragment}</span>` :
          `<button class="gap" lang="en" data-action="place" data-id="${id}" aria-label="Place ink in stanza ${m.stanza}">Place ink here</button>`}</div>
      ${m.after.map(line => `<div>${line}</div>`).join('')}
    </div>
    ${entry.placed ? `<p class="rhyme" tabindex="-1">Rhyme echoes <span lang="es">${m.rhyme}</span></p>` : ''}
  </article>`;
}

const ending = [
  ['Write the final line', 'I wish I had more time. There is so much I still want to tell them.'],
  ['Fold the manuscript', 'The last words are on the page. The sheet will have to fit in a small space.'],
  ['Open the cold stove', 'The folded poem fits in your palm. The oil lamp still lights the desk. Beside it is the cold alcohol stove.'],
  ['Slip the folded poem inside', 'The lid is open. There is room in the stove’s hollow.'],
  ['Close the lid', 'The folded page lies out of sight.'],
  ['Pass the stove to your family', 'The guard stays by the door. A relative reaches out.'],
  ['', '“There is something inside.” The stove passes into waiting hands. The poem leaves Fort Santiago with his family.'],
];

function endingPanel() {
  if (!ids.every(id => state[id].placed)) return '';
  const [label, copy] = ending[state.final];
  return `<section class="ending paper" aria-labelledby="ending-title">
    <div class="section-heading"><h2 id="ending-title" tabindex="-1">${state.final === 6 ? 'In their keeping' : 'Before the visit'}</h2><span class="ruled"></span></div>
    <p>${copy}</p>
    ${state.final > 0 ? `<p class="last-line" lang="es">${lastLine}</p>` : ''}
    ${state.final >= 2 && state.final < 6 ? `<div class="stove-art stage-${state.final}" aria-hidden="true"><i></i><b></b></div>` : ''}
    ${label ? action(label, 'finish', 'primary') : `<div class="ending-links"><button class="primary" data-view="record">Read the historical Record →</button>
      <a href="assets/mi-ultimo-adios.txt" target="_blank" rel="noopener">Read the complete Spanish poem ↗</a></div>`}
  </section>`;
}

function poemView() {
  const earned = ids.some(id => state[id].ink);
  return `<div class="reading-heading">
    <p class="eyebrow">Fort Santiago · On the desk</p>
    <h1 id="scene-title" tabindex="-1">Notebook &amp; poem</h1>
    <p>Read what each memory meant to Rizal, then carry its words to the passage where they fit.</p>
  </div>
  <div class="reading-grid">
    <aside class="paper notebook" aria-labelledby="notebook-title">
      <div class="section-heading"><h2 id="notebook-title">Talaang Aklat</h2><span class="ruled"></span></div>
      <p class="eyebrow">Rizal’s notebook</p>
      ${!earned ? '<p>Explore an object at the Fort desk and follow its memory. When you return, the notebook will hold the words it brought back.</p>' : '<p>Pick up a strip and choose a gap, or drag it onto the manuscript.</p>'}
      ${ids.map(id => {
        const m = memories[id];
        const entry = state[id];
        if (!entry.ink) return entry.stage >= 2 ? `<article class="ink-note"><p class="eyebrow">${m.city} · Evidence</p><p>${m.fact}</p></article>` : '';
        return `<article class="ink-note ${freshInk.has(id) ? 'fresh' : ''}">
          <p class="eyebrow">${m.city}</p>
          <h3>${m.theme}</h3>
          <p>${m.ink}</p>
          ${entry.placed ? `<p class="ink-gloss">In the manuscript · ${m.gloss}</p>` :
            `<button class="fragment" draggable="true" data-action="select" data-id="${id}" aria-pressed="${selected === id}">
              <span lang="es">${m.fragment}</span><small>${m.gloss}</small>
            </button>`}
        </article>`;
      }).join('')}
      ${selected ? action('Set the strip down', 'cancel', 'small-button') : ''}
      <p class="feedback">${feedback}</p>
    </aside>
    <section class="paper manuscript" aria-labelledby="poem-title">
      <div class="section-heading"><h2 id="poem-title">The manuscript</h2><span class="ruled"></span></div>
      ${stanza('hongkong')}
      ${stanza('berlin')}
    </section>
  </div>
  ${endingPanel()}`;
}

function recordView() {
  return `<div class="reading-heading">
    <p class="eyebrow">Salinlahi · Historical notes</p>
    <h1 id="scene-title" tabindex="-1">The Record</h1>
    <p>The people who helped Rizal’s words travel, and the sources behind the story.</p>
  </div>
  <div class="paper record">
    ${sources.map(([title, copy, links]) => `<article><h2>${title}</h2><p>${copy}</p>
      <ul>${links.map(([name, url]) => `<li><a href="${url}" target="_blank" rel="noopener noreferrer">${name} ↗</a></li>`).join('')}</ul></article>`).join('')}
    <p class="credit">Recorded dramatic reflections use Microsoft’s Philippine English voice James. Scenery and paper art are reused from Salinlahi.</p>
  </div>`;
}

function updateReflection() {
  const m = memories[state.reflection];
  const caption = document.querySelector('#caption');
  if (!m || !caption) return;
  const playing = !audio.paused && audio.dataset.clip === m.clip;
  caption.textContent = playing && !state.muted
    ? m.captions[Number(audio.currentTime >= m.captionAt)]
    : m.captions.join(' ');
  const control = document.querySelector('[data-action="reflection"]');
  control.textContent = state.muted ? 'Play with sound' : playing ? 'Pause reflection' : 'Play reflection';
  if (playbackFailed) caption.textContent += ' Audio is unavailable here.';
}

function playReflection() {
  const m = memories[state.reflection];
  if (state.muted || !m) return;
  playbackFailed = false;
  if (audio.dataset.clip !== m.clip) {
    audio.dataset.clip = m.clip;
    audio.src = `assets/${m.clip}.mp3`;
  }
  audio.play().catch(error => {
    if (error.name === 'AbortError') return;
    playbackFailed = true;
    updateReflection();
  });
}

function updateSound() {
  audio.muted = state.muted;
  document.querySelector('[data-action="mute"]').setAttribute('aria-pressed', String(state.muted));
  document.querySelector('#sound-label').textContent = state.muted ? 'Sound muted' : 'Sound on';
  updateReflection();
}

function render(focus) {
  const { view } = state;
  scene.className = view === 'fort' || ids.includes(view) ? 'scene-split' : 'reading';
  scene.innerHTML = view === 'fort' ? fortView() : view === 'poem' ? poemView() : view === 'record' ? recordView() : memoryView(view);
  document.querySelectorAll('nav [data-view]').forEach(button => {
    if (button.dataset.view === view) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
  updateSound();
  if (view === 'poem') freshInk.clear();
  if (focus) (scene.querySelector(focus) || scene.querySelector('#scene-title')).focus();
}

function speak(message) {
  announcement.textContent = message;
}

function go(view) {
  if (view === state.view) return;
  audio.pause();
  const from = state.view;
  const completed = ids.includes(from) && state[from].stage === 4;
  const earned = completed && !state[from].ink;
  if (completed) state.reflection = from;
  if (earned) {
    state[from].ink = true;
    freshInk.add(from);
    speak(`The ${memories[from].city} memory left fresh ink in the notebook.`);
  }
  state.view = view;
  selected = null;
  feedback = '';
  save();
  window.scrollTo(0, 0);
  render('#scene-title');
  if (earned && view === 'fort') playReflection();
}

function place(id) {
  if (!selected) {
    feedback = 'Pick up a strip from the notebook first.';
  } else if (selected !== id) {
    feedback = 'The strip returns to the notebook. Read the thought above each gap and try where its meaning fits.';
  } else {
    state[id].placed = true;
    feedback = `The words settle into stanza ${memories[id].stanza}. The endings echo: ${memories[id].rhyme}.`;
    save();
  }
  const previous = selected;
  selected = null;
  speak(feedback);
  render(previous ? `[data-action="select"][data-id="${previous}"], #stanza-${id} .rhyme` : `[data-action="place"][data-id="${id}"]`);
}

document.addEventListener('click', event => {
  const button = event.target.closest('[data-view], [data-action]');
  if (!button) return;
  const { view, action: name, id } = button.dataset;
  if (view) {
    event.preventDefault();
    go(view);
    return;
  }

  if (name === 'mute' || name === 'reflection') {
    if (name === 'mute') state.muted = !state.muted;
    else if (state.muted) {
      state.muted = false;
      playReflection();
    } else if (audio.paused) playReflection();
    else audio.pause();
    save();
    updateSound();
    return;
  }
  if (name === 'reset') {
    audio.pause();
    resetDialog.returnValue = '';
    resetDialog.showModal();
    return;
  }
  if (name === 'place') {
    place(id);
    return;
  }
  if (name === 'select' || name === 'cancel') {
    const previous = selected;
    selected = name === 'select' && id !== selected ? id : null;
    feedback = selected ? 'Choose the passage that carries this thought.' : '';
    speak(feedback || 'The strip is back in the notebook.');
    render(`[data-action="select"][data-id="${selected || previous}"], .gap`);
    return;
  }
  if (name === 'finish') {
    state.final += 1;
    save();
    render('[data-action="finish"], #ending-title');
    speak(ending[state.final][1]);
    return;
  }

  const entry = state[state.view];
  if (!ids.includes(state.view)) return;
  switch (name) {
    case 'lift': entry.stage = 1; break;
    case 'evidence': entry.stage = 2; break;
    case 'letters': entry.stage = 3; break;
    case 'echo': entry.echo = id; break;
    case 'rewind': entry.echo = null; break;
    case 'commit': entry.stage = 4; break;
    default: return;
  }
  save();
  render('.choices .primary, .what-if button, .outcome button');
  const result = scene.querySelector('.what-if p, .outcome p, .letters, .evidence-display + p');
  if (result) speak(result.textContent);
});

scene.addEventListener('dragstart', event => {
  const strip = event.target.closest('.fragment');
  if (strip) event.dataTransfer.setData('text/plain', strip.dataset.id);
});

scene.addEventListener('dragover', event => {
  if (event.target.closest('.gap')) event.preventDefault();
});

scene.addEventListener('drop', event => {
  const gap = event.target.closest('.gap');
  if (!gap) return;
  event.preventDefault();
  const id = event.dataTransfer.getData('text/plain');
  if (!ids.includes(id) || !state[id].ink || state[id].placed) return;
  selected = id;
  place(gap.dataset.id);
});

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || !selected || resetDialog.open) return;
  const id = selected;
  selected = null;
  feedback = 'The strip is back in the notebook.';
  speak(feedback);
  render(`[data-action="select"][data-id="${id}"]`);
});

resetDialog.addEventListener('close', () => {
  if (resetDialog.returnValue !== 'reset') return;
  state = initial(state.muted);
  selected = null;
  feedback = '';
  freshInk.clear();
  audio.removeAttribute('src');
  delete audio.dataset.clip;
  audio.load();
  playbackFailed = false;
  save();
  window.scrollTo(0, 0);
  render('#scene-title');
  speak('The afternoon begins again.');
});

['timeupdate', 'play', 'pause', 'ended'].forEach(type => audio.addEventListener(type, updateReflection));
render();
