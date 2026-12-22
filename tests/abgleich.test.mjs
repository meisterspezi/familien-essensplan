// Prüft Regeln, Anmeldung und Abgleich zweier Geräte gegen die Firebase-Testumgebung: npm run test:abgleich
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { umgebung } from './hilfe.mjs';
import { STARTREZEPTE } from '../js/startrezepte.js';
import { iso, plusTage, zutatKey } from '../js/logik.js';

const DB = 'http://127.0.0.1:8088/v1/projects/demo-essensplan/databases/(default)/documents/';
const admin = { authorization: 'Bearer owner', 'content-type': 'application/json' };
const FRAU = 'person1@example.com', MANN = 'person2@example.com', FREMD = 'fremd@example.com';
let u, a, b;
const HEUTE = iso(new Date());
const wert = x => x === null ? { nullValue: null } : typeof x === 'string' ? { stringValue: x } : typeof x === 'boolean' ? { booleanValue: x } : typeof x === 'number' ? { doubleValue: x }
  : Array.isArray(x) ? { arrayValue: { values: x.map(wert) } } : { mapValue: { fields: felder(x) } };
const felder = o => Object.fromEntries(Object.entries(o).map(([k, w]) => [k, wert(w)]));
const lege = async (pfad, d) => { const r = await fetch(DB + pfad.split('/').map(encodeURIComponent).join('/'), { method: 'PATCH', headers: admin, body: JSON.stringify({ fields: felder(d) }) }); assert.ok(r.ok, await r.text()); };
const ids = async c => ((await (await fetch(DB + c + '?pageSize=300', { headers: admin })).json()).documents || []).map(d => decodeURIComponent(d.name.split('/').at(-1)));
const leeren = async () => { for (const c of ['rezepte', 'plan', 'haken', 'eigene', 'einstellungen', 'personen']) for (const id of await ids(c)) await fetch(DB + c + '/' + encodeURIComponent(id), { method: 'DELETE', headers: admin }); };
const essen = r => ({ rezept: r, text: null, portionen: null, ausgefallen: false });
const zurueck = w => 'mapValue' in w ? Object.fromEntries(Object.entries(w.mapValue.fields || {}).map(([k, x]) => [k, zurueck(x)])) : 'arrayValue' in w ? (w.arrayValue.values || []).map(zurueck)
  : 'integerValue' in w ? Number(w.integerValue) : Object.values(w)[0];
const dok = async pfad => { const j = await (await fetch(DB + pfad, { headers: admin })).json(); return j.fields && zurueck({ mapValue: j }); };
const aktuell = () => dok('einstellungen/aktuell');
const bis = async f => { for (let i = 0; i < 75; i++) { if (await f()) return; await new Promise(r => setTimeout(r, 200)); } assert.fail('Zeit abgelaufen: ' + f); };
const zugriffe = s => s.evaluate(() => ({ ...window.zugriffe }));
const anmelden = async email => {
  const s = await u.geraet();
  await s.goto(u.url + '?emulator');
  await s.waitForSelector('#anmelden');
  await s.evaluate(e => window.testAnmeldung(e), email);
  return s;
};
const token = (email, verifiziert) => {
  const t = x => Buffer.from(JSON.stringify(x)).toString('base64url'), jetzt = Math.floor(Date.now() / 1000);
  return `${t({ alg: 'none', typ: 'JWT' })}.${t({ iss: 'https://securetoken.google.com/demo-essensplan', aud: 'demo-essensplan', sub: 'x', user_id: 'x', iat: jetzt, exp: jetzt + 3600, auth_time: jetzt, email, email_verified: verifiziert, firebase: { sign_in_provider: 'google.com', identities: {} } })}.`;
};
const status = async (pfad, t, methode = 'GET') => (await fetch(DB + pfad, { method: methode, headers: { ...(t && { authorization: 'Bearer ' + t }), 'content-type': 'application/json' }, ...(methode !== 'GET' && { body: '{"fields":{}}' }) })).status;

