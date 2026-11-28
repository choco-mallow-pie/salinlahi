import { bi, read, type Language, type Line } from './history';
import './notebook.css';
import './notebook-paper.css';

export type NotebookSection = 'berlin' | 'hongKong' | 'fort';
export type NotebookProgress = {
  berlin: { visited: boolean; phase: number; echoed: boolean };
  hongKong: { visited: boolean; phase: number; echoed: boolean };
  fort: { step: number; hollow: boolean };
};

type Note = { title: Line; detail: Line; discovered: boolean };

const chapters: { id: NotebookSection; title: Line; date: string }[] = [
  { id: 'berlin', title: bi('Berlin', 'Berlin'), date: '1887' },
  { id: 'hongKong', title: bi('Hong Kong', 'Hong Kong'), date: '1892' },
  { id: 'fort', title: bi('Fort Santiago', 'Fort Santiago'), date: '1896' },
];

const safe = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const ink = (value: Line, lang: Language) => safe(read(value, lang));

function penAndPaper() {
  return `<svg class="journal-glyph" viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <path d="m9 7 20-1 5 7-1 27-24-1z" fill="#e6c894" stroke="#77512d" stroke-width="1.5"/>
    <path d="m28 6 1 8 5-1M14 20h13M14 25h9M14 30h7" stroke="#82623e" stroke-width="1.25" stroke-linecap="round"/>
    <path d="M12 39c7-15 14-25 27-33-2 9-9 20-18 25l-5-1 3 3-7 6Z" fill="#6f4a2c" stroke="#38291e" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M12 39 33 13" stroke="#e8ce91" stroke-width="1.1" stroke-linecap="round"/>
  </svg>`;
}

export function notebookHud(lang: Language) {
  const en = lang === 'en';
  return `<button type="button" id="journal-trigger" class="journal-trigger" data-action="notebook-toggle"
    aria-label="${en ? 'Open' : 'Buksan ang'} Talaang Aklat (${en ? 'press' : 'pindutin'} F)"
    title="${en ? 'Open your notebook' : 'Buksan ang iyong talaan'} (F)">
    <span class="journal-icon">${penAndPaper()}</span>
    <span class="journal-trigger-text"><strong>Talaang Aklat</strong><small>${en ? 'Memories and discoveries' : 'Mga alaala at natuklasan'}</small></span>
    <kbd>F</kbd>
  </button>`;
}

function notesFor(section: NotebookSection, progress: NotebookProgress): Note[] {
  const b = progress.berlin, h = progress.hongKong, f = progress.fort;
  if (section === 'berlin')
    return [
      {
        title: bi('The Noli manuscript', 'Ang manuskrito ng Noli'),
        detail: bi(
          'The novel is finished. Rizal wants people to learn what is happening in his country.',
          'Tapos na ang nobela. Nais ni Rizal na malaman ng mga tao ang nangyayari sa kaniyang bayan.'
        ),
        discovered: b.visited,
      },
      {
        title: bi('The printer’s estimate', 'Ang kuwenta ng imprenta'),
        detail: bi(
          'Two thousand copies cost more than Rizal can afford.',
          'Dalawang libong sipi ang ililimbag, ngunit kulang ang kaniyang pera.'
        ),
        discovered: b.phase >= 2,
      },
      {
        title: bi('Máximo Viola’s offer', 'Ang alok ni Máximo Viola'),
        detail: bi(
          'A friend offers a loan so the Noli can go to press. Rizal must decide whether to accept.',
          'Nag-alok ng pautang ang kaniyang kaibigan upang mailimbag ang Noli. Kailangang magpasya si Rizal.'
        ),
        discovered: b.phase >= 2,
      },
    ];
  if (section === 'hongKong')
    return [
      {
        title: bi('A life in Hong Kong', 'Buhay sa Hong Kong'),
        detail: bi(
          'Rizal has patients to treat and family nearby. Staying would mean keeping that life.',
          'May mga pasyente si Rizal at kasama niya ang pamilya. Maaari niyang piliing manatili.'
        ),
        discovered: h.visited,
      },
      {
        title: bi('Letters beneath the ledger', 'Mga liham sa ilalim ng talaan'),
        detail: bi(
          'Two sealed letters were kept beneath his clinic ledger.',
          'May dalawang selyadong liham sa ilalim ng talaan ng klinika.'
        ),
        discovered: h.phase >= 1,
      },
      {
        title: bi('A message for after his death', 'Bilin para sa kaniyang pagkamatay'),
        detail: bi(
          'One letter is for his family and one for the Filipino people. Both are to be opened after his death.',
          'Isa ang para sa pamilya, isa ang para sa mga Pilipino. Kapwa bubuksan pagkamatay niya.'
        ),
        discovered: h.phase >= 2,
      },
    ];
  return [
    {
      title: bi('An unfinished farewell', 'Hindi pa tapos na pamamaalam'),
      detail: bi(
        'Rizal has a poem to finish before his family arrives. The manuscript has no title.',
        'May tula siyang tatapusin bago dumating ang pamilya. Walang pamagat ang manuskrito.'
      ),
      discovered: true,
    },
    {
      title: bi('The final line', 'Ang huling taludtod'),
      detail: bi(
        'He writes his last Spanish line: “¡Adiós, queridos seres, morir es descansar!”',
        'Isinulat niya ang huling taludtod: “¡Adiós, queridos seres, morir es descansar!”'
      ),
      discovered: f.step >= 1,
    },
    {
      title: bi('A place to keep the poem', 'Taguan ng tula'),
      detail: bi(
        'The small alcohol stove has a hollow beneath its lid, just large enough for a folded sheet.',
        'May puwang sa ilalim ng takip ng maliit na kalan, sapat para sa nakatiklop na pahina.'
      ),
      discovered: f.hollow,
    },
  ];
}

