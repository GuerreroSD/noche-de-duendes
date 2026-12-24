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

export const GIFTS: Record<GiftId, Gift> = {
  sidestep: { icon: '🩰', name: 'Paso de baile', text: 'Tus duendes (peones) también se mueven de lado.', price: 3 },
  dash: { icon: '⛸️', name: 'Patines', text: 'Tus duendes (peones) pueden avanzar dos casillas siempre.', price: 3 },
  grow: { icon: '🍪', name: 'Galleta mágica', text: 'Un duende (peón) que captura se convierte en reno.', price: 5 },
  camel: { icon: '🦌', name: 'Zancada polar', text: 'Tus renos (caballos) también saltan 3 y 1.', price: 4 },
  chain: { icon: '💫', name: 'Doble salto', text: 'Si un reno (caballo) captura, puede volver a saltar.', price: 6 },
  sled: { icon: '🛷', name: 'Trineo', text: 'Tus bastoneros (alfiles) también dan un paso recto.', price: 3 },
  apprentice: { icon: '🧦', name: 'Aprendiz', text: 'Si un bastonero (alfil) captura, deja un duende donde estaba.', price: 5 },
  guard: { icon: '🎁', name: 'Caja con ruedas', text: 'Tus cajas (torres) también dan un paso en diagonal.', price: 4 },
  boom: { icon: '🧨', name: 'Caja sorpresa', text: 'Si una caja (torre) captura, estalla y se lleva a los enemigos de al lado.', price: 6 },
  amazon: { icon: '👑', name: 'Mamá Noel al galope', text: 'Tu Mamá Noel (dama) también salta como un reno.', price: 5 },
  royal: { icon: '🎅', name: 'Papá Noel saltarín', text: 'Tu Papá Noel (rey) también salta como un reno.', price: 3 },
  ghost: { icon: '👻', name: 'Polvo de hadas', text: 'Tus cajas, bastoneros y Mamá Noel atraviesan a los tuyos.', price: 5 },
  wrap: { icon: '🔮', name: 'Bola de nieve', text: 'El tablero da la vuelta: para los tuyos, a y h son vecinas.', price: 6 },
  bells: { icon: '🔔', name: 'Cascabeles', text: 'Tu combo nunca baja de ×2.', price: 5 },
  cocoa: { icon: '☕', name: 'Chocolate caliente', text: 'El combo no se enfría si mueves un duende (peón).', price: 4 },
  star: { icon: '⭐', name: 'Estrella del árbol', text: 'Capturar en las 4 casillas del centro vale el doble.', price: 4 },
  rebels: { icon: '🪄', name: 'Duendes rebeldes', text: 'Las capturas de tus duendes (peones) suman 20 de magia.', price: 4 },
  giants: { icon: '🏔️', name: 'Matagigantes', text: '+2 al combo al capturar algo más valioso que tu pieza.', price: 5 },
  santa: { icon: '🎄', name: 'Jo, jo, jo', text: 'Las capturas de tu Papá Noel (rey) valen el triple.', price: 3 },
  sock: { icon: '🍬', name: 'Calcetín lleno', text: '+3 caramelos al superar cada noche.', price: 4 },
  hourglass: { icon: '⏳', name: 'Noche larga', text: '+3 turnos cada noche.', price: 5 },
};

/** Cada noche, desde la segunda, trae una locura que afecta a los dos bandos. */
export type TwistId = 'feast' | 'rain' | 'fireworks' | 'stampede' | 'fairy' | 'sugar';

export const TWISTS: Record<TwistId, { icon: string; name: string; text: string }> = {
  feast: { icon: '🍗', name: 'Banquete', text: 'Cada captura sube el combo de dos en dos.' },
  rain: { icon: '🌠', name: 'Lluvia de regalos', text: 'Cada dos turnos cae un regalo sorpresa.' },
  fireworks: { icon: '🎆', name: 'Todo estalla', text: 'Cualquier captura, tuya o suya, hace estallar a los rivales de al lado.' },
  stampede: { icon: '🦌', name: 'Estampida', text: 'Los peones de los dos bandos se han convertido en renos y cabras.' },
  fairy: { icon: '🌀', name: 'Noche de hadas', text: 'Todos atraviesan a los suyos y el tablero da la vuelta: a y h son vecinas.' },
  sugar: { icon: '🍭', name: 'Subidón de azúcar', text: 'El frenesí se carga el doble de rápido.' },
};

const PERKS: Record<Perk, true> = {
  bells: true, cocoa: true, star: true, rebels: true,
  giants: true, santa: true, sock: true, hourglass: true,
};

export const isRule = (id: GiftId): id is Exclude<Rule, 'fireworks'> => !(id in PERKS);
export const GIFT_IDS = Object.keys(GIFTS) as GiftId[];
