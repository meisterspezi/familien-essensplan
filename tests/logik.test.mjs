import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../js/logik.js';
import { STARTREZEPTE as R, BEISPIELWOCHE } from '../js/startrezepte.js';

const mahl = (rezept, x = {}) => ({ rezept, text: null, portionen: null, ausgefallen: false, ...x });
const MO = '2027-01-04';
const woche = Object.fromEntries(BEISPIELWOCHE.map((t, i) => [L.plusTage(MO, i), Object.fromEntries(L.SLOTS.map((s, j) => [s, mahl(t[j])]))]));
const finde = (l, name) => l.find(z => z.name === name);
const mini = { a: { name: 'A', portionen: 4, zutaten: [{ name: 'Karotten', menge: 0.4, einheit: 'kg', abteilung: 'Obst & Gemüse' }] },
  b: { name: 'B', portionen: 4, zutaten: [{ name: 'Möhren', menge: 100, einheit: 'g', abteilung: 'Obst & Gemüse' }] } };

test('Datum: Montag, Monats- und Jahreswechsel, Zeitumstellung', () => {
  assert.equal(L.montagVon('2027-01-03'), '2026-12-28');
  assert.equal(L.montagVon('2027-01-04'), '2027-01-04');
  assert.equal(L.plusTage('2026-12-31', 1), '2027-01-01');
  assert.equal(L.plusTage('2027-03-27', 2), '2027-03-29');
  assert.equal(L.tageZwischen('2027-03-27', '2027-03-29'), 2);
});

test('Startrezepte: alle Angaben gültig, Beispielwoche vollständig', () => {
  for (const [id, r] of Object.entries(R)) {
    assert.ok(r.aktiv <= r.gesamt, id);
    assert.ok(r.schritte.length && r.zutaten.length, id);
    for (const z of r.zutaten) { assert.ok(L.ABTEILUNGEN.includes(z.abteilung), id + z.name); assert.ok(L.EINHEITEN.includes(z.einheit), id + z.name); }
  }
  for (const t of BEISPIELWOCHE) t.forEach((id, j) => assert.ok(R[id]?.arten.includes(L.SLOTS[j]), id));
  const b = L.wochenbilanz(woche, R, MO);
  assert.equal(b.fisch, 1); assert.equal(b.huelsen, 2); assert.equal(b.fleisch, 225);
});

test('Rezepte: Namen eindeutig, gleiche Zutat immer in derselben Abteilung', () => {
  const namen = Object.values(R).map(r => r.name.toLowerCase()), abteilung = {};
  assert.equal(new Set(namen).size, namen.length);
  for (const r of Object.values(R)) for (const z of r.zutaten) { assert.equal(abteilung[z.name] ||= z.abteilung, z.abteilung, z.name); assert.equal(L.zutatName(z.name), z.name); }
});

test('Neue Rezepte: Vorhandenes, Gelöschtes und Gleichnamiges wird nicht noch einmal angeboten', () => {
  const da = { a: { name: 'Geändert' }, b: { name: 'B', archiviert: true }, x: { name: ' c ' } };
  assert.deepEqual(L.neueRezepte({ a: { name: 'A' }, b: { name: 'B' }, c: { name: 'C' }, d: { name: 'D' } }, da).map(([id]) => id), ['d']);
});

test('Gleiche Zutaten werden trotz anderer Einheit und Schreibweise addiert und auf Personen umgerechnet', () => {
  const plan = { [MO]: { mittag: mahl('a'), abend: mahl('b', { portionen: 8 }) } };
  const l = L.einkaufsliste(L.bedarf(plan, mini, MO, 7, 4), {}, MO, 7);
  assert.equal(l.offen.length, 1);
  assert.equal(l.offen[0].fehlt, 600);
});

test('Nach dem Abhaken erscheint bei einem neuen Essen nur die fehlende Menge', () => {
  const plan = { [MO]: { mittag: mahl('a') } };
  const rechne = h => L.einkaufsliste(L.bedarf(plan, mini, MO, 7, 4), h, MO, 7);
  const z = rechne({}).offen[0];
  const h = { [z.key]: L.hakenSetzen(z, null, MO, 7, 'gekauft', 'x') };
  assert.equal(rechne(h).offen.length, 0);
  assert.equal(rechne(h).erledigt.length, 1);
  plan['2027-01-05'] = { mittag: mahl('b') };
  assert.equal(rechne(h).offen[0].fehlt, 100);
  assert.equal(L.hakenEntfernen(h[z.key], MO, 7), null);
});

test('Verbrauchtes zählt am nächsten Tag nicht als vorhanden', () => {
  const plan = { [MO]: { mittag: mahl('a') }, '2027-01-05': { mittag: mahl('b') } };
  const h = { [L.zutatKey('Möhren', 'g')]: { art: 'gekauft', fuer: { [`${MO}_mittag`]: 400 } } };
  const l = L.einkaufsliste(L.bedarf(plan, mini, '2027-01-05', 7, 4), h, '2027-01-05', 7);
  assert.equal(l.offen[0].fehlt, 100);
});

