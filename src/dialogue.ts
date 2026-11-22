import { bi } from './history';

// Spoken lines and exhibit text from the production screenplay, sections 8 and 9.
export const dialogue = {
  F01: bi(
    'Tomorrow at dawn, the firing squad. This afternoon, my family— under guard, a few minutes.',
    'Bukas ng madaling-araw, babarilin ako. ‖ Ngayong hapon, ang pamilya ko— may bantay, ilang minuto lang.'
  ),
  F02: bi(
    "What do I say to them? That I'm at peace— no. I'll ask if they've eaten.",
    "Ano'ng sasabihin ko sa kanila? Na panatag na ang loob ko— hindi. ‖ Itatanong ko kung kumain na sila."
  ),
  B01: bi(
    "The Noli is finished. I can't pay the printer. ‖ Máximo will— Máximo offers. I haven't said yes.",
    'Tapos na ang Noli. Wala akong pambayad sa imprenta. ‖ Si Máximo ang magbabayad— nag-aalok si Máximo. Hindi pa ako pumapayag.'
  ),
  B02: bi(
    "The printer's estimate— where I wouldn't have to look.",
    'Ang kuwenta ng imprenta— isiningit ko kung saan hindi ko makikita.'
  ),
  B03: bi(
    'Two thousand copies. Below, in my pencil: Viola— a loan. Not a gift.',
    'Dalawang libong sipi. Sa ibaba, sulat-lapis ko: Viola— pautang. Hindi regalo.'
  ),
  B04: bi(
    'Taking it costs me— say it— my pride. The drawer costs nothing, and prints nothing.',
    'Kapag tinanggap ko, ang kapalit— sabihin na— ang amor propio ko. ‖ Sa kahon, walang kapalit, at walang malilimbag.'
  ),
  B05: bi(
    "Print it. Máximo, I'll owe you— gladly. No. Not gladly. But I will.",
    'Ilimbag na. Máximo, uutang ako sa iyo— nang maluwag sa loob. ‖ Hindi. Hindi maluwag. Pero uutang ako.'
  ),
  H01: bi(
    "At home, others are punished for my name. ‖ This letter tells the Governor I'm coming— whatever it costs.",
    'Sa atin, iba ang pinarurusahan dahil sa pangalan ko. ‖ Sabi ng sulat na ito sa Gobernador: uuwi ako— anuman ang kapalit.'
  ),
  H02: bi(
    "Under today's patients— the two I wrote yesterday.",
    'Sa ilalim ng mga pasyente ngayong araw— ang dalawang isinulat ko kahapon.'
  ),
  H03: bi(
    'One for my family. One for the Filipinos. To be opened after my death.',
    'Isa para sa pamilya ko. Isa para sa mga Pilipino. ‖ Bubuksan pagkamatay ko.'
  ),
  H04: bi(
    'My parents are safe here. I could ring for the next patient, and stay, and—',
    'Ligtas dito ang mga magulang ko. ‖ Puwede kong tawagin ang susunod na pasyente, manatili, at—'
  ),
  H05: bi(
    'Keep these for me, Doctor. If I die— after. Open them after.',
    'Pakitago mo ito, Doktor. Kung mamatay ako— pagkamatay ko. Saka mo buksan.'
  ),
  F03: bi(
    'My supper stove. Under the lid— nothing. Or rather: room. One page, folded small.',
    'Ang kalan ko, pang-init ng hapunan. Sa ilalim ng takip— wala. ‖ O, mas tama: may puwang. Isang pahina, tiniklop nang maliit.'
  ),
  F04: bi(
    'One line left. Something grander— no. Only this. ‖ ¡Adiós, queridos seres, morir es descansar!',
    'Isang taludtod na lang. Sana mas matayog— hindi. Ito lang. ‖ ¡Adiós, queridos seres, morir es descansar!'
  ),
  F05: bi(
    'A title— let them give it one. Folded in four. Small as nothing.',
    'Pamagat— sila na ang bahala. Tiklop sa apat. Maliit, parang wala.'
  ),
  F06: bi(
    'Into the stove, not the lamp. Who searches a supper stove?',
    "Sa kalan, hindi sa lampara. ‖ Sino'ng maghahalughog sa pang-init ng hapunan?"
  ),
  F07: bi(
    "Have you eaten? Take the stove— warm Mother's supper on it. ‖ There is something inside.",
    'Kumain na ba kayo? Iuwi mo ang kalan— ipag-init mo ng hapunan si Inay. ‖ There is something inside.'
  ),
  F08: bi('…Pepe.', '…Pepe.'),
} as const;
export type CueId = keyof typeof dialogue;

export const cards = {
  T00: bi('SALINLAHI\nHold to set the pen down.', 'SALINLAHI\nPindutin nang matagal para ibaba ang pluma.'),
  T01: bi(
    'Fort Santiago, Manila — the death cell\n29 December 1896, afternoon',
    'Fort Santiago, Maynila — selda ng hinatulan\n29 Disyembre 1896, hapon'
  ),
  T02: bi('Berlin — a rented room\nMarch 1887', 'Berlin — isang inuupahang silid\nMarso 1887'),
  T03: bi('Hong Kong — the eye clinic\nJune 1892', 'Hong Kong — ang klinika sa mata\nHunyo 1892'),
  T04: bi(
    'Hold on what the light is resting on.\nLet go early to change your mind.',
    'Pindutin nang matagal ang tinatamaan ng liwanag.\nBitawan agad kung magbago ang isip.'
  ),
  T05: bi(
    'Lift the page. Read the slip.\nThen choose: the drawer or the tray.',
    'Iangat ang pahina. Basahin ang papel.\nSaka pumili: ang kahon o ang bandeha.'
  ),
  T06: bi(
    "Lift the ledger. Read the envelopes.\nThen choose: the bell or the doctor's bag.",
    'Iangat ang talaan. Basahin ang mga sobre.\nSaka pumili: ang kampanilya o ang maletin.'
  ),
  T07: bi(
    'The pages are safe in the drawer, unread.\nMáximo goes home with his offer still in his coat.',
    'Ligtas sa kahon ang mga pahina, walang nakababasa.\nUmuwi si Máximo, dala pa rin ang alok niya.'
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
