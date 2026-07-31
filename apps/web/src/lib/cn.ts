/**
 * Joins class names, dropping falsy entries. Deliberately not `tailwind-merge`:
 * nothing here relies on later classes overriding earlier ones, and an extra
 * dependency for string concatenation is not worth it.
 */
export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}
