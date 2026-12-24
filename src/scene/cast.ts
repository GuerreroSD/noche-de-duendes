import type { Color, PieceType } from '../game/rules';
import type { Role } from './character';
import * as heroes from './heroes';
import { type Model, Rig } from './rig';
import * as villains from './villains';

type Builder = (rig: Rig, variant: number) => void;

/** Personaje de cada pieza y cuántas versiones tiene. */
const CAST: Record<Color, Record<PieceType, [Builder, number]>> = {
  w: {
    p: [heroes.elf, 3], n: [heroes.reindeer, 1], b: [heroes.caneBearer, 1],
    r: [heroes.jackInTheBox, 1], q: [heroes.mother, 1], k: [heroes.santa, 1],
  },
  b: {
    p: [villains.goblin, 3], n: [villains.goat, 1], b: [villains.warlock, 1],
    r: [villains.mimic, 1], q: [villains.iceQueen, 1], k: [villains.krampus, 4],
  },
};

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
