import { useEffect, useState } from 'react';

/** State that survives closing the page. Anything unreadable or unexpected falls back to the default. */
export function useStored<T>(key: string, fallback: T, isValid: (value: unknown) => value is T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(key) ?? 'null');
      return isValid(saved) ? saved : fallback;
    } catch {
      return fallback;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Private windows may refuse; the page still works for this visit.
    }
  }, [key, value]);
  return [value, setValue] as const;
}

export const isStringList = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string');
export const isOneOf =
  <T>(options: readonly T[]) =>
  (value: unknown): value is T =>
    options.includes(value as T);
