import type { GiftId, TwistId } from '../game/gifts';
import type { Color, PieceType, Rule } from '../game/rules';
import type { Cue } from '../script';

export type Lines = Partial<Record<Cue, string[]>>;
/** Lo que dice un bando: `common` vale para quien no tenga frase propia. */
export type Script = Record<Color, { common: Lines; own: Record<PieceType, Lines> }>;

interface Label {
  icon: string;
  name: string;
  text: string;
}

/** Todo lo que se lee y se dice en una edición del juego. Las reglas son las mismas en todas. */
export interface Words {
  title: string;
  subtitle: string;
  /** Su página y cómo se anuncia desde las demás. */
  page: string;
  link: string;
  /** Cinemática de inicio: un rótulo por escena y lo que se grita en ella. */
  film: { captions: [string, string, string, string, string]; hero: string; villain: string; thief: string; charge: string };
  intro: string;
  /** Qué hacer con lo robado. */
  recover: string;
  names: Record<PieceType, { hero: string; villain: string; like: string }>;
  /** Los regalos hablan de «tus» piezas; para el enemigo se cuenta lo mismo de las suyas. */
  enemyRules: Partial<Record<Rule, string>>;
  gifts: Record<GiftId, Label>;
  twists: Record<TwistId, Label>;
  /** Jefes de las noches 3, 6 y 9, y el de todas las que vengan después. */
  bosses: [string, string, string, string];
  /** Nombres de las nueve noches; las de jefe van vacías. */
  nights: string[];
  endless: string;
  /** Lo que puede salir al recoger un regalo del tablero. */
  surprises: Record<'freeze' | 'giant' | 'recruit', { icon: string; text: string }>;
  rewards: Record<'presents' | 'sock', string>;
  /** Gritos gigantes, del combo más alto al más bajo. */
  shouts: [number, string[]][];
  /** Lo que llueve en las celebraciones. */
  treats: string[];
  /** Lo que enseña la ruleta mientras gira. */
  prizes: string[];
  shop: { title: string; button: string; waiting: string };
  labels: { gifts: string };
  status: {
    check: string;
    plotting: string;
    frozenFoe: string;
    frozenTurn: string;
    caught: string;
    kingLost: string;
    stolen: string;
    noAnswer: string;
  };
  mate: string;
  ending: { title: string; more: string };
  help: Record<'boss' | 'king' | 'rules', [title: string, text: string]>;
  /** Melodías que suenan, para los créditos. */
  credits: string;
  script: Script;
}
