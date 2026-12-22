# Datenbank einrichten

Einmalig am PC, etwa 15 Minuten. Der kostenlose Tarif „Spark“ genügt, eine Kreditkarte ist nicht nötig. Beschriftungen in der Konsole können leicht abweichen.

## 1. Projekt anlegen

1. https://console.firebase.google.com öffnen und mit dem Google-Konto anmelden.
2. „Projekt erstellen“ wählen, als Name `familien-essensplan` eingeben. Google Analytics ausschalten.

## 2. Anmeldung mit Google einschalten

1. Im Menü „Authentication“ öffnen, dann „Jetzt starten“.
2. Unter „Anmeldemethode“ den Anbieter „Google“ aktivieren, eine Support-E-Mail wählen, speichern.
3. Unter „Einstellungen“ → „Autorisierte Domains“ die Domain `meisterspezi.github.io` hinzufügen.

## 3. Datenbank anlegen

1. Im Menü „Firestore Database“ öffnen, dann „Datenbank erstellen“.
2. Standard-Edition und Standort `europe-west3 (Frankfurt)` wählen. Der Standort lässt sich später nicht mehr ändern.
3. Im **Produktionsmodus** starten.
4. Reiter „Regeln“ öffnen, alles dort löschen, den ganzen Inhalt von [firestore.rules](firestore.rules) einfügen und „Veröffentlichen“ drücken.

## 4. Eure beiden Konten freischalten

1. Reiter „Daten“ öffnen, „Sammlung starten“, Sammlungs-ID: `zugang`.
2. Dokument-ID: die E-Mail-Adresse des ersten Google-Kontos, in Kleinbuchstaben. Ein Feld verlangt die Konsole, zum Beispiel `ok` mit dem Wert `ja`. Speichern.
3. In derselben Sammlung ein zweites Dokument mit der E-Mail-Adresse des anderen Kontos anlegen.

Passt eine Adresse nicht genau, zeigt die App nach der Anmeldung die richtige Schreibweise an, zum Beispiel `googlemail.com` statt `gmail.com`.

## 5. App verbinden

1. Zahnrad → „Projekteinstellungen“ → „Meine Apps“ → Symbol `</>` (Web).
2. Als Spitzname `Essensplan` eingeben, Firebase Hosting **nicht** ankreuzen, „App registrieren“.
3. Den angezeigten Block `const firebaseConfig = { … }` kopieren und an Claude in den Projekt-Thread schicken. Claude trägt ihn in `config.js` ein.

Diese Werte sind keine Passwörter und dürfen öffentlich sein. Den Schutz übernehmen die Regeln aus Schritt 3.

## 6. Loslegen

App öffnen, anmelden und „Rezepte und Beispielwoche laden“ wählen. Am Handy im Browsermenü „Zum Startbildschirm hinzufügen“ antippen.
