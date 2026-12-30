import type { Tone } from './audio/voices';
import { words } from './editions';
import type { Script } from './editions/words';
import type { Color, PieceType } from './game/rules';
import type { Mood } from './scene/character';

/** Momentos de la partida en los que alguien tiene algo que decir. */
export type Cue =
  | 'select' | 'stuck' | 'annoyed' | 'move' | 'risk' | 'attack' | 'hurt' | 'gasp' | 'threat' | 'check'
  | 'cornered' | 'cheer' | 'charge' | 'plot' | 'arrive' | 'roar' | 'gift' | 'grow' | 'hurry'
  | 'defeat' | 'bored' | 'asleep';

/** Con qué cara y qué voz se dice. */
export const MANNER: Record<Cue, { mood: Mood; tone: Tone }> = {
  select: { mood: 'happy', tone: 'plain' },
  stuck: { mood: 'sad', tone: 'scared' },
  annoyed: { mood: 'angry', tone: 'loud' },
  move: { mood: 'happy', tone: 'plain' },
  risk: { mood: 'scared', tone: 'scared' },
  attack: { mood: 'angry', tone: 'loud' },
  hurt: { mood: 'scared', tone: 'falling' },
  gasp: { mood: 'surprised', tone: 'scared' },
  threat: { mood: 'scared', tone: 'scared' },
  check: { mood: 'scared', tone: 'scared' },
  cornered: { mood: 'angry', tone: 'roar' },
  cheer: { mood: 'happy', tone: 'loud' },
  charge: { mood: 'angry', tone: 'loud' },
  plot: { mood: 'calm', tone: 'whisper' },
  arrive: { mood: 'happy', tone: 'mean' },
  roar: { mood: 'angry', tone: 'roar' },
  gift: { mood: 'surprised', tone: 'loud' },
  grow: { mood: 'happy', tone: 'loud' },
  hurry: { mood: 'surprised', tone: 'loud' },
  defeat: { mood: 'sad', tone: 'sad' },
  bored: { mood: 'calm', tone: 'plain' },
  asleep: { mood: 'sleepy', tone: 'whisper' },
};

const last = new Map<string, string>();

/** Una frase para ese papel y momento, procurando no repetir la anterior. */
export function lineFor(type: PieceType, color: Color, cue: Cue, random: () => number = Math.random, script: Script = words.script): string | null {
  const own = script[color].own[type][cue] ?? [];
  const common = script[color].common[cue] ?? [];
  // Las propias salen más que las del montón.
  const options = own.length > 0 && (common.length === 0 || random() < 0.75) ? own : common;
  if (options.length === 0) return null;
  const key = `${color}${type}${cue}`;
  const fresh = options.filter((line) => line !== last.get(key));
  const pool = fresh.length > 0 ? fresh : options;
  const line = pool[Math.floor(random() * pool.length)];
  last.set(key, line);
  return line;
}
