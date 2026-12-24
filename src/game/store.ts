import type { Run } from './run';

/** Otras páginas pueden compartir este origen: las claves de este juego llevan su prefijo. */
const PREFIX = 'duendes.';

export function read<T>(name: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(PREFIX + name) ?? 'null') as T | null;
  } catch {
    return null;
  }
}

export function write(name: string, value: unknown): void {
  try {
    localStorage.setItem(PREFIX + name, JSON.stringify(value));
  } catch {
    // Sin almacenamiento se puede jugar igual, pero no continuar después.
  }
}

export const saveRun = (run: Run): void => write('partida', run);

export function loadRun(): Run | null {
  const run = read<Run>('partida');
  const valid = run?.version === 1 && run.phase !== 'over' && run.night?.state?.board?.length === 64 && run.energy >= 0;
  return valid ? run : null;
}

export interface Best {
  score: number;
  night: number;
}

export const loadBest = (): Best => read<Best>('record') ?? { score: 0, night: 0 };

export function recordBest(run: Run): void {
  const best = loadBest();
  write('record', { score: Math.max(best.score, run.score), night: Math.max(best.night, run.number) });
}
