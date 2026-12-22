# Familien-Essensplan

Wochenplan für Frühstück, Mittag- und Abendessen mit Rezepten, Sternebewertung und Einkaufsliste. Eine Webseite für PC und Handy, die sich auf den Startbildschirm legen lässt und auch ohne Empfang startet.

- App: https://meisterspezi.github.io/familien-essensplan/
- Datenbank neu einrichten: [ANLEITUNG-FIREBASE.md](ANLEITUNG-FIREBASE.md)

Die App ist mit dem Firebase-Projekt in `config.js` verbunden. Steht dort `null`, läuft sie im Testmodus und speichert nur im jeweiligen Browser.

## Aufbau

| Datei | Inhalt |
| --- | --- |
| `js/logik.js` | Rechenregeln: Einkaufsliste, Wochenvorschlag, „zuletzt gekocht“, Bewertung |
| `js/app.js`, `app.css` | Oberfläche |
| `js/speicher-firebase.js`, `js/speicher-lokal.js` | Datenbank und Testmodus mit gleicher Schnittstelle |
| `js/startrezepte.js` | Startrezepte und Beispielwoche, Mengen und Zeiten geschätzt. Neue Einträge bietet die App unter „Rezepte“ zum Übernehmen an |
| `firestore.rules` | Zugriffsregeln der Datenbank |
| `sw.js` | Start ohne Empfang |
| `vendor/`, `fonts/` | mitgelieferte Bibliotheken und Schrift |

Es gibt keinen Bauschritt: Was auf `main` liegt, geht über GitHub Pages online. Kommt eine neue Datei dazu, die offline nötig ist, gehört sie in die Liste in `sw.js`.

## Sparsam mit Zugriffen

Firestore zählt jedes gelesene und geschriebene Dokument, kostenlos sind pro Tag 50.000 Lese- und 20.000 Schreibzugriffe.

- `einstellungen/aktuell` enthält alles, was sich täglich ändert: Plan ab diesem Monat, Haken, eigene Artikel, Namen, Einstellungen. Nur dieses Dokument wird bei jedem Start gelesen.
- Rezepte (`rezepte/sammel-1`, bis zu 150 je Dokument) und vergangene Monate (`plan/2027-01`) liegen als Kopie auf dem Gerät. Unter `stand` in `aktuell` steht zu jedem eine Versionsnummer. Neu gelesen wird nur, was sich geändert hat.
- Änderungen werden drei Sekunden gesammelt und zusammen geschrieben, nur die geänderten Felder. Was sich gleich wieder aufhebt, wird nicht geschrieben.
- Nach einer Minute im Hintergrund endet die Beobachtung.

Ein Start kostet so einen Lesezugriff und einen für die Zugangsprüfung in `firestore.rules`.

## Sicherung

`werkzeuge/sicherung/Code.gs` läuft als Google Apps Script im Konto des Datenbank-Besitzers und legt nachts eine Datei im Drive-Ordner „Familien-Essensplan Sicherungen“ ab, wenn sich etwas geändert hat. Es bleiben die 30 neuesten Dateien und die erste jedes Monats. Schlüssel oder Passwörter gibt es dabei nicht, das Skript nutzt die Berechtigung des Kontos. Wiederherstellen: in der App unter Einstellungen „Sicherung einspielen“.

Neu einrichten: unter script.google.com ein Projekt anlegen, beide Dateien aus dem Ordner übernehmen, einmal `einrichten` ausführen und den Zugriff erlauben.

## Prüfen

```
npm install
npm test                    # Rechenregeln
npm run test:oberflaeche    # Bedienung im Browser
npm run test:sicherung      # Sicherungsskript mit nachgebauten Google-Diensten
npm run test:abgleich       # Regeln, Anmeldung und zwei Geräte, braucht Java
```

## Datenschutz

Rezepte, Plan und Bewertungen liegen nur in Firestore. E-Mail-Adressen gehören nie in dieses Repository, auch nicht in Commits. Freigeschaltete Konten stehen ausschließlich in der Datenbank-Sammlung `zugang`.
