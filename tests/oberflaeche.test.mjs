// Bedient die App im Testmodus wie am Handy: npm run test:oberflaeche
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { umgebung } from './hilfe.mjs';
import { iso, montagVon, plusTage } from '../js/logik.js';

let u, h;
before(async () => { u = await umgebung(); });
after(async () => { await u.ende(); });
const auf = async (seite = 'woche') => { h = await u.geraet(); await h.goto(u.url + '#' + seite); await h.waitForSelector('main'); };
const montag = plusTage(montagVon(iso(new Date())), 7);
const naechste = () => h.getByLabel('Woche danach').click();
const mahlzeit = id => h.locator(`[data-slot="${id}"]`);

test('Woche vorschlagen und rückgängig machen', async () => {
  await auf(); await naechste();
  assert.equal(await h.locator('.mahl.leer').count(), 21);
  await h.click('#vorschlagen');
  assert.equal(await h.locator('.mahl.leer').count(), 0);
  await h.getByText('Rückgängig').click();
  assert.equal(await h.locator('.mahl.leer').count(), 21);
});

test('Essen wählen, verschieben, Portionen ändern, entfernen; bleibt nach Neuladen', async () => {
  await auf(); await naechste();
  const a = `${montag}_mittag`, b = `${plusTage(montag, 1)}_mittag`;
  await mahlzeit(a).click();
  await h.fill('#blattsuche', 'lachs');
  await h.locator('#blatt [data-rezept]').first().click();
  assert.match(await mahlzeit(a).innerText(), /Lachs/);
  await mahlzeit(a).click();
  await h.getByLabel('Mehr Portionen').click();
  await h.getByText('Zutaten für 5 Portionen').waitFor();
  await h.getByText('625 g').waitFor();
  await h.getByRole('button', { name: 'Verschieben' }).click();
  await h.click(`[data-ziel="${b}"]`);
  assert.match(await mahlzeit(a).innerText(), /Essen wählen/);
  await h.reload(); await h.waitForSelector('main'); await naechste();
  await mahlzeit(b).click();
  await h.getByText('Zutaten für 5 Portionen').waitFor();
  await h.getByRole('button', { name: 'Entfernen' }).click();
  assert.match(await mahlzeit(b).innerText(), /Essen wählen/);
});

test('Freier Eintrag ohne Rezept', async () => {
  await auf(); await naechste();
  await mahlzeit(`${montag}_abend`).click();
  await h.fill('#blattsuche', 'Grillen bei <b>Nachbarn</b>');
  await h.getByText('ohne Rezept eintragen').click();
  assert.match(await mahlzeit(`${montag}_abend`).innerText(), /Grillen bei <b>Nachbarn<\/b>/);
});

test('Einkauf: abhaken, zurücknehmen, eigener Artikel, Vorrat', async () => {
  await auf('einkauf');
  await h.getByRole('button', { name: '14 Tage' }).click();
  const offen = () => h.locator('.einkauf .ware').count(), n = await offen();
  assert.ok(n > 0);
  await h.locator('.einkauf .ware [role=checkbox]').first().click();
  assert.equal(await offen(), n - 1);
  await h.locator('.einkauf .schonda').first().click();
  assert.equal(await offen(), n - 2);
  await h.locator('.ware.fertig [role=checkbox]').first().click();
  assert.equal(await offen(), n - 1);
  await h.fill('#artikel', 'Windeln'); await h.keyboard.press('Enter');
  await h.locator('.einkauf').getByText('Windeln').waitFor();
  await h.getByText('Vorrat prüfen').click();
  await h.locator('details').getByRole('button', { name: 'Salz' }).click();
  await h.locator('.einkauf').getByText('Vorrat auffüllen').waitFor();
});

test('Rezept anlegen, bewerten, löschen und zurückholen', async () => {
  await auf('rezepte');
  await h.click('#neues-rezept');
  await h.click('#speichern');
  await h.getByText('Bitte gib dem Rezept einen Namen.').waitFor();
  await h.fill('#r-name', 'Testauflauf');
  await h.getByLabel('Zutat 1').fill('Karotten');
  await h.getByLabel('Menge').first().fill('viel');
  await h.click('#speichern');
  await h.getByText('ist keine Zahl').waitFor();
  await h.getByLabel('Menge').first().fill('1/2');
  await h.getByLabel('Einheit').first().selectOption('kg');
  await h.click('#speichern');
  await h.getByText('0,5 kg').waitFor();
  await h.getByRole('group', { name: 'Lecker' }).getByLabel('4 Sterne').click();
  await h.getByRole('group', { name: 'Gesund' }).getByLabel('5 Sterne').click();
  await h.keyboard.press('Escape');
  const zeile = h.locator('.rezepte li', { hasText: 'Testauflauf' });
  assert.match(await zeile.innerText(), /4,5/);
  await zeile.locator('button').click();
  await h.getByRole('button', { name: 'Ändern' }).click();
  await h.fill('#r-name', 'Testauflauf neu');
  await h.keyboard.press('Escape');
  await h.getByText('Änderungen verwerfen?').waitFor();
  await h.getByText('Weiter schreiben').click();
  await h.click('#speichern');
  await h.getByRole('button', { name: 'Ändern' }).click();
  await h.getByRole('button', { name: 'Löschen' }).click();
  assert.equal(await h.locator('.rezepte li', { hasText: 'Testauflauf' }).count(), 0);
  await h.goto(u.url + '#einstellungen');
  await h.getByText('Zurückholen').click();
  await h.goto(u.url + '#rezepte');
  assert.match(await h.locator('.rezepte li', { hasText: 'Testauflauf neu' }).innerText(), /4,5/);
});

test('Sicherung speichern und nach Zurücksetzen einspielen', async () => {
  await auf('einkauf');
  await h.fill('#artikel', 'Backpapier'); await h.keyboard.press('Enter');
  await h.goto(u.url + '#einstellungen');
  const [d] = await Promise.all([h.waitForEvent('download'), h.click('#sichern')]);
  const pfad = await d.path();
  await h.getByText('Testdaten zurücksetzen').click();
  await h.setInputFiles('input[type=file]', pfad);
  await h.getByRole('button', { name: 'Einspielen', exact: true }).click();
  await h.goto(u.url + '#einkauf');
  await h.locator('.einkauf').getByText('Backpapier').waitFor();
});

test('Startet ohne Empfang', async () => {
  await auf();
  await h.evaluate(() => navigator.serviceWorker.ready);
  await h.reload(); await h.waitForSelector('main');
  await h.context().setOffline(true);
  await h.reload();
  await h.getByText('Kein Internet').waitFor();
  assert.equal(await h.locator('.tag').count(), 7);
});

test('Nichts ragt bei 360 Pixeln aus dem Bild, keine Skriptfehler', async () => {
  h = await u.geraet({ width: 360, height: 700 });
  for (const s of ['woche', 'einkauf', 'rezepte', 'einstellungen']) {
    await h.goto(u.url + '#' + s); await h.waitForSelector('main');
    assert.ok(await h.evaluate(() => document.documentElement.scrollWidth <= innerWidth), s);
  }
  assert.deepEqual(u.fehler, []);
});
