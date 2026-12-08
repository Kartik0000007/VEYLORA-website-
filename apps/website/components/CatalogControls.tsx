import type { Category } from '@veylora/shared';
import CategorySelect from './CategorySelect';
import PriceRangeFilter from './PriceRangeFilter';
import SortSelect from './SortSelect';

export default function CatalogControls({
  categories,
  showCategory = true,
}: {
  categories: Category[];
  showCategory?: boolean;
}) {
  return (
    <div className="flex flex-col gap-4 rounded-sm border border-outline-variant/30 bg-surface-container-low p-4 lg:flex-row lg:items-end lg:justify-between">
      <div className="flex flex-wrap items-end gap-4">
        {showCategory && <CategorySelect categories={categories} />}
        <PriceRangeFilter />
      </div>
      <SortSelect />
    </div>
  );
}
