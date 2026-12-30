import type { Family } from '../audio/mixer';
import { WORDS, words } from '../editions';
import { GIFTS } from '../game/gifts';
import type { Color, PieceType } from '../game/rules';
import { buy, LAST_NIGHT, type Offer, reroll, type Reward, type Run } from '../game/run';
import type { Quality } from '../scene/stage';
import type { Settings } from '../settings';
import { choice, el, openDialog } from './dom';
import { NAMES, TYPES } from './names';

/** Enlaces a las demás ediciones del juego. */
const otherEditions = () =>
  el('nav', { className: 'editions' }, ...Object.values(WORDS)
    .filter(({ page }) => page !== words.page)
    .map(({ page, link }) => el('a', { href: page }, link)));

/** Imagen con la cara de un personaje. */
export type Portrait = (type: PieceType, color: Color) => string;

const face = (portrait: Portrait, type: PieceType, color: Color = 'w') =>
  el('img', { className: 'face', src: portrait(type, color), alt: '' });

function describe(offer: Offer, portrait: Portrait): { icon: Node; name: string; text: string } {
  const emoji = (icon: string) => el('span', { className: 'icon' }, icon);
  if (offer.kind === 'gift') return { ...GIFTS[offer.id], icon: emoji(GIFTS[offer.id].icon) };
  if (offer.kind === 'life') return { icon: emoji('🕯️'), name: 'Vela', text: 'Una oportunidad más.' };
  const { hero, like } = NAMES[offer.type];
  return { icon: face(portrait, offer.type), name: `Fichar: ${hero}`, text: `Se une a tu ejército para siempre (${like}).` };
}

/** Taller entre noches. Devuelve true para seguir y null si se cierra para mirar el tablero. */
export function openShop(
  run: Run,
  rewards: Reward[],
  portrait: Portrait,
  events: { bought(offer: Offer): void; rerolled(): void; counted(index: number): void },
): Promise<true | null> {
  return openDialog<true>({ className: 'shop', label: words.shop.title }, (close) => {
    const body = el('div');
    const render = (fresh: boolean) => {
      const offers = run.offers.map((offer, i) => {
        const { icon, name, text } = describe(offer, portrait);
        const button = el(
          'button',
          {
            className: `offer ${offer.kind}${offer.sold ? ' sold' : ''}`,
            disabled: offer.sold || run.candies < offer.price,
            onclick: () => {
              if (!buy(run, offer)) return;
              events.bought(offer);
              render(false);
            },
          },
          icon,
          el('span', {}, el('strong', {}, name), el('small', {}, text)),
          el('span', { className: 'price' }, offer.sold ? '✔' : `🍬 ${offer.price}`),
        );
        if (fresh) {
          button.classList.add('fresh');
          button.style.animationDelay = `${i * 0.07}s`;
        }
        return button;
      });
      const army = TYPES.filter((type) => type !== 'k' && run.army.includes(type)).map((type) =>
        el('span', { title: NAMES[type].hero }, face(portrait, type), `×${run.army.filter((t) => t === type).length}`),
      );
      body.replaceChildren(
        el('h2', {}, words.shop.title, el('span', { className: 'purse' }, `🍬 ${run.candies}`)),
        el(
          'p',
          { className: 'rewards' },
          ...rewards.map((reward, i) => {
            const item = el('span', { className: fresh ? 'fresh' : '' }, `${reward.label} +${reward.candies}`);
            item.style.animationDelay = `${0.2 + i * 0.22}s`;
            return item;
          }),
        ),
        el('div', { className: 'offers' }, ...offers),
        el('p', { className: 'army' }, ...army),
        el(
          'div',
          { className: 'dialog-buttons' },
          el(
            'button',
            {
              disabled: run.candies < run.rerollPrice,
              onclick: () => {
                if (!reroll(run)) return;
                events.rerolled();
                render(true);
              },
            },
            `Cambiar género 🍬 ${run.rerollPrice}`,
          ),
          el('button', { className: 'primary', onclick: () => close(true) }, `Noche ${run.number + 1} ➜`),
        ),
      );
    };
    render(true);
    rewards.forEach((_, i) => setTimeout(() => events.counted(i), 200 + i * 220));
    return [body];
  });
}

