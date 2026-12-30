import type { Edition } from '../editions';
import type { Instrument } from './band';

/** Nota en semitonos desde do (null es silencio) y duración en semicorcheas. */
type Phrase = [number | null, number][];

/** Ambiente de cada compás, de lo más verbenero a lo más discotequero. */
type Section = 'polka' | 'dance' | 'break' | 'drop' | 'storm';

export interface Song {
  melody: Phrase;
  /** Un acorde por compás. */
  chords: number[][];
  /** Compases cuyo acorde cambia a la mitad. */
  turns?: Record<number, number[]>;
  sections: Section[];
  tempo: number;
  /** Sube de tono en cada vuelta. */
  climbs: boolean;
}

export interface Note {
  instrument: Instrument;
  pitch?: number;
  volume: number;
  /** Semicorcheas que dura; sin ellas suena la muestra entera. */
  steps?: number;
}

const C = [0, 4, 7];
const F = [5, 9, 12];
const G = [7, 11, 14];
const repeat = <T>(count: number, value: T): T[] => Array<T>(count).fill(value);

const JINGLE: Phrase = [
  [4, 4], [4, 4], [4, 8], [4, 4], [4, 4], [4, 8], [4, 4], [7, 4], [0, 6], [2, 2], [4, 16],
  [5, 4], [5, 4], [5, 6], [5, 2], [5, 4], [4, 4], [4, 4], [4, 2], [4, 2],
];
const HALLS: Phrase = [
  [7, 6], [5, 2], [4, 4], [2, 4], [0, 4], [2, 4], [4, 4], [0, 4],
  [2, 2], [4, 2], [5, 2], [2, 2], [4, 6], [2, 2], [0, 4], [-1, 4], [0, 8],
];

/** «Jingle Bells» (1857) y «Deck the Halls» (tradicional): de polca de pueblo a discoteca. */
const PARTY: Song = {
  melody: [
    ...JINGLE, [4, 4], [2, 4], [2, 4], [4, 4], [2, 8], [7, 8],
    ...JINGLE, [7, 4], [7, 4], [5, 4], [2, 4], [0, 16],
    ...HALLS, ...HALLS,
    [2, 6], [4, 2], [5, 4], [2, 4], [4, 6], [5, 2], [7, 4], [2, 4],
    [4, 2], [6, 2], [7, 4], [9, 2], [11, 2], [12, 4], [11, 4], [9, 4], [7, 8],
    ...HALLS,
  ],
  chords: [
    C, C, C, C, F, C, G, G, C, C, C, C, F, C, G, C,
    C, C, G, C, C, C, G, C, G, C, G, G, C, C, G, C,
  ],
  sections: [
    ...repeat<Section>(8, 'polka'), ...repeat<Section>(8, 'dance'),
    ...repeat<Section>(4, 'break'), ...repeat<Section>(8, 'drop'), ...repeat<Section>(4, 'polka'),
  ],
  tempo: 128,
  climbs: true,
};

const chime = (up: number): Phrase => [[10 + up, 4], [9 + up, 2], [10 + up, 2], [7 + up, 4], [7 + up, 2], [null, 2]];
/** Motivo de «Shchedryk», de Leontóvych (1916, dominio público), para las noches de jefe. */
const BOSS: Song = {
  melody: [
    ...chime(0), ...chime(0), ...chime(0), ...chime(0), ...chime(5), ...chime(5), ...chime(0), [10, 4], [9, 4], [7, 8],
    ...chime(12), ...chime(12), ...chime(12), ...chime(12), ...chime(5), ...chime(5), ...chime(0), [10, 4], [9, 4], [7, 8],
  ],
  chords: [
    [7, 10, 14], [5, 10, 14], [3, 7, 10], [2, 7, 10], [0, 3, 7], [3, 7, 12], [2, 6, 9], [7, 10, 14],
    [7, 10, 14], [5, 10, 14], [3, 7, 10], [2, 7, 10], [0, 3, 7], [3, 7, 12], [2, 6, 9], [7, 10, 14],
  ],
  sections: repeat<Section>(16, 'storm'),
  tempo: 136,
  climbs: false,
};

const Cm = [0, 3, 7];
const D = [2, 6, 9];
const Db = [1, 5, 8];
const Eb = [3, 7, 10];
const Bb = [10, 14, 17];
const Ab = [8, 12, 15];

