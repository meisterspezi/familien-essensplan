// Testmodus: Daten liegen nur in diesem Browser. Gleiche Schnittstelle wie speicher-firebase.js.
import { STARTREZEPTE, BEISPIELWOCHE } from './startrezepte.js';
import { SLOTS, iso, montagVon, plusTage } from './logik.js';

export const LOESCHEN = Symbol('löschen');
const SCHLUESSEL = 'essensplan-test-v1';
const objekt = x => x && typeof x === 'object' && !Array.isArray(x);

export function mischen(alt, neu) {
  const e = { ...alt };
  for (const [k, w] of Object.entries(neu)) {
    if (w === LOESCHEN) delete e[k];
    else e[k] = objekt(w) ? mischen(objekt(e[k]) ? e[k] : {}, w) : w;
  }
  return e;
}

export function beispielplan(montag) {
  return Object.fromEntries(BEISPIELWOCHE.map((tag, i) => [plusTage(montag, i),
    Object.fromEntries(SLOTS.map((s, j) => [s, { rezept: tag[j], text: null, portionen: null, ausgefallen: false }]))]));
}

export function lokalerSpeicher() {
  let daten, melden;
  const anfang = () => ({
    rezepte: structuredClone(STARTREZEPTE), plan: beispielplan(montagVon(iso(new Date()))), haken: {}, eigene: {}, einstellungen: {},
    personen: { p1: { name: 'Person 1' }, p2: { name: 'Person 2' } },
  });
  const laden = () => { try { daten = JSON.parse(localStorage.getItem(SCHLUESSEL)); } catch { /* kein Speicher erlaubt */ } daten ||= anfang(); };
  const sichern = () => { try { localStorage.setItem(SCHLUESSEL, JSON.stringify(daten)); } catch { /* bleibt nur bis zum Schließen */ } };
  const senden = () => melden?.({ ...daten, bereit: true });
  return {
    art: 'lokal',
    start(f) {
      melden = f;
      laden(); senden();
      addEventListener('storage', e => { if (e.key === SCHLUESSEL) { laden(); senden(); } });
      f({ konto: { uid: 'p1', name: 'Person 1' }, zugang: true });
    },
    schreiben(ops) {
      daten = structuredClone(daten);
      for (const { c, id, d } of ops) {
        if (d === null) delete daten[c][id];
        else daten[c][id] = mischen(c === 'haken' ? {} : daten[c][id] || {}, d);
      }
      sichern(); senden();
    },
    zuruecksetzen() { daten = anfang(); sichern(); senden(); },
  };
}
