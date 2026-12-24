import type { Family } from './audio/mixer';
import { read, write } from './game/store';
import type { Quality } from './scene/stage';

export interface Settings {
  quality: Quality;
  audio: Record<Family, boolean>;
}

/** `software`: el navegador dibuja sin tarjeta gráfica. */
export function loadSettings(software: boolean): Settings {
  const touch = window.matchMedia('(pointer: coarse)').matches;
  const settings: Settings = {
    quality: software ? 'low' : touch ? 'medium' : 'high',
    audio: { effects: true, voices: true, music: true },
  };
  const saved = read<Partial<Settings>>('ajustes');
  if (saved?.quality && ['low', 'medium', 'high'].includes(saved.quality)) settings.quality = saved.quality;
  for (const family of Object.keys(settings.audio) as Family[]) {
    const on = saved?.audio?.[family];
    if (typeof on === 'boolean') settings.audio[family] = on;
  }
  return settings;
}

export const saveSettings = (settings: Settings): void => write('ajustes', settings);
