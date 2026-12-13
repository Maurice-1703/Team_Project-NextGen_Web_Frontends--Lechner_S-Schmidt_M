# AI-LOG Lechner

## Eintrag 1 – Codegenerierung für den Session-Formatfilter

- **Datum** 13. Dezember 2026
- **Tool** OpenAI Codex (Codex Desktop)
- **Zweck** Die Sessionübersicht für Schritt 4 A um einen Filter nach Format erweitern. Der Filter soll mit den bestehenden Filtern kombinierbar sein und auch beim Aufruf einer gespeicherten URL sowie beim Offline-Reload funktionieren.

### Exakter Prompt

```text
Ich bin Sam Lechner und übernehme Schritt 4 A sowie mein persönliches AI-LOG für C. Die Angabe „06b Team Assignment.pdf“ ist angehängt. Unser lokales Repo ist C:\TECHNIKUM\Master\FRONT\Project. GitHub: https\://github.com/Maurice-1703/Team_Project-NextGen_Web_Frontends--Lechner_S-Schmidt_M\
\
Maurice und ich haben uns auf einen zusätzlichen Filter nach Session-Format geeinigt. Prüfe zuerst die Angabe, git status und den aktuellen Stand von main. PR #4 mit dem Lint-Gate ist seit Commit 0612649 auf main. Arbeite von einem sauberen main auf feat/session-format-filter.\
\
Setze den Filter „Format“ in der Sessionübersicht um. Verwende die vorhandenen Session-Daten und leite die Optionen daraus ab. Der Filter soll mit Track, Tag und Level kombinierbar sein und wie die bestehenden Filter über die URL funktionieren. Prüfe Direktaufruf, Reload, ungültige Werte, Zurücksetzen und leere Trefferlisten. Prüfe auch, ob der bestehende Workbox-Precache den neuen Query-Parameter beim Offline-Reload genauso behandeln muss wie die anderen Filter. Halte den Diff klein und verwende die vorhandene Vue-/TypeScript-Struktur.\
\
Führe npm run lint, npm run type-check und npm run build aus. Prüfe die Filterfunktion im Browser, wenn möglich auch im Produktionspreview offline nach einem Online-Aufruf. Halte die tatsächlich ausgeführten Schritte, Ergebnisse und offenen Prüfungen fest.\
\
Nutze diesen Startprompt als echten Codegenerierungs-Prompt und halte seinen Wortlaut für Eintrag 1 in docs/schritt4/AI-LOG-Lechner.md fest. Jeder Eintrag braucht Datum, Tool, exakten Prompt, Zweck, Übernommen, Korrigiert/Abgelehnt mit Begründung und Prüfmethode mit Ergebnis. Ich sende danach eigene Prompts für Testplanung und Review. Verwende für meine persönlichen Testbeobachtungen und „bewusst nicht mit AI“ nur Angaben, die ich bestätige.\
\
Bereite nachvollziehbare Commits für die Erweiterung und das AI-LOG vor. Wenn Git-Schreibzugriff fehlt, gib mir die genauen Git-Bash-Befehle. Den PR soll Maurice vor dem Merge für Code und AI-LOG gegenlesen.\
```

### Übernommen

- Codex leitete die eindeutigen Formate aus den vorhandenen Session-Daten ab und baute die Auswahl „Format“ in die Filterleiste ein. Der Filter nutzt den Query-Parameter `format` und wird mit Track, Konferenztag und Level per UND verknüpft.
- Die Prüfung von URL-Werten, der Zeitpunkt für das Einlesen der URL nach dem Mounten und die Zurücksetzen-Funktion folgen dem bestehenden Filter-Composable. Workbox ignoriert `format` beim Cache-Abgleich genauso wie `track`, `day` und `level`. Vue liest den Parameter weiterhin aus der URL.

### Korrigiert/Abgelehnt mit Begründung

