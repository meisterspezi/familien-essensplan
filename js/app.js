import { html, render, nothing, repeat, live } from '../vendor/lit.js';
import { firebaseConfig } from '../config.js';
import * as L from './logik.js';
import { STARTREZEPTE } from './startrezepte.js';
import { lokalerSpeicher, beispielplan, LOESCHEN } from './speicher-lokal.js';

const { SLOTS, SLOT_NAMEN } = L;
const SAMMLUNGEN = ['rezepte', 'plan', 'haken', 'eigene', 'einstellungen', 'personen'];
const $ = id => document.getElementById(id);
const blattEl = $('blatt');

/* ---------- Zustand ---------- */
const db = { rezepte: {}, plan: {}, haken: {}, eigene: {}, einstellungen: {}, personen: {}, konto: undefined, zugang: null, bereit: false };
const ui = { montag: L.montagVon(L.iso(new Date())), suche: '', art: '', sortierung: 'name', blatt: null, entwurf: null, tage: 7, einspielen: null, anmeldeFehler: '' };
let speicher;

const heute = () => L.iso(new Date());
const einst = () => {
  const e = db.einstellungen.allgemein || {};
  const abt = e.abteilungen || [];
  return { personen: e.personen || 4, vorrat: e.vorrat || L.VORRAT, leer: e.leer || {}, tage: e.tage || 7,
    abteilungen: [...abt.filter(a => L.ABTEILUNGEN.includes(a)), ...L.ABTEILUNGEN.filter(a => !abt.includes(a))] };
};
const setzeEinst = d => speicher.schreiben([{ c: 'einstellungen', id: 'allgemein', d }]);
const aktive = () => Object.entries(db.rezepte).filter(([, r]) => !r.archiviert);
const personName = uid => db.personen[uid]?.name || 'Jemand';

/* ---------- Meldungen ---------- */
let meldungUhr;
function melde(text, zurueck) {
  clearTimeout(meldungUhr);
  const weg = () => render(nothing, $('meldung'));
  render(html`<div><span class="fuell">${text}</span>${zurueck ? html`<button @click=${() => { weg(); zurueck(); }}>Rückgängig</button>` : nothing}</div>`, $('meldung'));
  // Ein offenes Dialogfeld liegt über allem, darum wandert die Meldung mit hinein.
  (blattEl.open ? blattEl : document.body).append($('meldung'));
  meldungUhr = setTimeout(weg, zurueck ? 8000 : 4000);
}
const fehler = e => { console.error(e); melde(e?.code === 'permission-denied' ? 'Keine Berechtigung zum Speichern.' : 'Speichern hat nicht geklappt. Bitte noch einmal versuchen.'); };

/* ---------- Plan ändern ---------- */
const mahl = (rezept, x = {}) => ({ rezept, text: null, portionen: null, ausgefallen: false, ...x });
const holeMahl = id => { const { datum, slot } = L.ausSlotId(id); return db.plan[datum]?.[slot] || null; };
function planOps(aenderungen) {
  const tage = {};
  for (const [id, m] of Object.entries(aenderungen)) {
    const { datum, slot } = L.ausSlotId(id);
    (tage[datum] ||= {})[slot] = m || LOESCHEN;
  }
  return Object.entries(tage).map(([id, d]) => ({ c: 'plan', id, d }));
}
function aenderePlan(aenderungen, text) {
  const alt = Object.fromEntries(Object.keys(aenderungen).map(id => [id, holeMahl(id)]));
  speicher.schreiben(planOps(aenderungen));
  if (text) melde(text, () => speicher.schreiben(planOps(alt)));
}
function tauscheMahl(a, b) {
  const tun = () => speicher.schreiben([...planOps({ [a]: holeMahl(b), [b]: holeMahl(a) }),
    ...Object.entries(L.hakenTauschen(db.haken, a, b)).map(([id, d]) => ({ c: 'haken', id, d }))]);
  const belegt = holeMahl(b);
  tun();
  melde(belegt ? 'Die beiden Essen sind getauscht.' : 'Essen verschoben.', tun);
}

/* ---------- Bausteine ---------- */
const PFADE = {
  woche: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', einkauf: 'M3 4h2l2.4 11h10.2L20 7H6M9 20h.01M17 20h.01', rezepte: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11M9 8h6',
  einstellungen: 'M4 7h10M18 7h2M4 17h2M10 17h10M14 7a2 2 0 1 0 4 0a2 2 0 1 0-4 0M6 17a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
  zu: 'M6 6l12 12M18 6L6 18', links: 'M15 5l-7 7 7 7', rechts: 'M9 5l7 7-7 7', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', haken: 'M5 12.5l4.5 4.5L19 7.5', hoch: 'M6 15l6-6 6 6', runter: 'M6 9l6 6 6-6', achtung: 'M12 7v6M12 17h.01M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0',
};
const icon = n => html`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d=${PFADE[n]}></path></svg>`;
const stern = an => html`<svg class="stern ${an ? 'an' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 17.6l-5.9 3.1 1.2-6.6L2.5 9.5l6.6-.9z"></path></svg>`;
const komma = x => x.toLocaleString('de-DE', { maximumFractionDigits: 1 });
const schnitt = r => { const g = L.bewertung(r).gesamt; return g == null ? nothing : html`<span class="schnitt" aria-label="${komma(g)} von 5 Sternen">${stern(true)}${komma(g)}</span>`; };
const datumText = (s, o) => L.ausIso(s).toLocaleDateString('de-DE', o);
const tagName = s => datumText(s, { weekday: 'long' });
const kurzDatum = s => datumText(s, { day: 'numeric', month: 'long' });
const zeitText = min => min >= 60 ? `${Math.floor(min / 60)} Std.${min % 60 ? ` ${min % 60} Min.` : ''}` : `${min} Min.`;
const mahlName = m => m?.text || (m?.rezept ? db.rezepte[m.rezept]?.name || 'Rezept nicht mehr da' : '');

