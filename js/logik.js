// Reine Rechenlogik ohne Oberfläche und ohne Datenbank. Getestet in tests/logik.test.mjs.

export const SLOTS = ['fruehstueck', 'mittag', 'abend'];
export const SLOT_NAMEN = { fruehstueck: 'Frühstück', mittag: 'Mittagessen', abend: 'Abendessen' };
export const KRITERIEN = ['aufwand', 'gesund', 'lecker'];
export const KRITERIEN_NAMEN = { aufwand: 'Wenig Aufwand', gesund: 'Gesund', lecker: 'Lecker' };
export const ABTEILUNGEN = ['Obst & Gemüse', 'Brot & Backwaren', 'Fleisch & Wurst', 'Fisch', 'Kühlregal & Eier',
  'Trockenwaren & Gläser', 'Tiefkühl', 'Getränke', 'Sonstiges'];
export const EINHEITEN = ['g', 'kg', 'ml', 'l', 'Stück', 'Dose', 'Glas', 'Bund', 'Päckchen', 'EL', 'TL', 'Prise', ''];
export const VORRAT = ['Salz', 'Pfeffer', 'Öl', 'Essig', 'Weizenmehl', 'Vollkornmehl', 'Zucker', 'Gemüsebrühe', 'Oregano',
  'Paprikapulver', 'Zimt', 'Lorbeerblätter', 'Tomatenmark', 'Butter', 'Marmelade', 'Trockenhefe', 'Zitronensaft', 'Sesammus', 'Senf', 'Honig', 'Currypulver, mild'];

/* ---------- Datum: immer Ortszeit, als Text JJJJ-MM-TT ---------- */
export const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const ausIso = s => { const [j, m, t] = s.split('-').map(Number); return new Date(j, m - 1, t, 12); };
export const plusTage = (s, n) => { const d = ausIso(s); d.setDate(d.getDate() + n); return iso(d); };
export const montagVon = s => plusTage(s, -((ausIso(s).getDay() + 6) % 7));
export const tageZwischen = (a, b) => Math.round((ausIso(b) - ausIso(a)) / 864e5);
export const slotId = (datum, slot) => `${datum}_${slot}`;
export const ausSlotId = id => ({ datum: id.slice(0, 10), slot: id.slice(11) });

export function vorWann(datum, heute) {
  if (!datum) return 'noch nie gekocht';
  const t = tageZwischen(datum, heute);
  if (t <= 0) return 'heute gekocht';
  if (t === 1) return 'gestern gekocht';
  if (t < 14) return `vor ${t} Tagen gekocht`;
  if (t < 60) return `vor ${Math.round(t / 7)} Wochen gekocht`;
  return `vor ${Math.round(t / 30.4)} Monaten gekocht`;
}

/* ---------- Zutaten ---------- */
const GLEICH = { karotte: 'Möhren', karotten: 'Möhren', möhre: 'Möhren', mohrrüben: 'Möhren', zwiebel: 'Zwiebeln', ei: 'Eier',
  apfel: 'Äpfel', banane: 'Bananen', gurke: 'Gurken', salatgurke: 'Gurken', tomate: 'Tomaten', kartoffel: 'Kartoffeln', paprikaschote: 'Paprika' };
export const zutatName = n => { const s = String(n || '').trim().replace(/\s+/g, ' '); return GLEICH[s.toLowerCase()] || s; };
const FAKTOR = { kg: ['g', 1000], l: ['ml', 1000], EL: ['ml', 15], TL: ['ml', 5] };

export function basis(menge, einheit) {
  if (menge == null || menge === '' || !Number.isFinite(+menge)) return { menge: 1, einheit: '' };
  if (!einheit) return { menge: +menge, einheit: 'Stück' };
  const f = FAKTOR[einheit];
  return f ? { menge: menge * f[1], einheit: f[0] } : { menge: +menge, einheit };
}

const zahl = (n, stellen) => n.toLocaleString('de-DE', { maximumFractionDigits: stellen });
export function mengeText(menge, einheit) {
  if (menge == null || menge === '') return '';
  if (einheit === 'g' && menge >= 1000) return `${zahl(menge / 1000, 2)} kg`;
  if (einheit === 'ml' && menge >= 1000) return `${zahl(menge / 1000, 2)} l`;
  if (einheit === 'g' || einheit === 'ml') return `${zahl(menge, menge < 10 ? 1 : 0)} ${einheit}`;
  return `${zahl(menge, 2)}${einheit ? ' ' + einheit : ''}`;
}
// Zum Einkaufen aufrunden: halbe Zwiebeln und 437 g gibt es im Laden nicht.
export function einkaufText(menge, einheit) {
  if (einheit === '') return '';
  if (einheit === 'g' || einheit === 'ml') return mengeText(Math.ceil(menge / 10 - 1e-6) * 10, einheit);
  return mengeText(Math.ceil(menge - 1e-6), einheit);
}

export const zutatKey = (name, einheit) => encodeURIComponent(`${zutatName(name).toLowerCase()}|${einheit}`);

