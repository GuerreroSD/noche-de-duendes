import { pick } from '../editions';
import { mix, type Note, type Song } from './score';
import { gain, hiss, tone } from './synth';
import { prepare, speak, type Tone, voiceOf } from './voices';
import type { Color, PieceType } from '../game/rules';

type Draw = (out: AudioNode, context: OfflineAudioContext) => void;
interface Recipe {
  seconds: number;
  /** Nota a la que se graba, en semitonos desde el do central agudo; las demás se afinan al tocar. */
  root: number;
  draw: Draw;
}

const hertz = (semitone: number) => 523.25 * 2 ** (semitone / 12);

/** Una sílaba dicha por un personaje, para usarla como un instrumento más. */
const shout = (color: Color, type: PieceType, variant: number, text: string, tone: Tone): Draw => (out) => {
  const who = voiceOf(type, color, variant);
  speak(out, 0, who, tone, prepare(text, who, tone));
};

const singer: Draw = (out) => {
  const who = { ...voiceOf('p', 'w', 1), pitch: hertz(0), wobble: 0.3, slow: 1.9 };
  speak(out, 0, who, 'plain', prepare('laaaa', who, 'plain'));
};

/** Cada instrumento se dibuja una vez con osciladores; después tocar una nota apenas cuesta. */
const RECIPES = {
  kick: { seconds: 0.3, root: 0, draw: (out) => {
    tone(out, 0, 165, { type: 'sine', volume: 0.95, length: 0.28, slide: 38 });
    hiss(out, 0, 'highpass', 3000, 0.12, 0.012);
  } },
  clap: { seconds: 0.2, root: 0, draw: (out) => [0, 0.012, 0.026].forEach((at) => hiss(out, at, 'bandpass', 1700, 0.55, 0.12)) },
  hat: { seconds: 0.06, root: 0, draw: (out) => hiss(out, 0, 'highpass', 8200, 0.22, 0.045) },
  open: { seconds: 0.2, root: 0, draw: (out) => hiss(out, 0, 'highpass', 7600, 0.24, 0.17) },
  sleigh: { seconds: 0.13, root: 0, draw: (out) => {
    for (const f of [5270, 6480, 7130]) tone(out, 0, f, { type: 'square', volume: 0.05, length: 0.1 });
  } },
  riser: { seconds: 1.95, root: 0, draw: (out, context) => {
    const swell = gain(context);
    swell.gain.setValueAtTime(0.001, 0);
    swell.gain.exponentialRampToValueAtTime(3, 1.85);
    swell.gain.linearRampToValueAtTime(0, 1.92);
    swell.connect(out);
    hiss(swell, 0, 'bandpass', 500, 1, 6, 9000 * 3);
    tone(swell, 0, 220, { type: 'sawtooth', volume: 0.25, length: 6, slide: 220 * 2 ** 9, bright: 2500 });
  } },
  tuba: { seconds: 0.45, root: -24, draw: (out) => {
    tone(out, 0, hertz(-24), { type: 'sawtooth', volume: 0.5, length: 0.34, attack: 0.02, bright: 900 });
    tone(out, 0, hertz(-24), { type: 'sine', volume: 0.55, length: 0.4, attack: 0.012 });
  } },
  bass: { seconds: 0.4, root: -36, draw: (out) => {
    tone(out, 0, hertz(-36), { type: 'sawtooth', volume: 0.55, length: 0.34, bright: 1500 });
    tone(out, 0, hertz(-36), { type: 'square', volume: 0.22, length: 0.3, bright: 800, detune: 8 });
    tone(out, 0, hertz(-36), { type: 'sine', volume: 0.45, length: 0.36 });
  } },
  /** Acordeón. */
  squeeze: { seconds: 0.4, root: 0, draw: (out) => {
    for (const detune of [-9, 9]) tone(out, 0, hertz(0), { type: 'sawtooth', volume: 0.2, length: 0.36, attack: 0.012, detune, bright: 4200 });
  } },
  stab: { seconds: 0.4, root: 0, draw: (out) => {
    for (const detune of [-12, 0, 12]) tone(out, 0, hertz(0), { type: 'sawtooth', volume: 0.16, length: 0.32, detune, bright: 5200 });
  } },
  arp: { seconds: 0.18, root: 12, draw: (out) => tone(out, 0, hertz(12), { type: 'square', volume: 0.3, length: 0.15, bright: 5000 }) },
  bell: { seconds: 1.1, root: 12, draw: (out) => {
    tone(out, 0, hertz(12), { volume: 0.4, length: 1.05 });
    tone(out, 0, hertz(12) * 2.76, { volume: 0.14, length: 0.45 });
    tone(out, 0, hertz(12) * 5.4, { volume: 0.06, length: 0.16 });
  } },
  /** Silbato de kazoo: nasal y gamberro. */
  kazoo: { seconds: 2.2, root: 0, draw: (out, context) => {
    const throat = gain(context, 0.55);
    throat.connect(out);
    const note = tone(throat, 0, hertz(0), { type: 'sawtooth', volume: 0.5, length: 5, attack: 0.02, bright: 3600 });
    const shake = context.createOscillator();
    shake.frequency.value = 6.2;
    shake.connect(gain(context, 14)).connect(note.detune);
    shake.start();
    tone(throat, 0, hertz(0), { type: 'square', volume: 0.3, length: 5, attack: 0.02, detune: 7, bright: 2600 });
  } },
  lead: { seconds: 2.2, root: 0, draw: (out) => {
    for (const detune of [-10, 10]) tone(out, 0, hertz(0), { type: 'sawtooth', volume: 0.24, length: 4, detune, bright: 7000 });
    tone(out, 0, hertz(12), { type: 'square', volume: 0.12, length: 3, bright: 5000 });
  } },
  choir: { seconds: 1.2, root: 0, draw: singer },
  ho: { seconds: 0.5, root: 0, draw: shout('w', 'k', 0, '¡Jo!', 'loud') },
  hey: { seconds: 0.45, root: 0, draw: (out, context) => {
    for (const variant of [0, 1, 2]) {
      const seat = gain(context, 0.55);
      seat.connect(out);
      shout('b', 'p', variant, '¡Jey!', 'loud')(seat, context);
    }
  } },
  yay: { seconds: 0.9, root: 0, draw: (out, context) => {
    for (const variant of [0, 1, 2]) {
      const seat = gain(context, 0.5);
      seat.connect(out);
      shout('w', 'p', variant, '¡Yujuuu!', 'loud')(seat, context);
    }
  } },
} satisfies Record<string, Recipe>;

