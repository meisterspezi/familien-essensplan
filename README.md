# Familien-Essensplan

Wochenplan für Frühstück, Mittag- und Abendessen mit Rezepten, Sternebewertung und Einkaufsliste. Eine Webseite für PC und Handy, die sich auf den Startbildschirm legen lässt und auch ohne Empfang startet.

- App: https://meisterspezi.github.io/familien-essensplan/
- Datenbank einrichten: [ANLEITUNG-FIREBASE.md](ANLEITUNG-FIREBASE.md)

Solange in `config.js` keine Firebase-Daten stehen, läuft die App im Testmodus und speichert nur im jeweiligen Browser.

## Aufbau

| Datei | Inhalt |
| --- | --- |
| `js/logik.js` | Rechenregeln: Einkaufsliste, Wochenvorschlag, „zuletzt gekocht“, Bewertung |
| `js/app.js`, `app.css` | Oberfläche |
| `js/speicher-firebase.js`, `js/speicher-lokal.js` | Datenbank und Testmodus mit gleicher Schnittstelle |
| `js/startrezepte.js` | 25 Startrezepte und Beispielwoche, Mengen und Zeiten geschätzt |
| `firestore.rules` | Zugriffsregeln der Datenbank |
| `sw.js` | Start ohne Empfang |
| `vendor/`, `fonts/` | mitgelieferte Bibliotheken und Schrift |

Es gibt keinen Bauschritt: Was auf `main` liegt, geht über GitHub Pages online. Kommt eine neue Datei dazu, die offline nötig ist, gehört sie in die Liste in `sw.js`.

## Prüfen

```
npm install
npm test                    # Rechenregeln
npm run test:oberflaeche    # Bedienung im Browser
npm run test:abgleich       # Regeln, Anmeldung und zwei Geräte, braucht Java
```

## Datenschutz

Rezepte, Plan und Bewertungen liegen nur in Firestore. E-Mail-Adressen gehören nie in dieses Repository, auch nicht in Commits. Freigeschaltete Konten stehen ausschließlich in der Datenbank-Sammlung `zugang`.
