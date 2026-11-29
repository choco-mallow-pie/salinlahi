import { type Language } from './history';
import './poem.css';

export const fragments = [
  { id: 'h1', stanza: 1, line: 3, text: 'más fresca, más florida,', gloss: ['fresher, more full of life', 'mas sariwa, mas masigla'], anchor: 'vida', ending: 'florida', rhyme: 'IDA', memory: 'Hong Kong', thought: ['The clinic and family were a life worth keeping.', 'Mahalaga ang buhay niya sa klinika at piling ng pamilya.'] },
  { id: 'h2', stanza: 1, line: 4, text: 'la diera por tu bien.', gloss: ['I would give it for your good.', 'iaalay ko pa rin para sa iyong kabutihan.'], anchor: 'Edén', ending: 'bien', rhyme: 'EN', memory: 'Hong Kong', thought: ['He chose to return rather than leave others suffering in his place.', 'Pinili niyang umuwi kaysa hayaang magdusa ang iba dahil sa kaniya.'] },
  { id: 'b1', stanza: 4, line: 3, text: 'alta la tersa frente,', gloss: ['with head held high', 'nakataas ang noo,'], anchor: 'oriente', ending: 'frente', rhyme: 'ENTE', memory: 'Berlin', thought: ['He wanted readers to know the truth about his country.', 'Nais niyang malaman ng mga mambabasa ang katotohanan tungkol sa bayan.'] },
  { id: 'b2', stanza: 4, line: 4, text: 'sin manchas de rubor.', gloss: ['without a mark of shame.', 'walang bahid ng kahihiyan.'], anchor: 'vigor', ending: 'rubor', rhyme: 'OR', memory: 'Berlin', thought: ['Viola helped his book reach readers. The poem echoes a dream of national dignity.', 'Nakatulong si Viola upang mabasa ang aklat. Larawan ng dangal ng bayan ang tula.'] },
] as const;
export type FragmentId = typeof fragments[number]['id'];
export const fragmentIds = fragments.map(f => f.id);
export const verses = [
  { n: 1, lines: ['¡Adiós, Patria adorada, región del sol querida,', 'Perla del Mar de Oriente, nuestro perdido Edén!', 'A darte voy alegre la triste mustia vida,', 'Y fuera más brillante,', 'También por ti la diera,'], gloss: ['Even if his life were brighter and fuller, he would still care for his country.', 'Kahit mas maganda ang buhay niya, mahal pa rin niya ang bayan.'] },
  { n: 4, lines: ['Mis sueños cuando apenas muchacho adolescente,', 'Mis sueños cuando joven ya lleno de vigor,', 'Fueron el verte un día, joya del mar de Oriente,', 'Secos los negros ojos,', 'Sin ceño, sin arrugas,'], gloss: ['Since youth, he dreamed of a country free from humiliation, with its head held high.', 'Mula pagkabata, pangarap niya ang bayang malaya sa kahihiyan at may taas-noo.'] },
] as const;

// Existing physical evidence phases are authoritative; no duplicate clue store.
export function earnedFragments(memories: readonly { phase: number }[]): FragmentId[] {
  const ids: FragmentId[] = [];
  if (memories[0]?.phase >= 2) ids.push('b1');
  if (memories[0]?.phase === 3) ids.push('b2');
  // Cover lift followed by sealed-letter examination exposes the clinic context.
  if (memories[1]?.phase >= 2) ids.push('h1');
  if (memories[1]?.phase === 3) ids.push('h2');
  return ids;
}
export type PoemView = {
  earned: FragmentId[]; placed: FragmentId[]; fresh: FragmentId[];
  selected: FragmentId | null; target: FragmentId | null; help: boolean;
  feedback: string; muted: boolean;
};
const esc = (s: string) => s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
export const fragment = (id: string | undefined) => fragments.find(f => f.id === id);
export const poemComplete = (placed: readonly FragmentId[]) => fragmentIds.every(id => placed.includes(id));

