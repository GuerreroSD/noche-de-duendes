/** Un sonido del habla, ya con su duración en segundos. */
export interface Sound {
  kind: 'vowel' | 'hum' | 'trill' | 'hiss' | 'stop' | 'snore' | 'pause';
  /** Vocal que da el color; en los siseos, la nota del ruido en hercios. */
  vowel?: Vowel;
  hiss?: number;
  length: number;
  stress?: boolean;
}

export type Vowel = 'a' | 'e' | 'i' | 'o' | 'u';

const PLAIN: Record<string, Vowel> = { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u', ü: 'u' };
const isVowel = (letter: string): letter is Vowel => 'aeiou'.includes(letter);
const HISS: Record<string, number> = { s: 5600, z: 4600, x: 4200, f: 6400, j: 1500, h: 1100 };

/**
 * Lee un texto en español como lo haría un duende: basta para que se intuya lo que dice. Las
 * letras repetidas se alargan: «¡Aaaay!», «Grrr…», «Zzz…».
 */
export function spell(text: string): Sound[] {
  const sounds: Sound[] = [];
  const clean = text
    .toLowerCase()
    .replace(/qu(?=[eiéí])/g, 'k')
    .replace(/g(?=[eiéí])/g, 'j')
    .replace(/gu(?=[eiéí])/g, 'g')
    .replace(/ch/g, 'ç')
    .replace(/ll/g, 'y')
    .replace(/\.\.\./g, '…');
  for (const word of clean.match(/[a-zñçáéíóúü]+|[,…]|\s+/g) ?? []) {
    if (/^\s/.test(word)) sounds.push({ kind: 'pause', length: 0.03 });
    else if (word === ',') sounds.push({ kind: 'pause', length: 0.06 });
    else if (word === '…') sounds.push({ kind: 'pause', length: 0.14 });
    else sounds.push(...spellWord(word));
  }
  while (sounds.at(-1)?.kind === 'pause') sounds.pop();
  return sounds;
}

function spellWord(word: string): Sound[] {
  const sounds: Sound[] = [];
  let accent = -1;
  for (const [run] of word.matchAll(/(.)\1*/g)) {
    const extra = run.length - 1;
    const letter = PLAIN[run[0]] ?? run[0];
    if (isVowel(letter)) {
      if (run[0] !== letter && run[0] !== 'ü') accent = sounds.length;
      sounds.push({ kind: 'vowel', vowel: letter, length: 0.095 + extra * 0.11 });
    } else if (letter === 'y') sounds.push({ kind: 'vowel', vowel: 'i', length: 0.045 });
    else if (letter === 'w') sounds.push({ kind: 'vowel', vowel: 'u', length: 0.045 });
    else if ('mnñ'.includes(letter)) sounds.push({ kind: 'hum', length: 0.055 + extra * 0.12 });
    else if (letter === 'l') sounds.push({ kind: 'hum', length: 0.035 });
    else if (letter === 'r') sounds.push({ kind: 'trill', length: extra || sounds.length === 0 ? 0.09 + extra * 0.12 : 0.03 });
    else if (letter === 'z' && extra > 0) sounds.push({ kind: 'snore', length: 0.25 + extra * 0.12 });
    else if (letter in HISS) sounds.push({ kind: 'hiss', hiss: HISS[letter], length: 0.05 + extra * 0.06 });
    else if (letter === 'ç') sounds.push({ kind: 'stop', length: 0.025 }, { kind: 'hiss', hiss: 3300, length: 0.055 });
    else sounds.push({ kind: 'stop', length: 'ptkc'.includes(letter) ? 0.045 : 0.025 });
  }
  // Sin tilde se acentúa como en español: llana si acaba en vocal, n o s; si no, aguda.
  const vowels = sounds.flatMap((sound, i) => (sound.kind === 'vowel' ? [i] : []));
  if (accent < 0) accent = vowels.at(/[aeiouns]$/.test(word) && vowels.length > 1 ? -2 : -1) ?? -1;
  if (accent >= 0) {
    sounds[accent].stress = true;
    sounds[accent].length *= 1.35;
  }
  return sounds;
}

export const lengthOf = (sounds: Sound[]): number => sounds.reduce((sum, { length }) => sum + length, 0);

const OPEN: Record<Vowel, number> = { a: 1, e: 0.7, i: 0.45, o: 0.85, u: 0.4 };

/** Cuánto se abre la boca en cada momento, de 0 a 1. */
export function mouthOf(sounds: Sound[]): (second: number) => number {
  return (second) => {
    let start = 0;
    for (const { kind, vowel, length } of sounds) {
      if (second < start + length) {
        const t = (second - start) / length;
        const swell = Math.min(1, t * 4, (1 - t) * 4 + 0.25);
        if (kind === 'vowel') return OPEN[vowel!] * swell;
        if (kind === 'trill') return 0.3 + 0.15 * Math.sin(second * 90);
        if (kind === 'snore') return 0.45 * Math.sin(Math.PI * t);
        return kind === 'hiss' ? 0.2 : 0.04;
      }
      start += length;
    }
    return 0;
  };
}
