import type { Skill } from './ai';
import { GIFT_IDS, GIFTS, type GiftId, isRule, type TwistId, TWISTS } from './gifts';
import {
  blastAround, kingOf, type Move, type Outcome, type PieceType, type Rule, type Rules, type State, type Unit, VALUE,
} from './rules';

export const LAST_NIGHT = 9;
export const MAX_LIVES = 5;
export const FRENZY_COST = 5;
const FRENZY_MOVES = 3;
const CENTER = [27, 28, 35, 36];
/** Magia de más por cada captura que ya llevaba una pieza. */
const FEAT = 5;

export type Recruit = Exclude<PieceType, 'k'>;
export type Offer =
  | { kind: 'gift'; id: GiftId; price: number; sold: boolean }
  | { kind: 'recruit'; type: Recruit; price: number; sold: boolean }
  | { kind: 'life'; price: number; sold: boolean };

export interface Night {
  state: State;
  target: number;
  points: number;
  /** Multiplicador de la próxima captura. */
  combo: number;
  turnsLeft: number;
  turnsPlayed: number;
  candies: number;
  /** El jefe ya ha caído. */
  bossDown: boolean;
  twist: TwistId | null;
  /** Jugadas de regalo que quedan en este turno. */
  frenzy: number;
  /** El enemigo está congelado y pierde su próximo turno. */
  frozen: boolean;
}

/** Una aventura completa. Son datos sencillos para poder guardarla tal cual. */
export interface Run {
  version: 1;
  phase: 'night' | 'shop' | 'over';
  number: number;
  lives: number;
  candies: number;
  score: number;
  /** Récord que había al empezar la aventura. */
  best: number;
  /** Carga del frenesí, de 0 a FRENZY_COST. */
  energy: number;
  army: Recruit[];
  gifts: GiftId[];
  night: Night;
  offers: Offer[];
  rerollPrice: number;
}

type Random = () => number;

const BOSSES: Record<number, { name: string; rules: Rule[] }> = {
  3: { name: 'Krampus Rompejuguetes', rules: ['sidestep', 'dash'] },
  6: { name: 'Krampus Escarchado', rules: ['sled', 'guard'] },
  9: { name: 'Krampus en Llamas', rules: ['royal', 'camel', 'ghost'] },
};
const NAMES = [
  'Primeros copos', 'Huellas en la nieve', '', 'Ventisca', 'El bosque helado', '',
  'Luces apagadas', 'La fábrica tomada', '',
];

const bossOf = (number: number) =>
  BOSSES[number] ?? (number % 3 === 0 ? { name: 'Krampus, otra vez', rules: BOSSES[9].rules } : null);

export function nightName(number: number): string {
  return bossOf(number)?.name ?? (NAMES[number - 1] || 'Nochebuena sin fin');
}
export const isBoss = (number: number) => bossOf(number) !== null;

const has = (run: Run, id: GiftId) => run.gifts.includes(id);

function pick<T>(items: T[], random: Random): T {
  return items[Math.floor(random() * items.length)];
}