/* ---------- Woche ---------- */
function vorschlagen() {
  const neu = L.wochenvorschlag({ plan: db.plan, rezepte: db.rezepte, montag: ui.montag, heute: heute() });
  const n = Object.keys(neu).length;
  if (!n) return melde('In dieser Woche ist nichts mehr frei.');
  aenderePlan(neu, `${n} Essen eingeplant.`);
}
function woche() {
  const h = heute(), sonntag = L.plusTage(ui.montag, 6), aktuell = L.montagVon(h);
  const b = L.wochenbilanz(db.plan, db.rezepte, ui.montag);
  const tage = [...Array(7)].map((_, i) => L.plusTage(ui.montag, i));
  const frei = tage.some(d => d >= h && SLOTS.some(s => !db.plan[d]?.[s]));
  const abstand = L.tageZwischen(aktuell, ui.montag) / 7;
  const name = { 0: 'Diese Woche', 1: 'Nächste Woche', '-1': 'Letzte Woche' }[abstand] || `Woche ab ${kurzDatum(ui.montag)}`;
  const zeige = (ok, text) => html`<li><span class=${ok ? 'gut' : 'offen'}>${icon(ok ? 'haken' : 'achtung')}</span>${text}</li>`;
  return html`
    <div class="wochenkopf">
      <button class="rund" aria-label="Woche davor" @click=${() => { ui.montag = L.plusTage(ui.montag, -7); zeichne(); }}>${icon('links')}</button>
      <h2>${name}<br><span class="leise">${datumText(ui.montag, { day: 'numeric', month: 'short' })} bis ${datumText(sonntag, { day: 'numeric', month: 'short' })}</span></h2>
      <button class="rund" aria-label="Woche danach" @click=${() => { ui.montag = L.plusTage(ui.montag, 7); zeichne(); }}>${icon('rechts')}</button>
    </div>
    <div class="reihe" style="margin-bottom:14px">
      ${frei ? html`<button class="knopf haupt fuell" id="vorschlagen" @click=${vorschlagen}>Freie Essen vorschlagen</button>` : nothing}
      ${abstand ? html`<button class="knopf" @click=${() => { ui.montag = aktuell; zeichne(); }}>Zu heute</button>` : nothing}
    </div>
    ${tage.map(d => html`<section class="tag ${d === h ? 'heute' : ''}">
      <h3>${d === h ? 'Heute' : tagName(d)} <span>${d === h ? tagName(d) + ', ' : ''}${kurzDatum(d)}</span></h3>
      ${SLOTS.map(s => {
        const m = db.plan[d]?.[s], r = db.rezepte[m?.rezept];
        return html`<button class="mahl ${s} ${m ? '' : 'leer'} ${m?.ausgefallen ? 'aus' : ''}" data-slot=${L.slotId(d, s)} @click=${() => oeffne(m ? { art: 'mahl', id: L.slotId(d, s) } : { art: 'waehlen', id: L.slotId(d, s) })}>
          <small>${SLOT_NAMEN[s]}</small><strong>${m ? mahlName(m) : 'Essen wählen'}</strong><span class="zeit">${m?.ausgefallen ? 'ausgefallen' : r?.aktiv ? `${r.aktiv} Min.` : ''}</span></button>`;
      })}</section>`)}
    ${b.geplant ? html`<ul class="bilanz">
      ${zeige(b.fisch >= 1 && b.fisch <= 2, `Fisch ${b.fisch}-mal, empfohlen 1- bis 2-mal`)}
      ${zeige(b.huelsen >= 1, `Hülsenfrüchte ${b.huelsen}-mal, empfohlen mindestens 1-mal`)}
      ${zeige(b.fleisch <= 300, `Fleisch etwa ${Math.round(b.fleisch / 5) * 5} g pro Portion, höchstens 300 g`)}
      <li class="leise" style="grid-column:1/-1">Fleisch als Rohgewicht. Richtwerte der <a href="https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/dge-empfehlungen/" target="_blank" rel="noopener">DGE</a> für Erwachsene, Kinder brauchen weniger.</li></ul>` : nothing}`;
}

/* ---------- Einkauf ---------- */
const liste = () => { const e = einst(); return L.einkaufsliste(L.bedarf(db.plan, db.rezepte, heute(), e.tage, e.personen), db.haken, heute(), e.tage, e.vorrat, e.leer); };
function abhaken(z, art) {
  const alt = db.haken[z.key] || null;
  speicher.schreiben([{ c: 'haken', id: z.key, d: L.hakenSetzen(z, alt, heute(), einst().tage, art, db.konto.uid) }]);
  melde(art === 'da' ? `${z.name}: haben wir schon.` : `${z.name} gekauft.`, () => speicher.schreiben([{ c: 'haken', id: z.key, d: alt }]));
}
const zurueckhaken = z => speicher.schreiben([{ c: 'haken', id: z.key, d: L.hakenEntfernen(db.haken[z.key], heute(), einst().tage) }]);
const wofuer = z => Object.entries(z.essen).map(([id, n]) => `${datumText(id.slice(0, 10), { weekday: 'short' })} ${n}`).join(', ');
function eigenerArtikel(ev) {
  ev.preventDefault();
  const feld = ev.target.elements.artikel, name = feld.value.trim();
  if (!name) return;
  speicher.schreiben([{ c: 'eigene', id: neueId(), d: { name, erledigt: false, zeit: Date.now() } }]);
  feld.value = ''; feld.focus();
}
const neueId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const ware = (z, fertig, klick, extra) => html`<li class="ware ${fertig ? 'fertig' : ''}">
  <button role="checkbox" aria-checked=${fertig ? 'true' : 'false'} @click=${klick}><span class="kasten">${fertig ? icon('haken') : nothing}</span><strong>${z.name}</strong><span class="menge">${z.menge || ''}</span>${z.info ? html`<span class="leise">${z.info}</span>` : nothing}</button>${extra || nothing}</li>`;