- Codex verwarf eine fest eingetragene Optionsliste. Die vorhandenen Session-Daten liefern die verfügbaren Formate bereits über das typisierte Feld `Session.format`.
- Codex verwendete für Format-URLs die bestehende Workbox-Regel. Ein eigener Cache für jede Kombination wäre überflüssig, weil alle Kombinationen dieselbe vorgerenderte Sessionübersicht verwenden. Ohne die Ergänzung bleibt `format` Teil des Suchschlüssels für den Precache, wodurch die URL nicht direkt auf `sessions.html` abgebildet wird.

### Prüfmethode und Ergebnis

- **Ausgangsstand** Codex las die Aufgabenstellung und prüfte den sauberen Arbeitsbaum mit `git status`. Lokaler `main` und GitHub-`main` standen beim Merge von PR #4 auf `0612649`. Von dort wurde `feat/session-format-filter` angelegt.
- **Statische Prüfung** `npm run lint`, `npm run type-check` und `npm run build` waren erfolgreich. Mit `npm ci` wurden zuvor die lokal fehlenden Lint-Abhängigkeiten aus dem Lockfile installiert. Die Zwischenstufe des Builds meldete zwei Warnungen zu den erst danach vorgerenderten HTML-Verzeichnissen. Die abschließende Workbox-Generierung meldete 53 Precache-Einträge einschließlich der Sessionübersicht.
- **Browserprüfung online** Codex startete den Produktionsbuild mit `npm run preview` und testete per Chrome DevTools Protocol in Chrome Headless 158.0.8127.108 mit frischem Profil und deaktiviertem HTTP-Cache. Der erste Start in der Sandbox stellte keine Verbindung zwischen Chrome und Preview her. Die Wiederholung mit lokal erreichbarem Preview lief erfolgreich.
  - Ohne Filter erschienen 20 Sessions. Die Formatauswahl bot „Alle Formate“, „Vortrag“, „Workshop“ und „Podium“. `/sessions?format=Workshop` zeigte `s07`, `s08` und `s16`.
  - `/sessions?track=design-systems&day=2026-09-16&level=Einsteiger&format=Workshop&ref=probe#details` zeigte beim Direktaufruf und nach einem Online-Reload nur `s16`. Der Wechsel auf den 15. September ergab 0 Treffer und zeigte den Hinweis „Keine Sessions passen zu diesen Filtern.“ Browser-Zurück stellte die vorherige Auswahl wieder her.
  - `format=Seminar`, `format=Workshop&format=Podium` und `format` ohne Wert ließen den gültigen Track `design-systems` aktiv. Alle drei Varianten zeigten vier Sessions. „Filter zurücksetzen“ entfernte alle vier Filter und stellte 20 Sessions wieder her. `ref=probe` und `#details` blieben in der URL erhalten.
- **Browserprüfung offline** Nach dem Online-Aufruf mit aktivem Service Worker schaltete Codex Chrome auf offline. Beim Reload von `/sessions?track=keynote&day=2026-09-16&level=Einsteiger&format=Podium` kam das Dokument mit HTTP 200 vom Service Worker und zeigte weiterhin nur `s20`. Ein Offline-`fetch` für die zuvor ungeöffnete URL `/sessions?format=Vortrag` lieferte mit HTTP 200 denselben Inhalt wie der Precache-Eintrag für `/sessions.html`. Damit war der direkte Precache-Abgleich unabhängig vom Navigationsfallback überprüft. Im erfolgreichen Lauf meldete die Anwendung keine Laufzeit- oder Konsolenfehler.

### Offen

- Maurice prüft vor dem Merge den Code und dieses AI-LOG im Pull Request.

## Eintrag 2 – Manueller Testplan für den Session-Formatfilter

- **Datum** 13. Dezember 2026
- **Tool** OpenAI Codex (Codex Desktop)
- **Zweck** Einen kurzen manuellen Testplan mit konkreten Sollwerten aus den Session-Daten erstellen, den Sam im Produktionspreview ausführen kann.

### Exakter Prompt

