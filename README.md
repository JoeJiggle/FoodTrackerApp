# PersonalFoodTracker

Private Kalorien- und Lebensmittel-App für das iPhone (Progressive Web App).
Tagesprotokolle und Gewicht bleiben auf dem Gerät. Unbekannte Barcodes werden nach Zustimmung bei Open Food Facts gesucht. Produktbilder sind separat zuschaltbar und standardmässig aus. Beide Schalter befinden sich unter Einstellungen → Datenschutz.

## Funktionen

- Tagesprotokoll mit Frühstück, Mittagessen, Abendessen, Snacks; Tagessummen und optionale Ziele
- Barcode: Live-Kamera, Foto (System-Kamera, ohne Berechtigungsabfrage) oder Nummer eintippen (mit Prüfziffer)
- Produkte von Open Food Facts werden lokal gespeichert; eigene Korrekturen haben immer Vorrang
- Manuelle Erfassung im Aufbau der EU-Nährwerttabelle (kJ ↔ kcal automatisch)
- Offline-Suche über Bundeslebensmittelschlüssel, Schweizer Nährwertdatenbank, Fineli, gescannte und eigene Lebensmittel, Rezepte
- Rezepte mit Gewicht nach dem Kochen und Portionen
- Verlauf (Woche/Monat) als Balkendiagramm
- Monatsübersicht auf „Heute“: Tage mit erreichtem Tagesziel grün, Serie in Folge erreichter Tage
- Schnelleintrag nur mit Kalorien (optional Makros), Einträge auf andere Tage verschieben
- Mahlzeit-Vorlagen („Mein Frühstück“ mit einem Tipp eintragen)
- Gewichtsprotokoll mit Verlauf und 7-Tage-Durchschnitt (eigener Tab)

## Installation auf dem iPhone

Adresse: <https://joejiggle.github.io/FoodTrackerApp/>

1. Die Adresse in **Safari** öffnen (nicht in Chrome o. Ä.).
2. Unten auf **Teilen** (Quadrat mit Pfeil) tippen → **Zum Home-Bildschirm** → **Hinzufügen**.
3. Die App ab jetzt immer über das Symbol „PersonalFoodTracker“ auf dem Home-Bildschirm starten.

**Kamera** – Beim Schliessen des Scanners und im Hintergrund beendet die App ihre Kameraspuren. Alternativ sind Fotoaufnahme und Nummerneingabe möglich.

Daten liegen ausschliesslich lokal vor. Das Löschen von Websitedaten kann alle Einträge entfernen. Eine frühere interne Datenkopie lässt sich bei Bedarf unter Einstellungen separat löschen.

## Änderungen einspielen

PowerShell öffnen und eingeben:

```
cd $HOME\Projekte\futter-app
claude
```

Gewünschte Änderung beschreiben und am Ende „committen und pushen“ sagen. Nach ein bis zwei Minuten zeigt die App
„Neue Version verfügbar – Neu laden“.

## Datenquellen

