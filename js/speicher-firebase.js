// Gemeinsame Datenbank bei Firebase. Änderungen erscheinen sofort auf allen Geräten;
// ohne Empfang arbeitet die App mit der lokalen Kopie weiter und gleicht später ab.
import * as fb from '../vendor/firebase.js';
import { LOESCHEN } from './speicher-lokal.js';
import { iso, plusTage } from './logik.js';

// Firestore zählt jedes gelesene Dokument. Darum liegt vieles gebündelt in wenigen Dokumenten:
//   rezepte/sammel-1, -2 …       bis zu 150 Rezepte je Dokument, Feldname = Rezept-ID
//   plan/2027-01                 ein Monat je Dokument, Feldname = Tag
//   einstellungen/allgemein, /personen, /haken, /eigene
// Geschrieben wird immer nur das geänderte Feld, damit sich zwei Geräte nicht überschreiben.
const FORMAT = 2;
const JE_SAMMEL = 150;
const SAMMLUNGEN = ['rezepte', 'plan', 'haken', 'eigene', 'einstellungen', 'personen'];
const NEBENBEI = ['personen', 'haken', 'eigene'];
const istSammel = id => id.startsWith('sammel-');
const istMonat = id => id.length === 7;
const objekt = x => x && typeof x === 'object' && !Array.isArray(x);

// Übersetzt Änderungen der App in je einen Schreibvorgang pro Dokument.
export function buendeln(ops, sammelVon) {
  const ziele = new Map();
  for (const { c, id, d } of ops) {
    const [pfad, feld] = c === 'rezepte' ? [`rezepte/${sammelVon(id)}`, [id]] : c === 'plan' ? [`plan/${id.slice(0, 7)}`, [id]]
      : NEBENBEI.includes(c) ? [`einstellungen/${c}`, [id]] : [`einstellungen/${id}`, []];
    const z = ziele.get(pfad) || { daten: {}, felder: [] };
    ziele.set(pfad, z);
    const setze = (weg, wert) => {
      let o = z.daten;
      for (const k of weg.slice(0, -1)) o = o[k] ||= {};
      o[weg.at(-1)] = wert;
      z.felder.push(weg);
    };
    const mischen = (weg, wert) => {
      if (objekt(wert) && Object.keys(wert).length) for (const [k, w] of Object.entries(wert)) mischen([...weg, k], w);
      else setze(weg, wert);
    };
    if (d === null) setze(feld, LOESCHEN);
    else if (c === 'haken') setze(feld, d);
    else mischen(feld, d);
  }
  return ziele;
}
const mitLoeschen = d => Object.fromEntries(Object.entries(d).map(([k, w]) => [k, w === LOESCHEN ? fb.deleteField() : objekt(w) ? mitLoeschen(w) : w]));

