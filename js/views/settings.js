// Einstellungen und „Über“.
import { h, toast, decimalInput, ask, pageHeader } from '../ui.js';
import { refreshView } from '../state.js';
import { settings, setSetting } from '../settings.js';
import * as db from '../db.js';
import { fmtInput } from '../format.js';
import { parseGoal } from '../nutrition.js';
import { DATASETS, loadDataset } from '../datasets.js';
import { APP_VERSION } from '../version.js';

export async function renderSettings(root) {
  const s = settings();
  root.append(
    pageHeader('Einstellungen', { back: () => (history.length > 1 ? history.back() : (location.hash = '#heute')) }),
    goalsCard(s),
    displayCard(s),
    await datasetsCard(s),
    privacyCard(s),
    await resetCard(),
    await aboutCard(),
  );
}

function goalsCard(s) {
  const field = (key, label, unit) => {
    const input = decimalInput({ value: fmtInput(s.goals[key], 0), placeholder: 'kein Ziel' });
    input.addEventListener('change', async () => {
      const v = parseGoal(input.value);
      await setSetting('goals', { ...settings().goals, [key]: v > 0 ? v : null });
      input.value = fmtInput(settings().goals[key], 0);
      toast('Gespeichert');
    });
    return h('label', { class: 'field' }, h('span', null, `${label} (${unit})`), input);
  };
  return h('section', { class: 'card' },
    h('div', { class: 'card-head', style: { marginBottom: '8px' } }, h('h3', null, 'Tagesziele')),
    h('p', { class: 'muted small', style: { marginTop: 0 } }, 'Alles freiwillig. Leere Felder bedeuten: kein Ziel.'),
    field('kcal', 'Kalorien', 'kcal'),
    h('div', { class: 'macros' }, field('protein', 'Eiweiß', 'g'), field('carbs', 'Kohlenhydr.', 'g'), field('fat', 'Fett', 'g')),
  );
}

function displayCard(s) {
  const cb = h('input', { type: 'checkbox', checked: !s.showMacros });
  cb.addEventListener('change', () => setSetting('showMacros', !cb.checked));
  return h('section', { class: 'card' },
    h('div', { class: 'card-head' }, h('h3', null, 'Anzeige')),
    h('label', { class: 'check' }, cb, h('span', null, 'Nur Kalorien anzeigen (Eiweiß, Kohlenhydrate, Fett ausblenden)')),
  );
}

async function datasetsCard(s) {
  const rows = await Promise.all(Object.entries(DATASETS).map(async ([id, d]) => {
    const { info } = await loadDataset(id);
    let offline = false;
    try {
      offline = !!(await caches.match(d.file, { cacheName: 'personalfoodtracker-' + APP_VERSION }));
    } catch { /* Kein Zugriff auf den Offline-Speicher */ }
    const cb = h('input', { type: 'checkbox', checked: s.datasets[id], disabled: !info });
    cb.addEventListener('change', () => setSetting('datasets', { ...settings().datasets, [id]: cb.checked }));
    return h('label', { class: 'check' }, cb, h('span', null, d.label,
      h('small', { class: 'muted', style: { display: 'block' } }, info ? `${info.count} Lebensmittel · ${info.version} · ${offline ? 'offline verfügbar' : 'offline nicht bestätigt'}` : 'nicht installiert')));
  }));
  return h('section', { class: 'card' },
    h('div', { class: 'card-head' }, h('h3', null, 'Datenbanken in der Suche')),
    h('p', { class: 'muted small', style: { marginTop: 0 } }, 'Zum Beispiel in Finnland die deutsche und die Schweizer Datenbank ausblenden. Eigene und gescannte Produkte werden immer durchsucht.'),
    rows,
  );
}

function privacyCard(s) {
  function option(key, label, description) {
    const input = h('input', { type: 'checkbox', checked: s[key] === true });
    input.addEventListener('change', async () => {
      input.disabled = true;
      try { await setSetting(key, input.checked); }
      catch { input.checked = s[key] === true; toast('Auswahl konnte nicht gespeichert werden.'); }
      finally { input.disabled = false; }
    });
    return h('label', { class: 'check' }, input, h('span', null, label,
      h('small', { class: 'muted', style: { display: 'block' } }, description)));
  }
  return h('section', { class: 'card' },
    h('div', { class: 'card-head' }, h('h3', null, 'Datenschutz')),
    option('onlineProducts', 'Online-Produktsuche', 'Unbekannte Barcodes und manuelle Aktualisierungen an Open Food Facts senden. Kamerabilder bleiben lokal.'),
    option('productImages', 'Produktbilder laden', 'Beim Anzeigen eines Produkts das Bild bei Open Food Facts abrufen.'),
  );
}

