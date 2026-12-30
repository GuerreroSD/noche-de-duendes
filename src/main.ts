import './style.css';
import { words } from './editions';
import type { Request } from './game/ai.worker';
import { TWISTS } from './game/gifts';
import { apply, attacked, inCheck, kingOf, legalMoves, type Move, PASS } from './game/rules';
import {
  beatsRecord, catchBoss, continueFrenzy, createRun, FRENZY_COST, isBoss, LAST_NIGHT, loseNight, nextNight, nightName,
  openPresent, rainPresent, reinforce, type Reward, type Run, scoreMove, skillFor, startFrenzy, verdict, winNight,
} from './game/run';
import { loadBest, loadRun, recordBest, saveRun } from './game/store';
import { createPicker, type Picked } from './scene/picker';
import { LEAP } from './scene/pieceSet';
import { isSoftwareRendering } from './scene/stage';
import { playFilm } from './film';
import { loadSettings, saveSettings } from './settings';
import { Show } from './show';
import { ask, toast } from './ui/dom';
import { Actions } from './ui/hud';
import { openHelp, openOptions, openShop } from './ui/menus';
import { banner } from './ui/pops';

const ENEMY_DELAY = 750;

const canvas = document.querySelector<HTMLCanvasElement>('#scene')!;
const statusLabel = document.querySelector<HTMLElement>('#status')!;
const snow = document.querySelector<HTMLElement>('#snow')!;

const software = isSoftwareRendering();
let settings = loadSettings(software);
const show = new Show(canvas, settings);
const { theatre, pieces, sounds } = show;

const saved = loadRun();
const newRun = () => createRun(Math.random, loadBest().score);
let run: Run = saved ?? newRun();
let moves: Move[] = [];
let selected: number | null = null;
let lastMove: Move | null = null;
let busy = true;
/** Cambia al empezar otra aventura: descarta lo que quedara pendiente de la anterior. */
let session = 0;
let rewards: Reward[] = [];
/** El taller se ha cerrado sin pasar a la noche siguiente. */
let shopClosed = false;

const actions = new Actions([
  { id: 'main', label: '', run: mainAction },
  { id: 'new', icon: '✚', label: 'Nueva', run: () => void restart() },
  { id: 'help', icon: '?', label: 'Ayuda', run: () => void openHelp(show.portrait) },
  {
    id: 'settings',
    icon: '⚙\uFE0E',
    label: 'Ajustes',
    run: () =>
      void openOptions(settings, (next) => {
        settings = next;
        show.useSettings(next);
        useSnow();
        saveSettings(next);
      }),
  },
]);

/** La nieve se superpone a toda la escena: sin tarjeta gráfica costaría demasiado. */
function useSnow(): void {
  snow.hidden = settings.quality === 'low';
}

const wait = (seconds: number) => new Promise((resolve) => setTimeout(resolve, seconds * 1000));

// ---------------------------------------------------------------- IA

const worker = new Worker(new URL('./game/ai.worker.ts', import.meta.url), { type: 'module' });
let requests = 0;

function enemyMove(): Promise<Move | null> {
  return new Promise((resolve, reject) => {
    const id = ++requests;
    const listen = ({ data }: MessageEvent<{ id: number; move: Move | null }>) => {
      if (data.id !== id) return;
      stop();
      resolve(data.move);
    };
    const fail = (event: ErrorEvent) => {
      stop();
      reject(new Error(event.message || 'No se ha podido cargar la IA'));
    };
    const stop = () => {
      worker.removeEventListener('message', listen);
      worker.removeEventListener('error', fail);
    };
    worker.addEventListener('message', listen);
    worker.addEventListener('error', fail);
    const request: Request = { id, state: run.night.state, skill: skillFor(run.number) };
    worker.postMessage(request);
  });
}

// ---------------------------------------------------------------- Vista

