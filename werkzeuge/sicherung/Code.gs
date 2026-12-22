// Nächtliche Sicherung des Essensplans nach Google Drive.
// Läuft als Google Apps Script (script.google.com) im Konto des Datenbank-Besitzers, ohne Schlüssel oder Passwort.
// Einmal „einrichten“ ausführen. Danach sichert Google jede Nacht, aber nur, wenn sich etwas geändert hat.
// Die Dateien lassen sich in der App unter Einstellungen → „Sicherung einspielen“ wieder laden.
const PROJEKT = 'familien-essensplan-63732';
const ORDNER = 'Familien-Essensplan Sicherungen';
const BEHALTEN = 30; // so viele neueste Dateien, dazu die erste jedes Monats

const DOKUMENTE = `https://firestore.googleapis.com/v1/projects/${PROJEKT}/databases/(default)/documents/`;
const DATEIEN = 'https://www.googleapis.com/drive/v3/files';

function einrichten() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'sichern').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('sichern').timeBased().everyDays(1).atHour(3).create();
  sichern();
}

function sichern() {
  const merker = PropertiesService.getScriptProperties();
  // Dieses eine Dokument ändert sich bei jeder Änderung mit. Ist es gleich geblieben, genügt ein Lesezugriff.
  const kopf = firestore('einstellungen/aktuell');
  if (merker.getProperty('stand') === kopf.updateTime) return console.log('Seit der letzten Sicherung nichts geändert.');

  const aktuell = lesbar({ mapValue: kopf });
  const rezepte = Object.assign({}, ...sammlung('rezepte'));
  const plan = Object.assign({}, ...sammlung('plan'));
  for (const [tag, essen] of Object.entries(aktuell.plan || {})) plan[tag] = { ...plan[tag], ...essen };
  // Lieber mit Fehler abbrechen (Google schickt dann eine Mail) als eine leere Sicherung anlegen.
  if (aktuell.format !== 3 || !Object.keys(rezepte).length) throw new Error('Unerwarteter Aufbau der Datenbank, nichts gesichert.');

  const jetzt = new Date(), tag = Utilities.formatDate(jetzt, 'Europe/Berlin', 'yyyy-MM-dd');
  const inhalt = JSON.stringify({
    app: 'familien-essensplan', version: 1, erstellt: jetzt.toISOString(), rezepte, plan,
    haken: aktuell.haken || {}, eigene: aktuell.eigene || {}, personen: aktuell.personen || {},
    einstellungen: { allgemein: aktuell.allgemein || {} },
  }, null, 1);
  const ordner = ordnerId(merker);
  ablegen(`essensplan-sicherung-${tag}.json`, inhalt, ordner);
  merker.setProperty('stand', kopf.updateTime);
  aufraeumen(ordner);
  console.log(`Gesichert: ${Object.keys(rezepte).length} Rezepte, ${Object.keys(plan).length} Tage.`);
}

function anfrage(url, optionen = {}) {
  const a = UrlFetchApp.fetch(url, { muteHttpExceptions: true, ...optionen, headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken(), ...optionen.headers } });
  if (a.getResponseCode() >= 300) throw new Error(`${a.getResponseCode()} bei ${url.split('?')[0]}: ${a.getContentText().slice(0, 500)}`);
  return a.getContentText() ? JSON.parse(a.getContentText()) : {};
}
const firestore = pfad => anfrage(DOKUMENTE + pfad, { headers: { 'x-goog-user-project': PROJEKT } });

function sammlung(name) {
  const alle = [];
  let seite = '';
  do {
    const a = firestore(`${name}?pageSize=300${seite && '&pageToken=' + encodeURIComponent(seite)}`);
    for (const d of a.documents || []) alle.push(lesbar({ mapValue: d }));
    seite = a.nextPageToken;
  } while (seite);
  return alle;
}

// Übersetzt die Schreibweise der Firestore-Schnittstelle in gewöhnliche Werte.
function lesbar(w) {
  if ('mapValue' in w) return Object.fromEntries(Object.entries(w.mapValue.fields || {}).map(([k, x]) => [k, lesbar(x)]));
  if ('arrayValue' in w) return (w.arrayValue.values || []).map(lesbar);
  if ('integerValue' in w) return Number(w.integerValue);
  return Object.values(w)[0];
}

function ordnerId(merker) {
  const id = merker.getProperty('ordner');
  if (id) {
    const o = anfrage(`${DATEIEN}/${id}?fields=trashed`);
    if (!o.trashed) return id;
  }
  const neu = anfrage(DATEIEN, { method: 'post', contentType: 'application/json', payload: JSON.stringify({ name: ORDNER, mimeType: 'application/vnd.google-apps.folder' }) });
  merker.setProperty('ordner', neu.id);
  return neu.id;
}

const dateienIn = ordner => anfrage(`${DATEIEN}?pageSize=1000&orderBy=name&fields=files(id,name)&q=${encodeURIComponent(`'${ordner}' in parents and trashed=false and name contains 'essensplan-sicherung-'`)}`).files;

function ablegen(name, inhalt, ordner) {
  const da = dateienIn(ordner).find(d => d.name === name);
  const id = da ? da.id : anfrage(DATEIEN, { method: 'post', contentType: 'application/json', payload: JSON.stringify({ name, parents: [ordner], mimeType: 'application/json' }) }).id;
  anfrage(`https://www.googleapis.com/upload/drive/v3/files/${id}?uploadType=media`, { method: 'patch', contentType: 'application/json', payload: inhalt });
}

// Ältere Dateien wandern in den Papierkorb, die erste jedes Monats bleibt.
function aufraeumen(ordner) {
  const dateien = dateienIn(ordner), monate = new Set();
  dateien.forEach((d, i) => {
    const monat = d.name.slice(21, 28), erste = !monate.has(monat);
    monate.add(monat);
    if (!erste && i < dateien.length - BEHALTEN) anfrage(`${DATEIEN}/${d.id}`, { method: 'patch', contentType: 'application/json', payload: '{"trashed":true}' });
  });
}
