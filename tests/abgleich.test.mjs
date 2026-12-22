// Prüft Regeln, Anmeldung und Abgleich zweier Geräte gegen die Firebase-Testumgebung: npm run test:abgleich
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { umgebung } from './hilfe.mjs';

const DB = 'http://127.0.0.1:8088/v1/projects/demo-essensplan/databases/(default)/documents/';
const admin = { authorization: 'Bearer owner', 'content-type': 'application/json' };
const FRAU = 'person1@example.com', MANN = 'person2@example.com', FREMD = 'fremd@example.com';
let u, a, b;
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

test('Abmelden zeigt wieder nur die Anmeldung', async () => {
  await a.goto(u.url + '?emulator#einstellungen');
  await a.getByRole('button', { name: 'Abmelden' }).click();
  await a.waitForSelector('#anmelden');
  assert.equal(await a.locator('main').count(), 0);
  assert.deepEqual(u.fehler, []);
});