export type Instrument = keyof typeof RECIPES;

/** La misma orquesta, pasada por el cementerio. */
const HAUNTED: Partial<Record<Instrument, Recipe>> = {
  /** Huesos en vez de cascabeles. */
  sleigh: { seconds: 0.1, root: 0, draw: (out) => {
    tone(out, 0, 1480, { type: 'triangle', volume: 0.16, length: 0.05 });
    tone(out, 0.012, 1130, { type: 'triangle', volume: 0.11, length: 0.06 });
    hiss(out, 0, 'bandpass', 2900, 0.08, 0.02);
  } },
  /** Órgano de iglesia. */
  squeeze: { seconds: 0.5, root: 0, draw: (out) => {
    for (const [up, volume] of [[-12, 0.11], [0, 0.15], [12, 0.08], [19, 0.04], [24, 0.035]]) {
      tone(out, 0, hertz(up), { type: 'sine', volume, length: 0.46, attack: 0.016 });
      tone(out, 0, hertz(up), { type: 'square', volume: volume * 0.16, length: 0.42, attack: 0.016, bright: 3200 });
    }
  } },
  /** Theremín: se desliza hasta la nota y tiembla. */
  kazoo: { seconds: 2.2, root: 0, draw: (out, context) => {
    const hand = gain(context, 0.5);
    hand.connect(out);
    const shake = context.createOscillator();
    shake.frequency.value = 5.6;
    const depth = gain(context, 32);
    shake.connect(depth);
    for (const [up, type, volume] of [[0, 'sine', 0.55], [0, 'triangle', 0.3], [12, 'sine', 0.1]] as const) {
      const note = tone(hand, 0, hertz(up), { type, volume, length: 5, attack: 0.03 });
      note.detune.setValueAtTime(-190, 0);
      note.detune.linearRampToValueAtTime(0, 0.07);
      depth.connect(note.detune);
    }
    shake.start();
  } },
  /** Coro de fantasmas. */
  choir: { seconds: 1.2, root: 0, draw: (out) => {
    const who = { ...voiceOf('r', 'w', 0), pitch: hertz(0), wobble: 0.4, breath: 0.25, slow: 1.9 };
    speak(out, 0, who, 'plain', prepare('uuuuu', who, 'plain'));
  } },
  ho: { seconds: 0.5, root: 0, draw: shout('w', 'k', 0, '¡Ja!', 'loud') },
  hey: { seconds: 0.45, root: 0, draw: (out, context) => {
    for (const variant of [0, 1, 2]) {
      const seat = gain(context, 0.55);
      seat.connect(out);
      shout('w', 'p', variant, '¡Bu!', 'loud')(seat, context);
    }
  } },
};