| Quelle | Stand | Heruntergeladen | Lizenz / Bedingungen |
|---|---|---|---|
| [Bundeslebensmittelschlüssel (BLS)](https://www.blsdb.de) (Max Rubner-Institut, Deutschland) | Version 4.0 (2025), Datei `BLS_4_0_2025_DE.zip`, 7140 Lebensmittel, Namen deutsch und englisch | 14.11.2026 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), Herausgeber MRI nennen ([Downloadseite](https://blsdb.de/download)); Zitierweise: Max Rubner-Institut (2025): Bundeslebensmittelschlüssel (BLS), Version 4.0 – Deutsche Nährstoffdatenbank. Karlsruhe. DOI 10.25826/Data20251217-134202-0 |
| [Schweizer Nährwertdatenbank](https://naehrwertdaten.ch) (BLV) | Version 7.1 vom 01.07.2026 (Datei `Schweizer_Nahrwertdatenbank.xlsx`, Tabellenblätter „Generische Lebensmittel“ (1216) und „Markenprodukte“ (30)) | 14.11.2026 | Freie Nutzung, auch kommerziell; Quellenangabe Pflicht ([opendata.swiss](https://opendata.swiss/de/dataset/naehrwerte_lebensmittel), [Downloadseite](https://naehrwertdaten.ch/de/downloads/)) |
| [Fineli](https://fineli.fi) (THL, Finnland) | Release 20.0 (Basispaket `Fineli_Rel20.zip`, 4238 Lebensmittel; Namen englisch, finnisch, schwedisch) | 14.11.2026 | © THL, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) (laut `descript.txt` im Paket und [THL Open Data](https://thl.fi/en/research/open-data)) |
| [Open Food Facts](https://world.openfoodfacts.org) | live per API | – | [ODbL](https://opendatacommons.org/licenses/odbl/1-0/) |

Die Quellenangaben stehen auch in der App unter **Einstellungen (Zahnrad) → Über**.

Übernommen werden nur: ID, Name, Kategorie, kcal, Eiweiß, Kohlenhydrate, Zucker, Fett, gesättigte Fettsäuren,
Ballaststoffe, Salz – jeweils pro 100 g. In der Schweizer Datenbank bedeuten „Sp.“ (Spuren) und „<x“ (unter der
Bestimmungsgrenze) 0, „k.A.“ wird als „unbekannt“ angezeigt. Bei Fineli wird Energie von kJ in kcal umgerechnet
(÷ 4,184) und Salz von mg in g; fehlt Salz, wird es aus Natrium berechnet (× 2,5). Zusätzlich übernommen: die
Fineli-Portionsgrößen „mittlere Portion“, „1 Stück“, „1 Stück (Hersteller)“, „1 dl“. Im BLS bedeuten „TR“ (Spuren) und
„<LOD“/„<LOQ“ (unter Nachweis-/Bestimmungsgrenze) 0, „-“ wird als „unbekannt“ angezeigt; die Kategorien ergeben sich aus dem
ersten Buchstaben des BLS-Codes (z. B. B = Brot, U = Fleisch, X/Y = Gerichte).

### Datenbanken aktualisieren oder ergänzen

Die Rohdaten liegen in `quelldaten/` (wird nicht veröffentlicht).

1. **Deutschland (BLS):** ZIP von <https://blsdb.de/download> herunterladen, nach `quelldaten/bls/` entpacken, dann
   `node --max-old-space-size=4096 scripts/convert-bls.mjs` ausführen → erzeugt `data/foods-de.json`.
1. **Schweiz:** Excel-Datei von <https://naehrwertdaten.ch/de/downloads/> nach `quelldaten/` legen, dann
   `node scripts/convert-naehrwertdaten.mjs` ausführen → erzeugt `data/foods-ch.json`.
2. **Fineli:** Das Basispaket (z. B. `Fineli_Rel20.zip`) von <https://fineli.fi/fineli/en/avoin-data> herunterladen
   (die Seite verlangt eine Bestätigung „Ich bin ein Mensch“, deshalb von Hand), nach `quelldaten/fineli/<Paketname>/`
   entpacken, dann `node scripts/convert-fineli.mjs quelldaten/fineli/<Paketname>` ausführen → erzeugt `data/foods-fi.json`.
3. Datum und Version oben in der Tabelle eintragen, Versionsnummer erhöhen (siehe „Updates“), committen, pushen.

Fehlt eine der beiden JSON-Dateien, funktioniert die App trotzdem; die Datenbank erscheint dann in den
Einstellungen als „nicht installiert“.

## Technik

- Reines HTML, CSS, JavaScript (ES-Module). Kein Framework, kein Build-Schritt – die Dateien im Repository sind die App.
- Speicher: IndexedDB (`js/db.js`), Stores `products`, `customFoods`, `recipes`, `logEntries` (Index nach Datum),
  `foodMeta` (Nutzung, Favoriten, eigene Portionen), `settings`, `templates`, `weights`. `schemaVersion` mit Migrationslogik.
- Sicherheit: Content Security Policy per Meta-Tag in `index.html` (GitHub Pages kann keine eigenen Header senden) –
  nur eigene Skripte, externe Produktabfragen und Bilder nur über Open Food Facts.
- Offline: Service Worker (`sw.js`), Cache-first für App-Dateien, Network-only für Open Food Facts.
- Barcode-Erkennung: **zxing-wasm 3.1.6** (MIT, <https://github.com/Sec-ant/zxing-wasm>), nur der Reader-Teil,
  lokal in `vendor/zxing-wasm/`. npm wird nur benutzt, um diese Datei einmalig zu beziehen.

```
index.html, manifest.webmanifest, sw.js
css/app.css
js/            App-Module (db, nutrition, text, foods, log, search, off-api, scanner, views/…)
vendor/        zxing-wasm
data/          foods-de.json, foods-ch.json, foods-fi.json
icons/         App-Icons (erzeugt mit scripts/make-icons.mjs)
scripts/       Konvertierung, Icons, lokaler Webserver, Live-Test Open Food Facts
tests/         automatische Tests (Node)
quelldaten/    Rohdaten, nur lokal
```

## Lokal testen

```
node scripts/serve.mjs
```
Dann <http://127.0.0.1:8080/> öffnen.

```
npm test
```
testet Portionsumrechnung, kJ/kcal, Natrium/Salz, Rezepte, Prüfziffern, Namenspriorität und die umlauttolerante Suche.

```
node scripts/test-off.mjs 4001686301265 7610097111072 6408430000258
```
fragt echte Barcodes bei Open Food Facts ab.

## Updates

Bei jeder Änderung an App-Dateien **beide** Versionsnummern erhöhen, sonst bekommen installierte Apps das Update nicht:
`CACHE` in `sw.js` und `APP_VERSION` in `js/version.js`. Neue Dateien zusätzlich in die Liste in `sw.js` eintragen.
Die App zeigt dann beim nächsten Öffnen „Neue Version verfügbar – Neu laden“.


## Prüfung vor der Veröffentlichung

Auf einem separaten Branch entwickeln, die Versionsnummer in `js/version.js` und den Cache in `sw.js` gemeinsam aktualisieren. Mit Node 24 und `npm test` die Tests einschliesslich Cache-Trennung ausführen. GitHub Actions prüft zusätzlich den Browserstart. Nach erfolgreichen Tests den geprüften Stand nach `main` übernehmen. Für eine Rückkehr zu einer früheren Fassung einen Gegencommit mit neuer Cache-Version verwenden.
