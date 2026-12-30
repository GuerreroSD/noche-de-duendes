import type * as THREE from 'three';
import { pick } from '../editions';
import { createBucket, createCemetery, createTombstone } from './graveyard';
import { createHourglass, createPartyBag, createPlaza } from './plaza';
import { createPresent, createSnowman, createVillage } from './props';

type Prop = (shiny: boolean, detail: number) => THREE.Object3D;

/** Decorado de cada edición: lo que corta el paso, lo que se recoge y lo que rodea el tablero. */
export const scenery = pick<Record<'obstacle' | 'present' | 'surroundings', Prop>>({
  christmas: { obstacle: createSnowman, present: createPresent, surroundings: createVillage },
  halloween: { obstacle: createTombstone, present: createBucket, surroundings: createCemetery },
  newyear: { obstacle: createHourglass, present: createPartyBag, surroundings: createPlaza },
});