before(async () => {
  for (const e of [FRAU, MANN]) assert.ok((await fetch(`${DB}zugang?documentId=${encodeURIComponent(e)}`, { method: 'POST', headers: admin, body: '{"fields":{}}' })).ok);
  u = await umgebung();
});
after(async () => { await u.ende(); });

test('Regeln: nur freigeschaltete, bestätigte Konten; „zugang“ bleibt für alle gesperrt', async () => {
  assert.equal(await status('rezepte'), 403);
  assert.equal(await status('rezepte', token(FREMD, true)), 403);
  assert.equal(await status('rezepte', token(FRAU, false)), 403);
  assert.equal(await status('rezepte', token(FRAU, true)), 200);
  assert.equal(await status('plan/2027-01-01', token(MANN, true), 'PATCH'), 200);
  assert.equal(await status('plan/2027-01-01', token(FREMD, true), 'PATCH'), 403);
  for (const p of ['zugang', 'zugang/' + FRAU, 'anderes']) assert.equal(await status(p, token(FRAU, true)), 403, p);
  assert.equal(await status('zugang/' + FREMD, token(FRAU, true), 'PATCH'), 403);
  assert.equal(await status('zugang/' + FREMD, token(FREMD, true), 'PATCH'), 403);
});

test('Fremdes Konto sieht nur den Hinweis mit seiner Adresse', async () => {
  const s = await anmelden(FREMD);
  await s.getByText('nicht freigeschaltet').waitFor();
  await s.getByText(FREMD).waitFor();
  assert.equal(await s.locator('main').count(), 0);
});

test('Umzug: Daten der ersten Fassung bleiben vollständig erhalten, auch bei zwei Geräten zugleich', async () => {
  await leeren();
  const key = zutatKey('Möhren', 'g');
  for (const [id, r] of Object.entries(STARTREZEPTE)) await lege('rezepte/' + id, id === 'pfannkuchen' ? { ...r, sterne: { alt1: { lecker: 5 } } } : r);
  await lege('plan/' + plusTage(HEUTE, -3), { mittag: essen('pfannkuchen') });
  await lege('plan/' + plusTage(HEUTE, 1), { mittag: essen('spaghetti-bolognese'), abend: essen('tomatensuppe') });
  await lege('haken/' + key, { art: 'gekauft', wer: 'alt1', fuer: { [plusTage(HEUTE, 1) + '_mittag']: 200, [plusTage(HEUTE, 1) + '_abend']: 100 } });
  await lege('eigene/e1', { name: 'Windeln', erledigt: false, zeit: 1 });
  await lege('personen/alt1', { name: 'Altname' });
  await lege('einstellungen/allgemein', { tage: 3 });
  const [x, y] = await Promise.all([anmelden(FRAU), anmelden(MANN)]);
  for (const s of [x, y]) {
    await s.waitForSelector('main');
    await s.goto(u.url + '?emulator#einkauf');
    await s.locator('.einkauf').getByText('Windeln').waitFor();
    await s.locator('.chip[aria-pressed=true]', { hasText: '3 Tage' }).waitFor();
    await s.locator('.ware.fertig', { hasText: 'Möhren' }).getByText('abgehakt von Altname').waitFor();
    await s.goto(u.url + '?emulator#rezepte');
    await s.locator('.rezepte li').first().waitFor();
    assert.equal(await s.locator('.rezepte li').count(), Object.keys(STARTREZEPTE).length);
    assert.match(await s.locator('.rezepte li', { hasText: 'Pfannkuchen mit Käse' }).innerText(), /5[\s\S]*vor 3 Tagen gekocht/);
  }
  assert.deepEqual(await ids('rezepte'), ['sammel-1']);
  assert.deepEqual(await ids('einstellungen'), ['aktuell']);
  assert.ok((await ids('plan')).every(id => id < HEUTE.slice(0, 7) && id.length === 7));
  for (const c of ['haken', 'eigene', 'personen']) assert.deepEqual(await ids(c), []);
  await x.context().close(); await y.context().close();
  await leeren();
});