/** «En la gruta del rey de la montaña», de Grieg (1875): pregunta y respuesta. */
const CAVE: Phrase = [
  [0, 2], [2, 2], [3, 2], [5, 2], [7, 2], [3, 2], [7, 4], [6, 2], [2, 2], [6, 4], [5, 2], [1, 2], [5, 4],
  [0, 2], [2, 2], [3, 2], [5, 2], [7, 2], [3, 2], [7, 2], [12, 2], [10, 2], [7, 2], [3, 2], [7, 2], [10, 8],
];
const CAVE_HIGH: Phrase = [
  [7, 2], [9, 2], [11, 2], [12, 2], [14, 2], [11, 2], [14, 4], [15, 2], [11, 2], [15, 4], [14, 2], [11, 2], [14, 4],
  [7, 2], [9, 2], [11, 2], [12, 2], [14, 2], [11, 2], [14, 4], [15, 2], [11, 2], [15, 4], [14, 8],
];
/** «Marcha fúnebre», de Chopin (1839). */
const FUNERAL: Phrase = [
  [0, 4], [0, 3], [0, 1], [0, 4], [3, 3], [2, 1], [2, 3], [0, 1], [0, 3], [-1, 1], [0, 8],
];
const CAVE_CHORDS = [Cm, D, Cm, Eb];
const HIGH_CHORDS = [G, [8, 11, 15], G, [8, 11, 15]];
const slower = (phrase: Phrase): Phrase => phrase.map(([note, steps]) => [note, steps * 2]);

/** Empieza de puntillas y acaba en estampida, como manda Grieg. */
const HAUNTED_PARTY: Song = {
  melody: [
    ...slower(CAVE), ...CAVE, ...CAVE_HIGH, ...FUNERAL, ...FUNERAL, ...CAVE, ...CAVE_HIGH, ...CAVE,
  ],
  chords: [
    Cm, Cm, D, Db, Cm, Cm, Eb, Eb, ...CAVE_CHORDS, ...HIGH_CHORDS,
    Cm, G, Cm, G, ...CAVE_CHORDS, ...HIGH_CHORDS, ...CAVE_CHORDS,
  ],
  turns: { 9: Db, 13: G, 15: G, 17: Cm, 19: Cm, 21: Db, 25: G, 27: G, 29: Db },
  sections: PARTY.sections,
  tempo: 126,
  climbs: true,
};

/** «Dies irae» (siglo XIII). */
const wrath = (up: number): Phrase => [
  [3 + up, 4], [2 + up, 4], [3 + up, 4], [0 + up, 4], [2 + up, 4], [-2 + up, 4], [0 + up, 8],
  [3 + up, 4], [5 + up, 2], [3 + up, 2], [2 + up, 4], [0 + up, 4], [-2 + up, 4], [2 + up, 2], [3 + up, 2], [2 + up, 4], [0 + up, 4],
];
/** «Tocata y fuga en re menor», de Bach. */
const toccata = (up: number): Phrase => [
  [7 + up, 2], [5 + up, 2], [7 + up, 12], [5 + up, 2], [3 + up, 2], [2 + up, 2], [0 + up, 2], [-1 + up, 4], [0 + up, 4],
  [7 + up, 4], [2 + up, 2], [3 + up, 2], [-1 + up, 4], [0 + up, 4], [-1 + up, 4], [2 + up, 4], [5 + up, 4], [8 + up, 4],
];
const DOOM = [Cm, Bb, Ab, Bb, Cm, G, G, [2, 5, 8, 11]];
const HAUNTED_BOSS: Song = {
  melody: [...wrath(0), ...toccata(0), ...wrath(12), ...toccata(12)],
  chords: [...DOOM, ...DOOM],
  turns: { 1: Cm, 3: Cm, 6: Cm, 9: Cm, 11: Cm, 14: Cm },
  sections: repeat<Section>(16, 'storm'),
  tempo: 138,
  climbs: false,
};

