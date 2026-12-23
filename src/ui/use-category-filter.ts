import { categories } from '@/dictionary/dictionary';
import { isStringList, useStored } from './use-stored';

/** Which categories are open. Remembers the closed ones, so a new category starts open. */
export function useCategoryFilter() {
  const [closed, setClosed] = useStored('closed-categories', [], isStringList);
  const isOpen = (id: string) => !closed.includes(id);
  const isOnly = (id: string) => categories.every((category) => isOpen(category.id) === (category.id === id));
  return {
    isOpen,
    isOnly,
    isEverythingOpen: categories.every(({ id }) => isOpen(id)),
    toggle: (id: string) => setClosed(isOpen(id) ? [...closed, id] : closed.filter((other) => other !== id)),
    only: (id: string) =>
      setClosed(isOnly(id) ? [] : categories.map((category) => category.id).filter((other) => other !== id)),
    open: (id: string) => setClosed(closed.filter((other) => other !== id)),
    openEverything: () => setClosed([]),
  };
}

export type CategoryFilter = ReturnType<typeof useCategoryFilter>;