function refresh(status: string): void {
  const { state, frozen, frenzy } = run.night;
  const targets = selected === null ? [] : moves.filter((move) => move.from === selected);
  const quiet = targets.filter((move) => !state.board[move.to]);
  const risky = new Set(frozen ? [] : quiet.filter((move) => attacked(apply(state, move).state, move.to, 'b')));
  const places = (list: Move[]) => list.map((move) => move.to);
  show.mark({
    selected,
    quiet: places(quiet.filter((move) => !risky.has(move))),
    risky: places([...risky]),
    captures: places(targets.filter((move) => state.board[move.to])),
    lastMove: lastMove ? [lastMove.from, lastMove.to] : [],
    check: inCheck(state, 'w') ? kingOf(state, 'w') : null,
  });
  statusLabel.textContent = status;
  statusLabel.hidden = status === '';
  show.hud.update(run);
  show.setMusic(run);
  const chaining = !busy && state.chain !== null;
  const ready = !busy && !chaining && run.energy >= FRENZY_COST && frenzy === 0;
  actions.set('main', shopClosed ? words.shop.button : chaining ? 'Terminar salto' : ready ? '¡DESATAR FRENESÍ!' : null);
}

function turnStatus(): string {
  const { frenzy, turnsLeft, frozen } = run.night;
  if (frenzy > 0) return `¡FRENESÍ! Te quedan ${frenzy + 1} jugadas`;
  if (frozen) return words.status.frozenTurn;
  return turnsLeft === 1 ? '¡Último turno!' : turnsLeft <= 3 ? `¡Quedan ${turnsLeft} turnos!` : 'Tu turno';
}

// ---------------------------------------------------------------- Turnos

function playerTurn(): void {
  const { night } = run;
  const { state } = night;
  moves = legalMoves(state);
  const check = inCheck(state, 'w');
  if (kingOf(state, 'w') < 0 || (moves.length === 0 && check)) {
    void lose('mate');
    return;
  }
  if (moves.length === 0) {
    // Encerrado pero sin jaque: se pierde el turno.
    night.state = apply(state, PASS).state;
    toast('No puedes mover: pierdes el turno.');
    void endTurn();
    return;
  }
  busy = false;
  theatre.idle = true;
  theatre.stir();
  saveRun(run);
  show.readBoard(night);
  refresh(check ? words.status.check : turnStatus());
  if (check) show.alarm(kingOf(state, 'w'));
  else if (night.frenzy === 0 && night.turnsLeft <= 3) theatre.crowd('w', 'hurry', 1, 0.3);
}

/** Tras un salto doble, solo puede moverse el mismo reno. */
function chainTurn(): void {
  busy = false;
  selected = run.night.state.chain;
  show.readBoard(run.night);
  refresh('¡Doble salto! Salta otra vez o termina');
}

async function play(move: Move): Promise<void> {
  const at = session;
  busy = true;
  theatre.idle = false;
  const before = run.night.state;
  const outcome = apply(before, move);
  const broken = beatsRecord(run);
  const gains = scoreMove(run, before.board, move, outcome);
  selected = null;
  if (move.from >= 0) {
    lastMove = move;
    show.move(before, move, outcome);
    show.celebrate(run, gains);
    // Si además gana la noche, lo anuncia el cartel de la victoria.
    if (!broken && beatsRecord(run) && verdict(run.night) === null) show.record(run.score);
  }
  refresh(statusLabel.textContent!);
  if (outcome.gift) {
    refresh('¿Qué habrá dentro?');
    await wait(LEAP + 0.06);
    if (at !== session) return;
    await show.unwrap(run, move.to, openPresent(run, move.to));
    if (at !== session) return;
    refresh(turnStatus());
  }

  const after = run.night.state;
  if (after.turn === 'w') {
    moves = legalMoves(after);
    // Si ya se ha llegado a la meta no hace falta seguir saltando.
    if (moves.length > 0 && verdict(run.night) === null) {
      saveRun(run);
      chainTurn();
      return;
    }
    run.night.state = apply(after, PASS).state;
  }
  if (verdict(run.night) === null && continueFrenzy(run)) {
    saveRun(run);
    refresh('¡FRENESÍ!');
    await wait(LEAP + 0.05);
    if (at === session) playerTurn();
    return;
  }
  run.night.frenzy = 0;
  await endTurn();
}