async function resetCard() {
  const legacy = await db.hasLegacyCopy();
  const count = (await db.getAll('weights')).length;
  return h('section', { class: 'card' },
    h('div', { class: 'card-head' }, h('h3', null, 'Daten zurücksetzen')),
    legacy && h('button', { class: 'btn danger block', onclick: async () => {
      if (!confirm('Alte interne Datenkopie endgültig löschen? Die aktuellen Einträge bleiben erhalten.')) return;
      await db.clearStore('safety');
      refreshView();
    } }, 'Alte interne Datenkopie löschen'),
    h('p', { class: 'muted small', style: { marginTop: '4px' } }, `Gewichtsdaten: ${count} ${count === 1 ? 'Wert' : 'Werte'} gespeichert.`),
    h('button', { class: 'btn danger block', disabled: !count, onclick: async () => {
      const ok = await ask({
        title: 'Alle Gewichtsdaten löschen?',
        text: `${count} ${count === 1 ? 'Wert wird' : 'Werte werden'} endgültig gelöscht. Das lässt sich nicht rückgängig machen. Tagesprotokoll und alles andere bleiben erhalten.`,
        buttons: [{ label: 'Endgültig löschen', value: true, danger: true }, { label: 'Abbrechen', value: false }],
      });
      if (!ok) return;
      await db.clearStore('weights');
      toast('Gewichtsdaten gelöscht');
      refreshView();
    } }, 'Gewichtsdaten zurücksetzen'),
  );
}

async function aboutCard() {
  const persisted = await navigator.storage?.persisted?.().catch(() => null);
  const link = (url, text) => h('a', { href: url, target: '_blank', rel: 'noopener' }, text ?? url.replace(/^https:\/\//, ''));
  return h('section', { class: 'card' },
    h('div', { class: 'card-head' }, h('h3', null, 'Über')),
    h('p', null, `PersonalFoodTracker ${APP_VERSION} – private App ohne Konto, ohne Werbung, ohne Tracking. Tagesprotokoll und Gewicht bleiben auf deinem Gerät. Beim Löschen der Websitedaten gehen deine Einträge verloren.`),
    persisted != null && h('p', { class: 'muted small' }, persisted ? 'Speicher ist als dauerhaft markiert.' : 'Speicher ist nicht als dauerhaft markiert. Bei Speicherknappheit können lokale Daten verloren gehen.'),
    h('h4', { style: { margin: '16px 0 6px' } }, 'Datenquellen'),
    h('p', { class: 'small' }, h('b', null, 'Open Food Facts'), ' – Produktdaten von ', link('https://world.openfoodfacts.org'), ', verfügbar unter der ',
      link('https://opendatacommons.org/licenses/odbl/1-0/', 'Open Database License (ODbL)'), '. Einzelne Inhalte unter der Database Contents License, Bilder unter CC BY-SA.'),
    h('p', { class: 'small' }, h('b', null, 'Bundeslebensmittelschlüssel (BLS) 4.0'), ' – Max Rubner-Institut (2025): Bundeslebensmittelschlüssel (BLS), Version 4.0 – Deutsche Nährstoffdatenbank. Karlsruhe. ',
      link('https://doi.org/10.25826/Data20251217-134202-0', 'DOI 10.25826/Data20251217-134202-0'), '. Lizenz ',
      link('https://creativecommons.org/licenses/by/4.0/deed.de', 'CC BY 4.0'), '. Für die App umgewandelt (Auswahl der Nährstoffe, gerundet).'),
    h('p', { class: 'small' }, h('b', null, 'Schweizer Nährwertdatenbank'), ' – Bundesamt für Lebensmittelsicherheit und Veterinärwesen BLV, ',
      link('https://naehrwertdaten.ch'), '. Freie Nutzung, Quellenangabe Pflicht (', link('https://opendata.swiss/de/dataset/naehrwerte_lebensmittel', 'opendata.swiss'), '). Für die App umgewandelt (Auswahl der Nährstoffe).'),
    h('p', { class: 'small' }, h('b', null, 'Fineli'), ' – ', FINELI_ATTRIBUTION, ' ', link('https://fineli.fi'), ' · ', link('https://creativecommons.org/licenses/by/4.0/deed.de', 'Lizenztext')),
    h('p', { class: 'small muted' }, 'Barcode-Erkennung: zxing-wasm (MIT-Lizenz).'),
  );
}

const FINELI_ATTRIBUTION = 'Finnische Nährwertdatenbank, Terveyden ja hyvinvoinnin laitos (THL), lizenziert unter CC BY 4.0. Für die App umgewandelt (Auswahl der Nährstoffe, Einheiten umgerechnet).';