/* ---------- Einkaufsliste ---------- */
// Alle Zutaten der geplanten Essen im Zeitraum [von, von + tage), je Zutat mit den Essen, die sie brauchen.
export function bedarf(plan, rezepte, von, tage, personen) {
  const b = {};
  for (let i = 0; i < tage; i++) {
    const datum = plusTage(von, i);
    for (const slot of SLOTS) {
      const m = plan[datum]?.[slot];
      const r = m?.rezept && !m.ausgefallen && rezepte[m.rezept];
      if (!r) continue;
      const faktor = (m.portionen || personen) / (r.portionen || 4);
      for (const z of r.zutaten || []) {
        if (!z.name) continue;
        const g = basis(z.menge, z.einheit);
        const key = zutatKey(z.name, g.einheit);
        const e = b[key] ||= { key, name: zutatName(z.name), einheit: g.einheit, abteilung: z.abteilung || 'Sonstiges', posten: {}, essen: {} };
        const id = slotId(datum, slot);
        e.posten[id] = g.einheit === '' ? 1 : (e.posten[id] || 0) + g.menge * faktor;
        e.essen[id] = r.name;
      }
    }
  }
  return b;
}

const summe = o => Object.values(o).reduce((a, x) => a + x, 0);
const imZeitraum = (id, von, bis) => id.slice(0, 10) >= von && id.slice(0, 10) <= bis;

// Verrechnet den Bedarf mit dem, was abgehakt ist. Ein Haken merkt sich je Essen die abgedeckte Menge.
// Kommt ein Essen dazu, bleibt deshalb nur die fehlende Menge offen; ist ein Tag vorbei, verfällt sein Anteil.
export function einkaufsliste(bedarfe, haken, von, tage, vorrat = [], leer = {}) {
  const bis = plusTage(von, tage - 1);
  const vorratSet = new Set(vorrat.map(v => zutatName(v).toLowerCase()));
  const offen = [], erledigt = [], imVorrat = [];
  for (const e of Object.values(bedarfe)) {
    const brauche = summe(e.posten);
    const h = haken[e.key];
    const da = Object.entries(h?.fuer || {}).reduce((a, [id, m]) => a + (imZeitraum(id, von, bis) ? m : 0), 0);
    const fehlt = Math.max(0, brauche - da);
    const zeile = { ...e, brauche, da: Math.min(da, brauche), fehlt, art: h?.art, wer: h?.wer };
    if (vorratSet.has(e.name.toLowerCase())) { imVorrat.push({ ...zeile, leer: !!leer[e.name.toLowerCase()] }); continue; }
    (fehlt > brauche * 0.001 ? offen : erledigt).push(zeile);
  }
  return { offen, erledigt, imVorrat };
}

const ausserhalb = (h, von, tage) => {
  const bis = plusTage(von, tage - 1);
  return Object.fromEntries(Object.entries(h?.fuer || {}).filter(([id]) => id.slice(0, 10) > bis));
};
export const hakenSetzen = (zeile, h, von, tage, art, wer) => ({ art, wer, fuer: { ...ausserhalb(h, von, tage), ...zeile.posten } });
export function hakenEntfernen(h, von, tage) {
  const fuer = ausserhalb(h, von, tage);
  return Object.keys(fuer).length ? { ...h, fuer } : null;
}
// Wird ein Essen verschoben, wandern seine schon gekauften Zutaten mit.
export function hakenTauschen(haken, a, b) {
  const neu = {};
  for (const [key, h] of Object.entries(haken)) {
    const f = h.fuer || {};
    if (!(a in f) && !(b in f)) continue;
    const { [a]: ma, [b]: mb, ...rest } = f;
    if (ma != null) rest[b] = ma;
    if (mb != null) rest[a] = mb;
    neu[key] = { ...h, fuer: rest };
  }
  return neu;
}

/* ---------- Verlauf und Bewertung ---------- */
// Ein geplantes Essen gilt als gekocht, sobald sein Tag vorbei ist und es nicht ausgefallen ist.
export function verlauf(plan, heute) {
  const v = {};
  for (const datum of Object.keys(plan).sort()) for (const slot of SLOTS) {
    const m = plan[datum][slot];
    if (!m?.rezept || m.ausgefallen) continue;
    const e = v[m.rezept] ||= { zuletzt: null, anzahl: 0, naechstes: null };
    if (datum < heute) { e.zuletzt = datum; e.anzahl++; } else e.naechstes ||= datum;
  }
  return v;
}

// Mitgelieferte Rezepte, die in der Datenbank noch fehlen. Gelöschte sind dort nur archiviert und kommen nicht wieder.
export function neueRezepte(vorlagen, rezepte) {
  const namen = new Set(Object.values(rezepte).map(r => r.name?.trim().toLowerCase()));
  return Object.entries(vorlagen).filter(([id, r]) => !(id in rezepte) && !namen.has(r.name.toLowerCase()));
}

export function bewertung(rezept) {
  const alle = Object.values(rezept?.sterne || {});
  const je = {};
  for (const k of KRITERIEN) {
    const w = alle.map(s => s?.[k]).filter(x => x >= 1 && x <= 5);
    je[k] = w.length ? w.reduce((a, x) => a + x, 0) / w.length : null;
  }
  const da = KRITERIEN.map(k => je[k]).filter(x => x != null);
  return { ...je, gesamt: da.length ? da.reduce((a, x) => a + x, 0) / da.length : null };
}

