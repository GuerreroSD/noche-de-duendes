import { describe, expect, it } from 'vitest';
import { mix, SONGS as EDITIONS, stepsOf } from './score';
import { mouthOf, spell } from './speech';

/** Lee una frase como letras: vocales tal cual y mayúscula en la sílaba fuerte. */
const read = (text: string) =>
  spell(text)
    .map(({ kind, vowel, stress }) => (kind === 'vowel' ? (stress ? vowel!.toUpperCase() : vowel!) : { hum: 'm', trill: 'r', hiss: 's', stop: 't', snore: 'z', pause: ' ' }[kind]))
    .join('');

describe('lectura en voz alta', () => {
  it('lee el español como suena', () => {
    expect(read('¿Qué quiere?')).toBe('tE tiEre');
    expect(read('guiso')).toBe('tIso');
    expect(read('gente')).toBe('sEmte');
    expect(read('chocolate')).toBe('tsotomAte');
  });

  it('acentúa donde toca', () => {
    expect(read('Navidad')).toBe('matitAt');
    expect(read('sorpresa')).toBe('sortrEsa');
    expect(read('Papá')).toBe('tatA');
  });

  it('las letras repetidas se alargan', () => {
    const [short] = spell('a');
    const [long] = spell('aaaa');
    expect(long.length).toBeGreaterThan(short.length * 2);
    expect(spell('Zzz')[0].kind).toBe('snore');
  });

  it('la boca se abre con las vocales y se cierra al acabar', () => {
    const sounds = spell('¡Jo, jo, jo!');
    const open = mouthOf(sounds);
    const total = sounds.reduce((sum, { length }) => sum + length, 0);
    const samples = Array.from({ length: 60 }, (_, i) => open((i / 60) * total));
    expect(Math.max(...samples)).toBeGreaterThan(0.6);
    expect(Math.min(...samples)).toBeGreaterThanOrEqual(0);
    expect(open(total + 0.1)).toBe(0);
  });
});

describe.each(Object.entries(EDITIONS))('partituras de %s', (_edition, SONGS) => {
  it.each(Object.entries(SONGS))('%s cuadra melodía, acordes y secciones', (_, song) => {
    expect(stepsOf(song)).toBe(song.chords.length * 16);
    expect(song.sections).toHaveLength(song.chords.length);
  });

  it('cuanto más arde la partida, más suena, siempre en volúmenes sanos', () => {
    for (const song of Object.values(SONGS)) {
      const count = [0, 0.5, 1].map((heat) => {
        let notes = 0;
        for (let step = 0; step < song.chords.length * 16; step++) {
          for (const { volume, pitch = 0 } of mix(song, step, 2, heat)) {
            notes++;
            expect(volume).toBeGreaterThan(0);
            expect(volume).toBeLessThanOrEqual(1);
            expect(Math.abs(pitch)).toBeLessThanOrEqual(40);
          }
        }
        return notes;
      });
      expect(count[1]).toBeGreaterThan(count[0]);
      expect(count[2]).toBeGreaterThan(count[1]);
    }
  });
});
