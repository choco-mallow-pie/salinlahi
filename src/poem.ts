import { bi } from './history';

// The IDs belong to the memory and manuscript, independent of display language.
export const poemIds = ['brow', 'bloom'] as const;
export type PoemId = (typeof poemIds)[number];

export const finalVerse = '¡Adiós, queridos seres, morir es descansar!';

export const verses = {
  bloom: {
    stanza: 'I',
    place: 'Hong Kong',
    before: [
      'Adiós, Patria adorada, región del sol querida,',
      'Perla del Mar de Oriente, nuestro perdido Edén!',
      'A darte voy alegre la triste mustia vida,',
    ],
    lead: 'Y fuera más brillante',
    fragment: 'más fresca, más florida,',
    after: 'También por ti la diera, la diera por tu bien.',
    gloss: bi('fresher, more in bloom', 'mas sariwa, mas namumukadkad'),
    meaning: bi(
      'Rizal imagines how much brighter and fuller his life could be.',
      'Iniisip ni Rizal kung gaano pa kaliwanag at kasagana ang maaari niyang buhay.'
    ),
    memory: bi(
      'The clinic held a life worth keeping. His family was close, and his patients needed him. He left sealed letters in safekeeping and took the ship home to answer the charges himself.',
      'May magandang buhay si Rizal sa klinika. Kapiling niya ang pamilya at kailangan siya ng mga pasyente. Ipinagkatiwala niya ang mga selyadong liham at sumakay pauwi upang siya mismo ang humarap sa mga paratang.'
    ),
    waiting: bi(
      'The clinic ledger and the sealed letters are waiting in Hong Kong.',
      'Naghihintay sa Hong Kong ang talaan ng klinika at ang mga selyadong liham.'
    ),
    rhyme: ['vida', 'florida', 'ida'],
  },
  brow: {
    stanza: 'IV',
    place: 'Berlin',
    before: [
      'Mis sueños cuando apenas muchacho adolescente,',
      'Mis sueños cuando joven ya lleno de vigor,',
      'Fueron el verte un día, joya del mar de oriente',
    ],
    lead: 'Secos los negros ojos,',
    fragment: 'alta la tersa frente,',
    after: 'Sin ceño, sin arrugas, sin manchas de rubor.',
    gloss: bi('your smooth brow held high', 'nakataas ang makinis na noo'),
    meaning: bi(
      'Rizal pictures his country with dry eyes and its head held high.',
      'Inilalarawan ni Rizal ang kaniyang bayan na tuyo na ang mga mata at taas-noo.'
    ),
    memory: bi(
      'Rizal wanted readers to know what was happening back home. Máximo Viola’s loan helped the book reach them. The poem’s image of a country holding its head high echoes that hope.',
      'Nais ni Rizal na malaman ng mga mambabasa ang nangyayari sa bayan. Nakarating sa kanila ang aklat sa tulong ng pautang ni Máximo Viola. Umaalingawngaw ang pag-asang iyon sa larawan ng isang bayang taas-noo.'
    ),
    waiting: bi(
      'The proof and printer’s estimate are waiting in Berlin.',
      'Naghihintay sa Berlin ang pruweba at kuwenta ng imprenta.'
    ),
    rhyme: ['oriente', 'frente', 'ente'],
  },
} as const;
