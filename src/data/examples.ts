/* Example searches shown as chips under the Home search field (기획서2 S-8-1, 계획 D2; always shown since DESIGN2 v3.1.0). */
const EXAMPLE_QUERIES = ['Madecassol', 'Fucidin', 'Tylenol', 'Bearse', 'Pancold'] as const;

export function getExampleQueries(): string[] {
  return [...EXAMPLE_QUERIES];
}
