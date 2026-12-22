// Gemeinsame Datenbank bei Firebase, auf möglichst wenige Zugriffe ausgelegt.
// Firestore zählt jedes gelesene und geschriebene Dokument. Darum:
//   einstellungen/aktuell   alles, was sich täglich ändert: Plan ab diesem Monat, Haken, eigene Artikel, Namen,
//                           Einstellungen und unter „stand“ eine Versionsnummer für jedes Dokument im Archiv.
//                           Nur dieses eine Dokument wird bei jedem Start gelesen und laufend beobachtet.
//   rezepte/sammel-1, -2 …  Archiv: bis zu 150 Rezepte je Dokument, Feldname = Rezept-ID
//   plan/2027-01            Archiv: vergangene Monate, Feldname = Tag
// Das Archiv liegt als Kopie auf dem Gerät und wird nur neu gelesen, wenn sich seine Versionsnummer ändert.
// Änderungen werden kurz gesammelt und zusammen geschrieben, immer nur die geänderten Felder.
import * as fb from '../vendor/firebase.js';
import { LOESCHEN, mischen } from './speicher-lokal.js';
import { iso, plusTage } from './logik.js';

const FORMAT = 3;
const JE_SAMMEL = 150;
const RUHE = 3000, HOECHSTENS = 10000; // So lange werden Änderungen gesammelt.
const PAUSE = 60000; // So lange im Hintergrund, bis die Beobachtung endet.
const NACHZUEGLER_BIS = '2027-02-01';
const KOPIE = 'essensplan-kopie-', OFFEN = 'essensplan-offen-', GEPRUEFT = 'essensplan-geprueft';
const SAMMLUNGEN = ['rezepte', 'plan', 'haken', 'eigene', 'einstellungen', 'personen'];
const NEBENBEI = ['personen', 'haken', 'eigene'];
const AKTUELL = 'einstellungen/aktuell';
const istSammel = id => id.startsWith('sammel-');
const istMonat = id => id.length === 7;
const objekt = x => x && typeof x === 'object' && !Array.isArray(x);
const heute = () => iso(new Date());
const pfadVon = name => (istSammel(name) ? 'rezepte/' : 'plan/') + name;

const merker = {
  lies(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  setze(k, w) { try { localStorage.setItem(k, JSON.stringify(w)); } catch { /* dann wird eben neu gelesen */ } },
  weg(k) { try { localStorage.removeItem(k); } catch { /* kein Speicher erlaubt */ } },
  alle(anfang) { try { return Object.keys(localStorage).filter(k => k.startsWith(anfang)); } catch { return []; } },
};

export function gleich(a, b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) return false;
  const k = Object.keys(a);
  return k.length === Object.keys(b).length && k.every(x => x in b && gleich(a[x], b[x]));
}
const hole = (o, weg) => weg.reduce((x, k) => (objekt(x) ? x[k] : undefined), o);
function lege(o, weg, wert) {
  for (const k of weg.slice(0, -1)) o = o[k] = objekt(o[k]) ? o[k] : {};
  if (wert === LOESCHEN) delete o[weg.at(-1)]; else o[weg.at(-1)] = wert;
}

// Übersetzt Änderungen der App in Felder je Dokument: Map(Dokument → [{ weg, wert }]).
// Spätere Änderungen am selben Feld ersetzen frühere, so bleibt je Dokument ein einziger Schreibvorgang.
export function buendeln(ops, wohin) {
  const ziele = new Map();
  for (const { c, id, d } of ops) {
    const [dok, feld] = wohin(c, id);
    if (!ziele.has(dok)) ziele.set(dok, []);
    const setze = (weg, wert) => {
      const liste = ziele.get(dok), passt = (kurz, lang) => kurz.length <= lang.length && kurz.every((k, i) => k === lang[i]);
      const ueber = liste.find(f => f.weg.length < weg.length && passt(f.weg, weg));
      if (ueber) {
        ueber.wert = objekt(ueber.wert) ? structuredClone(ueber.wert) : {};
        lege(ueber.wert, weg.slice(ueber.weg.length), wert);
      } else ziele.set(dok, [...liste.filter(f => !passt(weg, f.weg)), { weg, wert }]);
    };
    const zerlege = (weg, wert) => {
      if (objekt(wert) && Object.keys(wert).length) for (const [k, w] of Object.entries(wert)) zerlege([...weg, k], w);
      else setze(weg, wert);
    };
    if (d === null) setze(feld, LOESCHEN);
    else if (c === 'haken') setze(feld, d);
    else zerlege(feld, d);
  }
  return ziele;
}

