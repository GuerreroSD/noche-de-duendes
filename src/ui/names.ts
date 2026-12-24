import type { PieceType, Rule } from '../game/rules';

export const TYPES: PieceType[] = ['p', 'n', 'b', 'r', 'q', 'k'];

export const NAMES: Record<PieceType, { hero: string; villain: string; like: string }> = {
  p: { hero: 'Duende', villain: 'Trasgo', like: 'peón' },
  n: { hero: 'Reno', villain: 'Cabra', like: 'caballo' },
  b: { hero: 'Bastonero', villain: 'Brujo', like: 'alfil' },
  r: { hero: 'Caja sorpresa', villain: 'Caja tragona', like: 'torre' },
  q: { hero: 'Mamá Noel', villain: 'Reina de la Escarcha', like: 'dama' },
  k: { hero: 'Papá Noel', villain: 'Krampus', like: 'rey' },
};

/** Los regalos hablan de «tus» piezas; para el enemigo se cuenta lo mismo de las suyas. */
export const ENEMY_RULES: Partial<Record<Rule, string>> = {
  sidestep: 'Sus trasgos (peones) se mueven también de lado.',
  dash: 'Sus trasgos (peones) avanzan dos casillas siempre.',
  camel: 'Sus cabras (caballos) saltan también 3 y 1.',
  sled: 'Sus brujos (alfiles) dan también un paso recto.',
  guard: 'Sus cajas tragonas (torres) dan también un paso en diagonal.',
  royal: 'Krampus (rey) salta también como una cabra.',
  ghost: 'Sus cajas, brujos y reina atraviesan a los suyos.',
};
