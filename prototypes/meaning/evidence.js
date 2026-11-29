'use strict';

const memories = {
  berlin: {
    city: 'Berlin', date: 'March 1887', image: 'berlin.webp',
    artifact: 'Noli proof sheet', art: 'book',
    title: 'A book waiting to be read',
    intro: 'I wrote this book so people would know what’s happening back home. The pages are ready. The money to print them is missing.',
    lift: 'Lift the top manuscript sheet',
    evidence: 'Read the printer’s estimate',
    paper: '2.000 ejemplares · Viola — préstamo',
    fact: 'Two thousand copies. Máximo Viola offers enough to pay the printer. It’s a loan, and Rizal doesn’t know when he can pay it back.',
    choose: 'Lay the proof in the printer’s tray',
    outcome: 'Rizal accepts his friend’s loan. The printer can send the story out into the world.',
    alternatives: [
      ['drawer', 'Put the proof in the drawer', 'The pages are safe in the drawer. Máximo goes home with his offer still in his coat. Readers never see the book.', 'Take the proof out again'],
      ['fire', 'Try the brazier', 'In this imagined path, the manuscript is lost. Years of work vanish with it, and the people it was written for never get to read it.', 'Rewind to the unburned proof'],
    ],
    theme: 'A country that can hold its head high',
    ink: 'Viola’s loan helped Rizal get a book about the Philippines into readers’ hands. In the poem, Rizal imagines the Philippines able to face the world with dignity.',
    fragment: 'alta la tersa frente,', gloss: 'your smooth brow held high',
    stanza: 'IV', prefix: 'Secos los negros ojos,',
    context: 'Rizal dreams of a Philippines whose tears have dried. He pictures his country as a person standing with dignity.',
    before: ['Mis sueños cuando apenas muchacho adolescente,', 'Mis sueños cuando joven ya lleno de vigor,', 'Fueron el verte un día, joya del mar de oriente'],
    after: ['Sin ceño, sin arrugas, sin manchas de rubor.'],
    rhyme: 'oriente / frente',
    clip: 'R01',
    captions: [
      'I almost gave up on that book. Tomorrow I’ll be gone, but my words can still reach people.',
      'They don’t have to remember my name.',
    ],
    captionAt: 7.42,
  },
  hongkong: {
    city: 'Hong Kong', date: 'June 1892', image: 'harbour.webp',
    artifact: 'Sealed Governor-General envelope', art: 'letter',
    title: 'A life he could stay for',
    intro: 'Rizal writes to Governor-General Despujol that he is coming back to answer the charges. Others have been persecuted on his account.',
    lift: 'Lift the clinic ledger',
    evidence: 'Read the patient list',
    paper: 'Eye clinic · Today’s appointments',
    fact: 'Rizal has an eye practice, patients who need him, and family safe in Hong Kong. Staying would mean keeping a good life he had already begun to build.',
    choose: 'Entrust the letters to Dr. Marques’s bag',
    outcome: 'The letters stay sealed with Dr. Marques. Rizal takes the ship to Manila, where he intends to answer for himself.',
    alternatives: [
      ['bell', 'Ring for the next patient', 'A patient comes in. The mail boat leaves. In this imagined path, the clinic stays open and others back home still face persecution.', 'Lift the ledger to rewind'],
    ],
    theme: 'The good life he could have kept',
    ink: 'The clinic shows what Rizal had to leave behind. His farewell imagines a life with more light and room to grow, even as he chooses to return for others.',
    fragment: 'más fresca, más florida,', gloss: 'fresher, more in bloom',
    stanza: 'I', prefix: 'Y fuera más brillante',
    context: 'Rizal addresses the Philippines and imagines how much brighter his own life could be. He says he would still give that brighter life for his country’s good.',
    before: ['Adiós, Patria adorada, región del sol querida,', 'Perla del Mar de Oriente, nuestro perdido Edén!', 'A darte voy alegre la triste mustia vida,'],
    after: ['También por ti la diera, la diera por tu bien.'],
    rhyme: 'vida / florida',
    clip: 'R02',
    captions: [
      'I wasn’t the only one who suffered.',
      'I hope that when people remember me, they remember those who suffered, too.',
    ],
    captionAt: 3.12,
  },
};

const lastLine = '¡Adiós, queridos seres, morir es descansar!';

const sources = [
  ['Berlin · March 1887', 'Máximo Viola lent Rizal the money for the first 2,000 copies of Noli Me Tangere. Rizal later gave him a galley proof and a copy of the book.', [['National Museum of the Philippines', 'https://rizal.nationalmuseum.gov.ph/scholar/maximo-viola/']]],
  ['Hong Kong · 20–21 June 1892', 'Rizal left two letters with Dr. Lourenço Pereira Marques for safekeeping, one for family and one for Filipinos. A separate letter to Governor-General Despujol explains why Rizal returned to face the charges himself. He wrote that others were being persecuted on his account.', [['Epistolario rizalino, vol. III, letters 550–551', 'https://www.cervantesvirtual.com/s3/BVMC_OBRAS/9ba/d25/afa/bed/46f/ebf/4b7/7ef/a68/3db/c2/mimes/9bad25af-abed-46fe-bf4b-77efa683dbc2.pdf'], ['Rizal’s 21 June letter', 'https://ambethocampo.com/21-june-1892/']]],
  ['Fort Santiago · 29 December 1896', 'Rizal’s family visited him on his last afternoon. A small alcohol stove carried the folded poem out. Accounts differ about which sister received it, so the relative here is unnamed. Rizal was executed at Bagumbayan the next morning. The poem acquired its familiar title, Mi último adiós, later.', [['Intramuros Administration', 'https://intramuros.gov.ph/mnr/'], ['National Parks Development Committee', 'https://npdc.gov.ph/light-and-sound-complex/']]],
  ['The poem and the reconstruction', 'The Spanish verse is Rizal’s, with normalized punctuation and accents. The two gaps, notebook, links from memories to verse, spoken reflections and staged objects are our interpretation. The drawer, brazier and bell show imagined possibilities. The exact time of composition and the moment the poem went into the stove are uncertain.', [['Spanish poem transcription', 'https://es.wikisource.org/wiki/Mi_%C3%BAltimo_adi%C3%B3s']]],
];
