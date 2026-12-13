// Absichtlich fehlerhaft: nur zum Testen des Lint-Gates, wird NICHT gemergt
// - any         → @typescript-eslint/no-explicit-any
// - unbenutzt   → @typescript-eslint/no-unused-vars
// - console.log → no-console
// - 60          → @typescript-eslint/no-magic-numbers
export function minutes(x: any): number {
  const unused = 3
  console.log(x)
  return x * 60
}