function einkauf() {
  const e = einst(), l = liste();
  const eigene = Object.entries(db.eigene).sort((a, b) => a[1].zeit - b[1].zeit);
  const eOffen = eigene.filter(([, x]) => !x.erledigt), eFertig = eigene.filter(([, x]) => x.erledigt);
  const leere = Object.keys(e.leer);
  const n = l.offen.length + eOffen.length + leere.length;
  const vorratName = k => e.vorrat.find(v => v.toLowerCase() === k) || k;
  return html`
    <h2>${n ? `${n} ${n === 1 ? 'Artikel fehlt' : 'Artikel fehlen'} noch` : 'Alles eingekauft'}</h2>
    <p class="leise" style="margin-top:4px">Für alle geplanten Essen ab heute, ${e.personen} Portionen je Essen.</p>
    <div class="chips" role="group" aria-label="Zeitraum">${[3, 7, 14].map(t => html`<button class="chip" aria-pressed=${e.tage === t} @click=${() => setzeEinst({ tage: t })}>${t} Tage</button>`)}</div>
    <form class="neu schmal" @submit=${eigenerArtikel}><input class="suche" id="artikel" name="artikel" autocomplete="off" enterkeyhint="done" aria-label="Eigener Artikel" placeholder="Eigenen Artikel hinzufügen"><button class="knopf" aria-label="Hinzufügen">${icon('plus')}</button></form>
    <div class="einkauf">
      ${eOffen.length ? html`<section class="abteilung"><h3>Eigene Artikel</h3><ul>${repeat(eOffen, x => x[0], ([id, x]) => ware(x, false, () => speicher.schreiben([{ c: 'eigene', id, d: { erledigt: true } }])))}</ul></section>` : nothing}
      ${e.abteilungen.map(a => {
        const w = l.offen.filter(z => z.abteilung === a).sort((x, y) => x.name.localeCompare(y.name, 'de'));
        return w.length ? html`<section class="abteilung"><h3>${a}</h3><ul>${repeat(w, z => z.key, z => ware(
          { name: z.name, menge: L.einkaufText(z.fehlt, z.einheit), info: (z.da ? `${L.mengeText(z.da, z.einheit)} schon da. ` : '') + wofuer(z) }, false, () => abhaken(z, 'gekauft'),
          html`<button class="schonda" aria-label="${z.name} haben wir schon" @click=${() => abhaken(z, 'da')}>Schon da</button>`))}</ul></section>` : nothing;
      })}
      ${leere.length ? html`<section class="abteilung"><h3>Vorrat auffüllen</h3><ul>${leere.map(k => ware({ name: vorratName(k) }, false, () => { setzeEinst({ leer: { [k]: LOESCHEN } }); melde(`${vorratName(k)} aufgefüllt.`, () => setzeEinst({ leer: { [k]: true } })); }))}</ul></section>` : nothing}
    </div>
    ${!l.offen.length && !l.erledigt.length ? html`<div class="leerstand"><p>In diesem Zeitraum ist noch kein Essen geplant. Sobald ihr eines eintragt, stehen die Zutaten hier.</p><a class="knopf haupt" href="#woche">Zur Woche</a></div>` : nothing}
    ${l.imVorrat.length ? html`<details><summary>Vorrat prüfen</summary><p class="leise">Diese Zutaten braucht ihr für die geplanten Essen, sie gelten aber als vorhanden. Tippt an, was leer ist.</p>
      <div class="chips">${l.imVorrat.filter((z, i, a) => a.findIndex(y => y.name === z.name) === i).sort((a, b) => a.name.localeCompare(b.name, 'de')).map(z => html`<button class="chip" aria-pressed=${z.leer} @click=${() => setzeEinst({ leer: { [z.name.toLowerCase()]: z.leer ? LOESCHEN : true } })}>${z.name}${z.leer ? ' fehlt' : ''}</button>`)}</div></details>` : nothing}
    ${l.erledigt.length || eFertig.length ? html`<details open><summary>Erledigt (${l.erledigt.length + eFertig.length})</summary><ul class="schmal">
      ${repeat(l.erledigt, z => z.key, z => ware({ name: z.name, menge: L.einkaufText(z.brauche, z.einheit), info: `${z.art === 'da' ? 'War schon da' : 'Gekauft'}, abgehakt von ${personName(z.wer)}` }, true, () => zurueckhaken(z)))}
      ${repeat(eFertig, x => x[0], ([id, x]) => ware(x, true, () => speicher.schreiben([{ c: 'eigene', id, d: { erledigt: false } }])))}</ul>
      ${eFertig.length ? html`<button class="knopf" style="margin-top:10px" @click=${() => { speicher.schreiben(eFertig.map(([id]) => ({ c: 'eigene', id, d: null }))); melde('Eigene Artikel entfernt.', () => speicher.schreiben(eFertig.map(([id, d]) => ({ c: 'eigene', id, d })))); }}>Erledigte eigene Artikel entfernen</button>` : nothing}</details>` : nothing}`;
}

/* ---------- Rezepte ---------- */
const passt = (r, s) => !s || (r.name + ' ' + (r.zutaten || []).map(z => z.name).join(' ')).toLowerCase().includes(s.trim().toLowerCase());
const chips = (werte, aktiv, setze) => html`<div class="chips">${werte.map(([k, n]) => html`<button class="chip" aria-pressed=${aktiv === k} @click=${() => { setze(k); zeichne(); }}>${n}</button>`)}</div>`;
function rezeptZeile(id, r, v, klick) {
  return html`<li><button data-rezept=${id} @click=${klick}><strong>${r.name}</strong>${schnitt(r) === nothing ? html`<span></span>` : schnitt(r)}<span class="leise">${zeitText(r.aktiv || 0)} Arbeit, ${L.vorWann(v[id]?.zuletzt, heute())}</span></button></li>`;
}
function uebernehmen() {
  const neu = L.neueRezepte(STARTREZEPTE, db.rezepte);
  // Ohne Sterne und Archiv-Vermerk: So kann ein Gerät mit älterem Stand weder Bewertungen noch Löschungen überschreiben.
  speicher.schreiben(neu.map(([id, { sterne, archiviert, ...d }]) => ({ c: 'rezepte', id, d })));
  melde(`${neu.length} ${neu.length === 1 ? 'Rezept' : 'Rezepte'} hinzugefügt.`);
}
function rezepte() {
  const neu = Object.keys(db.rezepte).length && navigator.onLine ? L.neueRezepte(STARTREZEPTE, db.rezepte).length : 0;
  const v = L.verlauf(db.plan, heute());
  const nach = { name: (a, b) => a[1].name.localeCompare(b[1].name, 'de'), sterne: (a, b) => (L.bewertung(b[1]).gesamt ?? 0) - (L.bewertung(a[1]).gesamt ?? 0),
    lange: (a, b) => (v[a[0]]?.zuletzt || '').localeCompare(v[b[0]]?.zuletzt || '') };
  const l = aktive().filter(([, r]) => passt(r, ui.suche) && (!ui.art || r.arten?.includes(ui.art))).sort((a, b) => nach[ui.sortierung](a, b) || nach.name(a, b));
  return html`
    <div class="reihe"><input class="suche fuell" id="suche" type="search" aria-label="Rezept oder Zutat suchen" placeholder="Rezept oder Zutat suchen" .value=${live(ui.suche)} @input=${e => { ui.suche = e.target.value; zeichne(); }}>
      <button class="knopf haupt" id="neues-rezept" @click=${() => bearbeite(null)}>${icon('plus')} Neu</button></div>
    ${neu ? html`<div class="hinweis reihe" style="margin-top:12px"><span class="fuell">${neu} ${neu === 1 ? 'neues Rezept ist' : 'neue Rezepte sind'} da. Eure Rezepte und Bewertungen bleiben, wie sie sind.</span><button class="knopf haupt" id="uebernehmen" @click=${uebernehmen}>Hinzufügen</button></div>` : nothing}
    ${chips([['', 'Alle'], ...SLOTS.map(s => [s, SLOT_NAMEN[s]])], ui.art, k => ui.art = k)}
    <label class="reihe leise" style="margin-bottom:12px">Sortiert nach <select class="feld" id="sortierung" style="width:auto" @change=${e => { ui.sortierung = e.target.value; zeichne(); }}>
      ${[['name', 'Name'], ['sterne', 'Bewertung'], ['lange', 'Lange nicht gekocht']].map(([k, n]) => html`<option value=${k} ?selected=${ui.sortierung === k}>${n}</option>`)}</select></label>
    ${l.length ? html`<ul class="rezepte">${repeat(l, x => x[0], ([id, r]) => rezeptZeile(id, r, v, () => oeffne({ art: 'rezept', id })))}</ul>`
      : html`<div class="leerstand"><p>${aktive().length ? 'Kein Rezept passt zu dieser Suche.' : 'Es gibt noch keine Rezepte.'}</p></div>`}`;
}

