// Gemeinsame Datenbank bei Firebase. Änderungen erscheinen sofort auf allen Geräten;
// ohne Empfang arbeitet die App mit der lokalen Kopie weiter und gleicht später ab.
import * as fb from '../vendor/firebase.js';
import { LOESCHEN } from './speicher-lokal.js';
import { iso, plusTage } from './logik.js';

const SAMMLUNGEN = ['rezepte', 'plan', 'haken', 'eigene', 'einstellungen', 'personen'];
const objekt = x => x && typeof x === 'object' && !Array.isArray(x);
const uebersetzen = d => Object.fromEntries(Object.entries(d).map(([k, w]) =>
  [k, w === LOESCHEN ? fb.deleteField() : objekt(w) && Object.keys(w).length ? uebersetzen(w) : w]));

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

  function verbinden(user) {
    const da = new Set(), stand = {};
    // Der Verlauf eines Jahres genügt für „zuletzt gekocht“.
    const ab = plusTage(iso(new Date()), -365);
    for (const c of SAMMLUNGEN) {
      const quelle = c === 'plan' ? fb.query(fb.collection(db, c), fb.where(fb.documentId(), '>=', ab)) : fb.collection(db, c);
      abos.push(fb.onSnapshot(quelle, { includeMetadataChanges: true }, snap => {
        stand[c] = Object.fromEntries(snap.docs.map(d => [d.id, d.data()]));
        // Eine leere Antwort aus der lokalen Kopie heißt beim ersten Start nur „noch nicht geladen“.
        const echt = !snap.metadata.fromCache || snap.size > 0;
        if (echt) da.add(c);
        melden({ [c]: stand[c], ['wartet_' + c]: snap.metadata.hasPendingWrites, ...(echt && { zugang: true }), bereit: da.has('rezepte') });
        if (c === 'personen' && !snap.metadata.fromCache && !stand[c][user.uid]) {
          schreiben([{ c: 'personen', id: user.uid, d: { name: (user.displayName || user.email).split(/[ @]/)[0] } }]);
        }
      }, e => {
        if (e.code === 'permission-denied') { abmelden(); melden({ zugang: false }); } else fehler(e);
      }));
    }
  }

  function schreiben(ops) {
    // Firestore erlaubt höchstens 500 Änderungen je Stapel.
    for (let i = 0; i < ops.length; i += 450) {
      const stapel = fb.writeBatch(db);
      for (const { c, id, d } of ops.slice(i, i + 450)) {
        const ziel = fb.doc(db, c, id);
        if (d === null) stapel.delete(ziel);
        else stapel.set(ziel, uebersetzen(d), { merge: c !== 'haken' });
      }
      stapel.commit().catch(fehler); // Ohne Empfang erst später bestätigt, darum kein await.
    }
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
