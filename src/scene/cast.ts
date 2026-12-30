import { pick } from '../editions';
import type { Color, PieceType } from '../game/rules';
import type { Role } from './character';
import * as grumps from './grumps';
import * as heroes from './heroes';
import { type Model, Rig } from './rig';
import * as revelers from './revelers';
import * as spooks from './spooks';
import * as treaters from './treaters';
import * as villains from './villains';

type Builder = (rig: Rig, variant: number) => void;

/** Personaje de cada pieza y cuántas versiones tiene. */
const CAST = pick<Record<Color, Record<PieceType, [Builder, number]>>>({
  christmas: {
    w: {
      p: [heroes.elf, 3], n: [heroes.reindeer, 1], b: [heroes.caneBearer, 1],
      r: [heroes.jackInTheBox, 1], q: [heroes.mother, 1], k: [heroes.santa, 1],
    },
    b: {
      p: [villains.goblin, 3], n: [villains.goat, 1], b: [villains.warlock, 1],
      r: [villains.mimic, 1], q: [villains.iceQueen, 1], k: [villains.krampus, 4],
    },
  },
  halloween: {
    w: {
      p: [treaters.kid, 3], n: [treaters.cat, 1], b: [treaters.vampire, 1],
      r: [treaters.hauntedHouse, 1], q: [treaters.witch, 1], k: [treaters.pumpkinKing, 1],
    },
    b: {
      p: [spooks.zombie, 3], n: [spooks.spider, 1], b: [spooks.scarecrow, 1],
      r: [spooks.cauldron, 1], q: [spooks.weeper, 1], k: [spooks.bogeyman, 4],
    },
  },
  newyear: {
    w: {
      p: [revelers.grape, 3], n: [revelers.rocket, 1], b: [revelers.bottle, 1],
      r: [revelers.clockTower, 1], q: [revelers.fortune, 1], k: [revelers.newYear, 1],
    },
    b: {
      p: [grumps.monday, 3], n: [grumps.alarmClock, 1], b: [grumps.killjoy, 1],
      r: [grumps.suitcase, 1], q: [grumps.nostalgia, 1], k: [grumps.oldYear, 4],
    },
  },
});

const models = new Map<string, Model>();

/** Modelo de una pieza; se construye una vez por versión y nivel de detalle. */
export function modelOf({ type, color, variant }: Role, detail: number): Model {
  const [build, versions] = CAST[color][type];
  const version = variant % versions;
  const key = `${color}${type}${version}@${detail}`;
  let model = models.get(key);
  if (!model) {
    const rig = new Rig(detail);
    build(rig, version);
    model = rig.build();
    models.set(key, model);
  }
  return model;
}