/* ---------- Blätter (Dialoge) ---------- */
let vorherigerFokus;
function oeffne(b) { if (!blattEl.open) vorherigerFokus = document.activeElement; ui.blatt = b; ui.blattSuche = ''; zeichne(); blattEl.scrollTop = 0; }
function schliesse() { ui.blatt = null; ui.entwurf = null; zeichne(); vorherigerFokus?.focus?.({ preventScroll: true }); }
function versuchZu() {
  if (ui.blatt?.art === 'bearbeiten' && ui.geaendert && !ui.verwerfen) { ui.verwerfen = true; zeichne(); blattEl.scrollTop = 0; return; }
  schliesse();
}
blattEl.addEventListener('cancel', e => { e.preventDefault(); versuchZu(); });
blattEl.addEventListener('click', e => { if (e.target === blattEl) versuchZu(); });
const blattKopf = t => html`<div class="blattkopf"><h2>${t}</h2><button class="rund" aria-label="Schließen" @click=${versuchZu}>${icon('zu')}</button></div>`;

function sterneFelder(id, r) {
  const meine = r.sterne?.[db.konto.uid] || {}, b = L.bewertung(r);
  const andere = Object.entries(r.sterne || {}).filter(([u, s]) => u !== db.konto.uid && L.KRITERIEN.some(k => s[k]));
  return html`<section><h3>Deine Bewertung</h3>
    ${L.KRITERIEN.map(k => html`<div class="wertung"><span>${L.KRITERIEN_NAMEN[k]}</span><span class="sterne" role="group" aria-label=${L.KRITERIEN_NAMEN[k]}>${[1, 2, 3, 4, 5].map(n => html`
      <button aria-label="${n} ${n === 1 ? 'Stern' : 'Sterne'}" aria-pressed=${meine[k] === n} @click=${() => speicher.schreiben([{ c: 'rezepte', id, d: { sterne: { [db.konto.uid]: { [k]: meine[k] === n ? LOESCHEN : n } } } }])}>${stern(n <= (meine[k] || 0))}</button>`)}</span></div>`)}
    ${andere.map(([u, s]) => html`<p class="leise">${personName(u)}: ${L.KRITERIEN.filter(k => s[k]).map(k => `${L.KRITERIEN_NAMEN[k]} ${s[k]}`).join(', ')}</p>`)}
    ${b.gesamt != null && andere.length ? html`<p class="reihe" style="margin-top:4px">Durchschnitt ${schnitt(r)}</p>` : nothing}</section>`;
}
function rezeptInhalt(id, r, portionen) {
  const f = portionen / (r.portionen || 4), v = L.verlauf(db.plan, heute())[id];
  return html`
    <p class="leise">${zeitText(r.aktiv || 0)} Arbeit, fertig in ${zeitText(r.gesamt || r.aktiv || 0).replace(/\.$/, '')}. ${v?.zuletzt ? `Zuletzt am ${kurzDatum(v.zuletzt)}, ${v.anzahl}-mal im letzten Jahr.` : 'Noch nie gekocht.'}</p>
    <section><h3>Zutaten für ${portionen} ${portionen === 1 ? 'Portion' : 'Portionen'}</h3><ul class="zutaten">${(r.zutaten || []).map(z => html`<li><span>${z.menge == null ? 'etwas' : L.mengeText(z.menge * f, z.einheit)}</span>${z.name}</li>`)}</ul></section>
    ${r.schritte?.length ? html`<section><h3 style="margin-bottom:8px">Zubereitung</h3><ol class="schritte">${r.schritte.map(s => html`<li><span>${s}</span></li>`)}</ol></section>` : nothing}
    ${r.kinder ? html`<section><h3>Für die Kinder</h3><p>${r.kinder}</p></section>` : nothing}`;
}
function mahlBlatt({ id }) {
  const m = holeMahl(id), { datum, slot } = L.ausSlotId(id);
  if (!m) return null;
  const r = db.rezepte[m.rezept], p = m.portionen || einst().personen;
  const portion = n => aenderePlan({ [id]: { ...m, portionen: Math.min(20, Math.max(1, n)) } });
  return html`${blattKopf(mahlName(m))}<div class="inhalt">
    <p><strong>${SLOT_NAMEN[slot]}</strong> am ${tagName(datum)}, ${kurzDatum(datum)}</p>
    <div class="tausch">
      <button class="knopf" @click=${() => oeffne({ art: 'waehlen', id })}>Tauschen</button>
      <button class="knopf" @click=${() => oeffne({ art: 'verschieben', id })}>Verschieben</button>
      ${datum <= heute() ? html`<button class="knopf" @click=${() => aenderePlan({ [id]: { ...m, ausgefallen: !m.ausgefallen } }, m.ausgefallen ? 'Zählt wieder als gekocht.' : 'Als ausgefallen markiert.')}>${m.ausgefallen ? 'Doch gekocht' : 'Ausgefallen'}</button>` : nothing}
      <button class="knopf gefahr" @click=${() => { schliesse(); aenderePlan({ [id]: null }, 'Essen entfernt.'); }}>Entfernen</button></div>
    ${r ? html`<div class="reihe"><span class="fuell">Portionen</span><span class="portion"><button class="rund" aria-label="Weniger Portionen" @click=${() => portion(p - 1)}>${icon('minus')}</button><strong>${p}</strong><button class="rund" aria-label="Mehr Portionen" @click=${() => portion(p + 1)}>${icon('plus')}</button></span></div>
      ${rezeptInhalt(m.rezept, r, p)}${sterneFelder(m.rezept, r)}
      <button class="knopf" @click=${() => bearbeite(m.rezept)}>Rezept ändern</button>` : nothing}</div>`;
}
function rezeptBlatt({ id }) {
  const r = db.rezepte[id];
  if (!r) return null;
  return html`${blattKopf(r.name)}<div class="inhalt">
    <div class="reihe"><button class="knopf haupt" @click=${() => oeffne({ art: 'einplanen', rezept: id })}>Einplanen</button><button class="knopf" @click=${() => bearbeite(id)}>Ändern</button></div>
    ${rezeptInhalt(id, r, einst().personen)}${sterneFelder(id, r)}</div>`;
}
function waehlenBlatt({ id, alle }) {
  const { datum, slot } = L.ausSlotId(id), v = L.verlauf(db.plan, heute()), s = ui.blattSuche || '';
  const nimm = m => { schliesse(); aenderePlan({ [id]: m }, `${mahlName(m)} eingeplant.`); };
  const l = aktive().filter(([, r]) => (alle || s || r.arten?.includes(slot)) && passt(r, s))
    .sort((a, b) => (L.bewertung(b[1]).gesamt ?? 3.5) - (L.bewertung(a[1]).gesamt ?? 3.5) || (v[a[0]]?.zuletzt || '').localeCompare(v[b[0]]?.zuletzt || '') || a[1].name.localeCompare(b[1].name, 'de'));
  return html`${blattKopf(`${SLOT_NAMEN[slot]} am ${tagName(datum)}`)}<div class="inhalt" style="gap:12px">
    <input class="suche" id="blattsuche" aria-label="Suchen oder eigenes Essen eintragen" placeholder="Suchen oder eigenes Essen eintragen" .value=${live(s)} @input=${e => { ui.blattSuche = e.target.value; zeichne(); }}>
    ${s.trim() ? html`<button class="knopf" @click=${() => nimm(mahl(null, { text: s.trim() }))}>„${s.trim()}“ ohne Rezept eintragen</button>`
      : html`<div class="chips" style="margin:0">${['Reste', 'Auswärts essen', 'Bei Oma und Opa'].map(t => html`<button class="chip" @click=${() => nimm(mahl(null, { text: t }))}>${t}</button>`)}</div>`}
    <ul class="rezepte" style="display:block">${repeat(l, x => x[0], ([rid, r]) => rezeptZeile(rid, r, v, () => nimm(mahl(rid))))}</ul>
    ${alle || s ? nothing : html`<button class="knopf" @click=${() => { ui.blatt = { ...ui.blatt, alle: true }; zeichne(); }}>Alle Rezepte zeigen</button>`}</div>`;
}
function zielListe(titel, waehle, ohne) {
  const tage = [...Array(14)].map((_, i) => L.plusTage(heute(), i));
  return html`${blattKopf(titel)}<div class="inhalt">${tage.map(d => html`<section class="ziele"><h3 style="padding-bottom:6px">${d === heute() ? 'Heute' : tagName(d)}, ${kurzDatum(d)}</h3>
    ${SLOTS.filter(s => L.slotId(d, s) !== ohne).map(s => html`<button data-ziel=${L.slotId(d, s)} @click=${() => waehle(L.slotId(d, s))}><span class="leise">${SLOT_NAMEN[s]}</span><span>${mahlName(db.plan[d]?.[s]) || html`<span class="gut">frei</span>`}</span></button>`)}</section>`)}</div>`;
}