export function firebaseSpeicher(config, { emulator = false, fehler }) {
  const app = fb.initializeApp(config);
  const auth = fb.getAuth(app);
  const db = fb.initializeFirestore(app, { localCache: fb.persistentLocalCache({ tabManager: fb.persistentMultipleTabManager() }) });
  if (emulator) {
    fb.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
    fb.connectFirestoreEmulator(db, '127.0.0.1', 8088);
    window.testAnmeldung = email => fb.signInWithCredential(auth,
      fb.GoogleAuthProvider.credential(JSON.stringify({ sub: email, email, email_verified: true, name: email.split('@')[0] })));
  }
  let abos = [], melden;
  const abmelden = () => { abos.forEach(a => a()); abos = []; };

  let sammel = {}, stand = {};
  const sammelVon = id => {
    for (const [name, r] of Object.entries(sammel)) if (id in r) return name;
    for (let n = 1; ; n++) if (Object.keys(sammel[`sammel-${n}`] || {}).length < JE_SAMMEL) return `sammel-${n}`;
  };
  const setzen = (ziel, ops, vonWo = sammelVon) => {
    for (const [pfad, { daten, felder }] of buendeln(ops, vonWo)) {
      ziel.set(fb.doc(db, pfad), mitLoeschen(daten), { mergeFields: felder.map(f => new fb.FieldPath(...f)) });
    }
  };

  function verbinden(user) {
    sammel = {}; stand = {};
    let umzug = null, rezepteDa = false, format = 0;
    const ruf = d => melden({ ...d, bereit: format === FORMAT && rezepteDa });
    const hoere = (quelle, f) => abos.push(fb.onSnapshot(quelle, { includeMetadataChanges: true }, snap => {
      // Eine leere Antwort aus der lokalen Kopie heißt beim ersten Start nur „noch nicht geladen“.
      if (snap.metadata.fromCache && !snap.size) return;
      f(Object.fromEntries(snap.docs.map(d => [d.id, d.data()])), snap.metadata.fromCache);
    }, e => {
      if (e.code === 'permission-denied') { abmelden(); melden({ zugang: false }); } else fehler(e);
    }));

    const starteUmzug = () => { umzug ||= umziehen().catch(fehler).finally(() => { umzug = null; }); };
    // Ein noch offenes altes Fenster kann nach dem Umzug alte Dokumente anlegen. Auch die ziehen dann um.
    const nachzuegler = (d, ausKopie, neu) => { if (!ausKopie && format === FORMAT && Object.keys(d).some(id => !neu(id))) starteUmzug(); };

    hoere(fb.collection(db, 'einstellungen'), (d, ausKopie) => {
      format = d.allgemein?.format || 0;
      stand = { personen: d.personen || {}, haken: d.haken || {}, eigene: d.eigene || {} };
      ruf({ ...stand, einstellungen: d.allgemein ? { allgemein: d.allgemein } : {}, zugang: true });
      if (ausKopie) return;
      if (format !== FORMAT) starteUmzug();
      else if (!stand.personen[user.uid]) schreiben([{ c: 'personen', id: user.uid, d: { name: (user.displayName || user.email).split(/[ @]/)[0] } }]);
    });
    hoere(fb.collection(db, 'rezepte'), (d, ausKopie) => {
      sammel = Object.fromEntries(Object.entries(d).filter(([id]) => istSammel(id)));
      rezepteDa = true;
      ruf({ rezepte: Object.assign({}, ...Object.values(sammel)), zugang: true });
      nachzuegler(d, ausKopie, istSammel);
    });
    // Der Verlauf eines Jahres genügt für „zuletzt gekocht“.
    const abMonat = plusTage(iso(new Date()), -365).slice(0, 7);
    hoere(fb.query(fb.collection(db, 'plan'), fb.where(fb.documentId(), '>=', abMonat)), (d, ausKopie) => {
      ruf({ plan: Object.assign({}, ...Object.entries(d).filter(([id]) => istMonat(id)).map(([, m]) => m)), zugang: true });
      nachzuegler(d, ausKopie, istMonat);
    });
  }

  // Einmaliger Umzug aus der ersten Fassung, in der jedes Rezept und jeder Tag ein eigenes Dokument war.
  // Neue Dokumente schreiben und alte löschen geschieht in einem Schritt: entweder ganz oder gar nicht.
  async function umziehen() {
    const alt = [];
    for (const c of ['rezepte', 'plan', ...NEBENBEI]) {
      for (const d of (await fb.getDocsFromServer(fb.collection(db, c))).docs) {
        if (!istSammel(d.id) && !istMonat(d.id)) alt.push({ c, id: d.id, d: d.data(), ref: d.ref });
      }
    }
    // Mehr passt nicht in einen Schritt. So viele Dokumente kann die erste Fassung nicht angelegt haben.
    if (alt.length > 450) throw new Error('Zu viele alte Dokumente für den Umzug');
    const nr = new Map(alt.filter(a => a.c === 'rezepte').map((a, i) => [a.id, `sammel-${1 + Math.floor(i / JE_SAMMEL)}`]));
    const wohin = id => Object.keys(sammel).find(n => id in sammel[n]) || nr.get(id);
    await fb.runTransaction(db, async t => {
      // Noch einmal nachsehen: Was das andere Gerät schon umgezogen hat, ist nicht mehr da.
      const jetzt = await Promise.all(alt.map(a => t.get(a.ref)));
      const offen = alt.map((a, i) => ({ ...a, d: jetzt[i].data() })).filter(a => a.d);
      setzen(t, offen, wohin);
      t.set(fb.doc(db, 'einstellungen/allgemein'), { format: FORMAT }, { merge: true });
      for (const a of offen) t.delete(a.ref);
    });
  }

  // Beim Schreiben am Einkauf fallen Haken weg, deren Essen alle vorbei sind. So bleibt das Dokument klein.
  function mitAufraeumen(ops) {
    if (!ops.some(o => o.c === 'haken')) return ops;
    const gestern = plusTage(iso(new Date()), -1), dabei = new Set(ops.filter(o => o.c === 'haken').map(o => o.id));
    const vorbei = Object.entries(stand.haken || {}).filter(([id, h]) => !dabei.has(id) && Object.keys(h.fuer || {}).every(s => s.slice(0, 10) < gestern));
    return [...ops, ...vorbei.map(([id]) => ({ c: 'haken', id, d: null }))];
  }

  function schreiben(ops) {
    const stapel = fb.writeBatch(db);
    setzen(stapel, mitAufraeumen(ops));
    stapel.commit().catch(fehler); // Ohne Empfang erst später bestätigt, darum kein await.
  }

  return {
    art: 'firebase',
    start(f) {
      melden = f;
      fb.onAuthStateChanged(auth, user => {
        abmelden();
        f({ konto: user && { uid: user.uid, name: user.displayName, email: user.email }, zugang: null, bereit: false, ...Object.fromEntries(SAMMLUNGEN.map(c => [c, {}])) });
        if (user) verbinden(user);
      });
    },
    schreiben,
    anmelden: () => fb.signInWithPopup(auth, new fb.GoogleAuthProvider()),
    async abmelden() {
      abmelden();
      await fb.signOut(auth);
      // Keine Familiendaten auf einem Gerät zurücklassen, das abgemeldet ist.
      try { await fb.terminate(db); await fb.clearIndexedDbPersistence(db); } catch { /* anderer Tab offen */ }
      location.reload();
    },
  };
}
