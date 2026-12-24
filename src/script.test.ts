import { describe, expect, it } from 'vitest';
import { spell } from './audio/speech';
import type { Color, PieceType } from './game/rules';
import { type Cue, lineFor, MANNER } from './script';

const TYPES: PieceType[] = ['p', 'n', 'b', 'r', 'q', 'k'];
const both: Cue[] = ['select', 'annoyed', 'move', 'attack', 'hurt', 'gasp', 'cheer', 'gift', 'grow', 'defeat', 'bored', 'asleep', 'threat'];

describe('guion', () => {
  it('todos tienen algo que decir, y se puede pronunciar', () => {
    for (const color of ['w', 'b'] as Color[]) {
      for (const type of TYPES) {
        for (const cue of both) {
          const line = lineFor(type, color, cue);
          expect(line, `${color}${type} ${cue}`).toBeTruthy();
          expect(spell(line!).length).toBeGreaterThan(0);
        }
      }
    }
    for (const [type, color, cue] of [
      ['k', 'w', 'check'], ['k', 'b', 'cornered'], ['k', 'b', 'roar'], ['p', 'b', 'arrive'], ['n', 'b', 'plot'],
      ['p', 'w', 'hurry'], ['r', 'w', 'charge'], ['q', 'w', 'risk'], ['p', 'w', 'stuck'],
    ] as [PieceType, Color, Cue][]) expect(lineFor(type, color, cue), cue).toBeTruthy();
  });

  it('nadie repite la misma frase dos veces seguidas', () => {
    let last = '';
    for (let i = 0; i < 60; i++) {
      const line = lineFor('p', 'w', 'attack')!;
      expect(line).not.toBe(last);
      last = line;
    }
  });

  it('cada momento tiene su cara y su voz', () => {
    expect(MANNER.hurt).toEqual({ mood: 'scared', tone: 'falling' });
    expect(MANNER.roar.tone).toBe('roar');
  });
});