async function endTurn(): Promise<void> {
  const { night } = run;
  night.turnsLeft--;
  night.turnsPlayed++;
  saveRun(run);
  if (!settle()) await enemyTurn();
}

/** Cierra la noche si ya está decidida. */
function settle(): boolean {
  const result = verdict(run.night);
  if (result === null) return false;
  if (result === 'turns') void lose('turns');
  else void win();
  return true;
}

async function enemyTurn(): Promise<void> {
  const at = session;
  const { night } = run;
  busy = true;
  theatre.idle = false;
  try {
    if (night.frozen) {
      night.frozen = false;
      night.state = apply(night.state, PASS).state;
      refresh(words.status.frozenFoe);
      await wait(1.1);
      if (at !== session) return;
      show.thaw();
    } else {
      refresh(words.status.plotting);
      theatre.maybe(0.35, () => theatre.crowd('b', 'plot', 1, 0.45));
      let [move] = await Promise.all([enemyMove(), wait(ENEMY_DELAY / 1000)]);
      if (at !== session) return;
      if (!move && inCheck(night.state, 'b')) {
        show.banish(run, catchBoss(run));
        banner('¡Jaque mate!', words.mate);
        saveRun(run);
        refresh(words.status.caught);
        if (settle()) return;
        [move] = await Promise.all([enemyMove(), wait(1.6)]);
        if (at !== session) return;
      }
      const before = night.state;
      const outcome = apply(before, move ?? PASS);
      night.state = outcome.state;
      if (move) {
        lastMove = move;
        show.move(before, move, outcome);
        if (outcome.gift) {
          show.popAt(words.status.stolen, move.to, 'bad', 0.4);
          theatre.act(move.to, 'gift', LEAP);
          show.showProps(night.state);
        }
        refresh(statusLabel.textContent!);
      }
    }
    const newcomer = reinforce(run);
    if (newcomer !== null) {
      await wait(0.5);
      if (at !== session) return;
      show.arrive(run, newcomer);
    }
    if (rainPresent(run)) {
      show.showProps(night.state);
      sounds.chime([[19, 0.08], [16, 0.08]], 0.2);
    }
    playerTurn();
  } catch (error) {
    if (at !== session) return;
    console.error(error);
    toast(words.status.noAnswer, { label: 'Reintentar', run: () => void enemyTurn() });
  }
}

// ---------------------------------------------------------------- Noches

function startNight(announce = true): void {
  const { number, night } = run;
  selected = null;
  lastMove = null;
  shopClosed = false;
  busy = true;
  show.setNight(run, announce);
  if (announce) {
    const twist = night.twist && TWISTS[night.twist];
    banner(
      isBoss(number) ? `😈 ${nightName(number)}` : `Noche ${number}`,
      twist ? `${twist.icon} ${twist.name}: ${twist.text}` : `Consigue ${night.target} de magia en ${night.turnsLeft} turnos`,
      isBoss(number) ? 'boss' : '',
    );
  }
  if (settle()) return;
  if (night.state.turn === 'b') void enemyTurn();
  else if (night.state.chain !== null) {
    moves = legalMoves(night.state);
    chainTurn();
  } else playerTurn();
}

