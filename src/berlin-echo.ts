import { bi, read, type Language, type Line } from './history';

// The burn is an imagined consequence. It never replaces Rizal's real decision.
export const BERLIN_ECHO_VOICE_AT = 1.65;
export const BERLIN_ECHO_REWIND_AT = 6.6;
export const BERLIN_ECHO_END_AT = 9.2;

export type BerlinEchoBeat = 'burning' | 'loss' | 'rewinding' | 'recovered';

export function berlinEchoBeat(elapsed: number): BerlinEchoBeat {
  if (elapsed < 2.0) return 'burning';
  if (elapsed < BERLIN_ECHO_REWIND_AT) return 'loss';
  return 'rewinding';
}

const copy: Record<BerlinEchoBeat, { kicker: Line; message: Line; note: Line }> = {
  burning: {
    kicker: bi('WHAT IF?', 'PAANO KUNG?'),
    message: bi('The only manuscript of the Noli is burning.', 'Nasusunog ang kaisa-isang manuskrito ng Noli.'),
    note: bi('An imagined choice', 'Isang kathang-isip na pasya'),
  },
  loss: {
    kicker: bi('THE WORDS ARE GONE', 'NAGLAHO ANG MGA SALITA'),
    message: bi(
      'The people he wrote about will never have their stories read.',
      'Wala nang makababasa sa kuwento ng mga taong ipinagtanggol niya.'
    ),
    note: bi('Rizal did not burn the manuscript', 'Hindi sinunog ni Rizal ang manuskrito'),
  },
  rewinding: {
    kicker: bi('THIS DID NOT HAPPEN', 'HINDI ITO ANG NANGYARI'),
    message: bi('The ashes turn back into pages. There is still a choice.', 'Nagbabalik ang mga pahina mula sa abo. Maaari pa siyang pumili.'),
    note: bi('Returning to the real decision', 'Nagbabalik sa tunay na pasya'),
  },
  recovered: {
    kicker: bi('THE PAGES ARE SAFE', 'LIGTAS ANG MGA PAHINA'),
    message: bi(
      'Máximo is still offering his help. Hold the printer’s tray to let the book reach people.',
      'Handa pa ring tumulong si Máximo. Diinan ang bandeha ng imprenta upang mabasa ng mga tao ang aklat.'
    ),
    note: bi('Look for the highlighted printer’s tray', 'Hanapin ang maliwanag na bandeha ng imprenta'),
  },
};

export function berlinEchoCopy(beat: BerlinEchoBeat, lang: Language) {
  const entry = copy[beat];
  return {
    kicker: read(entry.kicker, lang),
    message: read(entry.message, lang),
    note: read(entry.note, lang),
  };
}
