import { describe, expect, it } from 'vitest';
import { search } from './ai';
import {
  apply, inCheck, legalMoves, PASS, type Rules, type State, targets, type Unit,
} from './rules';
import {
  buy, catchBoss, continueFrenzy, createRun, loseNight, nextNight, openPresent, reinforce, reroll, scoreMove,
  startFrenzy, verdict, winNight,
} from './run';

/** Nombre de una casilla (e4) y su número (28). */
const at = (name: string) => name.charCodeAt(0) - 97 + (Number(name[1]) - 1) * 8;
const nameOf = (square: number) => 'abcdefgh'[square & 7] + ((square >> 3) + 1);

/** `Ke1 pe7`: mayúscula para las blancas. */
function position(pieces: string, w: Rules = {}, extra: Partial<State> = {}): State {
  const board: (Unit | null)[] = Array(64).fill(null);
  for (const piece of pieces.split(' ')) {
    const type = piece[0].toLowerCase() as Unit['type'];
    board[at(piece.slice(1))] = { type, color: piece[0] === type ? 'b' : 'w' };
  }
  return { board, snowmen: [], gifts: [], turn: 'w', rules: { w, b: {} }, chain: null, ...extra };
}
const reach = (state: State, from: string) => targets(state, at(from)).map(nameOf).sort();
const go = (state: State, from: string, to: string) => apply(state, { from: at(from), to: at(to) });

function dice(seed: number): () => number {
  return () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };
}

describe('reglas de los duendes', () => {
  it('sin regalos se mueve como en ajedrez', () => {
    expect(reach(position('Pe2'), 'e2')).toEqual(['e3', 'e4']);
    expect(reach(position('Pe3 pd4 pf4 pe4'), 'e3')).toEqual(['d4', 'f4']);
    expect(reach(position('Na1'), 'a1')).toEqual(['b3', 'c2']);
    expect(reach(position('Ra1 Pa3 pc1'), 'a1')).toEqual(['a2', 'b1', 'c1']);
  });

  it('los regalos amplían los movimientos', () => {
    expect(reach(position('Pe3', { sidestep: true, dash: true }), 'e3')).toEqual(['d3', 'e4', 'e5', 'f3']);
    expect(reach(position('Na1', { camel: true }), 'a1')).toEqual(['b3', 'b4', 'c2', 'd2']);
    expect(reach(position('Ra1 Pa2 Pb1 pa4', { ghost: true }), 'a1')).toContain('a4');
    expect(reach(position('Ra1 Pa2 Pb1', { wrap: true }), 'a1')).toEqual(['c1', 'd1', 'e1', 'f1', 'g1', 'h1']);
    expect(reach(position('Ka1', { royal: true }), 'a1')).toEqual(['a2', 'b1', 'b2', 'b3', 'c2']);
  });

  it('los muñecos de nieve cortan el paso', () => {
    const state = position('Ra1 Pe2', {}, { snowmen: [at('a3'), at('e3')] });
    expect(reach(state, 'a1')).not.toContain('a3');
    expect(reach(state, 'a1')).toContain('a2');
    expect(reach(state, 'e2')).toEqual([]);
  });

  it('la caja sorpresa estalla sin tocar al jefe ni a los propios', () => {
    const { state, captured } = go(position('Ra1 pa5 pb5 ka6 Pa4 Ke1', { boom: true, ghost: true }), 'a1', 'a5');
    expect(captured.map((c) => nameOf(c.square)).sort()).toEqual(['a5', 'b5']);
    expect(state.board[at('a6')]?.type).toBe('k');
    expect(state.board[at('a4')]?.color).toBe('w');
  });

  it('el reno encadena un solo salto más y puede renunciar', () => {
    const first = go(position('Ne4 pf6 pg8 Ke1 kh1', { chain: true }), 'e4', 'f6');
    expect(first.state.turn).toBe('w');
    expect(legalMoves(first.state).every((m) => m.from === at('f6'))).toBe(true);
    expect(go(first.state, 'f6', 'g8').state.turn).toBe('b');
    expect(apply(first.state, PASS).state.turn).toBe('b');
  });

  it('aprendices, crecimiento y promoción', () => {
    const bishop = go(position('Bc2 pe4', { apprentice: true }), 'c2', 'e4').state;
    expect(bishop.board[at('c2')]).toEqual({ type: 'p', color: 'w' });
    expect(go(position('Pd4 pe5', { grow: true }), 'd4', 'e5').state.board[at('e5')]?.type).toBe('n');
    expect(go(position('Pd7', {}), 'd7', 'd8').state.board[at('d8')]?.type).toBe('q');
  });

  it('no deja al rey en jaque y reconoce el mate', () => {
    const pinned = position('Ke1 Re2 re8 kh8');
    expect(legalMoves(pinned).filter((m) => m.from === at('e2')).every((m) => (m.to & 7) === 4)).toBe(true);
    const mate = position('Ka1 ra8 rb8 kh8');
    expect(inCheck(mate, 'w')).toBe(true);
    expect(legalMoves(mate)).toEqual([]);
  });
});