/* ---------- Ernährung ---------- */
const HUELSEN = /linse|kichererbse|kidneybohne|hummus|sojabohne|tofu|(^|[^n] |weiße |schwarze |dicke )bohnen/i;
export function merkmale(r) {
  const z = r?.zutaten || [];
  const fleisch = z.filter(x => x.abteilung === 'Fleisch & Wurst').reduce((a, x) => {
    const b = basis(x.menge, x.einheit); return a + (b.einheit === 'g' ? b.menge : 0);
  }, 0) / (r?.portionen || 4);
  return {
    fisch: z.some(x => x.abteilung === 'Fisch'),
    huelsen: z.some(x => HUELSEN.test(x.name) && !/grüne/i.test(x.name)),
    fleisch, // Rohgewicht in Gramm je Portion
  };
}
export function wochenbilanz(plan, rezepte, montag) {
  const b = { fisch: 0, huelsen: 0, fleisch: 0, warmAbend: 0, geplant: 0 };
  for (let i = 0; i < 7; i++) for (const slot of SLOTS) {
    const m = plan[plusTage(montag, i)]?.[slot];
    const r = m?.rezept && !m.ausgefallen && rezepte[m.rezept];
    if (!r) continue;
    const k = merkmale(r);
    b.geplant++; b.fisch += k.fisch; b.huelsen += k.huelsen; b.fleisch += k.fleisch;
    if (slot === 'abend' && r.warm) b.warmAbend++;
  }
  return b;
}

/* ---------- Wochenvorschlag ---------- */
// Füllt nur leere Mahlzeiten ab heute. Bevorzugt gut Bewertetes, das länger nicht dran war,
// und achtet auf Fisch, Hülsenfrüchte, höchstens 300 g Fleisch und meist kalte Abende.
export function wochenvorschlag({ plan, rezepte, montag, heute, zufall = Math.random }) {
  const arbeit = structuredClone(plan);
  const neu = {};
  const v = verlauf(plan, heute);
  const kandidaten = Object.entries(rezepte).filter(([, r]) => !r.archiviert);
  const frei = [];
  for (let i = 0; i < 7; i++) {
    const datum = plusTage(montag, i);
    if (datum < heute) continue;
    for (const slot of SLOTS) if (!arbeit[datum]?.[slot]) frei.push({ datum, slot, i });
  }
  // Mittagessen zuerst, weil dort Fisch, Fleisch und Hülsenfrüchte entschieden werden.
  frei.sort((a, b) => (a.slot === 'mittag' ? 0 : 1) - (b.slot === 'mittag' ? 0 : 1) || a.i - b.i);
  const mittageOffen = () => frei.filter(f => f.slot === 'mittag' && !neu[slotId(f.datum, f.slot)]).length;

  for (const { datum, slot, i } of frei) {
    const b = wochenbilanz(arbeit, rezepte, montag);
    const inWoche = {};
    for (let t = 0; t < 7; t++) for (const s of SLOTS) { const id = arbeit[plusTage(montag, t)]?.[s]?.rezept; if (id) inWoche[id] = (inWoche[id] || 0) + 1; }
    const nachbarn = [-1, 1].map(n => arbeit[plusTage(datum, n)]);
    let best = null;
    for (const [id, r] of kandidaten) {
      if (!r.arten?.includes(slot)) continue;
      const m = merkmale(r);
      let p = (bewertung(r).gesamt ?? 3.5) * 10;
      const letzte = v[id]?.zuletzt;
      p += letzte ? Math.min(28, tageZwischen(letzte, datum)) : 20;
      p -= (inWoche[id] || 0) * (slot === 'mittag' ? 200 : 35);
      if (nachbarn.some(n => n && SLOTS.some(s => n[s]?.rezept === id))) p -= 60;
      if (b.fleisch + m.fleisch > 300) p -= 400;
      if (m.fleisch && nachbarn.some(n => merkmale(rezepte[n?.mittag?.rezept]).fleisch)) p -= 15;
      if (m.fisch) p += b.fisch === 0 ? 25 : b.fisch >= 2 ? -200 : -25;
      if (m.huelsen && b.huelsen === 0) p += 20;
      if (slot === 'mittag') {
        const pflicht = (b.fisch === 0) + (b.huelsen === 0);
        if (pflicht && mittageOffen() <= pflicht && !((m.fisch && !b.fisch) || (m.huelsen && !b.huelsen))) p -= 150;
        if (!r.warm) p -= 100;
        if (i < 5 && (r.aktiv || 0) > 30) p -= 25;
      }
      if (slot === 'abend' && r.warm && b.warmAbend >= 3) p -= 80;
      p += zufall() * 14;
      if (!best || p > best.p) best = { id, p };
    }
    if (!best) continue;
    const mahl = { rezept: best.id, text: null, portionen: null, ausgefallen: false };
    neu[slotId(datum, slot)] = mahl;
    (arbeit[datum] ||= {})[slot] = mahl;
  }
  return neu;
}