/* ---------- Rezept anlegen und ändern ---------- */
function bearbeite(id) {
  const r = id ? structuredClone(db.rezepte[id]) : { name: '', arten: ['mittag'], warm: true, aktiv: 20, gesamt: 30, portionen: 4, zutaten: [], schritte: [], kinder: '', sterne: {}, archiviert: false };
  while (r.zutaten.length < (id ? 1 : 3)) r.zutaten.push({ name: '', menge: null, einheit: 'g', abteilung: 'Obst & Gemüse' });
  ui.entwurf = { ...r, schritte: r.schritte.join('\n') };
  ui.geaendert = false; ui.verwerfen = false; ui.formFehler = '';
  oeffne({ art: 'bearbeiten', id });
}
const zahlAus = t => { const s = String(t).trim().replace(',', '.'); if (!s) return null; const b = s.match(/^(\d+)\s*\/\s*(\d+)$/); const n = b ? b[1] / b[2] : +s; return Number.isFinite(n) && n > 0 ? n : NaN; };
function bekannteZutaten() {
  const m = new Map();
  for (const [, r] of aktive()) for (const z of r.zutaten || []) if (!m.has(z.name.toLowerCase())) m.set(z.name.toLowerCase(), z);
  return m;
}
function speichereRezept(ev, id) {
  ev.preventDefault();
  const e = ui.entwurf;
  const zutaten = e.zutaten.filter(z => z.name.trim()).map(z => ({ ...z, name: L.zutatName(z.name), menge: typeof z.menge === 'string' ? zahlAus(z.menge) : z.menge }));
  const falsch = zutaten.find(z => Number.isNaN(z.menge));
  ui.formFehler = !e.name.trim() ? 'Bitte gib dem Rezept einen Namen.' : !e.arten.length ? 'Bitte wähle mindestens eine Mahlzeit.' : falsch ? `Die Menge bei „${falsch.name}“ ist keine Zahl.` : '';
  if (ui.formFehler) { zeichne(); blattEl.querySelector('[role=alert]')?.scrollIntoView({ block: 'center' }); return; }
  const aktiv = Math.max(0, +e.aktiv || 0);
  // Sterne bleiben außen vor, damit eine Bewertung vom anderen Handy nicht überschrieben wird.
  const d = { name: e.name.trim(), arten: SLOTS.filter(s => e.arten.includes(s)), warm: !!e.warm, aktiv, gesamt: Math.max(aktiv, +e.gesamt || 0), portionen: Math.max(1, Math.round(+e.portionen || 4)),
    zutaten: zutaten.map(z => ({ name: z.name, menge: z.menge, einheit: z.menge == null ? '' : z.einheit, abteilung: z.abteilung })), schritte: e.schritte.split('\n').map(s => s.trim()).filter(Boolean), kinder: (e.kinder || '').trim(), archiviert: false };
  const neu = id || neueId();
  speicher.schreiben([{ c: 'rezepte', id: neu, d: id ? d : { ...d, sterne: {} } }]);
  ui.entwurf = null; oeffne({ art: 'rezept', id: neu }); melde('Rezept gespeichert.');
}
function bearbeitenBlatt({ id }) {
  const e = ui.entwurf, bekannt = bekannteZutaten();
  const setze = (o, k) => ev => { o[k] = ev.target.type === 'checkbox' ? ev.target.checked : ev.target.value; ui.geaendert = true; };
  const nameFertig = z => ev => {
    const b = bekannt.get(L.zutatName(ev.target.value).toLowerCase());
    if (b) { z.name = b.name; z.abteilung = b.abteilung; if (z.menge == null || z.menge === '') z.einheit = b.einheit || z.einheit; zeichne(); }
  };
  const feld = (k, n, x) => html`<label class="feld">${n}<input class="feld" id="r-${k}" inputmode=${x || 'text'} .value=${String(e[k] ?? '')} @input=${setze(e, k)}></label>`;
  return html`${blattKopf(id ? 'Rezept ändern' : 'Neues Rezept')}<form class="inhalt" novalidate @submit=${ev => speichereRezept(ev, id)}>
    ${ui.verwerfen ? html`<div class="hinweis reihe" role="alert"><span class="fuell">Änderungen verwerfen?</span><button type="button" class="knopf gefahr" @click=${schliesse}>Verwerfen</button><button type="button" class="knopf" @click=${() => { ui.verwerfen = false; zeichne(); }}>Weiter schreiben</button></div>` : nothing}
    ${feld('name', 'Name')}
    <div class="reihe">${SLOTS.map(s => html`<label class="haken"><input type="checkbox" .checked=${e.arten.includes(s)} @change=${ev => { e.arten = ev.target.checked ? [...e.arten, s] : e.arten.filter(x => x !== s); ui.geaendert = true; }}>${SLOT_NAMEN[s]}</label>`)}
      <label class="haken"><input type="checkbox" .checked=${e.warm} @change=${setze(e, 'warm')}>Warmes Essen</label></div>
    <div class="dreier">${feld('aktiv', 'Arbeit in Min.', 'numeric')}${feld('gesamt', 'Gesamt in Min.', 'numeric')}${feld('portionen', 'Portionen', 'numeric')}</div>
    <section><h3>Zutaten</h3><p class="leise">Lass die Menge frei, wenn es nur „etwas“ ist.</p>
      ${e.zutaten.map((z, i) => html`<div class="zeile"><input class="feld" list="zutatenliste" aria-label="Zutat ${i + 1}" placeholder="Zutat" .value=${z.name} @input=${setze(z, 'name')} @change=${nameFertig(z)}>
        <span class="menge"><input class="feld" inputmode="decimal" aria-label="Menge" placeholder="Menge" .value=${z.menge == null ? '' : typeof z.menge === 'number' ? String(z.menge).replace('.', ',') : z.menge} @input=${setze(z, 'menge')}>
        <select class="feld" aria-label="Einheit" @change=${setze(z, 'einheit')}>${L.EINHEITEN.map(x => html`<option value=${x} .selected=${x === z.einheit}>${x || 'ohne'}</option>`)}</select></span>
        <select class="feld" aria-label="Abteilung" @change=${setze(z, 'abteilung')}>${L.ABTEILUNGEN.map(x => html`<option value=${x} .selected=${x === z.abteilung}>${x}</option>`)}</select>
        <button type="button" class="rund" aria-label="Zutat entfernen" @click=${() => { e.zutaten.splice(i, 1); ui.geaendert = true; zeichne(); }}>${icon('zu')}</button></div>`)}
      <button type="button" class="knopf" id="zutat-neu" @click=${() => { e.zutaten.push({ name: '', menge: null, einheit: 'g', abteilung: 'Obst & Gemüse' }); zeichne(); [...blattEl.querySelectorAll('[list=zutatenliste]')].at(-1).focus(); }}>${icon('plus')} Zutat</button>
      <datalist id="zutatenliste">${[...bekannt.values()].map(z => html`<option value=${z.name}></option>`)}</datalist></section>
    <label class="feld">Zubereitung, ein Schritt pro Zeile<textarea class="feld" id="r-schritte" .value=${e.schritte} @input=${setze(e, 'schritte')}></textarea></label>
    <label class="feld">Hinweis für die Kinder<textarea class="feld" id="r-kinder" style="min-height:70px" .value=${e.kinder || ''} @input=${setze(e, 'kinder')}></textarea></label>
    ${ui.formFehler ? html`<p class="hinweis" role="alert">${ui.formFehler}</p>` : nothing}
    <div class="reihe"><button class="knopf haupt fuell" id="speichern">Speichern</button>${id ? html`<button type="button" class="knopf gefahr" @click=${() => { schliesse(); speicher.schreiben([{ c: 'rezepte', id, d: { archiviert: true } }]); melde('Rezept gelöscht.', () => speicher.schreiben([{ c: 'rezepte', id, d: { archiviert: false } }])); }}>Löschen</button>` : nothing}</div></form>`;
}