async function win(): Promise<void> {
  const at = session;
  busy = true;
  theatre.idle = false;
  moves = [];
  const finished = run.number;
  const { points, target } = run.night;
  rewards = winNight(run);
  recordBest(run);
  saveRun(run);
  refresh('¡Noche superada!');
  await wait(1.25);
  if (at !== session) return;
  show.win();
  banner(points >= target * 1.5 ? '🔥 ¡ARRASO! 🔥' : '¡Noche superada!', `${points} de magia${beatsRecord(run) ? ' · 🏆 ¡Nuevo récord!' : ''}`);
  await wait(2.4);
  if (at !== session) return;
  if (finished === LAST_NIGHT) {
    const more = await ask(words.ending.title, `Puntuación: ${run.score}. ${words.ending.more}`, [
      { label: 'Nueva aventura', value: false },
      { label: 'Seguir', value: true, primary: true },
    ]);
    if (at !== session) return;
    if (more === false) {
      begin();
      return;
    }
  }
  await shop();
}

async function shop(): Promise<void> {
  const at = session;
  shopClosed = false;
  const next = await openShop(run, rewards, show.portrait, {
    bought(offer) {
      sounds.chime([[7, 0.07], [12, 0.1]]);
      if (offer.kind === 'recruit') show.greet(offer.type);
      else sounds.jingle(0.1);
      saveRun(run);
      show.hud.update(run);
    },
    rerolled() {
      sounds.boing();
      saveRun(run);
      show.hud.update(run);
    },
    counted: (index) => sounds.combo(index + 2),
  });
  rewards = [];
  if (at !== session) return;
  if (!next) {
    shopClosed = true;
    refresh(words.shop.waiting);
    return;
  }
  nextNight(run);
  saveRun(run);
  startNight();
}

async function lose(reason: 'mate' | 'turns'): Promise<void> {
  const at = session;
  busy = true;
  theatre.idle = false;
  moves = [];
  const { number, night } = run;
  refresh(reason === 'mate' ? words.status.kingLost : 'Se acabó la noche');
  show.lose(kingOf(night.state, 'w'), reason === 'mate');
  recordBest(run);
  const alive = loseNight(run);
  saveRun(run);
  await wait(2.1);
  if (at !== session) return;
  if (alive) {
    const why = reason === 'mate' ? 'Jaque mate.' : `Te faltaban ${night.target - night.points} de magia.`;
    await ask('Se apaga una vela', `${why} Te quedan ${run.lives} 🕯️.`, [
      { label: 'Repetir la noche', value: true, primary: true },
    ]);
    if (at === session) startNight();
    return;
  }
  await ask(
    run.score > run.best ? '🏆 ¡Nuevo récord!' : 'Fin de la aventura',
    `Llegaste a la noche ${number} con ${run.score} de magia. Tu récord: ${loadBest().score}.`,
    [{ label: 'Otra aventura', value: true, primary: true }],
  );
  if (at === session) begin();
}

function begin(): void {
  session++;
  run = newRun();
  rewards = [];
  saveRun(run);
  startNight();
}

async function restart(): Promise<void> {
  const sure = await ask('¿Nueva aventura?', 'Perderás la que tienes a medias.', [
    { label: 'Seguir con esta', value: false },
    { label: 'Empezar otra', value: true, primary: true },
  ]);
  if (sure) begin();
}

function mainAction(): void {
  if (shopClosed) void shop();
  else if (busy) return;
  else if (run.night.state.chain !== null) void play(PASS);
  else if (startFrenzy(run)) {
    banner('⚡ ¡FRENESÍ! ⚡', 'Tres jugadas seguidas', 'power');
    show.frenzy();
    playerTurn();
  }
}

// ---------------------------------------------------------------- Entrada

const isTarget = (square: number | null) =>
  square !== null && selected !== null && moves.some((move) => move.from === selected && move.to === square);
const canMove = (square: number | null) => square !== null && moves.some((move) => move.from === square);

/** La pieza tuya que se puede mover, la de delante o la que asoma por detrás. */
const ownOf = ({ pieces, board }: Picked): number | null => [...pieces, board].find(canMove) ?? null;