test('Umzug der zweiten Fassung, danach Nachzügler aus einem alten Fenster', async () => {
  await leeren();
  const t = plusTage(HEUTE, 1), alt = plusTage(HEUTE, -40), { pfannkuchen, tomatensuppe, ...rest } = STARTREZEPTE;
  const plan = { [alt.slice(0, 7)]: { [alt]: { mittag: essen('pfannkuchen') } } };
  (plan[HEUTE.slice(0, 7)] ||= {})[HEUTE] = { abend: essen('tomatensuppe') };
  (plan[t.slice(0, 7)] ||= {})[t] = { mittag: essen('pfannkuchen') };
  for (const [m, d] of Object.entries(plan)) await lege('plan/' + m, d);
  await lege('rezepte/sammel-1', { ...rest, pfannkuchen });
  await lege('rezepte/sammel-2', { tomatensuppe });
  await lege('einstellungen/allgemein', { format: 2, tage: 3 });
  await lege('einstellungen/eigene', { e1: { name: 'Windeln', erledigt: false, zeit: 1 } });
  await lege('einstellungen/personen', { alt1: { name: 'Altname' } });
  const s = await anmelden(FRAU);
  await s.waitForSelector('main');
  let k = await aktuell();
  assert.equal(k.format, 3);
  assert.deepEqual(k.allgemein, { tage: 3 });
  assert.equal(k.eigene.e1.name, 'Windeln');
  assert.equal(k.personen.alt1.name, 'Altname');
  assert.deepEqual(k.plan, { [HEUTE]: { abend: essen('tomatensuppe') }, [t]: { mittag: essen('pfannkuchen') } });
  assert.deepEqual(Object.keys(k.stand).sort(), [alt.slice(0, 7), 'sammel-1', 'sammel-2'].sort());
  assert.deepEqual(await ids('einstellungen'), ['aktuell']);
  assert.deepEqual(await ids('plan'), [alt.slice(0, 7)]);
  await s.goto(u.url + '?emulator#rezepte');
  await s.waitForFunction(n => document.querySelectorAll('.rezepte li').length === n, Object.keys(STARTREZEPTE).length);
  assert.match(await s.locator('.rezepte li', { hasText: 'Pfannkuchen mit Käse' }).innerText(), /gekocht/);

  await lege('einstellungen/allgemein', { format: 2 });
  await lege('plan/' + t.slice(0, 7), { [t]: { fruehstueck: essen('haferbrei-apfel') } });
  await lege('einstellungen/eigene', { e2: { name: 'Seife', erledigt: false, zeit: 2 } });
  await s.evaluate(() => localStorage.removeItem('essensplan-geprueft'));
  await s.reload();
  await bis(async () => (await ids('einstellungen')).length === 1);
  k = await aktuell();
  assert.deepEqual(Object.keys(k.plan[t]).sort(), ['fruehstueck', 'mittag']);
  assert.deepEqual(Object.keys(k.eigene).sort(), ['e1', 'e2']);
  assert.equal(k.plan[HEUTE].abend.rezept, 'tomatensuppe');
  await s.context().close();
  await leeren();
});

test('Neue Rezepte kommen in eine vorhandene Datenbank, ohne Vorhandenes anzufassen', async () => {
  await leeren();
  const { pfannkuchen, tomatensuppe, nudelsalat, 'spaghetti-bolognese': bolognese } = STARTREZEPTE, t = plusTage(HEUTE, 1);
  const vorher = { pfannkuchen: { ...pfannkuchen, name: 'Omas Pfannkuchen', sterne: { alt1: { lecker: 5 } } }, tomatensuppe: { ...tomatensuppe, archiviert: true }, nudelsalat,
    eigenes: { ...bolognese, sterne: { alt1: { gesund: 4 } } } };
  const plan = { [t]: { mittag: essen('eigenes') } };
  await lege('rezepte/sammel-1', vorher);
  await lege('einstellungen/aktuell', { format: 3, stand: { 'sammel-1': { v: 1, t: 'x' } }, plan });
  const [x, y] = await Promise.all([anmelden(FRAU), anmelden(MANN)]);
  for (const s of [x, y]) { await s.waitForSelector('main'); await s.goto(u.url + '?emulator#rezepte'); await s.waitForSelector('#uebernehmen'); }
  await Promise.all([x.click('#uebernehmen'), y.click('#uebernehmen')]);
  // Sichtbar sind alle bis auf die gelöschte Tomatensuppe; das eigene Rezept ersetzt das gleichnamige mitgelieferte.
  const soll = Object.keys(STARTREZEPTE).length - 1;
  for (const s of [x, y]) { await s.waitForFunction(n => document.querySelectorAll('.rezepte li').length === n, soll); assert.equal(await s.locator('#uebernehmen').count(), 0); }
  await bis(async () => Object.keys(await dok('rezepte/sammel-1')).length === soll + 1);
  await x.waitForTimeout(5000);
  const nachher = await dok('rezepte/sammel-1');
  for (const [id, r] of Object.entries(vorher)) assert.deepEqual(nachher[id], r, id);
  assert.ok(!('spaghetti-bolognese' in nachher));
  assert.deepEqual((await aktuell()).plan, plan);
  await x.context().close(); await y.context().close();
  await leeren();
});