// Wendet Änderungen auf den Stand an, den die App anzeigt.
function anwenden(stand, ops) {
  const e = { ...stand };
  for (const { c, id, d } of ops) {
    e[c] = { ...e[c] };
    if (d === null) delete e[c][id];
    else e[c][id] = mischen(c === 'haken' ? {} : e[c][id] || {}, d);
  }
  return e;
}

const verpackt = ops => JSON.parse(JSON.stringify(ops, (k, w) => (w === LOESCHEN ? '\u0000weg' : w)));
const entpackt = x => (x === '\u0000weg' ? LOESCHEN : Array.isArray(x) ? x.map(entpackt) : objekt(x) ? Object.fromEntries(Object.entries(x).map(([k, w]) => [k, entpackt(w)])) : x);

export function firebaseSpeicher(config, { emulator = false, fehler }) {
  const app = fb.initializeApp(config);
  const auth = fb.getAuth(app);
  const db = fb.initializeFirestore(app, { localCache: fb.persistentLocalCache({ tabManager: fb.persistentMultipleTabManager() }) });
  const zaehler = { gelesen: 0, geschrieben: 0 };
  if (emulator) {
    fb.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
    fb.connectFirestoreEmulator(db, '127.0.0.1', 8088);
    window.testAnmeldung = email => fb.signInWithCredential(auth,
      fb.GoogleAuthProvider.credential(JSON.stringify({ sub: email, email, email_verified: true, name: email.split('@')[0] })));
    window.zugriffe = zaehler;
  }
  const doc = pfad => fb.doc(db, pfad);
  const tab = OFFEN + Math.random().toString(36).slice(2);

  let melden, konto = null, abo = null, umzug = null;
  let aktuell = null;                // letzter Stand von einstellungen/aktuell
  let teile = {};                    // Archiv: Name → { v: Version, d: Inhalt }
  const unterwegs = new Set();       // Archiv-Dokumente, die gerade gelesen werden
  let warten = [], uebergeben = [];  // gesammelte und gerade abgeschickte Änderungen
  let uhr = null, seit = 0, pause = null;

  const version = s => (s ? `${s.v}:${s.t}` : '');
  const abJahr = () => plusTage(heute(), -365).slice(0, 7);
  const gebraucht = () => Object.keys(aktuell?.stand || {}).filter(n => istSammel(n) || n >= abJahr());
  const teil = name => (teile[name] ||= merker.lies(KOPIE + name) || undefined);

  function ansicht() {
    const e = { rezepte: {}, plan: {} };
    for (const n of gebraucht()) if (teil(n)) Object.assign(istSammel(n) ? e.rezepte : e.plan, teil(n).d);
    for (const [t, m] of Object.entries(aktuell.plan || {})) e.plan[t] = { ...e.plan[t], ...m };
    for (const c of NEBENBEI) e[c] = aktuell[c] || {};
    e.einstellungen = { allgemein: aktuell.allgemein || {} };
    return anwenden(e, [...uebergeben, ...warten]);
  }
  function zeige() {
    if (!aktuell) return;
    melden({ ...ansicht(), zugang: true, bereit: aktuell.format === FORMAT && gebraucht().every(n => !istSammel(n) || teil(n)) });
  }

  // ---- Lesen ----
  function beobachten() {
    if (abo || !konto) return;
    let vomServer = null;
    abo = fb.onSnapshot(doc(AKTUELL), { includeMetadataChanges: true }, snap => {
      const { fromCache, hasPendingWrites } = snap.metadata;
      // Fehlt das Dokument nur in der lokalen Kopie, heißt das „noch nicht geladen“.
      if (!snap.exists() && fromCache) return;
      const neu = snap.data() || {};
      if (!fromCache && !hasPendingWrites && !gleich(neu, vomServer)) { zaehler.gelesen++; vomServer = neu; }
      aktuell = neu;
      if (hasPendingWrites) uebergeben = [];
      zeige();
      if (!fromCache && !hasPendingWrites) pflegen();
    }, e => {
      abo = null;
      if (e.code === 'permission-denied') melden({ zugang: false }); else fehler(e);
    });
  }
  function beobachtenEnde() { abo?.(); abo = null; }

  function pflegen() {
    if (aktuell.format !== FORMAT) return starteUmzug();
    for (const n of gebraucht()) if (version(aktuell.stand[n]) !== teil(n)?.v) nachladen(n);
    if (Object.keys(aktuell.plan || {}).some(t => t.slice(0, 7) < heute().slice(0, 7))) starte(archivieren);
    if (!ansicht().personen[konto.uid]) schreiben([{ c: 'personen', id: konto.uid, d: { name: (konto.displayName || konto.email).split(/[ @]/)[0] } }]);
    if (warten.length && !uhr) abschicken();
    nachzuegler();
  }
  async function nachladen(name) {
    // Ein anderer Tab auf diesem Gerät hat die neue Fassung vielleicht schon geholt.
    const soll = version(aktuell.stand[name]), kopie = merker.lies(KOPIE + name);
    if (kopie?.v === soll) { teile[name] = kopie; return zeige(); }
    if (unterwegs.has(name)) return;
    unterwegs.add(name);
    const vorher = teile[name];
    try {
      const snap = await fb.getDocFromServer(doc(pfadVon(name)));
      zaehler.gelesen++;
      // Wurde inzwischen selbst etwas geändert, passt die Versionsnummer nicht mehr: beim nächsten Stand erneut.
      if (teile[name] === vorher) {
        teile[name] = { v: soll, d: snap.data() || {} };
        merker.setze(KOPIE + name, teile[name]);
      }
      zeige();
    } catch (e) {
      if (e.code !== 'unavailable') fehler(e);
    } finally { unterwegs.delete(name); }
    if (aktuell?.stand && navigator.onLine && version(aktuell.stand[name]) !== soll) nachladen(name);
  }

  // ---- Schreiben ----
  const sammelVon = id => {
    const namen = Object.keys(aktuell.stand || {}).filter(istSammel);
    const da = namen.find(n => id in (teil(n)?.d || {}));
    if (da) return da;
    for (let n = 1; ; n++) if (Object.keys(teil(`sammel-${n}`)?.d || {}).length + (neueIn[`sammel-${n}`] || 0) < JE_SAMMEL) return `sammel-${n}`;
  };
  let neueIn = {};
  function wohin(gemerkt = {}) {
    neueIn = {};
    return (c, id) => {
      if (c === 'rezepte') {
        if (!gemerkt[id]) { gemerkt[id] = sammelVon(id); if (!(id in (teil(gemerkt[id])?.d || {}))) neueIn[gemerkt[id]] = (neueIn[gemerkt[id]] || 0) + 1; }
        return [gemerkt[id], [id]];
      }
      if (c === 'plan') return id.slice(0, 7) >= heute().slice(0, 7) || aktuell.plan?.[id] ? [AKTUELL, ['plan', id]] : [id.slice(0, 7), [id]];
      return [AKTUELL, c === 'einstellungen' ? [id] : [c, id]];
    };
  }
  // Schreibt die Felder und zählt die Versionsnummer jedes geänderten Archiv-Dokuments hoch.
  function setzen(ziel, ziele, marke) {
    const kopf = [...ziele.get(AKTUELL) || []];
    const schreibe = (pfad, felder) => {
      const daten = {};
      for (const { weg, wert } of felder) lege(daten, weg, wert === LOESCHEN ? fb.deleteField() : wert);
      ziel.set(doc(pfad), daten, { mergeFields: felder.map(f => new fb.FieldPath(...f.weg)) });
      zaehler.geschrieben++;
    };
    for (const [name, felder] of ziele) {
      if (name === AKTUELL) continue;
      if (felder.length) schreibe(pfadVon(name), felder);
      kopf.push({ weg: ['stand', name, 'v'], wert: fb.increment(1) }, { weg: ['stand', name, 't'], wert: marke });
    }
    if (kopf.length) schreibe(AKTUELL, kopf);
  }

  function schreiben(ops) {
    warten.push(...ops);
    zeige();
    seit ||= Date.now();
    clearTimeout(uhr);
    uhr = setTimeout(abschicken, Math.max(0, Math.min(RUHE, seit + HOECHSTENS - Date.now())));
  }
  function abschicken() {
    clearTimeout(uhr); uhr = null; seit = 0;
    if (!warten.length || aktuell?.format !== FORMAT) return;
    // Abgelaufene Haken fallen beim ohnehin nötigen Schreiben gleich mit weg.
    const gestern = plusTage(heute(), -1), dabei = new Set(warten.filter(o => o.c === 'haken').map(o => o.id));
    const vorbei = Object.entries(aktuell.haken || {}).filter(([id, h]) => !dabei.has(id) && Object.keys(h.fuer || {}).every(s => s.slice(0, 10) < gestern));
    const ziele = buendeln(warten, wohin());
    // Was am Ende so ist wie vorher (abgehakt und gleich zurückgenommen), kostet keinen Zugriff.
    for (const [name, felder] of ziele) {
      const alt = name === AKTUELL ? aktuell : teil(name)?.d || {};
      const neu = felder.filter(({ weg, wert }) => (wert === LOESCHEN ? hole(alt, weg) !== undefined : !gleich(hole(alt, weg), wert)));
      if (neu.length) ziele.set(name, neu); else ziele.delete(name);
    }
    uebergeben = [...uebergeben, ...warten]; warten = [];
    if (!ziele.size) { uebergeben = []; return zeige(); }
    ziele.set(AKTUELL, [...ziele.get(AKTUELL) || [], ...vorbei.map(([id]) => ({ weg: ['haken', id], wert: LOESCHEN }))]);
    const marke = Math.random().toString(36).slice(2, 8), stapel = fb.writeBatch(db);
    setzen(stapel, ziele, marke);
    for (const [name, felder] of ziele) {
      if (name === AKTUELL) continue;
      const d = structuredClone(teil(name)?.d || {}), v = Number((teil(name)?.v || '0').split(':')[0]) + 1;
      for (const { weg, wert } of felder) lege(d, weg, wert);
      teile[name] = { v: `${v}:${marke}`, d };
      merker.setze(KOPIE + name, teile[name]);
    }
    // Ohne Empfang erst später bestätigt, darum kein await.
    stapel.commit().then(() => { uebergeben = []; }).catch(e => { uebergeben = []; fehler(e); });
  }

  // Wird die App geschlossen, bevor die Änderungen sicher abgelegt sind, holt der nächste Start sie nach.
  function weggelegt() {
    clearTimeout(pause);
    if (warten.length) merker.setze(tab, verpackt(warten));
    abschicken();
    pause = setTimeout(() => { merker.weg(tab); beobachtenEnde(); }, PAUSE);
  }
  function wiederDa() {
    clearTimeout(pause);
    merker.weg(tab);
    beobachten();
  }
  document.addEventListener('visibilitychange', () => (document.hidden ? weggelegt() : wiederDa()));
  addEventListener('pagehide', () => { if (warten.length) { merker.setze(tab, verpackt(warten)); abschicken(); } });
  addEventListener('online', () => { if (abo && aktuell?.format === FORMAT) pflegen(); });

  // ---- Umräumen ----
  const starte = f => { umzug ||= f().catch(e => { if (e.code !== 'unavailable') fehler(e); }).finally(() => { umzug = null; }); };
  const starteUmzug = () => starte(umziehen);

  // Einmal im Monat: vergangene Monate aus dem täglichen Dokument ins Archiv legen.
  async function archivieren() {
    const monat = heute().slice(0, 7);
    await fb.runTransaction(db, async t => {
      const plan = (await t.get(doc(AKTUELL))).data()?.plan || {};
      zaehler.gelesen++;
      const alt = Object.entries(plan).filter(([tag]) => tag.slice(0, 7) < monat);
      if (!alt.length) return;
      const ziele = buendeln(alt.map(([id, d]) => ({ c: 'plan', id, d })), (c, id) => [id.slice(0, 7), [id]]);
      ziele.set(AKTUELL, alt.map(([tag]) => ({ weg: ['plan', tag], wert: LOESCHEN })));
      setzen(t, ziele, 'archiv');
    });
  }

  // Übernimmt Daten der beiden früheren Fassungen (ein Dokument je Eintrag, dann Monats- und Sammeldokumente).
  // Neues schreiben und Altes löschen geschieht in einem Schritt: entweder ganz oder gar nicht.
  async function umziehen() {
    const refs = [];
    for (const c of SAMMLUNGEN) {
      const docs = (await fb.getDocsFromServer(fb.collection(db, c))).docs;
      zaehler.gelesen += Math.max(1, docs.length);
      for (const d of docs) if (d.ref.path !== AKTUELL) refs.push({ c, id: d.id, ref: d.ref });
    }
    if (refs.length > 450) throw new Error('Zu viele alte Dokumente für den Umzug');
    const monat = heute().slice(0, 7);
    await fb.runTransaction(db, async t => {
      // Noch einmal nachsehen: Was das andere Gerät schon umgezogen hat, ist nicht mehr da.
      const jetzt = await Promise.all(refs.map(r => t.get(r.ref)));
      const alt = refs.map((r, i) => ({ ...r, d: jetzt[i].data() })).filter(r => r.d);
      const ops = [], weg = [], bleibt = {}, sammel = {};
      const eintraege = (c, d) => { for (const [id, x] of Object.entries(d)) ops.push({ c, id, d: x }); };
      for (const { c, id, d, ref } of alt) {
        if (c === 'rezepte' && istSammel(id)) { bleibt[id] = []; sammel[id] = Object.keys(d); continue; }
        if (c === 'plan' && istMonat(id) && id < monat) { bleibt[id] = []; continue; }
        weg.push(ref);
        if (c === 'plan' && istMonat(id)) eintraege('plan', d);
        else if (c === 'einstellungen' && NEBENBEI.includes(id)) eintraege(id, d);
        else if (c === 'einstellungen') { const { format, ...rest } = d; if (Object.keys(rest).length) ops.push({ c, id, d: rest }); }
        else ops.push({ c, id, d });
      }
      const platz = id => {
        const da = Object.keys(sammel).find(n => sammel[n].includes(id));
        if (da) return da;
        for (let n = 1; ; n++) if ((sammel[`sammel-${n}`] ||= []).length < JE_SAMMEL) { sammel[`sammel-${n}`].push(id); return `sammel-${n}`; }
      };
      const ziele = buendeln(ops, (c, id) => c === 'rezepte' ? [platz(id), [id]]
        : c === 'plan' ? (id.slice(0, 7) < monat ? [id.slice(0, 7), [id]] : [AKTUELL, ['plan', id]])
          : [AKTUELL, c === 'einstellungen' ? [id] : [c, id]]);
      for (const n of Object.keys(bleibt)) if (!ziele.has(n)) ziele.set(n, []);
      ziele.set(AKTUELL, [...ziele.get(AKTUELL) || [], { weg: ['format'], wert: FORMAT }]);
      setzen(t, ziele, 'umzug');
      for (const r of weg) t.delete(r);
    });
  }

  // Ein noch offenes Fenster der zweiten Fassung legt „einstellungen/allgemein“ wieder an.
  // Daran ist einmal am Tag mit einem Zugriff zu erkennen, ob dort noch etwas zu holen ist.
  async function nachzuegler() {
    const tag = heute();
    if (tag >= NACHZUEGLER_BIS || merker.lies(GEPRUEFT) === tag) return;
    merker.setze(GEPRUEFT, tag);
    try {
      zaehler.gelesen++;
      if ((await fb.getDocFromServer(doc('einstellungen/allgemein'))).exists()) starteUmzug();
    } catch { merker.weg(GEPRUEFT); }
  }

  function zuruecksetzen() {
    beobachtenEnde();
    aktuell = null; teile = {}; warten = []; uebergeben = [];
  }

  return {
    art: 'firebase',
    start(f) {
      melden = f;
      fb.onAuthStateChanged(auth, user => {
        zuruecksetzen();
        konto = user;
        f({ konto: user && { uid: user.uid, name: user.displayName, email: user.email }, zugang: null, bereit: false, ...Object.fromEntries(SAMMLUNGEN.map(c => [c, {}])) });
        if (!user) return;
        const offen = merker.alle(OFFEN).flatMap(k => { const o = merker.lies(k) || []; merker.weg(k); return o; });
        if (offen.length) schreiben(entpackt(offen));
        beobachten();
      });
    },
    schreiben,
    anmelden: () => fb.signInWithPopup(auth, new fb.GoogleAuthProvider()),
    async abmelden() {
      abschicken();
      await Promise.race([fb.waitForPendingWrites(db).catch(() => {}), new Promise(r => setTimeout(r, 3000))]);
      zuruecksetzen();
      await fb.signOut(auth);
      // Keine Familiendaten auf einem Gerät zurücklassen, das abgemeldet ist.
      for (const k of [...merker.alle(KOPIE), ...merker.alle(OFFEN), GEPRUEFT]) merker.weg(k);
      try { await fb.terminate(db); await fb.clearIndexedDbPersistence(db); } catch { /* anderer Tab offen */ }
      location.reload();
    },
  };
}