test('Beim Verschieben wandern gekaufte Zutaten mit', () => {
  const k = L.zutatKey('Möhren', 'g'), a = `${MO}_mittag`, b = '2027-01-06_mittag';
  const neu = L.hakenTauschen({ [k]: { art: 'gekauft', fuer: { [a]: 400 } }, x: { fuer: { z: 1 } } }, a, b);
  assert.deepEqual(neu, { [k]: { art: 'gekauft', fuer: { [b]: 400 } } });
});

test('Vorrat steht nicht auf der Liste, ausgefallene Essen auch nicht', () => {
  const plan = { [MO]: { mittag: mahl('linsen-bolognese'), abend: mahl('brotzeit-hummus', { ausgefallen: true }) } };
  const l = L.einkaufsliste(L.bedarf(plan, R, MO, 7, 4), {}, MO, 7, L.VORRAT, { salz: true });
  assert.ok(!finde(l.offen, 'Öl') && !finde(l.offen, 'Kichererbsen'));
  assert.equal(finde(l.offen, 'Rote Linsen').fehlt, 200);
  assert.equal(finde(l.imVorrat, 'Salz').leer, true);
  assert.equal(finde(l.imVorrat, 'Öl').leer, false);
});

test('Zuletzt gekocht: nur vergangene, nicht ausgefallene Tage', () => {
  const plan = { '2027-01-01': { mittag: mahl('a') }, '2027-01-03': { mittag: mahl('a', { ausgefallen: true }) }, [MO]: { mittag: mahl('a') } };
  assert.deepEqual(L.verlauf(plan, MO).a, { zuletzt: '2027-01-01', anzahl: 1, naechstes: MO });
  assert.equal(L.vorWann('2027-01-01', MO), 'vor 3 Tagen gekocht');
});

test('Bewertung: Durchschnitt beider Personen, fehlende Sterne zählen nicht als null', () => {
  const b = L.bewertung({ sterne: { p1: { aufwand: 5, lecker: 4 }, p2: { aufwand: 3 } } });
  assert.deepEqual(b, { aufwand: 4, gesund: null, lecker: 4, gesamt: 4 });
  assert.equal(L.bewertung({}).gesamt, null);
});

test('Mengen: Anzeige und Aufrunden', () => {
  assert.equal(L.mengeText(1200, 'g'), '1,2 kg');
  assert.equal(L.einkaufText(437, 'g'), '440 g');
  assert.equal(L.einkaufText(2.5, 'Stück'), '3 Stück');
  assert.equal(L.einkaufText(1, ''), '');
});

test('Grüne Bohnen gelten nicht als Hülsenfrüchte, weiße schon', () => {
  const m = n => L.merkmale({ portionen: 4, zutaten: [{ name: n, menge: 1, einheit: 'g', abteilung: 'Obst & Gemüse' }] }).huelsen;
  assert.deepEqual(['Grüne Bohnen', 'Weiße Bohnen', 'Kidneybohnen', 'Rote Linsen', 'Kaffeebohnen', 'Bohnen'].map(m), [false, true, true, true, false, true]);
});

test('Wochenvorschlag hält die Regeln in 300 Zufallswochen ein und überschreibt nichts', () => {
  for (let n = 0; n < 300; n++) {
    const fest = { [MO]: { mittag: mahl(null, { text: 'Bei Oma' }) } };
    const neu = L.wochenvorschlag({ plan: fest, rezepte: R, montag: MO, heute: MO });
    assert.equal(Object.keys(neu).length, 20);
    assert.ok(!neu[`${MO}_mittag`]);
    const plan = structuredClone(fest);
    for (const [id, m] of Object.entries(neu)) { const { datum, slot } = L.ausSlotId(id); (plan[datum] ||= {})[slot] = m; assert.ok(R[m.rezept].arten.includes(slot)); }
    const b = L.wochenbilanz(plan, R, MO);
    assert.ok(b.fisch >= 1 && b.fisch <= 2, `Fisch ${b.fisch}`);
    assert.ok(b.huelsen >= 1, 'Hülsenfrüchte');
    assert.ok(b.fleisch <= 300, `Fleisch ${b.fleisch}`);
    assert.ok(b.warmAbend <= 3, `warme Abende ${b.warmAbend}`);
    const mittag = Object.entries(neu).filter(([id]) => id.endsWith('mittag')).map(([, m]) => m.rezept);
    assert.equal(new Set(mittag).size, mittag.length, 'Mittagessen doppelt');
  }
});

test('Wochenvorschlag lässt vergangene Tage leer', () => {
  const neu = L.wochenvorschlag({ plan: {}, rezepte: R, montag: MO, heute: '2027-01-08' });
  assert.ok(Object.keys(neu).every(id => id >= '2027-01-08'));
});
