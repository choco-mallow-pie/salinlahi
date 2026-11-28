import { bi } from './history';

// Spoken dialogue: revised 29 Nov 2026 screenplay, sections 5–6 and 8.
// Existing gameplay-dependent cards remain until the corresponding mechanics are implemented.
export const dialogue = {
  F01: bi(
    "Tomorrow morning, they will shoot me. ‖ I need to finish this poem before my family arrives.",
    "Bukas ng umaga, babarilin nila ako. ‖ Kailangan kong matapos ang tulang ito bago dumating ang pamilya ko."
  ),
  F02: bi(
    "I don’t want Mother to see me afraid. ‖ Perhaps I’ll just ask her if she’s eaten.",
    "Ayokong makita ni Inay na natatakot ako. ‖ Siguro tatanungin ko na lang kung kumain na siya."
  ),
  B01: bi(
    "I wrote this book so people would know what’s happening back home.",
    "Isinulat ko ang aklat na ito para malaman ng mga tao ang nangyayari sa ating bayan."
  ),
  B02: bi(
    "Two thousand copies. I don’t have enough money to print them.",
    "Dalawang libong sipi. Hindi sapat ang pera ko para mailimbag ang mga iyon."
  ),
  B03: bi(
    "Máximo is willing to lend me the money. ‖ But I don’t know when I’ll be able to pay him back.",
    "Handang magpautang si Máximo. ‖ Pero hindi ko alam kung kailan ko siya mababayaran."
  ),
  B04: bi(
    "I could destroy these pages and owe no one anything. ‖ But if I give up now, who will hear the stories of my people?",
    "Puwede kong sunugin ang mga pahinang ito at wala akong uutangan. ‖ Pero kung susuko ako ngayon, sino ang makaririnig sa kuwento ng ating mga kababayan?"
  ),
  B05: bi(
    "I can’t give up on this book now. Thank you, Máximo. I’ll see this through.",
    "Hindi ko na puwedeng sukuan ang aklat na ito. Salamat, Máximo. Tatapusin ko ito."
  ),
  H01: bi(
    "People back home are being punished because of me. ‖ I’ve written to the Governor. I’m going back to face the charges.",
    "May mga taong pinarurusahan sa atin dahil sa akin. ‖ Sumulat ako sa Gobernador. Uuwi ako para harapin ang mga paratang."
  ),
  H02: bi(
    "I wrote these yesterday, in case I never return.",
    "Isinulat ko ang mga ito kahapon, sakaling hindi na ako makabalik."
  ),
  H03: bi(
    "One for my family. One for the Filipino people. ‖ They’re to be opened after my death.",
    "Isa para sa pamilya ko. Isa para sa mga Pilipino. ‖ Bubuksan ang mga ito pagkamatay ko."
  ),
  H04: bi(
    "My family is safe here. I have patients who need me. I could stay. ‖ But how can I let innocent people suffer in my place?",
    "Ligtas dito ang pamilya ko. May mga pasyenteng nangangailangan sa akin. Puwede akong manatili rito. ‖ Pero paano ko hahayaang magdusa ang mga inosente dahil sa akin?"
  ),
  H05: bi(
    "Please keep these for me, Doctor. Open them only after my death.",
    "Pakitago ang mga ito, Doktor. Buksan mo lang kapag patay na ako."
  ),
  F03: bi(
    "Maybe I can hide the poem in here.",
    "Baka puwede kong itago rito ang tula."
  ),
  F04: bi(
    "I wish I had more time. There is so much I still want to tell them. ‖ ¡Adiós, queridos seres, morir es descansar!",
    "Sana may oras pa ako. Ang dami ko pang gustong sabihin sa kanila. ‖ ¡Adiós, queridos seres, morir es descansar!"
  ),
  F07: bi(
    "Have you eaten? Take this home for Mother. ‖ There is something inside.",
    "Kumain na ba kayo? Iuwi mo ito para kay Inay. ‖ There is something inside."
  ),
  F08: bi(
    "…Pepe.",
    "…Pepe."
  ),
  B06: bi(
    "All those years of work… for nothing.",
    "Lahat ng taon na ginugol ko rito… nasayang lang."
  ),
  R01: bi(
    "I almost gave up on that book. Tomorrow I’ll be gone, but my words can still reach people. They don’t have to remember my name.",
    "Muntik ko nang sukuan ang aklat na iyon. Bukas, wala na ako, pero may makababasa pa rin ng mga isinulat ko. Hindi nila kailangang maalala ang pangalan ko."
  ),
  R02: bi(
    "I wasn’t the only one who suffered. I hope that when people remember me, they remember those who suffered, too.",
    "Hindi lang ako ang nagdusa. Sana, kapag naalala nila ako, maalala rin nila ang ibang nagdusa."
  ),
} as const;
export type CueId = keyof typeof dialogue;

