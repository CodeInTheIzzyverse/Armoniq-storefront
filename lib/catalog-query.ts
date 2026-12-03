import type {
	CatalogFilters,
	ProductsApiParams,
	ProductSortPreset,
	SortOption,
} from '@/types/catalog/catalog.types';
import type { Category } from '@/types/home/home.types';

export const DEFAULT_CATALOG_LIMIT = 12;

export const SORT_OPTIONS: readonly SortOption[] = [
	{
		value: 'newest',
		label: 'Newest Arrivals',
		sortBy: 'createdAt',
		sortOrder: 'desc',
	},
	{
		value: 'price-asc',
		label: 'Price: Low to High',
		sortBy: 'price',
		sortOrder: 'asc',
	},
	{
		value: 'price-desc',
		label: 'Price: High to Low',
		sortBy: 'price',
		sortOrder: 'desc',
	},
	{
		value: 'rating-desc',
		label: 'Top Rated',
		sortBy: 'rating',
		sortOrder: 'desc',
	},
	{
		value: 'name-asc',
		label: 'Name: A to Z',
		sortBy: 'name',
		sortOrder: 'asc',
	},
];

export const RATING_FILTER_OPTIONS: readonly {
	value: number;
	label: string;
}[] = [
	{ value: 4, label: '4 stars & up' },
	{ value: 3, label: '3 stars & up' },
	{ value: 2, label: '2 stars & up' },
	{ value: 1, label: '1 star & up' },
];

export const DEFAULT_CATALOG_FILTERS: CatalogFilters = {
	q: '',
	categoryId: '',
	subcategoryId: '',
	minPrice: '',
	maxPrice: '',
	minRating: null,
	inStock: false,
	sort: 'newest',
	page: 1,
	limit: DEFAULT_CATALOG_LIMIT,
};

const VALID_SORT_PRESETS = new Set<string>(
	SORT_OPTIONS.map((option) => option.value),
);

const MONGO_ID_PATTERN = /^[a-f0-9]{24}$/i;

function parsePositiveInt(raw: string | null, fallback: number): number {
	if (!raw) {
		return fallback;
	}
	const parsed = Number.parseInt(raw, 10);
	return Number.isFinite(parsed) && parsed >= 1 ? parsed : fallback;
}

function parseNonNegativeNumberString(raw: string | null): string {
	if (!raw) {
		return '';
	}
	const trimmed = raw.trim();
	if (!trimmed) {
		return '';
	}
	const parsed = Number(trimmed);
	return Number.isFinite(parsed) && parsed >= 0 ? String(parsed) : '';
}

function parseMinRating(raw: string | null): number | null {
	if (!raw) {
		return null;
	}
	const parsed = Number(raw);
	if (!Number.isFinite(parsed) || parsed < 1 || parsed > 5) {
		return null;
	}
	return Math.floor(parsed);
}

export function parseCatalogSearchParams(
	params: Pick<URLSearchParams, 'get'>,
	lockedCategoryId?: string,
): CatalogFilters {
	const rawSort = params.get('sort') ?? '';
	const sort: ProductSortPreset = VALID_SORT_PRESETS.has(rawSort)
		? (rawSort as ProductSortPreset)
		: 'newest';

	const q = (params.get('q') ?? params.get('search') ?? '').trim();
	const categoryId =
		lockedCategoryId ??
		(params.get('categoryId') ?? params.get('category') ?? '').trim();
	const subcategoryId = (params.get('subcategoryId') ?? '').trim();

	return {
		q,
		categoryId,
		subcategoryId,
		minPrice: parseNonNegativeNumberString(params.get('minPrice')),
		maxPrice: parseNonNegativeNumberString(params.get('maxPrice')),
		minRating: parseMinRating(params.get('minRating')),
		inStock: params.get('inStock') === 'true',
		sort,
		page: parsePositiveInt(params.get('page'), 1),
		limit: parsePositiveInt(params.get('limit'), DEFAULT_CATALOG_LIMIT),
	};
}