/* ---------- Einstellungen ---------- */
const sicherung = () => JSON.stringify({ app: 'familien-essensplan', version: 1, erstellt: new Date().toISOString(), ...Object.fromEntries(SAMMLUNGEN.map(c => [c, db[c]])) }, null, 1);
async function sichern() {
  const name = `essensplan-sicherung-${heute()}.json`, datei = new File([sicherung()], name, { type: 'application/json' });
  // Am Handy öffnet sich das Teilen-Menü, dort lässt sich Google Drive wählen.
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [datei] })) {
    try { await navigator.share({ files: [datei], title: name }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(datei), download: name });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); melde('Sicherung heruntergeladen.');
}
async function sicherungLesen(ev) {
  const datei = ev.target.files[0]; ev.target.value = '';
  try {
    const d = JSON.parse(await datei.text());
    if (d.app !== 'familien-essensplan') throw 0;
    ui.einspielen = d;
  } catch { melde('Diese Datei ist keine Sicherung des Essensplans.'); }
  zeichne();
}
function einspielen() {
  const d = ui.einspielen; ui.einspielen = null;
  speicher.schreiben(SAMMLUNGEN.flatMap(c => Object.entries(d[c] || {}).map(([id, x]) => ({ c, id, d: x }))));
  melde('Sicherung eingespielt.'); zeichne();
}
function einstellungen() {
  const e = einst(), geloescht = Object.entries(db.rezepte).filter(([, r]) => r.archiviert);
  const schiebe = (i, n) => { const a = [...e.abteilungen]; [a[i], a[i + n]] = [a[i + n], a[i]]; setzeEinst({ abteilungen: a }); };
  return html`<div class="einst schmal">
    <section><h2>Portionen je Essen</h2><span class="portion"><button class="rund" aria-label="Weniger" @click=${() => setzeEinst({ personen: Math.max(1, e.personen - 1) })}>${icon('minus')}</button><strong>${e.personen}</strong><button class="rund" aria-label="Mehr" @click=${() => setzeEinst({ personen: Math.min(20, e.personen + 1) })}>${icon('plus')}</button></span><p class="leise">Bei einzelnen Essen könnt ihr die Zahl im Wochenplan ändern.</p></section>
    <section><h2>Vorrat</h2><p class="leise">Diese Zutaten stehen nur auf der Einkaufsliste, wenn ihr sie als leer markiert. Tippt eine an, um sie aus dem Vorrat zu nehmen.</p>
      <div class="chips" style="margin:0">${e.vorrat.map(v => html`<button class="chip" aria-label="${v} aus dem Vorrat nehmen" @click=${() => { setzeEinst({ vorrat: e.vorrat.filter(x => x !== v), ...(e.leer[v.toLowerCase()] && { leer: { [v.toLowerCase()]: LOESCHEN } }) }); melde(`${v} gilt nicht mehr als Vorrat.`, () => setzeEinst({ vorrat: e.vorrat })); }}>${v}</button>`)}</div>
      <form class="neu" style="margin:0" @submit=${ev => { ev.preventDefault(); const f = ev.target.elements.vorrat, n = L.zutatName(f.value); if (n && !e.vorrat.some(v => v.toLowerCase() === n.toLowerCase())) setzeEinst({ vorrat: [...e.vorrat, n] }); f.value = ''; }}><input class="suche" id="vorrat" name="vorrat" list="alleZutaten" aria-label="Neue Vorratszutat" placeholder="Zutat zum Vorrat hinzufügen"><button class="knopf" aria-label="Hinzufügen">${icon('plus')}</button></form>
      <datalist id="alleZutaten">${[...bekannteZutaten().values()].map(z => html`<option value=${z.name}></option>`)}</datalist></section>
    <section><h2>Reihenfolge im Supermarkt</h2><ol class="sortier">${e.abteilungen.map((a, i) => html`<li><span>${a}</span><button class="rund" ?disabled=${!i} style=${i ? '' : 'opacity:.25'} aria-label="${a} nach oben" @click=${() => schiebe(i, -1)}>${icon('hoch')}</button><button class="rund" ?disabled=${i === e.abteilungen.length - 1} style=${i < e.abteilungen.length - 1 ? '' : 'opacity:.25'} aria-label="${a} nach unten" @click=${() => schiebe(i, 1)}>${icon('runter')}</button></li>`)}</ol></section>
    <section><h2>Sicherung</h2><p class="leise">Die Datei enthält Rezepte, Plan, Bewertungen und Einkaufsliste. Am Handy könnt ihr sie direkt in Google Drive ablegen.</p>
      <div class="reihe"><button class="knopf haupt" id="sichern" @click=${sichern}>Sicherung speichern</button><label class="knopf" style="cursor:pointer">Sicherung einspielen<input type="file" accept=".json,application/json" hidden @change=${sicherungLesen}></label></div>
      ${ui.einspielen ? html`<div class="hinweis reihe" role="alert"><span class="fuell">Sicherung vom ${new Date(ui.einspielen.erstellt).toLocaleDateString('de-DE')} einspielen? Gleiche Einträge werden überschrieben, neuere bleiben erhalten.</span><button class="knopf haupt" @click=${einspielen}>Einspielen</button><button class="knopf" @click=${() => { ui.einspielen = null; zeichne(); }}>Abbrechen</button></div>` : nothing}</section>
    ${geloescht.length ? html`<section><h2>Gelöschte Rezepte</h2>${geloescht.map(([id, r]) => html`<div class="reihe" style="width:100%"><span class="fuell">${r.name}</span><button class="knopf" @click=${() => speicher.schreiben([{ c: 'rezepte', id, d: { archiviert: false } }])}>Zurückholen</button></div>`)}</section>` : nothing}
    ${speicher.art === 'lokal' ? html`<section><h2>Testmodus</h2><p class="leise">Zum Ausprobieren der Bewertungen könnt ihr die Person wechseln. Später meldet sich jeder mit dem eigenen Google-Konto an.</p>
      <div class="chips" style="margin:0">${['p1', 'p2'].map(p => html`<button class="chip" aria-pressed=${db.konto.uid === p} @click=${() => { db.konto = { uid: p }; zeichne(); }}>${personName(p)}</button>`)}</div><button class="knopf gefahr" @click=${() => { speicher.zuruecksetzen(); melde('Testdaten sind wieder am Anfang.'); }}>Testdaten zurücksetzen</button></section>`
      : html`<section><h2>Konto</h2><p>Angemeldet als ${db.konto.email}</p><label class="feld">Dein Name in der App<input class="feld" id="meinname" .value=${db.personen[db.konto.uid]?.name || ''} @change=${ev => ev.target.value.trim() && speicher.schreiben([{ c: 'personen', id: db.konto.uid, d: { name: ev.target.value.trim() } }])}></label><button class="knopf" @click=${() => speicher.abmelden()}>Abmelden</button></section>`}</div>`;
}

