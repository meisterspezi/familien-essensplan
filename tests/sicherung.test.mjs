// Prüft das Sicherungsskript mit nachgebauten Google-Diensten: npm run test:sicherung
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';
import { umgebung } from './hilfe.mjs';
import { STARTREZEPTE } from '../js/startrezepte.js';

const quelle = await readFile(new URL('../werkzeuge/sicherung/Code.gs', import.meta.url), 'utf8');
const wert = x => x === null ? { nullValue: null } : typeof x === 'string' ? { stringValue: x } : typeof x === 'boolean' ? { booleanValue: x } : Number.isInteger(x) ? { integerValue: String(x) } : typeof x === 'number' ? { doubleValue: x }
  : Array.isArray(x) ? { arrayValue: x.length ? { values: x.map(wert) } : {} } : { mapValue: Object.keys(x).length ? { fields: felder(x) } : {} };
const felder = o => Object.fromEntries(Object.entries(o).map(([k, w]) => [k, wert(w)]));
const essen = r => ({ rezept: r, text: null, portionen: null, ausgefallen: false });

function google(datenbank) {
  const g = { datenbank, stand: 'v1', dateien: [], gelesen: 0, merker: {}, ausloeser: [], tag: '2027-03-10' };
  const antwort = (code, d) => ({ getResponseCode: () => code, getContentText: () => (d === undefined ? '' : JSON.stringify(d)) });
  const fetch = (url, o) => {
    const u = new URL(url), p = decodeURIComponent(u.pathname), daten = o.payload && !p.startsWith('/upload') ? JSON.parse(o.payload) : null;
    if (u.hostname === 'firestore.googleapis.com') {
      const pfad = p.split('/documents/')[1];
      if (pfad.includes('/')) { g.gelesen++; return antwort(200, { fields: felder(g.datenbank[pfad]), updateTime: g.stand }); }
      const alle = Object.keys(g.datenbank).filter(k => k.startsWith(pfad + '/')), i = Number(u.searchParams.get('pageToken') || 0);
      g.gelesen++;
      return antwort(200, alle.length ? { documents: [{ fields: felder(g.datenbank[alle[i]]) }], ...(i + 1 < alle.length && { nextPageToken: String(i + 1) }) } : {});
    }
    const id = p.split('/files/')[1];
    if (p.startsWith('/upload')) { g.dateien.find(d => d.id === id).inhalt = o.payload; return antwort(200, { id }); }
    if (id) { const d = g.dateien.find(x => x.id === id); if (daten) Object.assign(d, daten); return antwort(200, d); }
    if (o.method === 'post') { const d = { id: 'd' + g.dateien.length, trashed: false, ...daten }; g.dateien.push(d); return antwort(200, d); }
    return antwort(200, { files: g.sicherungen() });
  };
  g.sicherungen = () => g.dateien.filter(d => !d.trashed && d.name.startsWith('essensplan-')).sort((a, b) => (a.name < b.name ? -1 : 1));
  const k = vm.createContext({
    console: { log() {} }, UrlFetchApp: { fetch }, Utilities: { formatDate: () => g.tag },
    PropertiesService: { getScriptProperties: () => ({ getProperty: n => g.merker[n] ?? null, setProperty: (n, w) => { g.merker[n] = w; } }) },
    ScriptApp: { getOAuthToken: () => 't', getProjectTriggers: () => g.ausloeser.map(n => ({ getHandlerFunction: () => n })), deleteTrigger: () => g.ausloeser.pop(),
      newTrigger: n => ({ timeBased: () => ({ everyDays: () => ({ atHour: () => ({ create: () => g.ausloeser.push(n) }) }) }) }) },
  });
  vm.runInContext(quelle, k);
  g.rufe = n => vm.runInContext(n + '()', k);
  return g;
}
const { pfannkuchen, ...rest } = STARTREZEPTE;
const beispiel = () => ({
  'einstellungen/aktuell': { format: 3, allgemein: { tage: 3 }, personen: { p1: { name: 'Anna' } }, haken: {}, eigene: { e1: { name: 'Windeln', erledigt: false, zeit: 1.5 } }, stand: {}, plan: { '2027-03-11': { mittag: essen('pfannkuchen') } } },
  'rezepte/sammel-1': rest, 'rezepte/sammel-2': { pfannkuchen }, 'plan/2027-02': { '2027-02-03': { abend: essen('tomatensuppe') } },
});

test('Sicherung enthält alles und lässt sich in der App einspielen', async () => {
  const g = google(beispiel());
  g.rufe('einrichten'); g.rufe('einrichten');
  assert.deepEqual(g.ausloeser, ['sichern']);
  assert.equal(g.sicherungen().length, 1);
  const { inhalt, name } = g.sicherungen()[0], d = JSON.parse(inhalt);
  assert.equal(name, 'essensplan-sicherung-2027-03-10.json');
  assert.deepEqual(d.rezepte, { ...rest, pfannkuchen });
  assert.deepEqual(Object.keys(d.plan).sort(), ['2027-02-03', '2027-03-11']);
  assert.deepEqual(d.einstellungen, { allgemein: { tage: 3 } });
  const u = await umgebung(), s = await u.geraet();
  await s.goto(u.url + '#einstellungen');
  await s.locator('input[type=file]').setInputFiles({ name, mimeType: 'application/json', buffer: Buffer.from(inhalt) });
  await s.locator('[role=alert] button').first().click();
  await s.goto(u.url + '#einkauf');
  await s.getByText('Windeln').waitFor();
  await u.ende();
});

test('Ohne Änderung nur ein Lesezugriff und keine neue Datei', () => {
  const g = google(beispiel());
  g.rufe('sichern'); g.gelesen = 0; g.tag = '2027-03-11'; g.rufe('sichern');
  assert.equal(g.gelesen, 1);
  assert.equal(g.sicherungen().length, 1);
});

test('Leere Datenbank überschreibt keine Sicherung', () => {
  const g = google(beispiel());
  g.rufe('sichern'); g.stand = 'v2';
  for (const k of Object.keys(g.datenbank)) if (k.startsWith('rezepte/')) delete g.datenbank[k];
  assert.throws(() => g.rufe('sichern'), /nichts gesichert/);
  assert.equal(g.sicherungen().length, 1);
});

test('Aufräumen behält die 30 neuesten und die erste jedes Monats', () => {
  const g = google(beispiel());
  for (let i = 0; i < 90; i++) { g.tag = new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10); g.stand = 's' + i; g.rufe('sichern'); }
  const n = g.sicherungen().map(d => d.name.slice(21, 31));
  assert.deepEqual(n.slice(0, 3), ['2027-01-01', '2027-02-01', '2027-03-01']);
  assert.equal(n.at(-1), '2027-03-31');
  assert.equal(n.length, 33);
});
