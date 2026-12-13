# AI-LOG Schmidt

**Verwendetes Tool:** Claude (Opus 5.5)

**Claude-Instruktion:** 
- Maurice will selbst lernen: bei Programmieraufgaben lieber Hinweise, Leitfragen und Review statt fertiger Lösungen, außer er verlangt ausdrücklich alles. Fehler zuerst erklären, dann beheben.
- Er muss alles erklären können (Peer-Review, Prüfung, AI-LOG.md). Begriffe präzise (ref, aufrufen, befüllen, computed berechnet), das Warum mitliefern ("..., weil sonst ..."), Konsequenzen konkret (was sieht der Nutzer, was passiert nach Reload). Er hat nur Vorerfahrungen in Basic HTML, CSS, JavaScript, deswegen Begriffe aus der Frontendentwicklung möglichst immer miterklären.
---

### Audit fix

- **Datum:** 09.12.2026
- **Prompt:** Warum könnte die Installation von ESLint zu vulnerabilities geführt haben? (Ausgabe von `npm audit` mitgeschickt)
- **Zweck:** Ich habe wissen wollen, woher die vulnerabilities kommen und wie ich diese am besten beheben kann
- **Übernommen:** `npm audit fix` ausgeführt und mit `npm audit` geprüft
- **Korrigiert/Abgelehnt:** Laut Claude seien die restlichen 4 Meldungen unbedenklich und `--foce`als Fix würde `vite-plugin-pwa` auf eine alte Version zurücksetzen
- **Prüfmethode:** Test in der Konsole: `npm audit` vorher 6, nachher 4 Meldungen, `npm run build` erfolgreich

---

### ESLint Konfiguration

- **Datum:** 09.12.2026
- **Prompt:** Für unser Vue-3-Projekt mit Vite, TypeScript und `<script setup>` brauchen wir brauche ESLint-Konfiguration, die als Qualitäts-Gate dient, mit folgenden Anforderungen: eine Regel gegen any / fehlende Typen; eine Regel gegen typische AI-Code-Smells (z. B. no-unused-vars, Magic Numbers); erkläre außerdem jede Regel in einem Satz
- **Zweck:** Ich brauchte eine passende ESLint Konfiguration, da ich bisher noch nie eine selbst geschrieben habe
- **Übernommen:** `eslint.config.js`, nach Wechsel zu `flat/recommended`: Ausführung von `npx eslint . --fix`
- **Korrigiert/Abgelehnt:** `flat/essential` abgelehnt und stattdessen `flat/recommended` übernommen, da mir eine einheitliche und konsistente Formatierung wichtig ist 
- **Prüfmethode:** eigener Lauf von `npx eslint .` (5 errors, 0 warnings), erneut nach Wechsel zu `flat/recommended` (5 errors, 40 warnings), zuletzt nach Ausführung von `npx eslint . --fix` (5 errors, 0 warnings); ganz zum Schluss die 5 leeren Platzhalter-Komponenten gelöscht + Ausführung von `npx eslint .` (0 errors/warnings)

---

### `package.json` anpassen

- **Datum:** 09.12.2026
- **Prompt:** Wie muss ich die `package.json` für den Linter anpassen?
- **Zweck:** Ich wollte wissen, welche Einträge in der .json genau fehlen und diese erklärt bekommen
- **Übernommen:** `"lint": "eslint . --max-warnings 0"` und `"type-check": "vue-tsc -b"`
- **Korrigiert/Abgelehnt:** unverändert übernommen
- **Prüfmethode:** Ausführung von `npm run lint` `npm run type-check` (beides läuft ohne Ausgabe/Fehler durch)

---

### CI-Workflow

- **Datum:** 09.12.2026
- **Prompt:** Ich benötige Hilfe beim CI-Workflow für das aktuelle Projekt. Das Qualitäts-Gate soll bei jedem PR auf main und bei jedem Push auf main laufen, zusammen mit der Branch Protection ist der Merge dann gesperrt. Schreibe mir eine entsprechende Datei.
- **Zweck:** die Angabe verlangt ein Gate, das „nicht nur lokales Hilfsmittel“ ist; daher der CI-Workflow, der bei jedem PR läuft
- **Übernommen:** `.github/workflows/lint.yml`
- **Korrigiert/Abgelehnt:** einige erklärende Kommentare gelöscht, um die Datei ein bisschen kompakter zu gestalten
- **Prüfmethode:** erster grüne Lauf im Reiter „Actions“ und Test-PR mit absichtlich fehlerhafter Datei (any, unbenutzte Variable, console.log, Magic Number): lokal 4 Fehler, Exit-Code 1; CI-Check rot, Merge laut Ruleset gesperrt 
![Merge blockiert](assets/lint-gate-merge-blockiert.jpeg)

---

### GitHub Ruleset Einstellungen

- **Datum:** 09.12.2026
- **Prompt:** Wie genau aktiviere ich die Branch Protection bzw. mit welchen Einstellungen sollte ich das Ruleset am besten versehen?
- **Zweck:** Hilfestellung bei der konkreten Einrichtung der Branch Protection bekommen
- **Übernommen:** „Restrict deletions“ + „Block force pushes“ + „Require a pull request before merging“ an, „Require status checks to pass before merging“ an und Check lint ausgewählt
- **Korrigiert/Abgelehnt:** „Required approvals“ nicht auf 1 gestellt (laut Claude), sondern auf 0 gelassen, damit im Notfall auch ohne Review gemerged werden kann (z.B. andere Person ist krank)
- **Prüfmethode:** Test-PR

---

## Bewusst nicht mit AI

- **Stelle:** Markenfarbe und Name in Schritt 1
- **Begründung:** visuelle Identität sollte laut Szenario unser eigenes Branding sein

- **Stelle:** Offline-Tests in Schritt 3
- **Begründung:** die drei Szenarien habe ich selbst im Browser durchgeführt und beobachtet; Claude kann nicht sehen, was in meinem Browser passiert (Claude könnte nur vorhersagen, und die Vorhersage war sogar falsch)