describe('IA de los duendes', () => {
  it('captura lo que está gratis y al rey si puede', () => {
    const free = position('Ka1 Qd4 rd8 kh8', {}, { turn: 'b' });
    expect(search(free, { depth: 2, careful: true, noise: 0 })).toEqual({ from: at('d8'), to: at('d4') });
  });
  it('no regala la dama por un peón defendido', () => {
    const guarded = position('Ka1 Pd4 Pc3 qd8 kh8', {}, { turn: 'b' });
    expect(search(guarded, { depth: 1, careful: true, noise: 0 })).not.toEqual({ from: at('d8'), to: at('d4') });
  });
});

describe('aventura', () => {
  it('el combo sube al capturar y se enfría al no hacerlo', () => {
    const run = createRun(dice(1));
    run.night.state = position('Ke1 Ra1 pa4 nb4 kh8');
    const play = (from: string, to: string) => {
      const { state } = run.night;
      const move = { from: at(from), to: at(to) };
      const gains = scoreMove(run, state.board, move, apply(state, move));
      run.night.state = { ...run.night.state, turn: 'w' };
      return gains.map((gain) => gain.points);
    };
    expect(play('a1', 'a4')).toEqual([10]);
    // El caballo vale 30, más 5 porque la torre ya llevaba una captura.
    expect(play('a4', 'b4')).toEqual([70]);
    expect(run.night.combo).toBe(3);
    expect(play('e1', 'e2')).toEqual([]);
    expect(run.night.combo).toBe(2);
    expect(run.night.points).toBe(80);
    expect(run.night.state.board[at('b4')]).toEqual({ type: 'r', color: 'w', feats: 2 });
  });

  it('cazar al jefe da un gran premio y la noche sigue', () => {
    const run = createRun(dice(1));
    run.night.state = position('Ke1 Ra8 Rb7 kh8 pa2');
    run.night.combo = 2;
    run.night.target = 500;
    expect(catchBoss(run).points).toBe(200);
    expect(run.night.bossDown).toBe(true);
    expect(verdict(run.night)).toBeNull();
    run.night.state = position('Ke1');
    expect(verdict(run.night)).toBe('cleared');
  });

  it('ganar abre el taller, y se puede comprar y renovar', () => {
    const run = createRun(dice(2));
    winNight(run, dice(3));
    run.candies = 50;
    expect(run.phase).toBe('shop');
    const gift = run.offers.find((offer) => offer.kind === 'gift')!;
    expect(buy(run, gift)).toBe(true);
    expect(buy(run, gift)).toBe(false);
    expect(run.gifts).toHaveLength(1);
    expect(reroll(run, dice(4))).toBe(true);
    expect(run.offers.some((o) => o.kind === 'gift' && run.gifts.includes(o.id))).toBe(false);
    run.candies = 0;
    expect(buy(run, run.offers[0])).toBe(false);
    nextNight(run, dice(5));
    expect([run.number, run.phase]).toEqual([2, 'night']);
  });

  it('el frenesí da tres jugadas seguidas y no enfría el combo', () => {
    const run = createRun(dice(8));
    run.night.state = position('Ke1 Ra1 kh8');
    expect(startFrenzy(run)).toBe(false);
    run.energy = 5;
    run.night.combo = 4;
    expect(startFrenzy(run)).toBe(true);
    for (const [from, to, again] of [['a1', 'a2', true], ['a2', 'a3', true], ['a3', 'a4', false]] as const) {
      const { state } = run.night;
      const move = { from: at(from), to: at(to) };
      scoreMove(run, state.board, move, apply(state, move));
      expect(continueFrenzy(run)).toBe(again);
    }
    expect([run.energy, run.night.combo, run.night.state.turn]).toEqual([0, 3, 'b']);
  });

  it('los regalos sorpresa siempre dejan una posición válida', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed < 80; seed++) {
      const run = createRun(dice(seed));
      run.night.state = position('Ke1 Rd4 pd5 pe5 ke4 kh8');
      const { icon, text, gains } = openPresent(run, at('d4'), dice(seed * 31));
      seen.add(icon);
      expect(run.night.frozen).toBe(icon === '🧊');
      expect(run.night.state.board[at('d4')]?.feats).toBe(icon === '💪' ? 3 : undefined);
      expect(run.night.state.board[at('e4')]?.type).toBe('k');
      expect(gains.length).toBe(text.includes('BOMBA') ? 2 : 0);
    }
    expect(seen.size).toBe(8);
  });

  it('se pierden velas hasta terminar', () => {
    const run = createRun(dice(6));
    expect([loseNight(run), loseNight(run), loseNight(run)]).toEqual([true, true, false]);
    expect(run.phase).toBe('over');
  });

  it('todas las noches empiezan en una posición jugable', () => {
    for (let seed = 1; seed <= 15; seed++) {
      const random = dice(seed);
      const run = createRun(random);
      for (let n = 1; n <= 12; n++) {
        const { state } = run.night;
        expect(state.board.filter((u) => u?.type === 'k')).toHaveLength(2);
        expect([inCheck(state, 'w'), inCheck(state, 'b')]).toEqual([false, false]);
        expect(legalMoves(state).length).toBeGreaterThan(5);
        expect([...state.snowmen, ...state.gifts].every((i) => !state.board[i])).toBe(true);
        expect(verdict(run.night)).toBeNull();
        run.night.turnsPlayed = 4;
        const square = reinforce(run, random);
        if (square !== null) expect(run.night.state.board[square]).toEqual({ type: 'p', color: 'b' });
        nextNight(run, random);
      }
    }
  });
});