/** «Auld Lang Syne» (tradicional escocesa). El último pie de cada frase ya es el principio de la siguiente. */
const SYNE_END: Phrase = [
  [7, 6], [4, 2], [4, 4], [0, 4], [2, 6], [0, 2], [2, 4], [4, 4], [0, 6], [-3, 2], [-3, 4], [-5, 4],
];
const SYNE: Phrase = [
  [0, 6], [0, 2], [0, 4], [4, 4], [2, 6], [0, 2], [2, 4], [4, 4], [0, 6], [0, 2], [4, 4], [7, 4], [9, 12], [9, 4],
  ...SYNE_END, [0, 12], [9, 4],
];
const SYNE_CHORUS: Phrase = [
  [7, 6], [4, 2], [4, 4], [0, 4], [2, 6], [0, 2], [2, 4], [9, 4], [7, 6], [4, 2], [4, 4], [7, 4], [9, 12], [12, 4],
  ...SYNE_END, [0, 16],
];
/** «Himno a la alegría», de Beethoven (1824). */
const JOY: Phrase = [
  [4, 4], [4, 4], [5, 4], [7, 4], [7, 4], [5, 4], [4, 4], [2, 4], [0, 4], [0, 4], [2, 4], [4, 4],
];
const JOY_CHORDS = [C, G, C, G, C, G, C, G];
const FESTIVE_PARTY: Song = {
  melody: [
    ...SYNE, ...SYNE_CHORUS, ...JOY, [4, 6], [2, 2], [2, 8],
    ...JOY, [4, 6], [2, 2], [2, 8], ...JOY, [2, 6], [0, 2], [0, 8], ...SYNE_END, [0, 12], [-5, 4],
  ],
  chords: [C, G, C, F, C, G, F, C, C, G, C, F, C, G, F, C, C, G, C, G, ...JOY_CHORDS, C, G, F, C],
  turns: { 27: C },
  sections: PARTY.sections,
  tempo: 128,
  climbs: true,
};

const knock = (note: number, fall: number, rest: number): Phrase => [[null, 2], [note, 2], [note, 2], [note, 2], [fall, rest]];
/** El destino llama a la puerta: «Quinta sinfonía», de Beethoven (1808). */
const fate = (up: number): Phrase => [
  ...knock(7 + up, 3 + up, 8), ...knock(5 + up, 2 + up, 8),
  ...knock(7, 3, 2), [8, 2], [8, 2], [8, 2], [7, 2], [15, 2], [15, 2], [15, 2], [12, 8],
  ...knock(7, 2, 2), [8, 2], [8, 2], [8, 2], [7, 2], [17, 2], [17, 2], [17, 2], [14, 8],
  [19, 2], [19, 2], [17, 2], [15, 2], [14, 8], [19, 2], [19, 2], [17, 2], [15, 2], [14, 4], [7, 4],
];
const FATE_CHORDS = [Cm, G, Cm, Cm, G, G, G, G];
const FESTIVE_BOSS: Song = {
  melody: [...fate(0), ...fate(12)],
  chords: [...FATE_CHORDS, ...FATE_CHORDS],
  sections: repeat<Section>(16, 'storm'),
  tempo: 140,
  climbs: false,
};

export const SONGS: Record<Edition, Record<'PARTY' | 'BOSS', Song>> = {
  christmas: { PARTY, BOSS },
  halloween: { PARTY: HAUNTED_PARTY, BOSS: HAUNTED_BOSS },
  newyear: { PARTY: FESTIVE_PARTY, BOSS: FESTIVE_BOSS },
};

/** Semicorchea en la que empieza cada nota de la melodía. */
const starts = new Map<Song, Map<number, [number, number]>>();
function melodyAt(song: Song, step: number): [number, number] | undefined {
  let map = starts.get(song);
  if (!map) {
    starts.set(song, (map = new Map()));
    let at = 0;
    for (const [note, steps] of song.melody) {
      if (note !== null) map.set(at, [note, steps]);
      at += steps;
    }
  }
  return map.get(step);
}

