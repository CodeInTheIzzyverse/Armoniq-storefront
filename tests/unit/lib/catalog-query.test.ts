import { afterEach, describe, expect, it, vi } from 'vitest';
import {
	buildCatalogSearchParams,
	countActiveFilters,
	DEFAULT_CATALOG_FILTERS,
	getPaginationRange,
	parseCatalogSearchParams,
	resolveCategoryIdentifier,
	toProductsApiParams,
} from '@/lib/catalog-query';
import { catalogApi } from '@/services/api/catalog.api';
import { apiClient } from '@/services/api/client';
import type { Category } from '@/types/home/home.types';

const SAMPLE_CATEGORIES: Category[] = [
	{
		id: '60d0fe4f5311236168a109ca',
		name: 'Guitars',
		slug: 'guitars',
		isActive: true,
	},
];

describe('catalog-query & catalogApi', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('parses and serializes URL search params cleanly while sanitizing invalid values', () => {
		const params = new URLSearchParams(
			'q=fender&category=guitars&subcategoryId=60d0fe4f5311236168a109cb&minPrice=200&maxPrice=1500&minRating=4&inStock=true&sort=price-asc&page=2&limit=24',
		);
		const parsed = parseCatalogSearchParams(params);

		expect(parsed).toEqual({
			q: 'fender',
			categoryId: 'guitars',
			subcategoryId: '60d0fe4f5311236168a109cb',
			minPrice: '200',
			maxPrice: '1500',
			minRating: 4,
			inStock: true,
			sort: 'price-asc',
			page: 2,
			limit: 24,
		});

		const built = buildCatalogSearchParams(parsed);
		expect(built.get('q')).toBe('fender');
		expect(built.get('categoryId')).toBe('guitars');
		expect(built.get('sort')).toBe('price-asc');
		expect(built.get('page')).toBe('2');
		expect(built.get('limit')).toBe('24');

		const invalid = parseCatalogSearchParams(
			new URLSearchParams('minPrice=-5&maxPrice=abc&minRating=9&sort=bad&page=0'),
		);
		expect(invalid).toEqual(DEFAULT_CATALOG_FILTERS);
	});

	it('resolves category slugs to MongoIds and normalizes inverted price ranges', () => {
		expect(
			resolveCategoryIdentifier('guitars', SAMPLE_CATEGORIES),
		).toBe('60d0fe4f5311236168a109ca');
		expect(
			resolveCategoryIdentifier('60d0fe4f5311236168a109ca', SAMPLE_CATEGORIES),
		).toBe('60d0fe4f5311236168a109ca');
		expect(resolveCategoryIdentifier('unknown', SAMPLE_CATEGORIES)).toBeUndefined();

		const apiParams = toProductsApiParams(
			{
				...DEFAULT_CATALOG_FILTERS,
				q: 'strat',
				categoryId: 'guitars',
				subcategoryId: '60d0fe4f5311236168a109cb',
				minPrice: '1200',
				maxPrice: '500',
				minRating: 4,
				inStock: true,
				sort: 'rating-desc',
				page: 3,
			},
			SAMPLE_CATEGORIES,
		);

		expect(apiParams).toEqual({
			page: 3,
			limit: 12,
			isActive: true,
			search: 'strat',
			categoryId: '60d0fe4f5311236168a109ca',
			subcategoryId: '60d0fe4f5311236168a109cb',
			minPrice: 500,
			maxPrice: 1200,
			minRating: 4,
			inStock: true,
			sortBy: 'rating',
			sortOrder: 'desc',
		});
	});

	it('counts active filters and computes pagination ranges with ellipses', () => {
		expect(countActiveFilters(DEFAULT_CATALOG_FILTERS)).toBe(0);
		expect(
			countActiveFilters({
				...DEFAULT_CATALOG_FILTERS,
				q: 'piano',
				categoryId: '60d0fe4f5311236168a109ca',
				minPrice: '100',
				minRating: 4,
				inStock: true,
			}),
		).toBe(5);
		expect(
			countActiveFilters(
				{
					...DEFAULT_CATALOG_FILTERS,
					categoryId: '60d0fe4f5311236168a109ca',
				},
				{ ignoreCategory: true },
			),
		).toBe(0);

		expect(getPaginationRange(1, 1)).toEqual([1]);
		expect(getPaginationRange(2, 5)).toEqual([1, 2, 3, 4, 5]);
		expect(getPaginationRange(5, 10)).toEqual([
			1,
			'ellipsis',
			4,
			5,
			6,
			'ellipsis',
			10,
		]);
	});

	it('calls backend endpoints through catalogApi', async () => {
		const getSpy = vi.spyOn(apiClient, 'get');
		getSpy
			.mockResolvedValueOnce({
				data: {
					data: [],
					meta: {
						page: 1,
						limit: 12,
						total: 0,
						pages: 0,
						hasNextPage: false,
						hasPreviousPage: false,
					},
				},
			})
			.mockResolvedValueOnce({
				data: [
					{ id: 'c1', name: 'Guitars', slug: 'guitars', isActive: true },
					{ id: 'c2', name: 'Inactive', slug: 'inactive', isActive: false },
				],
			})
			.mockResolvedValueOnce({
				data: [
					{ id: 's1', name: 'Electric', slug: 'electric', categoryId: 'c1', isActive: true },
				],
			})
			.mockResolvedValueOnce({
				data: { id: 'c1', name: 'Guitars', slug: 'guitars', isActive: true },
			});

		const productsRes = await catalogApi.getProducts({
			page: 1,
			limit: 12,
			sortBy: 'createdAt',
			sortOrder: 'desc',
		});
		const categories = await catalogApi.getCategories();
		const subcategories = await catalogApi.getSubcategories();
		const category = await catalogApi.getCategoryBySlug('guitars');

		expect(productsRes.data).toEqual([]);
		expect(categories).toHaveLength(1);
		expect(subcategories).toHaveLength(1);
		expect(category.slug).toBe('guitars');
	});
});
