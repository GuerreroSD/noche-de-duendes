import { pick } from '../editions';
import type { Color, PieceType } from '../game/rules';
import type { Mixer } from './mixer';
import { lengthOf, mouthOf, type Sound, spell, type Vowel } from './speech';
import { filter, gain, noise } from './synth';

/** Garganta de un personaje. */
export interface Voice {
  /** Tono medio en hercios. */
  pitch: number;
  /** Por debajo de 1 suena enorme; por encima, diminuto. */
  tract: number;
  /** Cuánto tarda en decir las cosas: 1 es lo normal. */
  slow: number;
  /** Ronquera, de 0 a 1. */
  growl: number;
  /** Aire, de 0 a 1. */
  breath: number;
  /** Vibrato: semitonos y veces por segundo. */
  wobble: number;
  rate: number;
  /** Las voces graves se oyen menos: compensan con más volumen. */
  volume: number;
}

const voice = (pitch: number, tract: number, volume: number, extra: Partial<Voice> = {}): Voice => ({
  pitch, tract, volume, slow: 1, growl: 0, breath: 0.08, wobble: 0.25, rate: 6, ...extra,
});

/** Una voz por versión del personaje, como sus modelos. */
const VOICES = pick<Record<Color, Record<PieceType, Voice[]>>>({
  christmas: {
    w: {
      p: [
        voice(430, 1.42, 0.7),
        voice(540, 1.5, 0.7, { wobble: 0.4 }),
        voice(290, 1.3, 0.83, { wobble: 0.7, slow: 1.12, growl: 0.12 }),
      ],
      n: [voice(205, 1.02, 0.94, { growl: 0.3, breath: 0.35, slow: 1.05 })],
      b: [voice(225, 1.08, 0.86, { wobble: 0.55, rate: 5, slow: 1.1 })],
      r: [voice(395, 1.3, 0.72, { wobble: 1.3, rate: 9, slow: 0.95 })],
      q: [voice(300, 1.2, 0.78, { wobble: 0.35, slow: 1.02 })],
      k: [voice(112, 0.86, 1.17, { breath: 0.16, slow: 1.18, growl: 0.1 })],
    },
    b: {
      p: [
        voice(265, 1.32, 1.12, { growl: 0.5 }),
        voice(205, 1.18, 1.3, { growl: 0.65, slow: 1.08 }),
        voice(330, 1.42, 1.06, { growl: 0.42, slow: 0.92 }),
      ],
      n: [voice(175, 0.98, 1.14, { growl: 0.45, wobble: 1.5, rate: 11, slow: 1.1 })],
      b: [voice(138, 1.04, 1.2, { growl: 0.3, breath: 0.45, wobble: 0.8, slow: 1.2 })],
      r: [voice(98, 0.84, 1.7, { growl: 0.75, slow: 1.12 })],
      q: [voice(355, 1.16, 0.77, { breath: 0.28, wobble: 0.5, slow: 1.08 })],
      k: [voice(76, 0.74, 1.9, { growl: 0.9, breath: 0.14, slow: 1.3 })],
    },
  },
  halloween: {
    w: {
      p: [
        voice(420, 1.42, 0.7),
        voice(500, 1.48, 0.7, { breath: 0.3, wobble: 0.9, rate: 5 }),
        voice(330, 1.34, 0.82, { slow: 1.1, growl: 0.12 }),
      ],
      n: [voice(455, 1.3, 0.72, { wobble: 0.9, rate: 7, slow: 1.12, growl: 0.12 })],
      b: [voice(142, 0.95, 1.08, { wobble: 0.6, rate: 4.5, slow: 1.22, breath: 0.14 })],
      r: [voice(345, 1.18, 0.76, { wobble: 1.5, rate: 4.5, breath: 0.4, slow: 1.12 })],
      q: [voice(315, 1.24, 0.82, { growl: 0.22, wobble: 0.6, rate: 7 })],
      k: [voice(118, 0.88, 1.17, { growl: 0.18, slow: 1.12, wobble: 0.4 })],
    },
    b: {
      p: [
        voice(150, 1.12, 1.25, { growl: 0.6, slow: 1.3, breath: 0.2 }),
        voice(118, 1.02, 1.4, { growl: 0.7, slow: 1.38 }),
        voice(205, 1.24, 1.15, { growl: 0.5, slow: 1.22, breath: 0.25 }),
      ],
      n: [voice(440, 1.5, 0.95, { growl: 0.35, breath: 0.3, wobble: 0.8, rate: 14, slow: 0.82 })],
      b: [voice(172, 1.1, 1.15, { growl: 0.5, breath: 0.55, wobble: 0.5, slow: 1.12 })],
      r: [voice(92, 0.82, 1.7, { growl: 0.5, wobble: 1.4, rate: 8, slow: 1.15 })],
      q: [voice(395, 1.14, 0.8, { breath: 0.35, wobble: 1.5, rate: 5.5, slow: 1.32 })],
      k: [voice(70, 0.72, 1.95, { growl: 0.85, breath: 0.22, slow: 1.32 })],
    },
  },
  newyear: {
    w: {
      p: [
        voice(510, 1.52, 0.7, { slow: 0.95 }),
        voice(430, 1.44, 0.7, { wobble: 0.5 }),
        voice(570, 1.55, 0.7, { wobble: 0.4, breath: 0.15 }),
      ],
      n: [voice(320, 1.2, 0.76, { breath: 0.45, growl: 0.15, slow: 0.9 })],
      b: [voice(190, 1.02, 0.94, { wobble: 0.9, rate: 8, slow: 1.1 })],
      r: [voice(128, 0.92, 1.12, { wobble: 0.5, rate: 3.5, slow: 1.18 })],
      q: [voice(270, 1.14, 0.8, { breath: 0.16, wobble: 0.4, slow: 1.05 })],
      k: [voice(600, 1.62, 0.72, { wobble: 0.7, rate: 7, slow: 1.12 })],
    },
    b: {
      p: [
        voice(180, 1.14, 1.2, { growl: 0.35, slow: 1.2 }),
        voice(150, 1.06, 1.25, { growl: 0.45, slow: 1.3, breath: 0.2 }),
        voice(225, 1.2, 1.1, { growl: 0.4, slow: 1.08 }),
      ],
      n: [voice(390, 1.3, 0.9, { growl: 0.4, wobble: 2, rate: 17, slow: 0.88 })],
      b: [voice(165, 1.0, 1.1, { growl: 0.25, breath: 0.2, slow: 1.12 })],
      r: [voice(100, 0.85, 1.65, { growl: 0.65, slow: 1.1 })],
      q: [voice(285, 1.1, 0.9, { breath: 0.3, wobble: 1.4, rate: 5, slow: 1.25 })],
      k: [voice(95, 0.84, 1.7, { growl: 0.6, breath: 0.3, wobble: 0.9, rate: 5, slow: 1.32 })],
    },
  },
});