/** Lo que suena en una semicorchea. `heat` va de 0 a 1 según arda la partida. */
export function mix(song: Song, step: number, lap: number, heat: number): Note[] {
  const notes: Note[] = [];
  const add = (instrument: Instrument, volume: number, pitch?: number, steps?: number) =>
    void notes.push({ instrument, volume, pitch, steps });
  const beat = step % 16;
  const bar = Math.floor(step / 16);
  const section = song.sections[bar];
  const key = song.climbs ? (lap % 3) * 2 : 0;
  const chord = ((beat >= 8 && song.turns?.[bar]) || song.chords[bar]).map((note) => note + key);
  const root = chord[0];
  const fill = bar % 4 === 3 && beat >= 8;
  const even = beat % 2 === 0;
  /** Los duendes no pasan de cierta nota: por encima cantan una octava más abajo. */
  const sing = (note: number) => (note > 9 ? note - 12 : note);

  const sung = melodyAt(song, step);
  if (sung) {
    const [note, steps] = [sung[0] + key, Math.min(sung[1], 7)];
    if (section === 'polka') add('kazoo', 0.42, note, steps);
    if (section === 'break') add('bell', 0.75, note + 12);
    if (section === 'storm') add('bell', 0.55, note > 12 ? note : note + 12);
    if (section === 'storm' && heat > 0.3) add('lead', 0.26, note, steps);
    if (section === 'dance' || section === 'drop') {
      add('lead', 0.36, note, steps);
      add('choir', section === 'drop' ? 0.34 : 0.26, sing(note), steps);
    }
    // Con la cosa caliente, los duendes cantan siempre.
    if (heat > 0.45 && (section === 'polka' || section === 'storm')) add('choir', 0.28, sing(note), steps);
  }
  // Las notas largas rebotan con dos campanillas.
  for (const [late, up] of [[4, 12], [6, 0]]) {
    const long = melodyAt(song, step - late);
    if (long && long[1] >= 8 && section !== 'break') add('bell', 0.3, long[0] + key + up);
  }

  if (section === 'polka') {
    // Chum-pa, chum-pa.
    if (beat % 8 === 0) {
      add('kick', 0.62);
      add('tuba', 0.62, root - 24 + (beat === 8 ? -5 : 0));
    }
    if (beat % 8 === 4) {
      add('clap', 0.36);
      for (const note of chord) add('squeeze', 0.26, note - 12, 1.6);
    }
    if (even) add('sleigh', beat % 4 === 0 ? 0.5 : 0.3);
    if (heat > 0.2 && beat % 4 === 2) for (const note of chord) add('squeeze', 0.17, note - 12, 1);
    if (fill && beat % 4 === 2) add('clap', 0.3);
  } else if (section === 'break') {
    if (beat % 8 === 4) add('clap', 0.3);
    if (even) add('sleigh', 0.4);
    if (even) add('arp', 0.16, chord[(beat / 2) % 3] + 12);
    if (bar % 4 === 3 && beat % 2 === 0) add('clap', 0.14 + beat * 0.02);
    if (bar % 4 === 2 && beat === 0) add('riser', 0.32);
  } else {
    const hard = section === 'drop' || section === 'storm';
    if (beat % 4 === 0) add('kick', 0.85);
    if (fill && even && bar % 8 === 7) add('clap', 0.34);
    else if (beat % 8 === 4) add('clap', 0.46);
    if (beat % 4 === 2) add('open', 0.42);
    else if (hard || heat > 0.25) add('hat', 0.3);
    if (even) add('sleigh', 0.26);
    if (beat % 4 !== 0 && even) add('bass', 0.6, root - 36 + (beat % 8 === 6 ? 12 : 0), 1.8);
    if (heat > 0.5 && beat % 4 === 3) add('bass', 0.45, root - 36, 1);
    if ([0, 3, 6, 10].includes(beat)) for (const note of chord) add('stab', hard ? 0.24 : 0.19, note - 12, 2);
    if (hard || heat > 0.2) add('arp', 0.12 + heat * 0.06, chord[beat % 3] + (beat % 4 === 3 ? 12 : 0));
  }

  if (section === 'drop' && bar % 2 === 1 && (beat === 4 || beat === 12)) add('hey', 0.4);
  if (section === 'storm' && bar % 4 === 3 && beat === 12) add('hey', 0.5, -3);
  if (section === 'break' && bar % 4 === 3 && beat === 12) add('hey', 0.6, 2);
  if (section !== 'storm' && bar % 8 === 7 && [8, 11, 14].includes(beat)) add('ho', 0.7);
  if (song.climbs && bar === 20 && beat === 0) add('yay', 0.55);
  return notes;
}

export const stepsOf = (song: Song): number => song.melody.reduce((sum, [, steps]) => sum + steps, 0);