function targetOf({ pieces, board, centered }: Picked): number | null {
  const aimed = centered && isTarget(board);
  // Los puntos se ven a través de las piezas: acertar en uno manda sobre quien lo tapa.
  if (aimed && !run.night.state.board[board!]) return board;
  // Igual que la silueta de una presa escondida detrás de la pieza elegida.
  const touched = pieces.find((square) => square !== selected) ?? null;
  if (isTarget(touched)) return touched;
  return aimed || (pieces.length === 0 && isTarget(board)) ? board : null;
}

/** El clic que eligió la pieza: otro enseguida en el mismo sitio es un doble clic, no otra orden. */
let chosen = { time: -Infinity, x: 0, y: 0 };
const DOUBLE_CLICK = { milliseconds: 350, pixels: 20 };
let poked = { square: -1, times: 0 };

/** Tocarlos les hace gracia, hasta que se hartan. */
function tease(square: number): void {
  poked = { square, times: poked.square === square ? poked.times + 1 : 1 };
  const color = pieces.unitAt(square)?.color;
  if (!color) return;
  pieces.poke(square);
  if (poked.times >= 4) {
    sounds.boing();
    theatre.act(square, 'annoyed');
  } else if (color === 'w' && !busy && !canMove(square)) theatre.act(square, 'stuck');
  else if (color === 'b' || Math.random() < 0.55) theatre.act(square, 'select');
  else sounds.squeak();
}

createPicker(canvas, show.stage.camera, { pieces: pieces.group, board: show.board }, {
  click(picked, { timeStamp: time, clientX: x, clientY: y }) {
    theatre.stir();
    const front = picked.pieces[0] ?? null;
    const double =
      selected !== null &&
      time - chosen.time < DOUBLE_CLICK.milliseconds &&
      Math.hypot(x - chosen.x, y - chosen.y) < DOUBLE_CLICK.pixels;
    if (double) chosen.time = time;
    if (busy || double) {
      if (front !== null && run.phase === 'night') tease(front);
      return;
    }
    const target = targetOf(picked);
    if (selected !== null && target !== null) {
      void play({ from: selected, to: target });
      return;
    }
    // Durante el doble salto solo puede moverse esa pieza.
    if (run.night.state.chain !== null) return;
    const own = ownOf(picked);
    // Si apuntabas a alguien que ya no está en el aire, no pierdes la pieza elegida.
    if (own === null && front === null && pieces.acting) return;
    selected = own === selected ? null : own;
    chosen = { time, x, y };
    pieces.watch(selected);
    const touched = own ?? front;
    if (touched !== null) tease(touched);
    refresh(statusLabel.textContent!);
  },
  hover(picked) {
    const useful = !busy && (targetOf(picked) ?? ownOf(picked)) !== null;
    canvas.style.cursor = useful ? 'pointer' : 'grab';
  },
});

// ---------------------------------------------------------------- Arranque

useSnow();
// Con cinemática, el tablero de la partida se monta al terminar.
if (!settings.film) show.setNight(run, false);
show.start();
if (software) {
  toast('El navegador no usa la tarjeta gráfica: activa la aceleración por hardware para que vaya fluido.', {
    label: 'Entendido',
    run() {},
  });
}
void (async () => {
  if (settings.film) {
    await playFilm(show);
    show.setNight(run, false);
  }
  if (!saved) {
    refresh('');
    await openHelp(show.portrait);
  }
  if (run.phase === 'shop') {
    refresh(words.shop.waiting);
    await shop();
  } else startNight(!saved);
})();

if (import.meta.env.DEV) {
  void import('./dev').then(({ installDevTools }) => installDevTools(canvas, show.stage));
  Object.assign(window, {
    aventura: () => ({ run, busy, moves, selected }),
    destino: targetOf,
    ponRun: (next: Run) => {
      session++;
      run = next;
      startNight();
    },
    espectaculo: show,
  });
}