```text
Erstelle anhand unseres Session-Datensatzes einen kurzen manuellen Testplan mit erwarteten Session-IDs. Prüfe unter anderem ?format=Workshop&track=ai-dx, Direktaufruf, Reset und Offline-Reload. Ich führe die Browserfälle aus und gebe dir meine Beobachtungen fürs AI-LOG.
```

### Übernommen

Der Testplan prüft die Auswahl über die Oberfläche, die Wiederherstellung aus der URL, gültige und ungültige Filterwerte, den Reset und den Reload mit aktivem Service Worker. Die Session-ID steht am Ende des Links zur jeweiligen Detailseite.

Für alle Fälle zuerst `npm run build` und dann `npm run preview` ausführen. Die Pfade beziehen sich auf die im Terminal ausgegebene Preview-Adresse.

| Fall | Vorgehen | Erwartetes Ergebnis |
| --- | --- | --- |
| 1. Auswahl | `/sessions` öffnen und „Workshop“ wählen. Danach Track „AI & Developer Experience“ wählen. | Zuerst 3 von 20 (`s07`, `s08`, `s16`), dann 1 von 20 (`s08`). Die URL enthält `format=Workshop&track=ai-dx`. |
| 2. Direktaufruf und Reload | In einem neuen Tab `/sessions?format=Workshop&track=ai-dx` direkt öffnen und normal neu laden. | Beide Filter sind vorgewählt. Vor und nach dem Reload steht nur `s08` in der Liste. |
| 3. Tag und Level | Von Fall 2 aus den 15.09.2026 und „Einsteiger“ auswählen. Danach auf den 16.09.2026 wechseln. | Am 15.09. nur `s08`. Am 16.09. 0 von 20 mit dem Hinweis „Keine Sessions passen zu diesen Filtern.“ |
| 4. Ungültiges Format | `/sessions?format=Seminar&track=ai-dx` direkt öffnen. | „Alle Formate“ ist ausgewählt. Der Track bleibt aktiv und zeigt 4 von 20 (`s05`, `s08`, `s15`, `s18`). |
| 5. Reset | Bei vier gesetzten Filtern wie in Fall 3 „Filter zurücksetzen“ klicken. | Alle vier Auswahlen stehen auf „Alle“. Die URL ist `/sessions`. 20 von 20 Sessions (`s01` bis `s20`). |
| 6. Offline-Reload | Die URL aus Fall 2 online öffnen. In Chrome DevTools unter Application den aktiven Service Worker prüfen. Unter Network „Disable cache“ aktivieren, auf „Offline“ stellen und normal neu laden. Anschließend wieder auf „Online“ stellen. | Die URL und beide Auswahlen bleiben erhalten. Nur `s08` ist sichtbar. Das HTML-Dokument kommt laut Network-Panel vom Service Worker. |

### Korrigiert/Abgelehnt mit Begründung

Beim Offline-Test habe ich die gefilterte URL nach einem Online-Aufruf mit aktivem Service Worker neu geladen. Im Network-Panel habe ich geprüft, ob der Service Worker das HTML-Dokument liefert. Beim Reset waren vorher alle vier Filter gesetzt, damit der Test das Entfernen aller vier Filterparameter abdeckt.

### Prüfmethode und Ergebnis

Codex prüfte die erwarteten IDs und Trefferzahlen direkt in `src/assets/data/conference-data.json` mit einem Node-Skript und glich Reset, URL-Auswertung und Offline-Voraussetzungen mit dem Filter-Composable und der Workbox-Konfiguration ab. Alle sechs geprüften Datenkombinationen ergaben die erwarteten IDs.

Sam bestätigte, dass alle sechs manuellen Browserfälle wie erwartet liefen. Direktaufruf und Reload zeigten `s08`. Nach dem Reset waren wieder alle 20 Sessions sichtbar. Beim Offline-Reload blieb `s08` sichtbar und das Network-Panel zeigte den Service Worker als Quelle des Dokuments.

## Eintrag 3 – Review der Erweiterung und des AI-LOGs