export async function openHelp(portrait: Portrait): Promise<void> {
  const line = (icon: string, title: string, text: string) =>
    el('li', {}, el('span', { className: 'icon' }, icon), el('span', {}, el('strong', {}, `${title} `), text));
  await openDialog<true>({ className: 'help', label: 'Cómo se juega' }, (close) => [
    el('h2', {}, words.title),
    el('p', {}, `${words.intro} Aguanta ${LAST_NIGHT} noches de ajedrez a lo loco y ${words.recover}.`),
    el(
      'div',
      { className: 'cast' },
      ...TYPES.map((type) =>
        el(
          'figure',
          {},
          face(portrait, type),
          face(portrait, type, 'b'),
          el('figcaption', {}, el('strong', {}, NAMES[type].hero), ` ${NAMES[type].like}`),
        ),
      ),
    ),
    el(
      'ul',
      {},
      line('✨', 'Consigue magia.', 'Cada captura suma. Llega a la meta antes de quedarte sin turnos.'),
      line('🔥', 'Encadena combos.', 'Cada captura sube el multiplicador; un turno sin capturar lo baja en uno.'),
      line('💪', 'Hazlos crecer.', 'Quien captura se hace más grande y da más magia. Los enemigos también.'),
      line('⚡', 'Desata el frenesí.', 'Con 5 capturas se carga: tres jugadas seguidas.'),
      line('😱', 'Mira sus caras.', 'Quien está asustado puede ser capturado. Punto naranja: ahí te pueden capturar.'),
      line('😈', ...words.help.boss),
      line('🕯️', ...words.help.king),
      line('🎁', ...words.help.rules),
    ),
    el(
      'div',
      { className: 'dialog-buttons' },
      el('button', { className: 'primary', onclick: () => close(true) }, '¡A jugar!'),
      otherEditions(),
    ),
  ]);
}

export async function openOptions(current: Settings, onChange: (next: Settings) => void): Promise<void> {
  const levels: Quality[] = ['high', 'medium', 'low'];
  const quality = choice('quality', 'Calidad gráfica (bájala si va lento)', ['Alta', 'Media', 'Baja'], levels.indexOf(current.quality));
  const families: [Family, string][] = [['voices', 'Voces y gruñidos'], ['music', 'Música'], ['effects', 'Efectos']];
  const audio = families.map(([family, label]) => ({
    family,
    ...choice(family, label, ['Sí', 'No'], current.audio[family] ? 0 : 1),
  }));
  const film = choice('film', 'Cinemática al abrir', ['Sí', 'No'], current.film ? 0 : 1);
  const form = el('div', {}, quality.fieldset, el('div', { className: 'switches' }, ...audio.map(({ fieldset }) => fieldset), film.fieldset));
  form.addEventListener('change', () =>
    onChange({
      quality: levels[quality.value()],
      film: film.value() === 0,
      audio: Object.fromEntries(audio.map(({ family, value }) => [family, value() === 0])) as Record<Family, boolean>,
    }),
  );
  const link = (text: string, href: string) => el('a', { href, target: '_blank', rel: 'noopener' }, text);
  await openDialog<true>({ label: 'Ajustes' }, (close) => [
    el('h2', {}, 'Ajustes'),
    form,
    el(
      'p',
      { className: 'credits' },
      'Software libre sin garantía, © 2026 Luis, con licencia ',
      link('GPL-3.0', 'licenses/noche-de-duendes.txt'),
      '. ',
      link('Código fuente', 'https://github.com/GuerreroSD/noche-de-duendes'),
      '. Usa ',
      link('Three.js', 'licenses/three.txt'),
      ` (MIT). ${words.credits}`,
    ),
    el(
      'div',
      { className: 'dialog-buttons' },
      el('button', { className: 'primary', onclick: () => close(true) }, 'Listo'),
      otherEditions(),
    ),
  ]);
}