/** En Nochevieja, copas que brindan y un bebé que dirige. */
const FESTIVE: Partial<Record<Instrument, Recipe>> = {
  sleigh: { seconds: 0.16, root: 0, draw: (out) => {
    for (const [f, volume] of [[3140, 0.09], [4710, 0.05], [7300, 0.03]]) tone(out, 0, f, { type: 'sine', volume, length: 0.14 });
  } },
  ho: { seconds: 0.5, root: 0, draw: shout('w', 'k', 0, '¡Ey!', 'loud') },
};

const recipes: Record<Instrument, Recipe> = { ...RECIPES, ...pick({ christmas: {}, halloween: HAUNTED, newyear: FESTIVE }) };
const RATE = 32000;

type Samples = Record<Instrument, AudioBuffer>;

/** Graba todos los instrumentos, de uno en uno para no acaparar el procesador. */
export async function record(): Promise<Samples> {
  const samples = {} as Samples;
  for (const [name, { seconds, draw }] of Object.entries(recipes) as [Instrument, Recipe][]) {
    const context = new OfflineAudioContext(1, Math.ceil(seconds * RATE), RATE);
    draw(context.destination, context);
    samples[name] = await context.startRendering();
  }
  return samples;
}

/** Toca una partitura: cuanto más arde la partida, más deprisa y con más instrumentos. */
export class Band {
  song: Song;
  /** De 0 (tranquila) a 1 (desatada). */
  heat = 0;
  private step = 0;
  private lap = 0;
  private pumped: GainNode;
  private front: GainNode;

  constructor(
    private out: AudioNode,
    private samples: Samples,
    song: Song,
    public nextAt = 0,
  ) {
    const { context } = out;
    this.song = song;
    // El bajo y los acordes se agachan con cada bombo.
    this.pumped = gain(context, 1);
    this.pumped.connect(out);
    this.front = gain(context, 1);
    this.front.connect(out);
    const echo = context.createDelay(1);
    echo.delayTime.value = 0.35;
    const again = gain(context, 0.3);
    this.front.connect(gain(context, 0.28)).connect(echo).connect(again).connect(echo);
    echo.connect(out);
  }

  change(song: Song): void {
    if (this.song === song) return;
    this.song = song;
    this.step = this.lap = 0;
  }

  /** Programa todo lo que suene antes de `until`. */
  fill(until: number): void {
    while (this.nextAt < until) {
      const length = 60 / (this.song.tempo + this.heat * 22) / 4;
      // Un poco de contoneo: las semicorcheas débiles llegan tarde.
      const at = this.nextAt + (this.step % 2 ? length * 0.15 : 0);
      for (const note of mix(this.song, this.step, this.lap, this.heat)) this.play(note, at, length);
      this.nextAt += length;
      if (++this.step === this.song.chords.length * 16) {
        this.step = 0;
        this.lap++;
      }
    }
  }

  private play({ instrument, pitch = 0, volume, steps }: Note, at: number, length: number): void {
    const { context } = this.out;
    const source = context.createBufferSource();
    source.buffer = this.samples[instrument];
    source.playbackRate.value = 2 ** ((pitch - recipes[instrument].root) / 12);
    const level = gain(context, volume);
    source.start(at);
    if (steps) {
      const off = at + Math.max(0.1, steps * length * 0.92);
      level.gain.setValueAtTime(volume, off);
      level.gain.linearRampToValueAtTime(0, off + 0.04);
      source.stop(off + 0.05);
    }
    const seat = ['bass', 'stab', 'squeeze', 'arp'].includes(instrument) ? this.pumped
      : ['kazoo', 'lead', 'choir', 'bell'].includes(instrument) ? this.front : this.out;
    source.connect(level).connect(seat);
    if (instrument === 'kick' && volume > 0.6) {
      this.pumped.gain.setValueAtTime(0.35, at);
      this.pumped.gain.linearRampToValueAtTime(1, at + 0.17);
    }
  }
}