- **Datum** 13. Dezember 2026
- **Tool** OpenAI Codex (Codex Desktop)
- **Zweck** Die Erweiterung aus Schritt 4 A und das persönliche AI-LOG aus C gegen die Angabe prüfen. Im Fokus stehen der URL-Zustand, die bestehenden Filter, das Offline-Verhalten und die Genauigkeit der Prüfnachweise.

### Exakter Prompt

```text
Alle sechs Browserfälle liefen wie erwartet. Direktaufruf und Reload zeigten s08, der Reset wieder alle 20 Sessions. Offline blieb s08 sichtbar und das Dokument kam laut Network-Panel vom Service Worker. Bitte in Eintrag 2 ergänzen.

Reviewe den fertigen Branch-Diff und meinen AI-LOG-Entwurf gegen A und C. Prüfe besonders URL-Zustand, bestehende Filter, Offline-Verhalten und ob jeder dokumentierte Prüfnachweis zum tatsächlichen Stand passt. Gib konkrete Findings, damit ich entscheiden kann, welche ich übernehme.
```

### Übernommen

Ich habe meine sechs Browserergebnisse in Eintrag 2 ergänzt. Aus dem Review habe ich die vollständige Test-URL in Eintrag 1 übernommen, damit der dokumentierte Direktaufruf dem tatsächlichen Test entspricht.

### Korrigiert/Abgelehnt mit Begründung

Ich habe die Aussage zum manuellen Offline-Test in Eintrag 2 präzisiert. Im Network-Panel konnte ich sehen, dass der Service Worker das HTML-Dokument geliefert hat. Der direkte Precache-Treffer auf `sessions.html` wurde in einem separaten Abruf von Codex geprüft. So ist nachvollziehbar, welcher Test welche Aussage belegt.

### Prüfmethode und Ergebnis

- **Diff-Review** Codex verglich den Feature-Commit `85db89d` mit `main` bei `0612649` und las die Anforderungen A und C. Der Filter nutzt die vorhandenen Session-Daten. Bei ungültigen Formatwerten zeigt die Auswahl „Alle Formate“. Der ursprüngliche Wert bleibt beim Einlesen in der URL erhalten. Nutzeraktionen aktualisieren die Filterparameter und erhalten fremde Parameter sowie den Anker.
- **Statische Prüfung** `git diff --check`, `npm run lint`, `npm run type-check` und `npm run build` waren erfolgreich. Die beiden Workbox-Warnungen der Build-Zwischenstufe traten erneut auf. Der fertig generierte Precache enthielt 53 Einträge.
- **Regression im Produktionspreview** Chrome Headless 158.0.8127.108 zeigte ohne `format` für Track `ai-dx` vier Sessions, für den 16.09.2026 zehn und für Level „Experte“ `s10` und `s19`. Track `ai-dx`, 16.09.2026 und „Fortgeschritten“ ergaben zusammen nur `s18`. Das Abwählen von „Workshop“ entfernte ausschließlich den Formatparameter. Browser-Zurück und -Vorwärts stellten die jeweilige URL und Auswahl wieder her.
- **Offline im Produktionspreview** Mit deaktiviertem HTTP-Cache zeigte der Offline-Reload erneut `s20` und HTTP 200 vom Service Worker. Ein direkter Offline-`fetch` für `/sessions?format=Vortrag` lieferte `/sessions.html`. Derselbe Abruf mit zusätzlichem `reviewProbe=1` schlug offline fehl, weil Workbox diesen Parameter beim Abgleich berücksichtigt. Das bestätigt den direkten Precache-Treffer der Format-URL.

## Bewusst nicht mit AI

Die sechs manuellen Browserprüfungen für den Formatfilter in Eintrag 2 habe ich selbst im Produktionspreview durchgeführt. Den Testplan habe ich mit Codex vorbereitet. Die sichtbaren Treffer und die Service-Worker-Antwort beim Offline-Reload habe ich selbst in Chrome geprüft, weil ich für den Nachweis festhalten wollte, was im Browser tatsächlich passiert ist.
