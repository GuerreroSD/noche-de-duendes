export type Color = 'w' | 'b';
/** Las letras son las del ajedrez en inglés: peón, caballo, alfil, torre, dama y rey. */
export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
export const opposite = (color: Color): Color => (color === 'w' ? 'b' : 'w');

/** Reglas que cambian cómo se mueven o qué provocan las piezas de un bando. */
export type Rule =
  | 'sidestep'
  | 'dash'
  | 'camel'
  | 'sled'
  | 'guard'
  | 'amazon'
  | 'royal'
  | 'ghost'
  | 'wrap'
  | 'chain'
  | 'boom'
  | 'fireworks'
  | 'apprentice'
  | 'grow';

export type Rules = Partial<Record<Rule, true>>;

export interface Unit {
  type: PieceType;
  color: Color;
  /** Capturas que lleva: con cada una crece y vale más. */
  feats?: number;
}

/** Las casillas se numeran de 0 (a1) a 63 (h8). */
export interface State {
  board: (Unit | null)[];
  /** Muñecos de nieve: nadie pasa ni se detiene ahí, salvo saltando por encima. */
  snowmen: number[];
  gifts: number[];
  turn: Color;
  rules: Record<Color, Rules>;
  /** Pieza que puede volver a mover en este mismo turno. */
  chain: number | null;
}

export interface Move {
  from: number;
  to: number;
}

/** Renunciar al segundo salto. */
export const PASS: Move = { from: -1, to: -1 };

export interface Outcome {
  state: State;
  captured: { square: number; unit: Unit }[];
  /** Casillas alcanzadas por una explosión, sin contar la del propio movimiento. */
  blasted: number[];
  gift: boolean;
  grew: boolean;
  spawned: number | null;
}

export const VALUE: Record<PieceType, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

const ORTHOGONAL = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const DIAGONAL = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const ALL = [...ORTHOGONAL, ...DIAGONAL];
const leaps = (a: number, b: number) =>
  [[a, b], [b, a]].flatMap(([x, y]) => [[x, y], [x, -y], [-x, y], [-x, -y]]);
const KNIGHT = leaps(1, 2);
const CAMEL = leaps(1, 3);

/** Casilla a (df, dr) de distancia, o -1 si se sale. Con `wrap`, a y h son vecinas. */
function step(from: number, df: number, dr: number, wrap: boolean): number {
  let file = (from & 7) + df;
  const rank = (from >> 3) + dr;
  if (rank < 0 || rank > 7) return -1;
  if (wrap) file = (file + 8) & 7;
  return file < 0 || file > 7 ? -1 : rank * 8 + file;
}

/** Destinos de la pieza en `from`, sin mirar si el rey queda expuesto. */
export function targets(state: State, from: number): number[] {
  const unit = state.board[from];
  if (!unit) return [];
  const { board, snowmen } = state;
  const { type, color } = unit;
  const rules = state.rules[color];
  const wrap = rules.wrap === true;
  const found: number[] = [];
  const add = (to: number, quiet = true, capture = true) => {
    if (to < 0 || to === from || snowmen.includes(to) || found.includes(to)) return;
    const other = board[to];
    if (other ? capture && other.color !== color : quiet) found.push(to);
  };
  const leap = (deltas: number[][]) => {
    for (const [df, dr] of deltas) add(step(from, df, dr, wrap));
  };
  const slide = (deltas: number[][]) => {
    for (const [df, dr] of deltas) {
      let to = from;
      for (let i = 0; i < 8; i++) {
        to = step(to, df, dr, wrap);
        if (to < 0 || to === from || snowmen.includes(to)) break;
        add(to);
        const other = board[to];
        if (other && !(rules.ghost && other.color === color)) break;
      }
    }
  };

  switch (type) {
    case 'p': {
      const up = color === 'w' ? 1 : -1;
      const one = step(from, 0, up, wrap);
      add(one, true, false);
      const home = from >> 3 === (color === 'w' ? 1 : 6);
      if ((home || rules.dash) && one >= 0 && !board[one] && !snowmen.includes(one)) {
        add(step(from, 0, up * 2, wrap), true, false);
      }
      for (const side of [-1, 1]) {
        add(step(from, side, up, wrap), false, true);
        if (rules.sidestep) add(step(from, side, 0, wrap), true, false);
      }
      break;
    }
    case 'n':
      leap(KNIGHT);
      if (rules.camel) leap(CAMEL);
      break;
    case 'b':
      slide(DIAGONAL);
      if (rules.sled) leap(ORTHOGONAL);
      break;
    case 'r':
      slide(ORTHOGONAL);
      if (rules.guard) leap(DIAGONAL);
      break;
    case 'q':
      slide(ALL);
      if (rules.amazon) leap(KNIGHT);
      break;
    case 'k':
      leap(ALL);
      if (rules.royal) leap(KNIGHT);
      break;
  }
  return found;
}

