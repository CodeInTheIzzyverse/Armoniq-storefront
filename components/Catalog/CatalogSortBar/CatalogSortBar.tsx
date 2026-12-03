'use client';

import { SlidersHorizontal } from 'lucide-react';
import { SORT_OPTIONS } from '@/lib/catalog-query';
import type { ProductSortPreset } from '@/types/catalog/catalog.types';
import './CatalogSortBar.scss';

export interface CatalogSortBarProps {
	totalItems: number;
	sort: ProductSortPreset;
	activeFilterCount: number;
	filtersOpen: boolean;
	isFetching?: boolean;
	onSortChange: (nextSort: ProductSortPreset) => void;
	onToggleFilters: () => void;
}

export function CatalogSortBar({
	totalItems,
	sort,
	activeFilterCount,
	filtersOpen,
	isFetching = false,
	onSortChange,
	onToggleFilters,
}: CatalogSortBarProps) {
	const countLabel =
		totalItems === 1
			? '1 instrument found'
			: `${totalItems} instruments found`;

	return (
		<div className="sf-sort-bar">
			<div className="sf-sort-bar__left">
				<button
					type="button"
					className="sf-sort-bar__filter-toggle"
					aria-expanded={filtersOpen}
					aria-controls="catalog-filters-panel"
					onClick={onToggleFilters}
				>
					<SlidersHorizontal size={16} aria-hidden="true" />
					<span>Filters</span>
					{activeFilterCount > 0 ? (
						<span className="sf-sort-bar__count-badge font-mono">
							{activeFilterCount}
						</span>
					) : null}
				</button>

				<p className="sf-sort-bar__results">
					<span className="font-mono">{countLabel}</span>
					{isFetching ? (
						<span className="sf-sort-bar__sync">Updating...</span>
					) : null}
				</p>
			</div>

			<div className="sf-sort-bar__control">
				<label htmlFor="catalog-sort-select" className="sf-sort-bar__label">
					Sort by
				</label>
				<select
					id="catalog-sort-select"
					className="sf-sort-bar__select"
					value={sort}
					onChange={(event) =>
						onSortChange(event.target.value as ProductSortPreset)
					}
				>
					{SORT_OPTIONS.map((option) => (
						<option key={option.value} value={option.value}>
							{option.label}
						</option>
					))}
				</select>
			</div>
		</div>
	);
}
