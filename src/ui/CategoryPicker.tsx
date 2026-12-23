import { categories } from '@/dictionary/dictionary';
import type { CategoryFilter } from './use-category-filter';

/** Stands in for the sidebar where there is no room for it. */
export function CategoryPicker({ filter }: { filter: CategoryFilter }) {
  const only = categories.find(({ id }) => filter.isOnly(id))?.id;
  return (
    <select
      aria-label="Category"
      value={only ?? (filter.isEverythingOpen ? 'all' : 'some')}
      onChange={({ target: { value } }) => (value === 'all' ? filter.openEverything() : filter.only(value))}
      className="bg-background focus-visible:ring-ring h-11 min-w-0 flex-1 rounded-md border px-2 text-base font-semibold outline-none focus-visible:ring-2 min-[1181px]:hidden"
    >
      <option value="all">All categories</option>
      {!only && !filter.isEverythingOpen && (
        <option value="some" disabled>
          Some categories
        </option>
      )}
      {categories.map(({ id, name }) => (
        <option key={id} value={id}>
          {name}
        </option>
      ))}
    </select>
  );
}
