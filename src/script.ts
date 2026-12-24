import type { Tone } from './audio/voices';
import type { Color, PieceType } from './game/rules';
import type { Mood } from './scene/character';

/** Momentos de la partida en los que alguien tiene algo que decir. */
export type Cue =
  | 'select' | 'stuck' | 'annoyed' | 'move' | 'risk' | 'attack' | 'hurt' | 'gasp' | 'threat' | 'check'
  | 'cornered' | 'cheer' | 'charge' | 'plot' | 'arrive' | 'roar' | 'gift' | 'grow' | 'hurry'
  | 'defeat' | 'bored' | 'asleep';

/** Con qué cara y qué voz se dice. */
export const MANNER: Record<Cue, { mood: Mood; tone: Tone }> = {
  select: { mood: 'happy', tone: 'plain' },
  stuck: { mood: 'sad', tone: 'scared' },
  annoyed: { mood: 'angry', tone: 'loud' },
  move: { mood: 'happy', tone: 'plain' },
  risk: { mood: 'scared', tone: 'scared' },
  attack: { mood: 'angry', tone: 'loud' },
  hurt: { mood: 'scared', tone: 'falling' },
  gasp: { mood: 'surprised', tone: 'scared' },
  threat: { mood: 'scared', tone: 'scared' },
  check: { mood: 'scared', tone: 'scared' },
  cornered: { mood: 'angry', tone: 'roar' },
  cheer: { mood: 'happy', tone: 'loud' },
  charge: { mood: 'angry', tone: 'loud' },
  plot: { mood: 'calm', tone: 'whisper' },
  arrive: { mood: 'happy', tone: 'mean' },
  roar: { mood: 'angry', tone: 'roar' },
  gift: { mood: 'surprised', tone: 'loud' },
  grow: { mood: 'happy', tone: 'loud' },
  hurry: { mood: 'surprised', tone: 'loud' },
  defeat: { mood: 'sad', tone: 'sad' },
  bored: { mood: 'calm', tone: 'plain' },
  asleep: { mood: 'sleepy', tone: 'whisper' },
};

type Lines = Partial<Record<Cue, string[]>>;

/** Lo que dice cualquiera de cada bando si su papel no tiene frase propia. */
const COMMON: Record<Color, Lines> = {
  w: {
    select: ['¿Sí?', '¡Listo!', '¡Aquí!'],
    stuck: ['¡No puedo!', '¡No quepo!', '¡Estoy atascado!'],
    annoyed: ['¡Ji, ji! ¡Cosquillas!', '¡Eh, eh, eh!', '¡Que me mareo!', '¿Otra vez?'],
    move: ['¡Hop!', '¡Voy!', '¡Yupi!'],
    risk: ['Ay, ay, ay…', 'Glup…', '¿Seguro?', 'Uy, uy, uy…'],
    attack: ['¡Zas!', '¡Toma!', '¡Pum!'],
    hurt: ['¡Aaaay!', '¡Uuuuy!', '¡Nooo!'],
    gasp: ['¡Oh, no!', '¡Uy!', '¡Cuidado!'],
    threat: ['¡Ayuda!', '¡Sácame de aquí!', '¡Me quieren comer!', '¡Socorro!'],
    cheer: ['¡Viva!', '¡Yujuuu!', '¡Bieeen!', '¡Toma ya!'],
    charge: ['¡A la cargaaa!', '¡Al ataqueee!'],
    gift: ['¡Regalo!', '¡Oooh!', '¡Para mí!'],
    grow: ['¡Mira, mira!', '¡Qué alto estoy!', '¡Tachán!'],
    hurry: ['¡Rápido, rápido!', '¡Tic, tac, tic, tac!', '¡Corre, corre!'],
    defeat: ['Buuua…', 'Oooh…', 'Snif…'],
    bored: ['¿Jugamos?', '¡Achís!', 'La, la, laaa…', '¿Y bien?'],
    asleep: ['Zzz… zzz…', 'Aaah…'],
  },
  b: {
    select: ['¡Grrr!', '¿Qué miras?', '¡Pfff!', '¡Quita!'],
    annoyed: ['¡Grrraaa!', '¡Que muerdo!', '¡Ñaca!'],
    move: ['¡Je, je!', '¡Hop!'],
    attack: ['¡Ja, ja, ja!', '¡Te pillé!', '¡Ñaca!'],
    hurt: ['¡Aaargh!', '¡Buaaa!', '¡Nooo!'],
    gasp: ['¡Eh!', '¡Grrr!', '¿Quééé?'],
    threat: ['Glup…', '¡A mí nooo!'],
    cheer: ['¡Ja, ja, jaaa!', '¡Navidad robada!', '¡Uh, uh, uh!'],
    plot: ['Mmm…', 'Je, je…', 'Psst, psst…', 'Bzz, bzz…'],
    arrive: ['¡Je, je, jeee!', '¡Aquí estoy!', '¡Bu!'],
    gift: ['¡Mío, mío!', '¡Regalito!'],
    grow: ['¡Más grande!', '¡Ja, ja!'],
    defeat: ['¡Volveremooos!', '¡Buaaa!', '¡Grrrr!'],
    bored: ['¡Burp!', 'Ñam, ñam…', '¿Te rindes?', '¡Prrr!'],
    asleep: ['Zzzz… grrr…'],
  },
};