export function poemSpread(lang: Language, v: PoemView) {
  const en = lang === 'en', tr = (a:string,b:string) => en?a:b, l = en?0:1;
  const ready = poemComplete(v.placed);
  const chosen = fragment(v.selected ?? undefined), target = fragment(v.target ?? undefined);
  const unplaced = ['b2','h1','b1','h2'].map(fragment).filter(f => f && v.earned.includes(f.id) && !v.placed.includes(f.id));
  const markup = verses.map(st => '<section class="poem-stanza"><header><span>'+tr('Stanza','Saknong')+' '+st.n+'</span><span>'+ (st.n===1?'I':'IV')+'</span></header>'+st.lines.map((line,i)=>{
    const f=fragments.find(f=>f.stanza===st.n&&f.line===i);
    if (!f) {
      const a=i===1?(st.n===1?'Edén':'vigor'):i===2?(st.n===1?'vida':'Oriente'):'';
      return '<p class="poem-verse" lang="es">'+(a?esc(line).replace(a,'<u>'+a+'</u>'):esc(line))+'</p>';
    }
    if (v.placed.includes(f.id)) return '<p class="poem-verse poem-restored" lang="es">'+esc(line)+' <span>'+esc(f.text)+'</span></p>';
    return '<p class="poem-verse" lang="es">'+esc(line)+'</p><button type="button" id="poem-gap-'+f.id+'" class="poem-gap'+(v.target===f.id?' is-target':'')+'" data-action="poem-place" data-value="'+f.id+'" data-poem-gap="'+f.id+'" aria-label="'+tr('Place strip in stanza ','Ilagay ang papel sa saknong ')+st.n+', '+tr('rhymes with ','katugma ng ')+f.anchor+'"><span>'+tr('Missing words','Nawawalang salita')+'</span><small>'+tr('Rhymes with','Katugma ng')+' <b lang="es">'+f.anchor+'</b>'+(v.help?' · '+f.rhyme:'')+'</small></button>';
  }).join('')+'<p class="poem-gloss">'+esc(st.gloss[l])+'</p></section>').join('');
  return '<div class="journal-scrim poem-scrim"><section class="poem-desk" role="dialog" aria-modal="true" aria-labelledby="poem-title"><header class="poem-heading"><div><p class="poem-kicker">FORT SANTIAGO · 29 XII 1896</p><h1 id="poem-title">Ang Huling Pahina</h1><p>'+tr('Restore the remembered words to the farewell.','Ibalik sa pamamaalam ang mga naalalang salita.')+'</p></div><button id="journal-close" data-action="notebook-toggle" class="poem-close">'+tr('Return to the desk','Bumalik sa mesa')+' <kbd>Esc</kbd></button></header><div class="poem-spread"><article class="poem-leaf poem-manuscript"><p class="poem-kicker">'+tr('The manuscript · front · excerpts','Manuskrito · harap · mga sipi')+'</p>'+markup+'<footer class="poem-note">'+tr('The last line is on the reverse.','Nasa likod ang huling taludtod.')+'</footer></article><aside class="poem-leaf poem-notebook"><p class="poem-kicker">'+tr('Remembered thoughts','Mga naalalang diwa')+'</p><h2>Talaang Aklat</h2><p class="poem-instruction">'+tr('Lift a strip, then choose a gap. You can also drag it. Match the sound at the end of the lines: line four with line three, line five with line two.','Pumili ng papel, saka pumili ng puwang. Maaari rin itong i-drag. Itugma ang tunog sa dulo: ikaapat sa ikatlo, ikalima sa ikalawa.')+'</p><div class="poem-strips">'+(unplaced.length?unplaced.map(f=>f?'<button type="button" class="poem-strip'+(v.fresh.includes(f.id)?' fresh-ink':'')+'" id="poem-strip-'+f.id+'" draggable="true" data-poem-strip="'+f.id+'" data-action="poem-pick" data-value="'+f.id+'" aria-pressed="'+(v.selected===f.id)+'"><span class="poem-strip-grip" aria-hidden="true">⁝</span><strong lang="es">'+esc(f.text)+'</strong><small>'+esc(f.gloss[l])+(v.help?' · '+f.rhyme:'')+'</small></button>':'').join(''):'<p class="poem-empty">'+(ready?tr('The ink has settled into the poem.','Naisulat na ang tinta sa tula.'):tr('Visit the memories to uncover the missing words.','Balikan ang mga alaala upang matuklasan ang mga salita.'))+'</p>')+'</div><div class="poem-feedback" aria-live="polite">'+esc(v.feedback|| (ready?tr('The manuscript is ready. Return to the desk and write its last line.','Handa na ang manuskrito. Bumalik sa mesa at isulat ang huling taludtod.'):chosen?tr('Find the gap with a matching ending.','Hanapin ang katugmang puwang.'):tr('Lift a strip when you are ready.','Pumili ng papel kapag handa ka na.')) )+'</div><div class="poem-tools"><button id="poem-hint" data-action="poem-hint">'+tr(v.help?'Hide hint':'Show hint',v.help?'Itago ang pahiwatig':'Pahiwatig')+'</button><button id="poem-hear" data-action="poem-hear" '+(!chosen||!target||v.muted?'disabled':'')+'>'+tr('Hear both endings','Pakinggan ang tugma')+'</button>'+(chosen?'<button id="poem-cancel" data-action="poem-cancel">'+tr('Put strip down','Ibaba ang papel')+'</button>':'')+'</div><details class="poem-context"><summary>'+tr('What I discovered','Ang aking natuklasan')+'</summary>'+fragments.filter(f=>v.earned.includes(f.id)).map(f=>'<div><b>'+f.memory+'</b><p>'+esc(f.thought[l])+'</p></div>').join('')+'</details><p class="poem-note">'+tr('The browser may read Spanish aloud with a synthetic voice. Written hints work without audio. These links are our interpretation, not a historical claim that the memories caused the verses.','Maaaring basahin ng browser ang Espanyol gamit ang sintetikong boses. May nakasulat na pahiwatig. Interpretasyon ang ugnayan ng mga alaala at taludtod.')+'</p></aside></div><footer class="poem-bottom"><span>'+v.placed.length+' / 4 '+tr('words restored','pirasong naibalik')+'</span><span>'+tr('No score · no time limit','Walang marka · walang takdang oras')+'</span></footer></section></div>';
}
