export type ProductSortBy = 'createdAt' | 'price' | 'rating' | 'name';

export type SortOrder = 'asc' | 'desc';

export type ProductSortPreset =
	| 'newest'
	| 'price-asc'
	| 'price-desc'
	| 'rating-desc'
	| 'name-asc';

export interface Subcategory {
	id: string;
	name: string;
	slug: string;
	categoryId: string;
	description?: string;
	image?: string;
	isActive: boolean;
	createdAt?: string;
	updatedAt?: string;
}

export interface CatalogFilters {
	q: string;
	categoryId: string;
	subcategoryId: string;
	minPrice: string;
	maxPrice: string;
	minRating: number | null;
	inStock: boolean;
	sort: ProductSortPreset;
	page: number;
	limit: number;
}

export interface ProductsApiParams {
	page: number;
	limit: number;
	search?: string;
	categoryId?: string;
	subcategoryId?: string;
	minPrice?: number;
	maxPrice?: number;
	minRating?: number;
	inStock?: boolean;
	isActive?: boolean;
	sortBy: ProductSortBy;
	sortOrder: SortOrder;
}

export interface SortOption {
	value: ProductSortPreset;
	label: string;
	sortBy: ProductSortBy;
	sortOrder: SortOrder;
}
