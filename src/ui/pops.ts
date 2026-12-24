import type { Color } from '../game/rules';
import { reducedMotion } from '../scene/stage';
import { el } from './dom';

/** Todo lo que salta sobre el tablero. Las coordenadas son fracciones de la escena. */
const layer = () => document.querySelector<HTMLElement>('#pops')!;

function show(item: HTMLElement, seconds?: number): void {
  if (seconds === undefined) item.addEventListener('animationend', (event) => event.target === item && item.remove());
  else setTimeout(() => item.remove(), seconds * 1000);
  layer().append(item);
}

function place(item: HTMLElement, x: number, y: number): void {
  item.style.left = `${x * 100}%`;
  item.style.top = `${y * 100}%`;
}

export function pop(text: string, x: number, y: number, kind = '', delay = 0): void {
  const item = el('b', { className: `pop ${kind}` }, text);
  place(item, x, y);
  item.style.animationDelay = `${delay}s`;
  show(item);
}

const SHOUTS: [number, string[]][] = [
  [14, ['¡¡APOCALIPSIS NAVIDEÑO!!']],
  [11, ['¡¡LEGENDARIO!!', '¡¡MILAGRO NAVIDEÑO!!']],
  [9, ['¡JO, JO, JO!', '¡TURRONAZO!']],
  [7, ['¡NAVIDEÑAZO!', '¡AVALANCHA!']],
  [5, ['¡BRUTAL!', '¡ZAMBOMBAZO!']],
  [4, ['¡Delicioso!', '¡Menudo saco!']],
  [3, ['¡Dulce!', '¡Toma regalo!']],
];

/** Grito gigante al llegar a cierto combo, a la altura `y`. */
export function shout(combo: number, y: number, delay: number): void {
  const options = SHOUTS.find(([level]) => combo >= level)?.[1];
  if (!options) return;
  const text = options[Math.floor(Math.random() * options.length)];
  pop(text, 0.5, y, combo >= 7 ? 'shout epic' : 'shout', delay);
}

/** Destello suave en los bordes; una sola vez, sin parpadeos. */
export function glow(kind = ''): void {
  show(el('div', { className: `glow ${kind}` }));
}

/** Lluvia de golosinas. */
export function candyRain(count = 36): void {
  if (reducedMotion()) return;
  const icons = ['🍬', '🍭', '🎁', '⭐', '🍪', '🔔'];
  for (let i = 0; i < count; i++) {
    const item = el('span', { className: 'candy' }, icons[i % icons.length]);
    item.style.left = `${Math.random() * 100}%`;
    item.style.fontSize = `${20 + Math.random() * 26}px`;
    item.style.animationDelay = `${Math.random() * 1.1}s`;
    show(item);
  }
}

export function banner(title: string, text: string, kind = ''): void {
  document.querySelector('#pops .banner')?.remove();
  show(el('div', { className: `banner ${kind}` }, el('h2', {}, title), el('p', {}, text)));
}

export interface Bubble {
  /** Centro del borde de abajo y tamaño, en fracciones de la escena. */
  readonly box: { x: number; y: number; width: number; height: number };
  /** Lo lleva junto a quien habla, sin salirse de la escena. */
  move(x: number, y: number): void;
  remove(): void;
}

/** Bocadillo de tebeo. */
export function bubble(text: string, color: Color, loud: boolean, seconds: number): Bubble {
  const item = el('div', { className: `bubble ${color === 'w' ? 'hero' : 'villain'}${loud ? ' loud' : ''}` }, text);
  item.style.setProperty('--time', `${seconds}s`);
  show(item);
  const { clientWidth, clientHeight } = layer();
  const box = { x: 0, y: 0, width: item.offsetWidth / clientWidth, height: item.offsetHeight / clientHeight };
  return {
    box,
    move(x, y) {
      box.x = Math.min(0.88, Math.max(0.12, x));
      box.y = Math.min(0.95, Math.max(0.12, y));
      place(item, box.x, box.y);
    },
    remove: () => item.remove(),
  };
}

const PRIZES = ['🍬', '🔥', '⏳', '⚡', '🦌', '💣', '💪', '🧊'];

/** El regalo da vueltas como una tragaperras hasta pararse en lo que ha tocado. */
export async function roulette(icon: string, x: number, y: number, tick: (turn: number) => void): Promise<void> {
  if (reducedMotion()) return;
  const item = el('div', { className: 'roulette' });
  place(item, Math.min(0.88, Math.max(0.12, x)), Math.max(0.16, y));
  show(item, 2.2);
  const first = Math.floor(Math.random() * PRIZES.length);
  for (let i = 0; i < 9; i++) {
    item.textContent = PRIZES[(first + i) % PRIZES.length];
    tick(i);
    await new Promise((resolve) => setTimeout(resolve, 45 + i * 13));
  }
  item.textContent = icon;
  item.classList.add('won');
}

/** Chispas de magia que vuelan de una casilla al marcador. Avisa cuando llegan. */
export function sparks(x: number, y: number, count: number, target: Element, arrive: () => void): void {
  const from = layer().getBoundingClientRect();
  const to = target.getBoundingClientRect();
  if (reducedMotion() || to.width === 0) {
    arrive();
    return;
  }
  const start = [from.left + x * from.width, from.top + y * from.height];
  const end = [to.left + to.width / 2, to.top + to.height / 2];
  const sky = document.querySelector('#sky')!;
  for (let i = 0; i < count; i++) {
    const item = el('i', {}, '✨');
    sky.append(item);
    const angle = Math.random() * Math.PI * 2;
    const far = 30 + Math.random() * 60;
    const at = (px: number, py: number, scale: number) => `translate(${px}px, ${py}px) translate(-50%, -50%) scale(${scale})`;
    const flight = item.animate(
      [
        { transform: at(start[0], start[1], 0.3), easing: 'cubic-bezier(0.2, 0.8, 0.4, 1)' },
        { transform: at(start[0] + Math.cos(angle) * far, start[1] + Math.sin(angle) * far, 1.2), offset: 0.35, easing: 'cubic-bezier(0.6, 0, 0.9, 0.5)' },
        { transform: at(end[0], end[1], 0.7) },
      ],
      { duration: 620 + Math.random() * 160, delay: i * 35, fill: 'both' },
    );
    flight.onfinish = () => {
      item.remove();
      if (i === 0) arrive();
    };
  }
}