const OWN: Record<Color, Record<PieceType, Lines>> = {
  w: {
    p: {
      select: ['¡Yo, yo, yo!', '¿Sí, jefe?', '¡A la orden!', '¡Listo!'],
      attack: ['¡Al saco!', '¡Zasca!', '¡Pim, pam!', '¡Toma ya!'],
      hurt: ['¡Mamááá!', '¡Aaaay!', '¡Mi gorrooo!'],
    },
    n: {
      select: ['¡Hiii!', '¡Brrrf!', '¿Galopamos?'],
      move: ['¡Yija!', '¡Tacatá, tacatá!', '¡Arre!'],
      attack: ['¡Cornada!', '¡Tolón, tolón!', '¡Coz!'],
      hurt: ['¡Hiiiii!', '¡Mis cuernooos!'],
      bored: ['Ñam, ñam, ñam…', '¡Prrrf!', '¿Zanahoria?'],
    },
    b: {
      select: ['¿Me llamaba?', '¡Servidor!', '¡Distinguido!'],
      move: ['Con permiso…', '¡Olé!', '¡Qué elegancia!'],
      attack: ['¡Bastonazo!', '¡Touché!', '¡Dulce, dulce!'],
      hurt: ['¡Qué modaleees!', '¡Mi bigoteee!'],
      bored: ['Hum, hum, hum…', '¿Un tecito?'],
    },
    r: {
      select: ['¡Cucú!', '¡Boing!', '¿Toc, toc?'],
      move: ['¡Boing, boing!', '¡Allá voy!'],
      attack: ['¡Sorpresaaa!', '¡Tachán!', '¡Bu!'],
      hurt: ['¡Me descajooo!', '¡Boiiing!'],
      bored: ['¿Toc, toc?', 'Boing… boing…'],
    },
    q: {
      select: ['¿Qué pasa, cielo?', '¡Dime, tesoro!'],
      move: ['¡A un lado!', '¡Paso, paso!'],
      attack: ['¡Rodillazo!', '¡A la cama!', '¡Sin postre!', '¡Castigado!'],
      hurt: ['¡Mis galletaaas!', '¡Mi moñooo!'],
      gasp: ['¡Ay, mi niño!', '¡Madre mía!'],
      bored: ['¿Una galletita?', '¡Abrígate bien!'],
    },
    k: {
      select: ['¡Jo, jo, jo!', '¿Quién, yo?'],
      move: ['¡Uf, uf!', '¡Ay, mi espalda!', 'Despacito…'],
      attack: ['¡Jo, jo, toma!', '¡Carbón para ti!'],
      check: ['¡Socorro!', '¡Ay, ay, ay!', '¡A mí, duendes!'],
      cheer: ['¡Jo, jo, jo!', '¡Feliz Navidad!'],
      charge: ['¡A la cargaaa! ¡Jo, jo!', '¡Duendes, al ataqueee!'],
      defeat: ['Oooh… no…', 'Mi trineo…'],
      bored: ['¿Y mis galletas?', '¡Jo, jo… achís!'],
      asleep: ['Zzz… jo… zzz…'],
    },
  },
  b: {
    p: { hurt: ['¡Buaaa!', '¡Mi cacerolaaa!', '¡Traidooor!'], move: ['¡Je, je!', '¡Tris, tras!', '¡Yo robo!'] },
    n: {
      select: ['¡Beeee!', '¡Brrrf!', '¡Meeee!'],
      move: ['¡Beeee!', '¡Tacatá!'],
      attack: ['¡Topetazo!', '¡Beee, je, je!'],
      hurt: ['¡Beeeeaaa!', '¡Meeeec!'],
      bored: ['¡Beee! ¡Burp!', 'Ñam, ñam…'],
    },
    b: {
      select: ['¡Abracadabra!', '¡Sapo serás!'],
      move: ['¡Patapún!', 'Uh, uh, uh…'],
      attack: ['¡Pata de cabra!', '¡Abracadabra!', '¡Puf!'],
      hurt: ['¡Por mis barbaaas!', '¡Mi sombrerooo!'],
      bored: ['Hum… ¿y mi sapo?', '¡Achús!'],
    },
    r: {
      select: ['¡Ñam!', '¡Grrrau!'],
      move: ['¡Clac, clac!', '¡Ñam, ñam!'],
      attack: ['¡Ñaaam!', '¡Rico, rico!', '¡Burrrp!'],
      hurt: ['¡Craaac!', '¡Mi lenguaaa!'],
      bored: ['Tengo hambre…', '¡Burrrp!'],
    },
    q: {
      select: ['¿Osas tocarme?', '¡Brrr!'],
      move: ['¡Ji, ji, jiii!', '¡Qué fresquito!'],
      attack: ['¡Congelado!', '¡Hecho cubito!', '¡Ji, ji, jiii!'],
      hurt: ['¡Me derritooo!', '¡Qué caloor!'],
      bored: ['Fiuuu… qué calor…', '¡Ji, ji!'],
    },
    k: {
      select: ['¡GRRRAAA!', '¡Fuera, canijo!'],
      move: ['¡Pom, pom!', '¡Paso, enanos!'],
      attack: ['¡Al saco!', '¡Ja, ja, jaaa!', '¡Al cesto!'],
      cornered: ['¡Grrr! ¡Atrás!', '¡Ni te acerques!'],
      hurt: ['¡Raaargh!', '¡Volverééé!'],
      roar: ['¡GRRROOOAAAR!', '¡LA NAVIDAD ES MÍAAA!'],
      cheer: ['¡JA, JA, JAAA!', '¡Al cesto todos!'],
      bored: ['¡Burrrp!', 'Mmm… duende asado…'],
    },
  },
};

const last = new Map<string, string>();

/** Una frase para ese papel y momento, procurando no repetir la anterior. */
export function lineFor(type: PieceType, color: Color, cue: Cue, random: () => number = Math.random): string | null {
  const own = OWN[color][type][cue] ?? [];
  const common = COMMON[color][cue] ?? [];
  // Las propias salen más que las del montón.
  const options = own.length > 0 && (common.length === 0 || random() < 0.75) ? own : common;
  if (options.length === 0) return null;
  const key = `${color}${type}${cue}`;
  const fresh = options.filter((line) => line !== last.get(key));
  const pool = fresh.length > 0 ? fresh : options;
  const line = pool[Math.floor(random() * pool.length)];
  last.set(key, line);
  return line;
}
