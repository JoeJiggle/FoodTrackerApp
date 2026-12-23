// Einstellungen mit Standardwerten. Werden einzeln im Store "settings" abgelegt.
import * as db from './db.js';

const DEFAULTS = {
  goals: { kcal: null, protein: null, carbs: null, fat: null },
  showMacros: true,
  showMonth: true, // Monatsübersicht auf „Heute“ aufgeklappt
  datasets: { de: true, ch: true, fi: true },
  onlineProducts: null,
  productImages: false,
  persistRequested: false,
};

let cache = null;

export async function loadSettings() {
  const rows = await db.getAll('settings');
  cache = structuredClone(DEFAULTS);
  for (const { key, value } of rows) {
    if (!Object.hasOwn(DEFAULTS, key)) continue;
    if (key === 'goals' || key === 'datasets') {
      if (!value || typeof value !== 'object') continue;
      for (const field of Object.keys(DEFAULTS[key])) {
        const v = value[field];
        if (key === 'datasets' ? typeof v === 'boolean' : Number.isFinite(v) && v > 0) cache[key][field] = v;
      }
      continue;
    }
    if (typeof value !== 'boolean') continue;
    cache[key] = value;
  }
  return cache;
}

export const settings = () => cache;

export async function setSetting(key, value) {
  await db.put('settings', { key, value });
  cache[key] = value;
}
