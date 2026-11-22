export type Language = 'en' | 'tl';
export type Line = readonly [string, string];
export const bi = (en: string, tl: string): Line => [en, tl];
export const read = (text: Line, lang: Language) => text[lang === 'en' ? 0 : 1];

export const fort = {
  place: bi('Fort Santiago, Manila · 29 December 1896', 'Fort Santiago, Maynila · 29 Disyembre 1896'),
  title: bi('Before the visit', 'Bago ang dalaw'),
  fact: bi(
    'Rizal’s family visited him on 29 December. His untitled poem left Fort Santiago hidden in a small alcohol stove. He was executed at Bagumbayan the following morning. Readers later knew the poem as Mi Último Adiós.',
    'Dinalaw si Rizal ng kaniyang pamilya noong 29 Disyembre. Nailabas ng pamilya mula sa Fort Santiago ang tulang walang pamagat, nakatago sa isang kusinilya. Kinaumagahan, binaril siya sa Bagumbayan. Nakilala ang tula bilang Mi Último Adiós.'
  ),
  source: 'https://intramuros.gov.ph/mnr/',
  visitSource: 'https://npdc.gov.ph/light-and-sound-complex/',
};

export const memories = [
  {
    place: bi('Berlin, Germany · March 1887', 'Berlin, Alemanya · Marso 1887'),
    title: bi('The printer is waiting', 'Naghihintay ang manlilimbag'),
    trigger: bi('The Noli proof sheet', 'Ang pruweba ng Noli'),
    cover: bi('Lift the top manuscript sheet', 'Iangat ang unang pahina ng manuskrito'),
    clue: bi('Read the printer’s estimate', 'Basahin ang kuwenta ng imprenta'),
    clueTitle: bi('Máximo Viola’s loan', 'Ang pautang ni Máximo Viola'),
    clueText: bi(
      'In ink: “2.000 ejemplares.” Under it, in Rizal’s pencil: “Viola — préstamo.” Two thousand copies. A loan.',
      'Sa tinta: “2.000 ejemplares.” Sa lapis ni Rizal: “Viola — préstamo.” Dalawang libong sipi. Isang pautang.'
    ),
    hesitate: bi('Put the pages away', 'Itabi muna ang mga pahina'),
    commit: bi('Lay the proof in the printer’s tray', 'Ilagay ang pruweba sa bandeha ng manlilimbag'),
    completed: bi('The proof in the printer’s tray', 'Ang pruweba sa bandeha'),
    objectives: [
      bi(
        'The book is ready. The printer is waiting for payment.',
        'Tapos na ang aklat. Hinihintay ng manlilimbag ang bayad.'
      ),
      bi('A narrow slip lies where the top page was.', 'May makitid na papel sa ilalim ng unang pahina.'),
      bi(
        'The loan will pay the printer. The drawer is still open.',
        'Sasapat ang pautang para makapagpalimbag. Bukas pa ang kahon.'
      ),
      bi(
        'The printer has the proof. You can still look around.',
        'Nasa manlilimbag na ang pruweba. Maaari ka pang magmasid.'
      ),
    ],
    hints: [
      bi('A corner of paper catches under the proof.', 'May sulok ng papel sa ilalim ng pruweba.'),
      bi('Look where the proof used to lie.', 'Tingnan kung saan kanina nakapatong ang pruweba.'),
      bi('The printer’s tray sits across from the drawer.', 'Katapat ng kahon ang bandeha ng manlilimbag.'),
    ],
    fact: bi(
      'Rizal lacked the money to publish Noli Me Tángere. His friend Máximo Viola financed the printing. The book appeared in Berlin in March 1887. Rizal later gave Viola a galley proof and a copy.',
      'Kulang ang salapi ni Rizal para mailathala ang Noli Me Tángere. Tinustusan ng kaibigan niyang si Máximo Viola ang paglilimbag. Lumabas ang aklat sa Berlin noong Marso 1887. Binigyan ni Rizal si Viola ng pruweba at isang sipi.'
    ),
    source: 'https://rizal.nationalmuseum.gov.ph/scholar/maximo-viola/',
  },
  {
    place: bi('Hong Kong · June 1892', 'Hong Kong · Hunyo 1892'),
    title: bi('Before the crossing', 'Bago tumawid ng dagat'),
    trigger: bi('The sealed envelope', 'Ang selyadong sobre'),
    cover: bi('Lift the clinic ledger', 'Iangat ang talaan ng klinika'),
    clue: bi('Examine the sealed letters', 'Suriin ang mga selyadong liham'),
    clueTitle: bi('Two sealed letters', 'Dalawang selyadong liham'),
    clueText: bi(
      'One for his family. One for the Filipinos. Across both envelopes, an instruction to open them after his death.',
      'Isa para sa pamilya. Isa para sa mga Pilipino. Sa magkabilang sobre, ang bilin na buksan pagkamatay niya.'
    ),
    hesitate: bi('Ring for the next patient', 'Tawagin ang susunod na pasyente'),
    commit: bi('Put the letters in Dr. Marques’s bag', 'Ilagay ang mga sulat sa maletin ni Dr. Marques'),
    completed: bi('The letters left for safekeeping', 'Ang mga liham na ipinagbilin'),
    objectives: [
      bi(
        'A patient is waiting. On the desk, a letter to the Governor says Rizal is coming home.',
        'May naghihintay na pasyente. Nasa mesa ang sulat sa Gobernador. Uuwi si Rizal.'
      ),
      bi(
        'Two envelopes lay beneath the clinic ledger.',
        'May dalawang sobre sa ilalim ng talaan ng klinika.'
      ),
      bi(
        'The letters need a keeper if he takes the ship.',
        'Kailangang may mapag-iwanan ng mga liham kung sasakay siya.'
      ),
      bi(
        'The letters are in safe hands. Their seals are intact.',
        'Naipagbilin na ang mga liham. Buo pa ang mga selyo.'
      ),
    ],
    hints: [
      bi('The clinic ledger will not lie quite flat.', 'Hindi lumalapat nang husto ang talaan ng klinika.'),
      bi('The instructions are on the outside of the envelopes.', 'Nasa labas ng mga sobre ang tagubilin.'),
      bi(
        'Find the place set aside for outgoing letters.',
        'Hanapin ang lagayan ng mga liham na ipagkakatiwala.'
      ),
    ],
    fact: bi(
      'In Hong Kong, Rizal had his family and an eye practice. On 20 June 1892 he wrote letters intended for publication after his death. He returned to Manila knowing that people close to him had suffered and that he was taking a risk.',
      'Kapiling ni Rizal ang pamilya sa Hong Kong, kung saan may klinika siya sa mata. Noong 20 Hunyo 1892, sumulat siya ng mga liham na ipalalabas pagkamatay niya. Nagbalik siya sa Maynila, batid ang panganib at ang dinanas ng mga taong malapit sa kaniya.'
    ),
    source:
      'https://www.cervantesvirtual.com/s3/BVMC_OBRAS/9ba/d25/afa/bed/46f/ebf/4b7/7ef/a68/3db/c2/mimes/9bad25af-abed-46fe-bf4b-77efa683dbc2.pdf',
  },
];