/* ---------- Rahmen ---------- */
const SEITEN = { woche: ['Woche', woche], einkauf: ['Einkauf', einkauf], rezepte: ['Rezepte', rezepte], einstellungen: ['Einstellungen', einstellungen] };
const seite = () => SEITEN[location.hash.slice(1)] ? location.hash.slice(1) : 'woche';

const tuer = (text, knopf) => html`<div class="tuer"><img src="icons/icon.svg" alt=""><h1>Familien-Essensplan</h1>${text}${knopf || nothing}</div>`;
async function anmelden() {
  ui.anmeldeFehler = '';
  try { await speicher.anmelden(); } catch (e) {
    if (['auth/popup-closed-by-user', 'auth/cancelled-popup-request'].includes(e.code)) return;
    ui.anmeldeFehler = e.code === 'auth/popup-blocked' ? 'Der Browser hat das Anmeldefenster blockiert. Bitte erlaube Pop-ups für diese Seite.' : e.code === 'auth/network-request-failed' ? 'Keine Verbindung zum Internet.' : `Die Anmeldung hat nicht geklappt (${e.code || e.message}).`;
    zeichne();
  }
}
function start() {
  return html`<div class="leerstand"><h2>Willkommen</h2><p>Die Datenbank ist noch leer. Ladet die Startrezepte, danach könnt ihr sie ändern, löschen und eigene ergänzen.</p>
    <button class="knopf haupt" @click=${() => speicher.schreiben([...Object.entries(STARTREZEPTE).map(([id, d]) => ({ c: 'rezepte', id, d })), ...Object.entries(beispielplan(L.montagVon(heute()))).filter(([d]) => d >= heute()).map(([id, d]) => ({ c: 'plan', id, d }))])}>${Object.keys(STARTREZEPTE).length} Rezepte und Beispielwoche laden</button>
    <button class="knopf" @click=${() => speicher.schreiben(Object.entries(STARTREZEPTE).map(([id, d]) => ({ c: 'rezepte', id, d })))}>Nur die Rezepte laden</button></div>`;
}
function ansicht() {
  if (db.konto === undefined) return html`<p class="laden">Essensplan wird geladen …</p>`;
  if (!db.konto) return tuer(html`<p>Diese Seite ist privat. Melde dich mit deinem freigeschalteten Google-Konto an.</p>${ui.anmeldeFehler ? html`<p role="alert"><strong>${ui.anmeldeFehler}</strong></p>` : nothing}`, html`<button class="knopf" id="anmelden" @click=${anmelden}>Mit Google anmelden</button>`);
  if (db.zugang === false) return tuer(html`<p>Dieses Konto ist nicht freigeschaltet:</p><code>${db.konto.email}</code><p>Trage genau diese Adresse in der Datenbank unter „zugang“ ein und lade die Seite neu.</p>`, html`<button class="knopf" @click=${() => speicher.abmelden()}>Anderes Konto</button>`);
  if (!db.bereit) return html`<p class="laden">${navigator.onLine ? 'Daten werden geladen …' : 'Für den ersten Start brauchst du Internet.'}</p>`;
  const s = seite(), leer = !Object.keys(db.rezepte).length, l = leer ? null : liste();
  const n = l ? l.offen.length + Object.values(db.eigene).filter(x => !x.erledigt).length + Object.keys(einst().leer).length : 0;
  return html`<header><div class="breit"><h1 class="fuell">${SEITEN[s][0]}</h1>
    <nav aria-label="Bereiche">${Object.entries(SEITEN).map(([k, [t]]) => html`<a href="#${k}" aria-current=${k === s ? 'page' : nothing}>${icon(k)}${t}${k === 'einkauf' && n ? html`<b aria-label="${n} offen">${n}</b>` : nothing}</a>`)}</nav></div></header>
    ${speicher.art === 'lokal' ? html`<p class="hinweis"><span class="breit" style="display:block">Testmodus: Alles bleibt nur auf diesem Gerät.</span></p>` : nothing}
    ${!navigator.onLine ? html`<p class="hinweis"><span class="breit" style="display:block">Kein Internet. Änderungen werden gespeichert und später abgeglichen.</span></p>` : nothing}
    <main class="breit">${leer && s !== 'einstellungen' && s !== 'rezepte' ? start() : SEITEN[s][1]()}</main>`;
}
const BLAETTER = { mahl: mahlBlatt, rezept: rezeptBlatt, waehlen: waehlenBlatt, bearbeiten: bearbeitenBlatt,
  verschieben: b => zielListe('Wohin verschieben?', ziel => { schliesse(); tauscheMahl(b.id, ziel); }, b.id),
  einplanen: b => zielListe('Wann einplanen?', ziel => { schliesse(); aenderePlan({ [ziel]: mahl(b.rezept) }, `${db.rezepte[b.rezept].name} eingeplant.`); }) };

