import { describe, expect, it } from 'vitest';
import { spell } from './audio/speech';
import { WORDS } from './editions';
import type { Color, PieceType } from './game/rules';
import { type Cue, lineFor, MANNER } from './script';

const TYPES: PieceType[] = ['p', 'n', 'b', 'r', 'q', 'k'];
const both: Cue[] = ['select', 'annoyed', 'move', 'attack', 'hurt', 'gasp', 'cheer', 'gift', 'grow', 'defeat', 'bored', 'asleep', 'threat'];

describe.each(Object.entries(WORDS))('guion de %s', (_edition, { script }) => {
  const say = (type: PieceType, color: Color, cue: Cue) => lineFor(type, color, cue, Math.random, script);

  it('todos tienen algo que decir, y se puede pronunciar', () => {
    for (const color of ['w', 'b'] as Color[]) {
      for (const type of TYPES) {
        for (const cue of both) {
          const line = say(type, color, cue);
          expect(line, `${color}${type} ${cue}`).toBeTruthy();
          expect(spell(line!).length).toBeGreaterThan(0);
        }
      }
    }
    for (const [type, color, cue] of [
      ['k', 'w', 'check'], ['k', 'b', 'cornered'], ['k', 'b', 'roar'], ['p', 'b', 'arrive'], ['n', 'b', 'plot'],
      ['p', 'w', 'hurry'], ['r', 'w', 'charge'], ['q', 'w', 'risk'], ['p', 'w', 'stuck'],
    ] as [PieceType, Color, Cue][]) expect(say(type, color, cue), cue).toBeTruthy();
  });

  it('nadie repite la misma frase dos veces seguidas', () => {
    let last = '';
    for (let i = 0; i < 60; i++) {
      const line = say('p', 'w', 'attack')!;
      expect(line).not.toBe(last);
      last = line;
    }
  });

  it('todas las frases escritas se pueden pronunciar', () => {
    for (const { common, own } of Object.values(script)) {
      for (const lines of [common, ...Object.values(own)]) {
        for (const text of Object.values(lines).flat()) expect(spell(text).some(({ kind }) => kind !== 'pause'), text).toBe(true);
      }
    }
  });

  it('cada momento tiene su cara y su voz', () => {
    expect(MANNER.hurt).toEqual({ mood: 'scared', tone: 'falling' });
    expect(MANNER.roar.tone).toBe('roar');
  });
});

describe.each(Object.entries(WORDS))('textos de %s', (_edition, words) => {
  it('las noches de jefe no llevan nombre propio, y las demás sí', () => {
    expect(words.nights.map((name) => name === '')).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9].map((night) => night % 3 === 0));
  });

  it('la ruleta enseña lo que puede tocar', () => {
    for (const { icon } of Object.values(words.surprises)) expect(words.prizes).toContain(icon);
  });

  it('los gritos van del combo más alto al más bajo', () => {
    const levels = words.shouts.map(([level]) => level);
    expect(levels).toEqual([...levels].sort((a, b) => b - a));
  });
});
