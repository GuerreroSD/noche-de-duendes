import { words } from '../editions';
import { GIFTS, TWISTS } from '../game/gifts';
import type { Rule } from '../game/rules';
import { beatsRecord, FRENZY_COST, isBoss, nightName, type Run } from '../game/run';
import { el, toast } from './dom';
import { ENEMY_RULES } from './names';

function chip(icon: string, name: string, text: string, enemy = false): HTMLElement {
  const button = el(
    'button',
    {
      className: enemy ? 'chip enemy' : 'chip',
      title: `${name}: ${text}`,
      onclick: () => toast(`${icon} ${name}: ${text}`, { label: 'Vale', run() {} }),
    },
    icon,
  );
  button.setAttribute('aria-label', `${name}: ${text}`);
  return button;
}

/** Vuelve a lanzar una animación CSS. */
function replay(element: HTMLElement, name: string): void {
  element.classList.remove(name);
  void element.offsetWidth;
  element.classList.add(name);
}

/** Marcador: magia, combo, turnos, velas, caramelos y reglas activas. */
export class Hud {
  private title = el('h1');
  private lives = el('span', { className: 'lives' });
  private score = el('p', { className: 'score' });
  private points = el('strong');
  private target = el('span');
  private fill = el('i');
  readonly bar = el('div', { className: 'bar' }, this.fill);
  private combo = el('strong');
  private turns = el('strong');
  private candies = el('strong');
  private enemy = el('div', { className: 'chips' });
  private gifts = el('div', { className: 'chips' });
  private energy = el('div', { className: 'energy' });
  private shown = 0;
  private counting = 0;
  /** Magia que aún va volando hacia el marcador. */
  private flying = 0;

  constructor() {
    const tile = (name: string, label: string, value: HTMLElement) =>
      el('div', { className: `tile ${name}` }, value, el('small', {}, label));
    document.querySelector('#hud')!.replaceChildren(
      el('header', {}, this.title, this.lives),
      this.score,
      el('div', { className: 'magic' }, this.bar, el('p', {}, '✨ ', this.points, ' / ', this.target)),
      this.energy,
      el(
        'div',
        { className: 'tiles' },
        tile('combo', 'combo', this.combo),
        tile('turns', 'turnos', this.turns),
        tile('candies', 'caramelos', this.candies),
      ),
      el('div', { className: 'rules' }, el('small', {}, words.labels.gifts), this.gifts),
      el('div', { className: 'rules' }, el('small', {}, 'Esta noche'), this.enemy),
    );
  }

  /** Estos puntos no se suman todavía: van de camino. */
  hold(points: number): void {
    this.flying += points;
  }

  /** Han llegado al marcador. */
  land(points: number, run: Run): void {
    this.flying = Math.max(0, this.flying - points);
    this.showMagic(run);
    replay(this.bar, 'hit');
  }

  /** Olvida lo que estuviera volando, por ejemplo al cambiar de noche. */
  reset(): void {
    this.flying = 0;
  }

  update(run: Run): void {
    const { night } = run;
    this.title.textContent = `Noche ${run.number} · ${nightName(run.number)}`;
    this.title.classList.toggle('boss', isBoss(run.number));
    this.lives.textContent = '🕯️'.repeat(run.lives);
    this.lives.setAttribute('aria-label', `${run.lives} velas`);
    this.score.textContent = beatsRecord(run)
      ? `🏆 ¡Récord! ${run.score}`
      : `Aventura: ${run.score}${run.best > 0 ? ` · Récord: ${run.best}` : ''}`;
    this.showMagic(run);
    this.set(this.combo, `×${night.combo}`);
    const heat = Math.min(1, (night.combo - 1) / 7);
    this.combo.style.setProperty('--heat', String(heat));
    document.querySelector<HTMLElement>('.stage')!.style.setProperty('--heat', String(night.frenzy > 0 ? 1 : heat * 0.85));
    this.set(this.turns, String(night.turnsLeft));
    this.turns.classList.toggle('low', night.turnsLeft <= 3);
    this.set(this.candies, String(run.candies + (run.phase === 'night' ? night.candies : 0)));
    const gifts = run.gifts.map((id) => chip(GIFTS[id].icon, GIFTS[id].name, GIFTS[id].text));
    this.gifts.replaceChildren(...(gifts.length ? gifts : ['Ninguno todavía']));
    this.energy.classList.toggle('full', run.energy >= FRENZY_COST);
    this.energy.replaceChildren(
      el('small', {}, night.frenzy > 0 ? `¡Frenesí! Quedan ${night.frenzy + 1}` : 'Frenesí'),
      ...Array.from({ length: FRENZY_COST }, (_, i) => el('i', { className: i < run.energy ? 'on' : '' })),
    );
    const twist = night.twist && TWISTS[night.twist];
    const own = (Object.keys(night.state.rules.b) as Rule[]).filter(
      (rule): rule is Exclude<Rule, 'fireworks'> =>
        rule !== 'fireworks' && !(night.twist === 'fairy' && (rule === 'wrap' || rule === 'ghost')),
    );
    const rules = own.map((rule) =>
      chip(GIFTS[rule].icon, GIFTS[rule].name, ENEMY_RULES[rule] ?? GIFTS[rule].text, true),
    );
    if (twist) rules.unshift(chip(twist.icon, twist.name, twist.text));
    this.enemy.replaceChildren(...(rules.length ? rules : ['Sin locuras… todavía']));
  }

  private showMagic({ night }: Run): void {
    const points = Math.max(0, night.points - this.flying);
    this.target.textContent = String(night.target);
    const progress = Math.min(1, points / night.target);
    this.fill.style.transform = `scaleX(${progress})`;
    this.bar.classList.toggle('close', progress >= 0.75 && progress < 1);
    this.count(points);
  }

  private set(element: HTMLElement, text: string): void {
    if (element.textContent === text) return;
    element.textContent = text;
    replay(element, 'bump');
  }

  /** El marcador sube contando, no de golpe. */
  private count(points: number): void {
    const from = this.shown;
    const id = ++this.counting;
    if (points <= from) {
      this.shown = points;
      this.points.textContent = String(points);
      return;
    }
    const start = performance.now();
    const tick = () => {
      if (id !== this.counting) return;
      const t = Math.min(1, (performance.now() - start) / 600);
      this.shown = Math.round(from + (points - from) * (1 - (1 - t) ** 3));
      this.points.textContent = String(this.shown);
      if (t < 1) requestAnimationFrame(tick);
    };
    tick();
  }
}

export interface Action {
  id: string;
  icon?: string;
  label: string;
  run(): void;
}

/** Botones del panel. */
export class Actions {
  private buttons = new Map<string, HTMLButtonElement>();

  constructor(actions: Action[]) {
    const nav = document.querySelector<HTMLElement>('#actions')!;
    for (const { id, icon, label, run } of actions) {
      const button = el('button', { onclick: run }, el('span', {}, label));
      if (icon) {
        const glyph = el('span', { className: 'icon' }, icon);
        glyph.setAttribute('aria-hidden', 'true');
        button.prepend(glyph);
      }
      this.buttons.set(id, button);
      nav.append(button);
    }
  }

  /** Muestra el botón con ese texto, o lo esconde si es null. */
  set(id: string, label: string | null): void {
    const button = this.buttons.get(id)!;
    button.hidden = label === null;
    if (label !== null) button.lastElementChild!.textContent = label;
  }
}