function shuffle<T>(items: T[], random: Random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Valor total del ejército enemigo, sin contar al jefe. */
const budget = (number: number) =>
  [7, 10, 13, 15, 19, 23, 26, 30, 35][number - 1] ?? 35 + (number - LAST_NIGHT) * 3;

/** Magia necesaria. Desde la segunda mitad no se llega sin combos o sin cazar al jefe. */
const targetOf = (number: number) =>
  [50, 120, 150, 210, 330, 500, 900, 1450, 2200][number - 1] ??
  Math.round(220 * 1.3 ** (number - LAST_NIGHT)) * 10;

function enemyArmy(number: number, random: Random): Recruit[] {
  const army: Recruit[] = [];
  let left = budget(number);
  const options: Recruit[] = number < 3 ? ['n', 'b'] : number < 5 ? ['n', 'b', 'r'] : ['n', 'b', 'r', 'q'];
  // Entre un tercio y la mitad son peones, para que siempre haya presas fáciles.
  const pawns = Math.min(8, Math.max(3, Math.round(left * 0.3)));
  for (let i = 0; i < pawns; i++, left--) army.push('p');
  while (left >= 3 && army.length < 15) {
    const type = pick(options.filter((t) => VALUE[t] <= left), random);
    army.push(type);
    left -= VALUE[type];
  }
  return army;
}

/** Coloca un ejército: rey en e, piezas en la última fila y peones delante, del centro afuera. */
function deploy(board: (Unit | null)[], army: Recruit[], color: 'w' | 'b', random: Random): void {
  const [back, front] = color === 'w' ? [0, 8] : [56, 48];
  const files = [4, 3, 2, 5, 1, 6, 0, 7];
  board[back + 4] = { type: 'k', color };
  const strong = army.filter((type) => type !== 'p');
  const slots = files.slice(1);
  const placed = color === 'b' ? shuffle(strong, random) : strong;
  const extra = placed.splice(slots.length);
  placed.forEach((type, i) => (board[back + slots[i]] = { type, color }));
  const pawns = [...extra, ...army.filter((type) => type === 'p')];
  pawns.slice(0, 8).forEach((type, i) => (board[front + files[i]] = { type, color }));
}

function enemyRules(number: number, random: Random): Rules {
  const rules = bossOf(number)?.rules ?? [];
  if (rules.length > 0) return Object.fromEntries(rules.map((rule) => [rule, true]));
  const count = number > 6 ? 2 : number > 3 ? 1 : 0;
  const options: Rule[] = ['sidestep', 'dash', 'camel', 'sled', 'guard'];
  return Object.fromEntries(shuffle(options, random).slice(0, count).map((rule) => [rule, true]));
}

function createNight(run: Pick<Run, 'number' | 'army' | 'gifts'>, random: Random): Night {
  const { number } = run;
  const board: (Unit | null)[] = Array(64).fill(null);
  deploy(board, run.army, 'w', random);
  deploy(board, enemyArmy(number, random), 'b', random);
  const middle = shuffle(Array.from({ length: 24 }, (_, i) => 16 + i), random);
  const snowmen = middle.splice(0, number === 1 ? 0 : Math.min(4, 1 + Math.floor(number / 2)));
  const rules = Object.fromEntries(run.gifts.filter(isRule).map((rule) => [rule, true])) as Rules;
  const combo = run.gifts.includes('bells') ? 2 : 1;
  const theirs = enemyRules(number, random);
  const twist = number === 1 ? null : pick(Object.keys(TWISTS) as TwistId[], random);
  if (twist === 'fireworks') rules.fireworks = theirs.fireworks = true;
  if (twist === 'fairy') for (const side of [rules, theirs]) side.ghost = side.wrap = true;
  if (twist === 'stampede') {
    board.forEach((unit, i) => unit?.type === 'p' && (board[i] = { ...unit, type: 'n' }));
  }
  return {
    state: {
      board,
      snowmen,
      gifts: middle.splice(0, twist === 'rain' ? 4 : 2),
      turn: 'w',
      rules: { w: rules, b: theirs },
      chain: null,
    },
    target: targetOf(number),
    points: 0,
    combo,
    turnsLeft: 14 + (run.gifts.includes('hourglass') ? 3 : 0),
    turnsPlayed: 0,
    candies: 0,
    bossDown: false,
    twist,
    frenzy: 0,
    frozen: false,
  };
}

export function createRun(random: Random = Math.random, best = 0): Run {
  const base = { number: 1, army: ['r', 'b', 'n', 'p', 'p', 'p', 'p', 'p'] as Recruit[], gifts: [] };
  return {
    version: 1,
    phase: 'night',
    lives: 3,
    candies: 4,
    score: 0,
    best,
    energy: 0,
    ...base,
    night: createNight(base, random),
    offers: [],
    rerollPrice: 1,
  };
}

/** Si ya ha superado el récord con el que empezó. En la primera aventura no hay nada que batir. */
export const beatsRecord = (run: Run): boolean => run.best > 0 && run.score > run.best;

/** Dificultad creciente: de despistado a prudente. */
export function skillFor(number: number): Skill {
  return {
    depth: number < 3 ? 1 : number < 7 ? 2 : 3,
    careful: number >= 4,
    noise: Math.max(0.1, 1.3 - number * 0.17),
  };
}

export interface Gain {
  square: number;
  base: number;
  combo: number;
  points: number;
}

/** Suma lo que vale una jugada propia. `board` es la posición anterior a la jugada. */
export function scoreMove(run: Run, board: State['board'], move: Move, outcome: Outcome): Gain[] {
  const { night } = run;
  const mover = board[move.from];
  const gains = scoreCaptures(run, outcome.captured, mover);
  const cocoa = has(run, 'cocoa') && mover?.type === 'p';
  if (gains.length === 0 && mover && !cocoa && night.frenzy === 0) {
    night.combo = Math.max(has(run, 'bells') ? 2 : 1, night.combo - 1);
  }
  night.state = outcome.state;
  return gains;
}

function scoreCaptures(run: Run, captured: Outcome['captured'], mover: Unit | null): Gain[] {
  const { night } = run;
  const gains: Gain[] = [];
  for (const { square, unit } of captured) {
    if (unit.type === 'k') night.bossDown = true;
    let base = unit.type === 'k' ? 100 : VALUE[unit.type] * 10;
    // Las piezas crecidas dan más, tanto si capturan como si caen.
    base += FEAT * ((mover?.feats ?? 0) + (unit.feats ?? 0));
    if (has(run, 'rebels') && mover?.type === 'p') base += 20;
    if (has(run, 'star') && CENTER.includes(square)) base *= 2;
    if (has(run, 'santa') && mover?.type === 'k') base *= 3;
    if (has(run, 'giants') && mover && VALUE[unit.type] > VALUE[mover.type] && mover.type !== 'k') {
      night.combo += 2;
    }
    const points = base * night.combo;
    gains.push({ square, base, combo: night.combo, points });
    night.points += points;
    run.score += points;
    night.combo += night.twist === 'feast' ? 2 : 1;
    run.energy = Math.min(FRENZY_COST, run.energy + (night.twist === 'sugar' ? 2 : 1));
  }
  return gains;
}

/** Gasta la carga: durante este turno se juegan varias veces seguidas y el combo no baja. */
export function startFrenzy(run: Run): boolean {
  if (run.energy < FRENZY_COST || run.night.frenzy > 0) return false;
  run.energy = 0;
  run.night.frenzy = FRENZY_MOVES - 1;
  return true;
}

/** Si queda frenesí, devuelve el turno a la persona. */
export function continueFrenzy(run: Run): boolean {
  const { night } = run;
  if (night.frenzy === 0) return false;
  night.frenzy--;
  night.state = { ...night.state, turn: 'w', chain: null };
  return true;
}

export interface Surprise {
  icon: string;
  text: string;
  gains: Gain[];
  spawned: number | null;
}

/** Abre un regalo del tablero: siempre trae algo bueno. */
export function openPresent(run: Run, square: number, random: Random = Math.random): Surprise {
  const { night } = run;
  const surprise = (icon: string, text: string, extra: Partial<Surprise> = {}): Surprise => ({
    icon, text, gains: [], spawned: null, ...extra,
  });
  const place = (at: number, unit: Unit) => {
    const board = [...night.state.board];
    board[at] = unit;
    night.state = { ...night.state, board };
  };
  const blast = blastAround(night.state, square, 'w');
  const free = Array.from({ length: 24 }, (_, i) => i).filter(
    (i) => !night.state.board[i] && !night.state.snowmen.includes(i) && !night.state.gifts.includes(i),
  );
  const options: (() => Surprise)[] = [
    () => ((night.candies += 3), surprise('🍬', '¡+3 caramelos!')),
    () => ((night.combo += 3), surprise('🔥', '¡Combo +3!')),
    () => ((night.turnsLeft += 3), surprise('⏳', '¡+3 turnos!')),
    () => ((run.energy = FRENZY_COST), surprise('⚡', '¡Frenesí listo!')),
    () => ((night.frozen = true), surprise('🧊', '¡Enemigos congelados!')),
  ];
  const opener = night.state.board[square];
  if (opener) {
    options.push(() => {
      place(square, { ...opener, feats: (opener.feats ?? 0) + 3 });
      return surprise('💪', '¡Duende gigante!');
    });
  }
  if (free.length > 0) {
    options.push(() => {
      const spawned = pick(free, random);
      place(spawned, { type: 'n', color: 'w' });
      return surprise('🦌', '¡Un reno se une!', { spawned });
    });
  }
  // Con enemigos cerca, la bomba sale más a menudo.
  if (blast.captured.length > 0) {
    const bomb = () => {
      night.state = blast.state;
      return surprise('💣', '¡BOMBA!', { gains: scoreCaptures(run, blast.captured, null) });
    };
    options.push(bomb, bomb);
  }
  return pick(options, random)();
}

/** En la lluvia de regalos cae uno cada dos turnos. Devuelve si ha caído. */
export function rainPresent(run: Run, random: Random = Math.random): boolean {
  const { night } = run;
  const { board, snowmen, gifts } = night.state;
  if (night.twist !== 'rain' || night.turnsPlayed % 2 !== 0 || gifts.length >= 6) return false;
  const free = Array.from({ length: 32 }, (_, i) => 16 + i).filter(
    (i) => !board[i] && !snowmen.includes(i) && !gifts.includes(i),
  );
  if (free.length === 0) return false;
  night.state = { ...night.state, gifts: [...gifts, pick(free, random)] };
  return true;
}

/** Jaque mate al jefe: cuenta como capturarlo y sale del tablero. */
export function catchBoss(run: Run): Gain {
  const { night } = run;
  const square = kingOf(night.state, 'b');
  const board = [...night.state.board];
  board[square] = null;
  night.state = { ...night.state, board };
  night.bossDown = true;
  const points = 100 * night.combo;
  const gain = { square, base: 100, combo: night.combo, points };
  night.points += points;
  run.score += points;
  night.combo++;
  return gain;
}

/** Cada cuatro turnos llega un refuerzo enemigo. Devuelve su casilla. */
export function reinforce(run: Run, random: Random = Math.random): number | null {
  const { night } = run;
  if (run.number < 2 || night.turnsPlayed % 4 !== 0) return null;
  const free = [48, 49, 50, 51, 52, 53, 54, 55].filter((i) => {
    if (night.state.board[i]) return false;
    // Que no aparezca dando jaque.
    const king = night.state.board.findIndex((u) => u?.type === 'k' && u.color === 'w');
    return king !== i - 7 && king !== i - 9;
  });
  if (free.length === 0) return null;
  const square = pick(free, random);
  const board = [...night.state.board];
  board[square] = { type: 'p', color: 'b' };
  night.state = { ...night.state, board };
  return square;
}

export interface Reward {
  label: string;
  candies: number;
}

/** Cobra los caramelos de la noche superada y abre el taller. */
export function winNight(run: Run, random: Random = Math.random): Reward[] {
  const { night } = run;
  const rewards: Reward[] = [{ label: 'Noche superada', candies: 4 }];
  const spare = Math.min(4, Math.floor(night.turnsLeft / 2));
  if (spare > 0) rewards.push({ label: 'Turnos de sobra', candies: spare });
  if (night.candies > 0) rewards.push({ label: 'Regalos recogidos', candies: night.candies });
  if (night.bossDown) rewards.push({ label: 'Jefe capturado', candies: 2 });
  if (isBoss(run.number)) rewards.push({ label: 'Noche de jefe', candies: 3 });
  if (night.points >= night.target * 1.5) rewards.push({ label: '¡ARRASO!', candies: 3 });
  if (has(run, 'sock')) rewards.push({ label: 'Calcetín lleno', candies: 3 });
  for (const { candies } of rewards) run.candies += candies;
  night.frenzy = 0;
  run.phase = 'shop';
  run.rerollPrice = 1;
  stock(run, random);
  return rewards;
}

const RECRUIT_PRICE: Record<Recruit, number> = { p: 2, n: 4, b: 4, r: 6, q: 9 };

function stock(run: Run, random: Random): void {
  const gifts = shuffle(GIFT_IDS.filter((id) => !has(run, id)), random)
    // La Mamá Noel al galope no sirve de nada sin Mamá Noel.
    .filter((id) => id !== 'amazon' || run.army.includes('q'))
    .slice(0, 3);
  const pieces: Recruit[] = [];
  if (run.army.length < 15) {
    if (run.army.filter((type) => type === 'p').length < 8) pieces.push('p');
    pieces.push(pick<Recruit>(['n', 'b', 'r', 'q'], random));
  }
  run.offers = [
    ...gifts.map((id): Offer => ({ kind: 'gift', id, price: GIFTS[id].price, sold: false })),
    ...pieces.map((type): Offer => ({ kind: 'recruit', type, price: RECRUIT_PRICE[type], sold: false })),
  ];
  if (run.lives < 3) run.offers.push({ kind: 'life', price: 5, sold: false });
}

export function buy(run: Run, offer: Offer): boolean {
  if (offer.sold || run.candies < offer.price) return false;
  run.candies -= offer.price;
  offer.sold = true;
  if (offer.kind === 'gift') run.gifts.push(offer.id);
  if (offer.kind === 'recruit') run.army.push(offer.type);
  if (offer.kind === 'life') run.lives = Math.min(MAX_LIVES, run.lives + 1);
  return true;
}

export function reroll(run: Run, random: Random = Math.random): boolean {
  if (run.candies < run.rerollPrice) return false;
  run.candies -= run.rerollPrice++;
  stock(run, random);
  return true;
}

export function nextNight(run: Run, random: Random = Math.random): void {
  run.number++;
  run.phase = 'night';
  run.offers = [];
  run.night = createNight(run, random);
}

/** Pierde una vela. Devuelve false si era la última; si no, repite la noche. */
export function loseNight(run: Run, random: Random = Math.random): boolean {
  run.lives--;
  if (run.lives <= 0) {
    run.phase = 'over';
    return false;
  }
  run.candies += run.night.candies;
  run.night = createNight(run, random);
  return true;
}

export type Verdict = 'target' | 'cleared' | 'turns' | null;

/** Cómo queda la noche al terminar un turno propio. */
export function verdict(night: Night): Verdict {
  if (night.points >= night.target) return 'target';
  if (!night.state.board.some((unit) => unit?.color === 'b')) return 'cleared';
  return night.turnsLeft <= 0 ? 'turns' : null;
}