export function pseudoMoves(state: State, color = state.turn): Move[] {
  const moves: Move[] = [];
  for (let from = 0; from < 64; from++) {
    if (state.board[from]?.color !== color) continue;
    if (state.chain !== null && state.chain !== from) continue;
    for (const to of targets(state, from)) moves.push({ from, to });
  }
  return moves;
}

export function kingOf(state: State, color: Color): number {
  return state.board.findIndex((unit) => unit?.type === 'k' && unit.color === color);
}

/** ¿Puede `by` capturar en esa casilla en su próximo turno? */
export function attacked(state: State, square: number, by: Color): boolean {
  return state.board.some(
    (unit, from) => unit?.color === by && targets(state, from).includes(square),
  );
}

export function inCheck(state: State, color: Color): boolean {
  const king = kingOf(state, color);
  return king >= 0 && attacked(state, king, opposite(color));
}

export function apply(state: State, move: Move): Outcome {
  const board = [...state.board];
  const next: State = { ...state, board, chain: null, turn: opposite(state.turn) };
  const result: Outcome = {
    state: next,
    captured: [],
    blasted: [],
    gift: false,
    grew: false,
    spawned: null,
  };
  if (move.from < 0) return result;

  const mover = board[move.from]!;
  const { color, type } = mover;
  const rules = state.rules[color];
  const victim = board[move.to];
  const unit = victim ? { ...mover, feats: (mover.feats ?? 0) + 1 } : mover;
  board[move.from] = null;
  board[move.to] = unit;

  if (victim) {
    result.captured.push({ square: move.to, unit: victim });
    if (rules.fireworks || (rules.boom && type === 'r')) {
      for (const [df, dr] of ORTHOGONAL) {
        const near = step(move.to, df, dr, rules.wrap === true);
        const other = near >= 0 ? board[near] : null;
        if (other && other.color !== color && other.type !== 'k') {
          board[near] = null;
          result.blasted.push(near);
          result.captured.push({ square: near, unit: other });
        }
      }
    }
    const rank = move.from >> 3;
    if (rules.apprentice && type === 'b' && rank > 0 && rank < 7) {
      board[move.from] = { type: 'p', color };
      result.spawned = move.from;
    }
    if (rules.grow && type === 'p') {
      board[move.to] = { ...unit, type: 'n' };
      result.grew = true;
    }
    if (rules.chain && type === 'n' && state.chain === null && victim.type !== 'k') {
      next.turn = color;
      next.chain = move.to;
    }
  }
  if (type === 'p' && move.to >> 3 === (color === 'w' ? 7 : 0)) {
    board[move.to] = { ...unit, type: 'q' };
    result.grew = true;
  }
  if (state.gifts.includes(move.to)) {
    next.gifts = state.gifts.filter((gift) => gift !== move.to);
    result.gift = true;
  }
  return result;
}

/**
 * Jugadas permitidas. Como en ajedrez, no se puede dejar al rey en jaque; si no queda otra y
 * el rey no está amenazado, se permite todo en lugar de dar tablas.
 */
export function legalMoves(state: State): Move[] {
  const color = state.turn;
  const moves = pseudoMoves(state);
  const safe = moves.filter((move) => !inCheck(apply(state, move).state, color));
  if (safe.length > 0 || state.chain !== null || inCheck(state, color)) return safe;
  return moves;
}

/** Quita a los enemigos de `color` de alrededor de una casilla, salvo al rey. */
export function blastAround(state: State, center: number, color: Color): Pick<Outcome, 'state' | 'captured'> {
  const board = [...state.board];
  const captured: Outcome['captured'] = [];
  for (const [df, dr] of ALL) {
    const near = step(center, df, dr, false);
    const unit = near >= 0 ? board[near] : null;
    if (unit && unit.color !== color && unit.type !== 'k') {
      board[near] = null;
      captured.push({ square: near, unit });
    }
  }
  return { state: { ...state, board }, captured };
}
