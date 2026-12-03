'use client';

import { useState, type FormEvent } from 'react';
import { RotateCcw, Search, Star, X } from 'lucide-react';
import { RATING_FILTER_OPTIONS } from '@/lib/catalog-query';
import { cn } from '@/lib/utils';
import type {
	CatalogFilters,
	Subcategory,
} from '@/types/catalog/catalog.types';
import type { Category } from '@/types/home/home.types';
import './CatalogFiltersPanel.scss';

export interface CatalogFiltersPanelProps {
	filters: CatalogFilters;
	categories: readonly Category[];
	subcategories: readonly Subcategory[];
	activeFilterCount: number;
	lockedCategoryId?: string;
	isOpen: boolean;
	onChange: (patch: Partial<CatalogFilters>) => void;
	onReset: () => void;
	onCloseMobile?: () => void;
}

export function CatalogFiltersPanel({
	filters,
	categories,
	subcategories,
	activeFilterCount,
	lockedCategoryId,
	isOpen,
	onChange,
	onReset,
	onCloseMobile,
}: CatalogFiltersPanelProps) {
	const [draftSearch, setDraftSearch] = useState(filters.q);
	const [draftMinPrice, setDraftMinPrice] = useState(filters.minPrice);
	const [draftMaxPrice, setDraftMaxPrice] = useState(filters.maxPrice);
	const [syncedKey, setSyncedKey] = useState(
		`${filters.q}|${filters.minPrice}|${filters.maxPrice}`,
	);

	// Synchronize local draft inputs when URL filters change externally
	const currentKey = `${filters.q}|${filters.minPrice}|${filters.maxPrice}`;
	if (currentKey !== syncedKey) {
		setSyncedKey(currentKey);
		setDraftSearch(filters.q);
		setDraftMinPrice(filters.minPrice);
		setDraftMaxPrice(filters.maxPrice);
	}

	const activeCategoryId = lockedCategoryId || filters.categoryId;
	const matchingSubcategories = activeCategoryId
		? subcategories.filter((sub) => sub.categoryId === activeCategoryId)
		: [];

	const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		onChange({ q: draftSearch.trim(), page: 1 });
	};

	const handlePriceSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		onChange({
			minPrice: draftMinPrice.trim(),
			maxPrice: draftMaxPrice.trim(),
			page: 1,
		});
	};

	return (
		<aside
			id="catalog-filters-panel"
			className={cn(
				'sf-filters',
				isOpen && 'sf-filters--open',
			)}
			aria-label="Product filters"
		>
			<div className="sf-filters__header">
				<h2 className="sf-filters__title">Filters</h2>
				<div className="sf-filters__header-actions">
					{activeFilterCount > 0 ? (
						<button
							type="button"
							className="sf-filters__reset-btn"
							onClick={onReset}
						>
							<RotateCcw size={13} aria-hidden="true" />
							<span>Reset all</span>
						</button>
					) : null}
					{onCloseMobile ? (
						<button
							type="button"
							className="sf-filters__close-btn"
							aria-label="Close filters"
							onClick={onCloseMobile}
						>
							<X size={16} aria-hidden="true" />
						</button>
					) : null}
				</div>
			</div>

			{/* Keyword Search Filter */}
			<form
				role="search"
				className="sf-filters__group"
				onSubmit={handleSearchSubmit}
				aria-label="Filter by keyword"
			>
				<label htmlFor="catalog-search-input" className="sf-filters__label">
					Search catalog
				</label>
				<div className="sf-filters__search-row">
					<Search
						size={15}
						className="sf-filters__search-icon"
						aria-hidden="true"
					/>
					<input
						id="catalog-search-input"
						type="search"
						value={draftSearch}
						onChange={(event) => setDraftSearch(event.target.value)}
						placeholder="Model, brand, keyword..."
						className="sf-filters__input sf-filters__input--search"
					/>
				</div>
				<button type="submit" className="sf-filters__apply-btn">
					Search
				</button>
			</form>

			{/* Category Filter */}
			{!lockedCategoryId && categories.length > 0 ? (
				<fieldset className="sf-filters__group">
					<legend className="sf-filters__label">Category</legend>
					<div className="sf-filters__chips">
						<button
							type="button"
							className="sf-filters__chip"
							aria-pressed={!filters.categoryId}
							onClick={() =>
								onChange({
									categoryId: '',
									subcategoryId: '',
									page: 1,
								})
							}
						>
							All Categories
						</button>
						{categories.map((category) => {
							const selected =
								filters.categoryId === category.id ||
								filters.categoryId.toLowerCase() ===
									category.slug.toLowerCase();
							return (
								<button
									key={category.id}
									type="button"
									className="sf-filters__chip"
									aria-pressed={selected}
									onClick={() =>
										onChange({
											categoryId: selected
												? ''
												: category.id,
											subcategoryId: '',
											page: 1,
										})
									}
								>
									{category.name}
								</button>
							);
						})}
					</div>
				</fieldset>
			) : null}

			{/* Subcategory Filter */}
			{matchingSubcategories.length > 0 ? (
				<fieldset className="sf-filters__group">
					<legend className="sf-filters__label">Subcategory</legend>
					<div className="sf-filters__chips">
						<button
							type="button"
							className="sf-filters__chip"
							aria-pressed={!filters.subcategoryId}
							onClick={() =>
								onChange({ subcategoryId: '', page: 1 })
							}
						>
							All
						</button>
						{matchingSubcategories.map((sub) => {
							const selected = filters.subcategoryId === sub.id;
							return (
								<button
									key={sub.id}
									type="button"
									className="sf-filters__chip"
									aria-pressed={selected}
									onClick={() =>
										onChange({
											subcategoryId: selected
												? ''
												: sub.id,
											page: 1,
										})
									}
								>
									{sub.name}
								</button>
							);
						})}
					</div>
				</fieldset>
			) : null}

			{/* Price Range Filter */}
			<form
				className="sf-filters__group"
				onSubmit={handlePriceSubmit}
				aria-label="Filter by price range"
			>
				<span className="sf-filters__label">Price range</span>
				<div className="sf-filters__price-grid">
					<div className="sf-filters__field">
						<label
							htmlFor="catalog-min-price"
							className="sf-filters__sublabel"
						>
							Min price
						</label>
						<input
							id="catalog-min-price"
							type="number"
							min={0}
							step="1"
							inputMode="decimal"
							value={draftMinPrice}
							onChange={(event) =>
								setDraftMinPrice(event.target.value)
							}
							placeholder="0"
							className="sf-filters__input font-mono"
						/>
					</div>
					<div className="sf-filters__field">
						<label
							htmlFor="catalog-max-price"
							className="sf-filters__sublabel"
						>
							Max price
						</label>
						<input
							id="catalog-max-price"
							type="number"
							min={0}
							step="1"
							inputMode="decimal"
							value={draftMaxPrice}
							onChange={(event) =>
								setDraftMaxPrice(event.target.value)
							}
							placeholder="Any"
							className="sf-filters__input font-mono"
						/>
					</div>
				</div>
				<button type="submit" className="sf-filters__apply-btn">
					Apply price
				</button>
			</form>

			{/* Minimum Rating Filter */}
			<fieldset className="sf-filters__group">
				<legend className="sf-filters__label">Minimum rating</legend>
				<div className="sf-filters__rating-list">
					<button
						type="button"
						className="sf-filters__rating-btn"
						aria-pressed={filters.minRating === null}
						onClick={() => onChange({ minRating: null, page: 1 })}
					>
						Any rating
					</button>
					{RATING_FILTER_OPTIONS.map((option) => {
						const selected = filters.minRating === option.value;
						return (
							<button
								key={option.value}
								type="button"
								className="sf-filters__rating-btn"
								aria-pressed={selected}
								onClick={() =>
									onChange({
										minRating: selected
											? null
											: option.value,
										page: 1,
									})
								}
							>
								<Star
									size={14}
									className="sf-filters__star"
									fill="currentColor"
									aria-hidden="true"
								/>
								<span>{option.label}</span>
							</button>
						);
					})}
				</div>
			</fieldset>

			{/* Availability Filter */}
			<div className="sf-filters__group">
				<label
					htmlFor="catalog-in-stock"
					className="sf-filters__checkbox-label"
				>
					<input
						id="catalog-in-stock"
						type="checkbox"
						checked={filters.inStock}
						onChange={(event) =>
							onChange({
								inStock: event.target.checked,
								page: 1,
							})
						}
					/>
					<span>In stock only</span>
				</label>
			</div>
		</aside>
	);
}
