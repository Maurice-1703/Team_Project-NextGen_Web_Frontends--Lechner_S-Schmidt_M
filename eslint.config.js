// ESLint-Konfiguration für CouchCoding
// - wird lokal von `npm run lint` und im CI-Workflow (.github/workflows/lint.yml) verwendet
// - Ziel: handgeschriebenen und AI-generierten Code gleich streng prüfen, bevor er nach main darf
// - alle eigenen Regeln stehen auf 'error', weil nur Fehler den Exit-Code ≠ 0 auslösen
//   (Warnungen blocken nur zusätzlich wegen `--max-warnings 0` im lint-Script)
 
// defineConfigWithVueTs
// - Hilfsfunktion, die Vue- und TypeScript-Regeln zusammenführt
// - sorgt dafür, dass <script setup lang="ts"> in .vue-Dateien richtig gelesen (geparst) wird
// vueTsConfigs
// - fertige TypeScript-Regelsammlungen, passend für Vue-Projekte
import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript'
 
// pluginVue
// - Regeln speziell für .vue-Dateien, vor allem für den <template>-Teil
import pluginVue from 'eslint-plugin-vue'
 
export default defineConfigWithVueTs(
  // 1. Was NICHT geprüft wird
  // - dist/: Ergebnis von `npm run build`, generierter Code (Fehler dort stammen nicht von uns)
  // - dev-dist/: kann von vite-plugin-pwa im Dev-Modus erzeugt werden
  // - node_modules/: installierte Fremdpakete
  {
    ignores: ['dist/**', 'dev-dist/**', 'node_modules/**'],
  },
 
  // 2. Vue-Regeln: 'flat/essential'
  // - enthält nur Regeln gegen echte Fehler (z. B. ungültiges <template>, fehlender :key bei v-for)
  // - bewusst NICHT 'flat/recommended': das prüft zusätzlich Formatierung
  //   (z. B. ein Attribut pro Zeile) und hätte bei uns ca. 40 reine Stil-Warnungen ausgelöst,
  //   die wegen --max-warnings 0 jeden PR blockiert hätten
  pluginVue.configs['flat/recommended'],
 
  // 3. TypeScript-Regeln: 'recommendedTypeChecked'
  // - die empfohlenen typescript-eslint-Regeln, MIT Typinformationen aus der tsconfig
  // - findet dadurch mehr als die Variante ohne Typen, z. B. nicht abgewartete Promises
  //   oder Aufrufe auf Werten, deren Typ unbekannt ist
  vueTsConfigs.recommendedTypeChecked,
 
  // 4. Eigene Verschärfungen für das Gate
  {
    rules: {
      // Regel gegen any
      // - any schaltet die Typprüfung für einen Wert komplett ab
      // - typischer AI-Smell: Typfehler werden „schnell behoben“, indem ein Wert any wird
      // - steht in recommendedTypeChecked schon drin, hier ausdrücklich auf 'error',
      //   damit klar sichtbar ist, dass das Gate darauf blockt
      '@typescript-eslint/no-explicit-any': 'error',
 
      // Unbenutzte Variablen, Parameter und Imports
      // - AI-Vorschläge enthalten oft übrig gebliebene Imports oder Hilfsvariablen
      // - TypeScript-Version der Regel, weil sie Typ-Imports (import type …) richtig versteht
      // - Ausnahme: Namen mit _ am Anfang (z. B. _event) gelten als „absichtlich unbenutzt“
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
 
      // Magic Numbers: Zahlen ohne erklärenden Namen
      // - Beispiel: `return x * 60` wird gemeldet
      //   → besser `const MINUTES_PER_HOUR = 60` und `return x * MINUTES_PER_HOUR`
      //   (eine Zahl, die direkt einer Konstante zugewiesen wird, meldet die Regel nicht,
      //   weil der Name sie erklärt)
      // - die JavaScript-Basisregel muss aus sein, sonst wird jede Zahl doppelt gemeldet
      'no-magic-numbers': 'off',
      '@typescript-eslint/no-magic-numbers': [
        'error',
        {
          // 0, 1 und -1 sind fast nie „magisch“ (Zähler, Array-Anfang, „nicht gefunden“)
          ignore: [0, 1, -1],
          // array[2] ist ein Index, keine Magic Number
          ignoreArrayIndexes: true,
          // Werte in Typen wie `type Level = 1 | 2 | 3` sind selbst schon die Erklärung
          ignoreNumericLiteralTypes: true,
        },
      ],
 
      // Vergessene console.log-Ausgaben
      // - AI-Code und Debugging hinterlassen oft console.log, das im Browser der Nutzer landet
      // - console.warn und console.error bleiben erlaubt, weil sie echte Fehlermeldungen sind
      'no-console': ['error', { allow: ['warn', 'error'] }],
    },
  },
)
 