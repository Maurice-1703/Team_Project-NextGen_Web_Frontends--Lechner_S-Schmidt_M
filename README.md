# CouchCoding

CouchCoding ist die Konferenzplattform für die fiktive Frontend-Konferenz **FrontendNow**. Teilnehmende können das Konferenzprogramm filtern, Sessiondetails und Speakerprofile ansehen und sich ein persönliches Programm zusammenstellen.

## Funktionsumfang

- **Sessionübersicht** mit 20 Sessions und kombinierbaren Filtern für Track, Konferenztag, Level und Format. Die Auswahl steht in der URL und lässt sich als Link teilen.
- **Session-Detailseiten** mit Titel, Abstract, Datum, Uhrzeit, Raum, Track, Level, Format und Links zu den beteiligten Speakern.
- **Speakerübersicht und 18 Speakerprofile** mit Name, beruflichem Titel, Firma, Bio und Links zu den gehaltenen Sessions.
- **Mein Couch-Programm** zum Hinzufügen und Entfernen von Sessions. Die Auswahl wird im Browser gespeichert, nach einem Reload wiederhergestellt und nach Konferenztag und Startzeit angezeigt.
- **Gemeinsames Branding** mit Navigation, Design-Tokens und einem Farbschema, das der Systemeinstellung folgt.
- **Offline-Verfügbarkeit als PWA:** Nach dem ersten Online-Besuch sind alle Seiten einschließlich „Mein Couch-Programm“ auch ohne Netz erreichbar. Die App lässt sich auf dem Startbildschirm installieren.

## Voraussetzungen und Installation

Empfohlen sind Node.js **24.22.0** und npm **11.19.1**. Führe die folgenden Befehle im Projektordner aus, in dem die `package.json` liegt.

```bash
node --version
npm --version
npm ci
```

`npm ci` installiert die Abhängigkeiten einschließlich `vite-ssg` anhand der `package-lock.json`.

## Entwicklung und lokale Vorschau

Für die Entwicklung startest du den Vite-Server.

```bash
npm run dev
```

Öffne die Adresse aus dem Terminal. Standardmäßig ist das `http://localhost:5173`. Der Server übernimmt gespeicherte Änderungen automatisch.

Für die Prüfung des Produktionsstands erzeugst du zuerst den Build und startest dann die Vorschau.

```bash
npm run build
npm run preview
```

`npm run build` prüft TypeScript und erzeugt mit `vite-ssg` die statischen Seiten in `dist/`. Die Vorschau ist normalerweise unter `http://localhost:4173` erreichbar. Beide Server lassen sich mit `Ctrl+C` beenden. In Windows PowerShell kannst du bei Bedarf `npm.cmd` anstelle von `npm` verwenden.

## Codequalität und Qualitäts-Gate

ESLint prüft Vue- und TypeScript-Code nach den Regeln in `eslint.config.js`. Neben den empfohlenen Regeln für Vue (`flat/recommended`) und TypeScript blockt das Gate unter anderem `any`, unbenutzte Variablen, Magic Numbers und `console.log`.

```bash
npm run lint         # ESLint, Warnungen zählen als Fehler (--max-warnings 0)
npm run type-check   # TypeScript-Typprüfung mit vue-tsc
npx eslint . --fix   # behebt Formatierungsprobleme automatisch
```

Bei jedem Pull Request und jedem Push auf `main` führt GitHub Actions beide Prüfungen aus (`.github/workflows/lint.yml`). Ein Ruleset auf `main` verlangt einen Pull Request und einen grünen Check `lint`. Schlägt eine Prüfung fehl, ist der Merge gesperrt.

## Routen

| Adresse | Inhalt |
| --- | --- |
| `/` | Weiterleitung zu `/sessions` |
| `/sessions` | Übersicht mit Filtern nach Track, Konferenztag, Level und Format |
| `/sessions/:id` | Sessiondetails mit Speakerlinks und Programmauswahl |
| `/speakers` | Übersicht aller Speaker mit Links zu ihren Profilen |
| `/speakers/:id` | Speakerprofil mit Bio und Links zu den gehaltenen Sessions |
| `/my-program` | Persönliches Programm mit den ausgewählten Sessions |
| Sonstige Pfade | Fehleransicht der App |

## Rendering in Schritt 2

| Anwendungsteil | Beim Build | Im Browser |
| --- | --- | --- |
| Sessionübersicht | `dist/sessions.html` enthält die vollständige Liste mit 20 Sessions. | Nach dem Mounten liest `useSessionFilter()` die URL-Parameter `track`, `day`, `level` und `format`. Die aktiven Filter werden mit UND verknüpft. |
| Sessiondetails | Für jede Session entsteht eine eigene HTML-Datei mit den Detaildaten und Speakerlinks. | Der Programm-Button übernimmt den persönlichen Auswahlzustand, sobald die gespeicherte Auswahl geladen ist. Bis dahin ist er deaktiviert. |
| Speakerübersicht und Profile | Die Übersicht und alle 18 Profile werden statisch generiert. Name, Bio und Sessionlinks stehen bereits im HTML. | Vue übernimmt nach der Hydration die Navigation innerhalb der App. |
| Mein Couch-Programm | Die HTML-Datei enthält die Überschrift und den Hinweis „Deine Auswahl wird geladen …“. | Die persönliche Liste wird nach dem Mounten aus der gespeicherten Auswahl aufgebaut. |