test('Startrezepte laden, zweites Gerät sieht alles sofort', async () => {
  a = await anmelden(FRAU); b = await anmelden(MANN);
  await a.getByText('Rezepte und Beispielwoche laden').click();
  await b.locator('.mahl:not(.leer)').first().waitFor();
  for (const s of [a, b]) await s.goto(u.url + '?emulator#einkauf');
  await a.getByRole('button', { name: '14 Tage' }).click();
  await b.locator('.chip[aria-pressed=true]', { hasText: '14 Tage' }).waitFor();
  const n = await b.locator('.einkauf .ware').count();
  await a.locator('.einkauf .ware [role=checkbox]').first().click();
  await b.waitForFunction(x => document.querySelectorAll('.einkauf .ware').length === x - 1, n);
  await b.getByText('abgehakt von person1').waitFor();
});

test('Ohne Empfang abgehakt, später abgeglichen', async () => {
  const n = await b.locator('.einkauf .ware').count();
  await a.context().setOffline(true);
  await a.locator('.einkauf .ware [role=checkbox]').first().click();
  await a.waitForFunction(x => document.querySelectorAll('.einkauf .ware').length === x - 1, n);
  await b.waitForTimeout(1000);
  assert.equal(await b.locator('.einkauf .ware').count(), n);
  await a.context().setOffline(false);
  await b.waitForFunction(x => document.querySelectorAll('.einkauf .ware').length === x - 1, n, { timeout: 40000 });
});

test('Beide bewerten dasselbe Rezept, keine Bewertung geht verloren', async () => {
  for (const s of [a, b]) { await s.goto(u.url + '?emulator#rezepte'); await s.locator('[data-rezept=pfannkuchen]').click(); }
  await Promise.all([a.getByRole('group', { name: 'Lecker' }).getByLabel('5 Sterne').click(), b.getByRole('group', { name: 'Lecker' }).getByLabel('3 Sterne').click()]);
  await a.getByText('person2: Lecker 3').waitFor();
  await b.getByText('person1: Lecker 5').waitFor();
  await a.locator('#blatt .schnitt', { hasText: '4' }).waitFor();
});

test('Verschieben und Entfernen wirkt auf dem anderen Gerät', async () => {
  for (const s of [a, b]) { await s.goto(u.url + '?emulator#woche'); await s.waitForSelector('.tag'); }
  const erstes = a.locator('.mahl:not(.leer)').last(), id = await erstes.getAttribute('data-slot');
  await erstes.click();
  await a.getByRole('button', { name: 'Entfernen' }).click();
  await b.locator(`[data-slot="${id}"].leer`).waitFor();
  await a.getByText('Rückgängig').click();
  await b.locator(`[data-slot="${id}"]:not(.leer)`).waitFor();
});

