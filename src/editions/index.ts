import { CHRISTMAS } from './christmas';
import { HALLOWEEN } from './halloween';
import { NEW_YEAR } from './newyear';
import type { Words } from './words';

export type Edition = 'christmas' | 'halloween' | 'newyear';

export const WORDS: Record<Edition, Words> = { christmas: CHRISTMAS, halloween: HALLOWEEN, newyear: NEW_YEAR };

/** Cada edición tiene su página, que dice cuál es en <html data-edition>. Sin página, Navidad. */
const named = typeof document === 'undefined' ? undefined : document.documentElement.dataset.edition;
export const edition: Edition = named === 'halloween' || named === 'newyear' ? named : 'christmas';

/** Lo que toca en la edición que se está jugando. */
export const pick = <T>(options: Record<Edition, T>): T => options[edition];

export const words = pick(WORDS);