/** Forma de decir una frase, según lo que está pasando. */
export type Tone = 'plain' | 'loud' | 'scared' | 'falling' | 'mean' | 'whisper' | 'sad' | 'roar' | 'sing';

interface Manner {
  /** Semitonos al empezar, al acabar y de más en la sílaba fuerte. */
  start: number;
  end: number;
  stress: number;
  slow: number;
  growl: number;
  volume: number;
  shake: number;
}
const manner = (start: number, end: number, stress: number, extra: Partial<Manner> = {}): Manner => ({
  start, end, stress, slow: 1, growl: 0, volume: 1, shake: 0, ...extra,
});
const MANNERS: Record<Tone, Manner> = {
  plain: manner(1, -1.5, 2.5),
  loud: manner(3, 0, 4, { volume: 1.2 }),
  scared: manner(4, 6, 2, { slow: 0.95, shake: 1.2, volume: 0.9 }),
  falling: manner(10, -11, 0, { slow: 1.35, volume: 1.15 }),
  mean: manner(0, -4, 3, { growl: 0.2, slow: 1.05, volume: 1.05 }),
  whisper: manner(0, -1, 1, { volume: 0.6, slow: 1.05 }),
  sad: manner(1, -6, 1, { slow: 1.5, volume: 0.85 }),
  roar: manner(2, -7, 3, { slow: 1.45, growl: 0.4, volume: 1.4 }),
  sing: manner(0, 0, 0, { slow: 1.9, volume: 0.85 }),
};
const TUNE = [0, 4, 7, 4, 9, 7, 5, 4];

