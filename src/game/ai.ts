import { apply, type Color, legalMoves, type Move, opposite, PASS, pseudoMoves, type State, VALUE } from './rules';

export interface Skill {
  depth: number;
  /** Sigue las capturas al final del cálculo: no regala piezas. */
  careful: boolean;
  /** Error al azar, en peones. */
  noise: number;
}

const KING = 1000;
const worth = (type: keyof typeof VALUE) => (type === 'k' ? KING : VALUE[type]);

/** Valor de la posición para `color`, en peones. */
function evaluate(state: State, color: Color): number {
  let total = 0;
  for (let i = 0; i < 64; i++) {
    const unit = state.board[i];
    if (!unit) continue;
    const file = i & 7;
    const rank = i >> 3;
    let value = worth(unit.type);
    if (unit.type === 'p') value += 0.06 * (unit.color === 'w' ? rank : 7 - rank);
    else if (unit.type !== 'k') value += 0.04 * (7 - Math.abs(file - 3.5) - Math.abs(rank - 3.5));
    total += unit.color === color ? value : -value;
  }
  return total;
}

class Timeout extends Error {}

/** Busca la mejor jugada para quien tiene el turno; null si no tiene ninguna legal. */
export function search(
  state: State,
  skill: Skill,
  budget = 600,
  random: () => number = Math.random,
): Move | null {
  const deadline = performance.now() + budget;
  let nodes = 0;

  const order = (s: State, moves: Move[]) => {
    const score = ({ from, to }: Move) => {
      const victim = s.board[to];
      return victim ? 10 * worth(victim.type) - worth(s.board[from]!.type) / 100 : 0;
    };
    return moves
      .map((move) => ({ move, score: score(move) }))
      .sort((a, b) => b.score - a.score)
      .map(({ move }) => move);
  };

  function negamax(s: State, depth: number, alpha: number, beta: number, quiet: number): number {
    if ((++nodes & 255) === 0 && performance.now() > deadline) throw new Timeout();
    let best = -Infinity;
    if (depth <= 0) {
      best = evaluate(s, s.turn);
      if (!skill.careful || quiet <= 0 || best >= beta) return best;
      alpha = Math.max(alpha, best);
    }
    let moves = pseudoMoves(s);
    if (depth <= 0) moves = moves.filter((move) => s.board[move.to]);
    if (s.chain !== null) moves.push(PASS);
    if (moves.length === 0) return best === -Infinity ? evaluate(s, s.turn) : best;
    for (const move of order(s, moves)) {
      // Capturar al rey termina la partida; cuanto antes, mejor.
      if (s.board[move.to]?.type === 'k') return KING + depth;
      const next = apply(s, move).state;
      const left = depth <= 0 ? quiet - 1 : quiet;
      const value =
        next.turn === s.turn
          ? negamax(next, depth - 1, alpha, beta, left)
          : -negamax(next, depth - 1, -beta, -alpha, left);
      best = Math.max(best, value);
      alpha = Math.max(alpha, value);
      if (alpha >= beta) break;
    }
    return best;
  }

  const roots = order(state, legalMoves(state)).map((move) => ({
    move,
    noise: (random() - 0.5) * 2 * skill.noise,
    value: 0,
  }));
  if (state.chain !== null) roots.push({ move: PASS, noise: 0, value: 0 });
  if (roots.length === 0) return null;

  let best = roots[0].move;
  try {
    for (let depth = 1; depth <= skill.depth; depth++) {
      for (const root of roots) {
        const next = apply(state, root.move).state;
        const value =
          next.turn === opposite(state.turn)
            ? -negamax(next, depth - 1, -Infinity, Infinity, 4)
            : negamax(next, depth - 1, -Infinity, Infinity, 4);
        root.value = value + root.noise;
      }
      roots.sort((a, b) => b.value - a.value);
      best = roots[0].move;
    }
  } catch (error) {
    if (!(error instanceof Timeout)) throw error; // Vale lo calculado hasta ahora.
  }
  return best;
}