export function buildCatalogSearchParams(
	filters: CatalogFilters,
	options?: { omitCategory?: boolean },
): URLSearchParams {
	const params = new URLSearchParams();

	if (filters.q.trim()) {
		params.set('q', filters.q.trim());
	}
	if (!options?.omitCategory && filters.categoryId.trim()) {
		params.set('categoryId', filters.categoryId.trim());
	}
	if (filters.subcategoryId.trim()) {
		params.set('subcategoryId', filters.subcategoryId.trim());
	}
	if (filters.minPrice.trim()) {
		params.set('minPrice', filters.minPrice.trim());
	}
	if (filters.maxPrice.trim()) {
		params.set('maxPrice', filters.maxPrice.trim());
	}
	if (filters.minRating !== null) {
		params.set('minRating', String(filters.minRating));
	}
	if (filters.inStock) {
		params.set('inStock', 'true');
	}
	if (filters.sort !== 'newest') {
		params.set('sort', filters.sort);
	}
	if (filters.page > 1) {
		params.set('page', String(filters.page));
	}
	if (filters.limit !== DEFAULT_CATALOG_LIMIT) {
		params.set('limit', String(filters.limit));
	}

	return params;
}

export function resolveCategoryIdentifier(
	rawIdentifier: string,
	categories?: readonly Category[],
): string | undefined {
	const trimmed = rawIdentifier.trim();
	if (!trimmed) {
		return undefined;
	}
	if (MONGO_ID_PATTERN.test(trimmed)) {
		return trimmed;
	}
	if (categories && categories.length > 0) {
		const match = categories.find(
			(cat) => cat.slug.toLowerCase() === trimmed.toLowerCase(),
		);
		if (match) {
			return match.id;
		}
	}
	return undefined;
}

export function toProductsApiParams(
	filters: CatalogFilters,
	categories?: readonly Category[],
): ProductsApiParams {
	const sortOption =
		SORT_OPTIONS.find((option) => option.value === filters.sort) ??
		SORT_OPTIONS[0];

	const params: ProductsApiParams = {
		page: Math.max(1, filters.page),
		limit: Math.max(1, filters.limit),
		isActive: true,
		sortBy: sortOption.sortBy,
		sortOrder: sortOption.sortOrder,
	};

	if (filters.q.trim()) {
		params.search = filters.q.trim();
	}

	const resolvedCategoryId = resolveCategoryIdentifier(
		filters.categoryId,
		categories,
	);
	if (resolvedCategoryId) {
		params.categoryId = resolvedCategoryId;
	}

	if (MONGO_ID_PATTERN.test(filters.subcategoryId.trim())) {
		params.subcategoryId = filters.subcategoryId.trim();
	}

	const minPrice = filters.minPrice ? Number(filters.minPrice) : undefined;
	const maxPrice = filters.maxPrice ? Number(filters.maxPrice) : undefined;

	if (minPrice !== undefined && Number.isFinite(minPrice) && minPrice >= 0) {
		params.minPrice = minPrice;
	}
	if (maxPrice !== undefined && Number.isFinite(maxPrice) && maxPrice >= 0) {
		params.maxPrice = maxPrice;
	}
	if (
		params.minPrice !== undefined &&
		params.maxPrice !== undefined &&
		params.minPrice > params.maxPrice
	) {
		const swappedMin = params.maxPrice;
		params.maxPrice = params.minPrice;
		params.minPrice = swappedMin;
	}

	if (filters.minRating !== null) {
		params.minRating = filters.minRating;
	}
	if (filters.inStock) {
		params.inStock = true;
	}

	return params;
}

export function countActiveFilters(
	filters: CatalogFilters,
	options?: { ignoreCategory?: boolean },
): number {
	let count = 0;
	if (filters.q.trim()) {
		count += 1;
	}
	if (!options?.ignoreCategory && filters.categoryId.trim()) {
		count += 1;
	}
	if (filters.subcategoryId.trim()) {
		count += 1;
	}
	if (filters.minPrice.trim() || filters.maxPrice.trim()) {
		count += 1;
	}
	if (filters.minRating !== null) {
		count += 1;
	}
	if (filters.inStock) {
		count += 1;
	}
	return count;
}

export function getPaginationRange(
	currentPage: number,
	totalPages: number,
): Array<number | 'ellipsis'> {
	if (totalPages <= 1) {
		return [1];
	}
	if (totalPages <= 7) {
		return Array.from({ length: totalPages }, (_, index) => index + 1);
	}

	const pages: Array<number | 'ellipsis'> = [1];
	const start = Math.max(2, currentPage - 1);
	const end = Math.min(totalPages - 1, currentPage + 1);

	if (start > 2) {
		pages.push('ellipsis');
	}
	for (let page = start; page <= end; page += 1) {
		pages.push(page);
	}
	if (end < totalPages - 1) {
		pages.push('ellipsis');
	}
	pages.push(totalPages);

	return pages;
}