Die IDs für die statischen Session- und Speaker-Routen stammen aus `useConferenceData()`. Änderungen an den Konferenzdaten werden nach einem neuen Build und Deploy sichtbar. [Rendering-ADR für Schritt 2](docs/schritt2/01-rendering-strategie-adr.md)

## Offline-Betrieb in Schritt 3

`vite-plugin-pwa` erzeugt beim Build das Web App Manifest und einen Service Worker. Bei der Installation speichert der Service Worker App-Code, Styles, Icons, das Manifest und alle vorgerenderten Übersichts- und Detailseiten vorab. Danach liefert er sie auch ohne Netz aus dem Cache. Gefilterte URLs wie `/sessions?track=…` verwenden die gecachte Übersicht, weil der Service Worker die Filterparameter beim Nachschlagen ignoriert. Nach einem Deploy aktiviert sich der neue Service Worker automatisch. Neue Inhalte werden beim nächsten Seitenaufruf oder Reload sichtbar (`registerType: "autoUpdate"`).

### Offline-Verhalten testen

Der Service Worker ist nur im Produktionsstand aktiv, nicht mit `npm run dev`.

```bash
npm run build
npm run preview
```

1. `http://localhost:4173` in Chrome öffnen, DevTools → **Application** → **Storage** → **Clear site data**, damit kein alter Service Worker aktiv ist.
2. Seite neu laden. Unter **Application** → **Service Workers** steht „activated and is running“.
3. Im Reiter **Network** **Offline** anhaken und `/sessions` neu laden. In der Spalte „Size“ steht „(ServiceWorker)“.

Ein Erstbesuch ohne Netz ist nicht möglich, weil der Service Worker erst beim ersten Online-Besuch installiert wird. Konzept, Entscheidungsprotokoll mit Testszenarien und Nachweis: [docs/schritt3](docs/schritt3/)

## Daten und persönliches Programm

Die Konferenzdaten liegen in `src/assets/data/conference-data.json`. `useConferenceData()` stellt sie schreibgeschützt bereit und löst Beziehungen zwischen Sessions, Speakern, Tracks und Räumen über IDs auf.

„Mein Couch-Programm“ speichert die ausgewählten Session-IDs unter `frontendnow:2026:my-program:v1` in `localStorage`. Der Store liest die Auswahl nach dem Mounten ein und übernimmt Änderungen aus anderen Tabs derselben Origin. Das Projekt verwendet Vue 3, TypeScript, Vue Router, Vite und `vite-ssg`. Für das persönliche Programm genügen Browser-Speicher und der gemeinsame Vue-Store.

## Produktionsstand kurz testen

1. **Filter:** Öffne `/sessions`. Die Übersicht zeigt 20 Sessions. Öffne anschließend `/sessions?track=rendering-performance&day=2026-09-15&level=Experte`. Nach dem Laden sollte nur die Session `s10` erscheinen.
2. **Verlinkung:** Öffne `/speakers/sp01`, folge einem Sessionlink und klicke auf der Detailseite wieder auf **Mara Lindqvist**. Der Seitenquelltext von `/speakers/sp01` enthält bereits das Profil und seine Sessionlinks.
3. **Programmauswahl:** Füge auf einer Session-Detailseite eine Session hinzu. Öffne `/my-program`, lade die Seite neu und prüfe, ob die Session weiterhin angezeigt wird. Entferne sie anschließend wieder.

## Projektstruktur

```text
.github/workflows/   CI-Workflow für Lint und Typprüfung
docs/schritt1/       Branding, Architektur, State-Management und Technologie
docs/schritt2/       Rendering-ADR und persönliche AI-Logs
docs/schritt3/       PWA-Setup, Offline-Konzept, Entscheidungsprotokoll, Nachweis und AI-Logs
docs/schritt4/       AI-Logs, Nachweis des Lint-Gates
tokens/              Design-Tokens für Farben, Typografie und Abstände
src/
  assets/data/       Konferenzdatensatz
  components/
    feature/         Komponenten für Sessions, Speaker und Programmauswahl
    layout/          Seitenrahmen, Header und Navigation
  composables/       Datenzugriff und Session-Filter
  router/            Routendefinitionen
  stores/            Zustand für „Mein Couch-Programm“
  styles/            Globale Basisstyles
  types/             TypeScript-Datenmodelle
  views/             Übersichten, Detailseiten und persönliches Programm
eslint.config.js     Lint-Regeln für das Qualitäts-Gate
```

## Geplante Erweiterungen

- Session-Suche
- Manueller Theme-Umschalter


## AI-Reflexion

