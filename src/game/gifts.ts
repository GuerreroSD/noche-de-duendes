import { words } from '../editions';
import type { Rule } from './rules';

/** Regalos que no cambian el movimiento, sino la puntuación o la partida. */
export type Perk = 'bells' | 'cocoa' | 'star' | 'rebels' | 'giants' | 'santa' | 'sock' | 'hourglass';
export type GiftId = Exclude<Rule, 'fireworks'> | Perk;

export interface Gift {
  icon: string;
  name: string;
  text: string;
  price: number;
}

/** Lo que cuestan en caramelos. El nombre y el texto dependen de la edición. */
const PRICES: Record<GiftId, number> = {
  sidestep: 3, dash: 3, grow: 5, camel: 4, chain: 6, sled: 3,
  apprentice: 5, guard: 4, boom: 6, amazon: 5, royal: 3, ghost: 5, wrap: 6,
  bells: 5, cocoa: 4, star: 4, rebels: 4, giants: 5, santa: 3, sock: 4, hourglass: 5,
};
export const GIFT_IDS = Object.keys(PRICES) as GiftId[];

export const GIFTS = Object.fromEntries(
  GIFT_IDS.map((id) => [id, { ...words.gifts[id], price: PRICES[id] }]),
) as Record<GiftId, Gift>;

/** Cada noche, desde la segunda, trae una locura que afecta a los dos bandos. */
export type TwistId = 'feast' | 'rain' | 'fireworks' | 'stampede' | 'fairy' | 'sugar';

export const TWISTS = words.twists;

const PERKS: Record<Perk, true> = {
  bells: true, cocoa: true, star: true, rebels: true,
  giants: true, santa: true, sock: true, hourglass: true,
};

export const isRule = (id: GiftId): id is Exclude<Rule, 'fireworks'> => !(id in PERKS);