function zeichne() {
  render(ansicht(), $('app'));
  const inhalt = ui.blatt && db.konto && db.bereit ? BLAETTER[ui.blatt.art](ui.blatt) : null;
  if (inhalt) { render(inhalt, blattInhalt); if (!blattEl.open) blattEl.showModal(); }
  else if (blattEl.open) { ui.blatt = null; blattEl.close(); document.body.append($('meldung')); render(nothing, blattInhalt); }
}
const blattInhalt = blattEl.appendChild(document.createElement('div'));

/* ---------- Start ---------- */
const $app = $('app'); $app.textContent = '';
addEventListener('hashchange', () => { if (ui.blatt) schliesse(); zeichne(); scrollTo(0, 0); });
addEventListener('online', zeichne); addEventListener('offline', zeichne);
// Bleibt die App über Mitternacht offen, stimmt „heute“ beim nächsten Hinsehen wieder.
let letzterTag = heute();
document.addEventListener('visibilitychange', () => {
  if (document.hidden || letzterTag === heute()) return;
  if (ui.montag === L.montagVon(letzterTag)) ui.montag = L.montagVon(heute());
  letzterTag = heute(); zeichne();
});

const lokalerRechner = ['localhost', '127.0.0.1'].includes(location.hostname);
const emulator = lokalerRechner && new URLSearchParams(location.search).has('emulator');
if (firebaseConfig || emulator) {
  const { firebaseSpeicher } = await import('./speicher-firebase.js');
  speicher = firebaseSpeicher(emulator ? { apiKey: 'demo', projectId: 'demo-essensplan', authDomain: 'demo' } : firebaseConfig, { emulator, fehler });
} else speicher = lokalerSpeicher();
speicher.start(d => { Object.assign(db, d); zeichne(); });

if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !emulator) navigator.serviceWorker.register('sw.js').catch(() => {});