test('Mehrmals abhaken kostet einen Schreibvorgang, zurückgenommen keinen', async () => {
  for (const s of [a, b]) { await s.goto(u.url + '?emulator#einkauf'); await s.waitForSelector('.einkauf .ware'); }
  await a.waitForTimeout(4000);
  const [va, vb] = [await zugriffe(a), await zugriffe(b)], n = await b.locator('.einkauf .ware').count();
  for (let i = 0; i < 5; i++) await a.locator('.einkauf .ware:not(.fertig) [role=checkbox]').first().click();
  await b.waitForFunction(x => document.querySelectorAll('.einkauf .ware').length === x - 5, n);
  await a.waitForTimeout(1000);
  assert.equal((await zugriffe(a)).geschrieben - va.geschrieben, 1);
  assert.equal((await zugriffe(b)).gelesen - vb.gelesen, 1);
  await a.locator('.einkauf .ware:not(.fertig) [role=checkbox]').first().click();
  await a.getByText('Rückgängig').click();
  await a.waitForTimeout(4500);
  assert.equal((await zugriffe(a)).geschrieben - va.geschrieben, 1);
  assert.equal(await a.locator('.einkauf .ware').count(), n - 5);
});

test('Sofort nach dem Abhaken geschlossen: nichts geht verloren', async () => {
  const n = await b.locator('.einkauf .ware').count();
  await a.locator('.einkauf .ware:not(.fertig) [role=checkbox]').first().click();
  await a.goto('about:blank');
  await a.goto(u.url + '?emulator#einkauf');
  await b.waitForFunction(x => document.querySelectorAll('.einkauf .ware').length === x - 1, n);
  await a.waitForFunction(x => document.querySelectorAll('.einkauf .ware').length === x - 1, n);
});

test('Vergangene Monate wandern ins Archiv und bleiben sichtbar', async () => {
  const alt = plusTage(HEUTE, -45), k = await aktuell();
  await lege('einstellungen/aktuell', { ...k, plan: { ...k.plan, [alt]: { mittag: essen('pfannkuchen') } } });
  await bis(async () => !(await aktuell()).plan[alt]);
  assert.ok((await dok('plan/' + alt.slice(0, 7)))[alt].mittag);
  assert.ok((await aktuell()).stand[alt.slice(0, 7)].v >= 1);
  for (const s of [a, b]) { await s.goto(u.url + '?emulator#rezepte'); await s.locator('.rezepte li', { hasText: /vor \d+ (Tagen|Wochen)|gekocht/ }).first().waitFor(); }
});

test('Ein Start liest ein Dokument, auch mit einem Jahr Verlauf und 200 Rezepten', async () => {
  const k = await aktuell(), jahr = {};
  for (let i = -365; i < 0; i++) { const t = plusTage(HEUTE, i); if (t.slice(0, 7) < HEUTE.slice(0, 7)) (jahr[t.slice(0, 7)] ||= {})[t] = { mittag: essen('pfannkuchen') }; }
  for (const [m, d] of Object.entries(jahr)) { await lege('plan/' + m, d); k.stand[m] = { v: 90, t: 'x' }; }
  await lege('rezepte/sammel-2', Object.fromEntries(Array.from({ length: 175 }, (_, i) => ['r' + i, { ...STARTREZEPTE.pfannkuchen, name: 'Rezept ' + i }])));
  k.stand['sammel-2'] = { v: 1, t: 'x' };
  await lege('einstellungen/aktuell', k);
  const n = 175 + Object.keys(STARTREZEPTE).length;
  await b.goto(u.url + '?emulator#rezepte');
  await b.waitForFunction(x => document.querySelectorAll('.rezepte li').length === x, n);
  await b.waitForTimeout(2000);
  await b.reload();
  await b.waitForFunction(x => document.querySelectorAll('.rezepte li').length === x, n);
  await b.waitForTimeout(3000);
  const z = await zugriffe(b);
  console.log('# Zugriffe beim Start:', JSON.stringify(z));
  assert.deepEqual(z, { gelesen: 1, geschrieben: 0 });
});

test('Abmelden zeigt wieder nur die Anmeldung', async () => {
  await a.goto(u.url + '?emulator#einstellungen');
  await a.getByRole('button', { name: 'Abmelden' }).click();
  await a.waitForSelector('#anmelden');
  assert.equal(await a.locator('main').count(), 0);
  assert.deepEqual(u.fehler, []);
});
