# Laufjahr

Sportkalender fürs ganze Jahr: Laufen, Gehen und Radfahren eintragen, 200 Challenges sammeln (30 davon versteckt) und sich mit Freunden vergleichen.

- **Zugang** nur mit persönlicher Einladung (einmalig, 14 Tage gültig, erstellt der Admin im Profil)
- **Anmeldung** über Firebase Authentication (E-Mail oder Google)
- **Daten** in Cloud Firestore, geschützt durch `firestore.rules`: Einträge sehen nur man selbst und bestätigte Freunde
- Keine Tracker, keine Fremd-Schriften, strenge Content Security Policy

| Datei | Inhalt |
|---|---|
| `js/core.js` | Rechnen, Datum, Prüfen aller Daten |
| `js/challenges.js` | Die 200 Challenges |
| `js/team.js` | Gemeinsame Challenges, Duelle und Duellkiste |
| `js/duelle.js` | Die 125 Ideen für die Duellkiste samt Wertung |
| `js/alt.js` | Ergänzungen für ältere Browser |
| `js/banner.js` | 112 Banner, ihre Stile und Bedingungen |
| `js/effekte.js` | Bewegung über den Bannern |
| `js/kisten.js` | Kisten im Laden: Arten, Preise, Chancen, Ziehung |
| `js/garten.js` | Garten: Pflanzen, Wasser, Gebäude, Päckchen (Bilder in `garten/`) |
| `js/ausflug.js` | Zusammen unterwegs: gemeinsame Aufgaben zum Zählen, Suchen und Fotografieren |
| `js/unterwegs.js` | Losgehen, stoppen, pausieren und planen |
| `js/recht.js` | Datenschutz, Nutzungsbedingungen, Impressum und Einwilligung (Angaben zum Betreiber in `js/config.js`) |
| `js/feedback.js` | Feedback: Wünsche, Probleme, Stimmen und Antworten |
| `js/sticker.js` | Eigene Sticker für die Pinnwand |
| `js/auspacken.js` | Bühne und Animationen beim Öffnen |
| `js/vitrine.js` | Auszug des Profils für Freunde, Privatsphäre, Kommentare, Sticker |
| `js/fotos.js` | Beweisfotos und Erinnerungen |
| `js/rueckblick.js` | Jahresrückblick |
| `js/hinweise.js` | Erklärungen, wann man etwas abhaken darf |
| `js/missionen.js` | Missionen, Lauf-Mission, Ereignisse, Wochengegner, Kisten und Sammlung |
| `js/lohn.js` | Taler, Stufen, Medaillen und Laden |
| `js/stats.js` | Auswertungen und Diagramme |
| `js/scene.js`, `js/szenen.js` | Landschaft auf der Startseite |
| `js/import.js` | GPX- und TCX-Dateien, Wetter |
| `js/update.js`, `js/version.js` | Updates |
| `js/geheim.js` | Texte der versteckten Challenges (Spoiler, nur kodiert) |
| `js/store.js` | Einzige Verbindung zu Firebase |
| `js/ui.js` | Oberfläche |
| `firestore.rules` | Zugriffsregeln, nach Änderungen in der Firebase-Konsole veröffentlichen |

Die Werte in `js/config.js` sind bei Firebase öffentlich vorgesehen und kein Geheimnis.

## Veröffentlichen

Bei jeder Änderung in `js/version.js` die `VERSION` erhöhen (und `NEWS` anpassen). Nur dann merken geöffnete Apps, dass es etwas Neues gibt.