const thoughts: Record<NotebookSection, Line> = {
  berlin: bi(
    'Perhaps my words can outlive me. What matters is that someone hears the people I wrote about.',
    'Maaaring manatili ang mga salita ko kahit wala na ako. Ang mahalaga, may makarinig sa mga taong isinulat ko.'
  ),
  hongKong: bi(
    'Home is where my family is safe. But I cannot forget those who are suffering because of me.',
    'Ligtas dito ang aking pamilya. Ngunit hindi ko malilimutan ang mga nagdurusa dahil sa akin.'
  ),
  fort: bi(
    'I want to leave my family something more than the words I can say through this door.',
    'Nais kong mag-iwan sa pamilya ng higit pa sa mga salitang masasabi ko sa pintuang ito.'
  ),
};

export function notebookSpread(lang: Language, section: NotebookSection, progress: NotebookProgress) {
  const en = lang === 'en';
  const chapter = chapters.find((item) => item.id === section)!;
  const found = notesFor(section, progress);
  const foundCount = found.filter((item) => item.discovered).length;
  const reflectionReady =
    section === 'berlin' ? progress.berlin.phase === 3 :
    section === 'hongKong' ? progress.hongKong.phase === 3 : progress.fort.step >= 1;
  return `<div class="journal-scrim">
    <section class="journal-paper" role="dialog" aria-modal="true" aria-labelledby="journal-title">
      <header class="journal-heading">
        <span class="journal-seal">${penAndPaper()}</span>
        <div><p class="journal-overline">${en ? 'Personal journal · 1896' : 'Personal na talaan · 1896'}</p>
          <h1 id="journal-title">Talaang Aklat</h1></div>
        <button type="button" class="journal-close journal-ink-action" id="journal-close" data-action="notebook-toggle"
          aria-label="${en ? 'Close Talaang Aklat' : 'Isara ang Talaang Aklat'}">
          <span>${en ? 'Close' : 'Isara'}</span><kbd>F</kbd><span aria-hidden="true">×</span>
        </button>
      </header>
      <div class="journal-columns">
        <nav class="journal-chapters" aria-label="${en ? 'Choose a memory' : 'Pumili ng alaala'}">
          <span class="journal-side-title">${en ? 'Places remembered' : 'Mga lugar na naalala'}</span>
          ${chapters.map((ch, index) => `<button type="button"
            class="journal-chapter journal-ink-action ${ch.id === section ? 'is-selected' : ''}"
            id="journal-section-${ch.id}" data-action="notebook-section" data-value="${ch.id}"
            aria-pressed="${ch.id === section}"><span class="journal-number">0${index + 1}</span>
            <span>${ink(ch.title, lang)}<small>${ch.date}</small></span></button>`).join('')}
          <p class="journal-side-note">${en ? 'Look closely. What you find stays in these pages.' : 'Pagmasdan nang mabuti. Mananatili rito ang mga natuklasan.'}</p>
        </nav>
        <div class="journal-leaf" aria-live="polite">
          <div class="journal-place"><span>${ink(chapter.title, lang)}</span><span>${chapter.date}</span></div>
          <h2>${en ? 'What I remember' : 'Ang aking naaalala'}</h2>
          <p class="journal-leaf-intro">${en ? 'These notes appear as you uncover the story.' : 'Lilitaw ang mga tala habang natutuklasan ang kuwento.'}</p>
          <div class="journal-entries" role="list">
            ${found.map((entry, index) => `<article role="listitem" class="journal-entry ${entry.discovered ? 'is-discovered' : 'is-undiscovered'}">
              <span class="journal-entry-index">${String(index + 1).padStart(2, '0')}</span>
              <div><h3>${entry.discovered ? ink(entry.title, lang) : (en ? 'Not yet discovered' : 'Hindi pa natutuklasan')}</h3>
                <p>${entry.discovered ? ink(entry.detail, lang) : (en ? 'Explore this memory to uncover another note.' : 'Tuklasin ang alaala upang mabasa ang susunod na tala.')}</p></div>
            </article>`).join('')}
          </div>
          ${reflectionReady ? `<aside class="journal-reflection"><span>${en ? 'A thought to carry forward' : 'Isang diwang babaunin'}</span>
            <p>“${ink(thoughts[section], lang)}”</p>
            <small>${en ? 'Dramatized reflection, not a historical quotation' : 'Kathang-isip na pagninilay, hindi siping historikal'}</small></aside>` : ''}
        </div>
      </div>
      <footer class="journal-footer"><span>${foundCount} / ${found.length} ${en ? 'notes discovered' : 'tala ang natuklasan'}</span>
        <span>${en ? 'Your discoveries are kept automatically' : 'Awtomatikong naitatala ang iyong mga natuklasan'}</span></footer>
    </section>
  </div>`;
}