/** Resonancias de cada vocal, en hercios, para una garganta adulta. */
const FORMANTS: Record<Vowel, [number, number, number]> = {
  a: [780, 1300, 2550], e: [480, 1950, 2600], i: [300, 2350, 3000], o: [500, 900, 2500], u: [330, 730, 2400],
};
const HUM: [number, number, number] = [260, 1050, 2200];
const WEIGHTS = [1, 0.75, 0.4];
const SOFT = Float32Array.from({ length: 257 }, (_, i) => Math.tanh((i / 128 - 1) * 1.7));

export interface Utterance {
  sounds: Sound[];
  duration: number;
  open(second: number): number;
}

/** Prepara una frase: qué sonidos lleva y cómo se mueve la boca, aunque no haya audio. */
export function prepare(text: string, who: Voice, tone: Tone): Utterance {
  const slow = who.slow * MANNERS[tone].slow;
  const sounds = spell(text).map((sound) => ({ ...sound, length: sound.length * slow }));
  return { sounds, duration: lengthOf(sounds), open: mouthOf(sounds) };
}

/** Canta o dice la frase por `out` a partir del segundo `at`. */
export function speak(out: AudioNode, at: number, who: Voice, tone: Tone, { sounds, duration }: Utterance, question = false): void {
  const { context } = out;
  const how = MANNERS[tone];
  const end = at + duration + 0.12;
  const whisper = tone === 'whisper';

  const cords = context.createOscillator();
  cords.type = 'sawtooth';
  const note = (semitones: number) => who.pitch * 2 ** (semitones / 12);
  // Vibrato; al temblar de miedo es más hondo y rápido.
  const vibrato = context.createOscillator();
  vibrato.frequency.value = how.shake > 0 ? 13 : who.rate;
  const depth = gain(context, (who.wobble + how.shake) * 100);
  vibrato.connect(depth).connect(cords.detune);

  // La ronquera abre y cierra la garganta decenas de veces por segundo.
  const growl = Math.min(1, who.growl + how.growl);
  const rough = gain(context, 1 - growl * 0.5);
  const rattle = context.createOscillator();
  rattle.type = 'square';
  rattle.frequency.value = Math.max(24, Math.min(46, who.pitch / 4));
  rattle.connect(gain(context, growl * 0.5)).connect(rough.gain);

  const voiced = gain(context);
  const air = gain(context);
  const mouth = gain(context, how.volume * 1.6);
  const formants = WEIGHTS.map((weight, i) => {
    const band = filter(context, 'bandpass', FORMANTS.a[i] * who.tract, [4, 6, 7][i]);
    band.connect(gain(context, weight)).connect(mouth);
    return band;
  });
  cords.connect(rough).connect(voiced);
  const wind = noise(context, at, duration + 0.1);
  wind.connect(air);
  // Un poco de voz sin filtrar da cuerpo a las gargantas graves.
  const chest = filter(context, 'lowpass', who.pitch * 2.2, 0.7);
  voiced.connect(chest).connect(gain(context, 0.3)).connect(mouth);
  for (const band of formants) {
    voiced.connect(band);
    air.connect(band);
  }
  const spit = filter(context, 'bandpass', 4000, 1.4);
  const spray = gain(context);
  noise(context, at, duration + 0.1).connect(spit).connect(spray).connect(mouth);
  // Redondea los picos: todas las vocales suenan con fuerza parecida.
  const lips = context.createWaveShaper();
  lips.curve = SOFT;
  mouth.connect(lips).connect(gain(context, who.volume * 0.62)).connect(out);

  for (const { gain: param } of [voiced, air, spray]) param.setValueAtTime(0, at);
  const shape = (values: readonly number[], when: number) =>
    formants.forEach((band, i) => band.frequency.setTargetAtTime(values[i] * who.tract, when, 0.014));

  let time = at;
  let syllable = 0;
  let pitch = how.start;
  cords.frequency.setValueAtTime(note(pitch), at);
  for (const [i, { kind, vowel, hiss, length, stress }] of sounds.entries()) {
    const progress = (time - at + length / 2) / duration;
    const line = how.start + (how.end - how.start) * progress;
    const attack = time + Math.min(0.018, length / 3);
    const off = time + length;
    const level = (param: AudioParam, value: number) => {
      param.setTargetAtTime(value, time, 0.009);
      param.setTargetAtTime(0, Math.max(attack, off - 0.012), 0.012);
    };
    if (kind === 'vowel') {
      pitch = tone === 'sing' ? TUNE[syllable % TUNE.length] : line + (stress ? how.stress : 0);
      syllable++;
      cords.frequency.setTargetAtTime(note(pitch), time, tone === 'falling' ? 0.05 : 0.018);
      const last = !sounds.slice(i + 1).some((sound) => sound.kind === 'vowel');
      if (tone === 'falling') cords.frequency.exponentialRampToValueAtTime(note(how.end * (last ? 1 : progress)), off);
      else if (question && last) cords.frequency.exponentialRampToValueAtTime(note(pitch + 7), off);
      shape(FORMANTS[vowel!], time);
      level(voiced.gain, whisper ? 0.05 : 1);
      level(air.gain, whisper ? 1.3 : who.breath);
    } else if (kind === 'hum') {
      shape(HUM, time);
      level(voiced.gain, whisper ? 0.05 : 0.6);
      if (whisper) level(air.gain, 0.5);
    } else if (kind === 'trill') {
      shape(FORMANTS.e, time);
      // La erre: la lengua corta la voz unas veinticinco veces por segundo.
      for (let t = time; t < off - 0.012; t += 0.04) {
        voiced.gain.setTargetAtTime(whisper ? 0.05 : 0.95, t, 0.004);
        voiced.gain.setTargetAtTime(0.08, t + 0.022, 0.004);
      }
      voiced.gain.setTargetAtTime(0, off - 0.01, 0.01);
      level(air.gain, 0.25);
    } else if (kind === 'snore') {
      shape([240, 700, 1900], time);
      air.gain.setTargetAtTime(1.1, time, length / 4);
      air.gain.setTargetAtTime(0, off - length * 0.35, length / 9);
      voiced.gain.setTargetAtTime(0.35, time, length / 4);
      voiced.gain.setTargetAtTime(0, off - length * 0.35, length / 9);
    } else if (kind === 'hiss') {
      spit.frequency.setTargetAtTime(hiss!, time, 0.003);
      level(spray.gain, hiss! < 2000 ? 0.5 : 0.22);
    } else if (kind === 'stop') {
      // Un golpecito de aire al soltar los labios.
      const burst = off - 0.012;
      spit.frequency.setTargetAtTime(2200, time, 0.003);
      spray.gain.setTargetAtTime(0.4, burst, 0.002);
      spray.gain.setTargetAtTime(0, burst + 0.01, 0.005);
    }
    time = off;
  }
  for (const oscillator of [cords, vibrato, rattle]) {
    oscillator.start(at);
    oscillator.stop(end);
  }
}

export const voiceOf = (type: PieceType, color: Color, variant: number): Voice => {
  const options = VOICES[color][type];
  return options[variant % options.length];
};

/** Hace hablar a los personajes; si muchos hablan a la vez, deja pasar solo a unos pocos. */
export class Voices {
  private busy: number[] = [];

  constructor(private mixer: Mixer) {}

  say(text: string, who: Voice, tone: Tone, volume = 1): Utterance {
    const utterance = prepare(text, who, tone);
    const line = this.mixer.line('voices');
    if (line) {
      const now = line.context.currentTime;
      this.busy = this.busy.filter((end) => end > now);
      if (this.busy.length < 4) {
        this.busy.push(now + utterance.duration);
        const level = gain(line.context, volume);
        level.connect(line);
        // Cada vez suena algo distinto.
        const moody = { ...who, pitch: who.pitch * (0.95 + Math.random() * 0.1) };
        speak(level, now + 0.02, moody, tone, utterance, text.includes('?'));
        this.mixer.duck(utterance.duration);
      }
    }
    return utterance;
  }
}