1. Was hat uns beim AI-Einsatz am meisten überrascht und warum?
- Maurice: Beim ersten Lauf hat das Gate nicht AI-Code gefunden, sondern die 5 leeren Platzhalter-Komponenten aus Schritt 1, sprich unsere eigenen Altlasten. Die Komponenten waren fehlerhaft, da sie nur ein leeres template-Tag hatten und nirgends importiert wurden. Seit Schritt 1 haben wir sie nicht weiter verwendet. Ich habe aber ehrlich gesagt nicht erwartet, dass das Gate AI-generierten Code, der behoben werden muss, findet. Bisher hat die Arbeit mit AI bis auf einige Ausnahmen reibungslos geklappt. In dem Sinne war ich eher davon überrascht wie gut die Zusammenarbeit mit zwei unterschiedlichen AIs an einem gemeinsamen Projekt funktioniert hat.
- Sam: Ich war überrascht, wie viele Teile der App bei einem zusätzlichen Dropdown zusammenspielen. Beim Formatfilter konnte Codex an die vorhandene Filterlogik anknüpfen und die Optionen direkt aus den Session-Daten ableiten. Beim Blick auf die gefilterte URL wurde mir klar, dass auch Workbox den neuen Parameter berücksichtigen muss, damit die URL beim Offline-Aufruf direkt zur gecachten Sessionübersicht passt. Das Dropdown selbst war schnell umgesetzt. Hilfreicher war für mich, die Änderung einmal vom Klick über die URL bis zum Offline-Reload durchzugehen. So konnte ich nachvollziehen, warum die kleine Änderung an der Workbox-Konfiguration dazugehört.

2. Eine konkrete Stelle, an der wir einen AI-Vorschlag bewusst abgelehnt oder stark verändert haben - was war der Auslöser?
- Maurice: Claude hat flat/essential vorgeschlagen, jedoch habe ich mich für flat/recommended entschieden. Als Folge wurden ca. 100 Zeilen in 9 Dateien geändert, was außerdem ein Risiko für Merge-Konflikte mit Sam darstellte. Da ich wusste, dass Sam gerade nicht am Projekt arbeitet, habe ich mich dafür entschieden, damit eine striktere und einheitliche Formatierung in unserem Projekt zum Standard wird. Die AI hingegen hat nur auf möglichst wenig Aufwand optimiert. Dass `--fix` geholfen hat, habe ich an den 0 warnings und einem erfolgreichen build feststellen können.
- Sam: Bei der Auswertung habe ich eine Aussage aus dem AI-Testplan enger gefasst. Dort wurde der manuelle Offline-Reload als Nachweis für die Auslieferung aus dem Precache beschrieben. In meinem Chrome-Network-Panel konnte ich sehen, dass der Service Worker das Dokument geliefert hat und `s08` weiterhin sichtbar war. Welchen Precache-Eintrag Workbox dabei konkret verwendet, haben die separaten Abrufe von Codex gezeigt. Für meinen manuellen Test halte ich deshalb genau die beiden Beobachtungen aus dem Browser fest. Den direkten Treffer auf `sessions.html` ordne ich dem separaten Test zu. So lässt sich beim Gegenlesen nachvollziehen, welche Prüfung welche Aussage belegt.

3. Wo würden wir AI künftig bewusst nicht einsetzen - und warum nicht?
- Maurice: Ich versuche so weit wie möglich Claude als Tutor zu benutzen und mir keine kompletten Files generieren zu lassen, damit das hier ein Lernprozess bleibt. Heute habe ich jedoch zum Beispiel `eslint.config.js` und `lint.yml` vollständig generieren lassen und dann nur kleine Änderungen vorgenommen. Testbeobachtungen würde ich in Zukunft weiterhin nicht von der AI übernehmen lassen, das klappt nicht einwandfrei - wie die Vergangenheit bereits gezeigt hat: Die AI sagte voraus, der Offline-Reload würde scheitern, DevTools zeigte jedoch die über `navigateFallback` ausgelieferte Seite.
- Sam: Bei solchen Testbeobachtungen würde ich den Browser weiterhin selbst bedienen und die Ergebnisse selbst festhalten. Codex kann mir vorher helfen, aus den Session-Daten die erwarteten Treffer für einen konkreten Fall abzuleiten. Beim Formatfilter habe ich dann selbst im Produktionspreview geprüft, ob nach einem Direktaufruf und Reload `s08` sichtbar bleibt, ob der Reset wieder alle 20 Sessions zeigt und was beim Offline-Reload in DevTools steht. Wenn ein Test scheitert, soll im AI-Log auch genau dieser Lauf stehen. So kann ich beim Review erklären, was ich tatsächlich gesehen habe und welche Aussage ich mit dem Test belegen kann.

### Gemeinsame Schlussbemerkung

Maurice hat am Lint-Gate gesehen, was schon der erste Lauf über den vorhandenen Code verrät. Sam hat am Formatfilter gemerkt, dass sich auch eine kleine Änderung in der Oberfläche auf den Offline-Betrieb auswirken kann. Für beide gehört zum AI-Einsatz, die Vorschläge am eigenen Projekt zu prüfen und die Ergebnisse nachvollziehbar festzuhalten.