export const cards = {
  T00: bi('SALINLAHI\nHold to set the pen down.', 'SALINLAHI\nPindutin nang matagal para ibaba ang pluma.'),
  T01: bi(
    'Fort Santiago, Manila — the death cell\n29 December 1896, afternoon',
    'Fort Santiago, Maynila — selda ng hinatulan\n29 Disyembre 1896, hapon'
  ),
  T01b: bi('His unfinished farewell poem\nLater titled Mi Último Adiós', 'Ang di-pa-tapos na tulang pamamaalam\nPinamagatang Mi Último Adiós kalaunan'),
  T02: bi('Berlin — a rented room\nMarch 1887', 'Berlin — isang inuupahang silid\nMarso 1887'),
  T03: bi('Hong Kong — the eye clinic\nJune 1892', 'Hong Kong — ang klinika sa mata\nHunyo 1892'),
  T04: bi(
    'Hold on what the light is resting on.\nLet go early to change your mind.',
    'Pindutin nang matagal ang tinatamaan ng liwanag.\nBitawan agad kung magbago ang isip.'
  ),
  T05: bi(
    'Lift the page. Read the slip.\nThen choose: the fire, drawer, or printer’s tray.',
    'Iangat ang pahina. Basahin ang papel.\nPiliin ang apoy, kahon, o bandeha ng imprenta.'
  ),
  T06: bi(
    "Lift the ledger. Read the envelopes.\nThen choose: the bell or the doctor's bag.",
    'Iangat ang talaan. Basahin ang mga sobre.\nSaka pumili: ang kampanilya o ang maletin.'
  ),
  T07: bi(
    'The pages are safe in the drawer, unread.\nMáximo goes home with his offer still in his coat.',
    'Ligtas sa kahon ang mga pahina, walang nakababasa.\nUmuwi si Máximo, dala pa rin ang alok niya.'
  ),
  T24: bi(
    'WHAT IF? The Noli disappears in the flames.\nNo copies reach the people it was written for.',
    'PAANO KUNG? Naging abo ang Noli sa apoy.\nWalang siping nakarating sa mga taong pinag-alayan nito.'
  ),
  T08: bi(
    'A patient comes in. The mail boat goes out.\nAt home, others go on answering for his name.',
    'Pumasok ang pasyente. Umalis ang barko.\nSa atin, iba pa rin ang nananagot sa pangalan niya.'
  ),
  T09: bi('Noli me tángere — a proof sheet', 'Noli me tángere — pruweba ng limbag'),
  T10: bi('A sealed letter', 'Isang selyadong sulat'),
  T11: bi('Back to Fort Santiago', 'Balik sa Fort Santiago'),
  T12: bi('Berlin, March 1887 — the Noli goes to press', 'Berlin, Marso 1887 — ipinalimbag ang Noli'),
  T13: bi(
    'Hong Kong, June 1892 — two letters left in safekeeping',
    'Hong Kong, Hunyo 1892 — dalawang sulat, ipinatago'
  ),
  T14: bi('The Record', 'Ang Tala'),
  T15: bi(
    'BERLIN, 1887. Máximo Viola offered the loan that paid for the first 2,000 copies of Noli me tángere. Rizal thanked him with a galley proof and a copy of the book. Source: National Museum of the Philippines.',
    'BERLIN, 1887. Inalok ni Máximo Viola ang pautang na ipinambayad sa unang 2,000 sipi ng Noli me tángere. Bilang pasasalamat, binigyan siya ni Rizal ng pruweba ng limbag at isang sipi ng aklat. Sanggunian: National Museum of the Philippines.'
  ),
  T16: bi(
    'HONG KONG, 20 JUNE 1892. Rizal sealed two letters, one to his family and one to the Filipinos. He left them with Dr. Lourenço Pereira Marques, to be opened after his death. Source: Epistolario Rizalino, vol. III.',
    'HONG KONG, 20 HUNYO 1892. Sinelyuhan ni Rizal ang dalawang sulat, isa sa pamilya niya at isa sa mga Pilipino. Ipinatago niya ang mga ito kay Dr. Lourenço Pereira Marques, para buksan pagkamatay niya. Sanggunian: Epistolario Rizalino, tomo III.'
  ),
  T17: bi(
    'HONG KONG, 21 JUNE 1892. He wrote to Governor-General Despujol that he was coming to answer the charges himself, because others were being persecuted on his account. He travelled on the same mail boat as the letter. Source: the letter, as published by Ambeth Ocampo.',
    'HONG KONG, 21 HUNYO 1892. Sumulat siya kay Gobernador-Heneral Despujol: uuwi siya para siya mismo ang sumagot sa mga paratang, dahil iba ang inuusig nang dahil sa kanya. Sumakay siya sa barkong may dala ng sulat ding iyon. Sanggunian: ang sulat, ayon sa paglalathala ni Ambeth Ocampo.'
  ),
  T18: bi(
    'FORT SANTIAGO, 29 DECEMBER 1896. His family visited him the day before he died. He left them a small alcohol stove with an untitled poem folded inside. Sources: Intramuros Administration; National Parks Development Committee.',
    'FORT SANTIAGO, 29 DISYEMBRE 1896. Dinalaw siya ng pamilya isang araw bago siya namatay. Iniwan niya sa kanila ang isang maliit na kalang de-alkohol na may nakatiklop na tulang walang pamagat sa loob. Mga sanggunian: Intramuros Administration; National Parks Development Committee.'
  ),
  T19: bi(
    'A STOVE, NOT A LAMP. The stove warmed food; the lamp gave light. Retellings often swap them, and they also differ on which sister carried the stove out. Sources: the same two.',
    'KALAN, HINDI LAMPARA. Pang-init ng pagkain ang kalan; pang-ilaw ang lampara. Madalas silang mapagpalit sa mga salaysay, at magkakaiba rin ang sinasabi kung sinong kapatid ang nag-uwi ng kalan. Mga sanggunian: ang dalawa ring iyon.'
  ),
  T20: bi(
    'BAGUMBAYAN, 30 DECEMBER 1896. Rizal was shot at 7:03 in the morning, where Rizal Park is now. Others later gave the poem the title it carries, Mi último adiós. Sources: National Parks Development Committee; Intramuros Administration.',
    'BAGUMBAYAN, 30 DISYEMBRE 1896. Binaril si Rizal nang 7:03 ng umaga, sa kinalalagyan ngayon ng Rizal Park. Iba ang nagbigay sa tula ng pamagat nito, Mi último adiós. Mga sanggunian: National Parks Development Committee; Intramuros Administration.'
  ),
  T21: bi(
    "WHAT WE STAGED. Rizal's spoken thoughts here are invented, except the poem's last line and the whisper at the door. The proof and envelope on his table, the loan slip, the bell and the doctor's bag are staging, and no one knows the hour he wrote.",
    'ANG AMING ITINANGHAL. Kathang-isip ang mga sinasabi ni Rizal dito, maliban sa huling taludtod ng tula at sa bulong sa may pinto. Pagtatanghal lamang ang pruweba at sobre sa mesa niya, ang papel ng pautang, ang kampanilya at ang maletin; at walang nakaaalam kung anong oras siya sumulat.'
  ),
  T22: bi(
    'WAYS BACK. The proof returns you to Berlin, and the envelope to Hong Kong. The pen begins the afternoon again.',
    'MGA DAANG PABALIK. Ibinabalik ka ng pruweba sa Berlin, at ng sobre sa Hong Kong. Sinisimulan muli ng pluma ang hapon.'
  ),
  T23: bi('Begin the afternoon again', 'Simulan muli ang hapon'),
} as const;
