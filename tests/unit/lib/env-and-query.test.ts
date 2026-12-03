import { afterEach, describe, expect, it } from 'vitest';
import {
	getApiBaseUrl,
	getAppBaseUrl,
	getGoogleMapsConfig,
	getWompiPublicConfig,
	normalizeApiBaseUrl,
} from '@/lib/env';
import { createQueryClient, shouldRetryQuery } from '@/lib/query-client';
import { QUERY_KEYS } from '@/lib/query-keys';
import { clampNumber, cn } from '@/lib/utils';
import { ApiClientError } from '@/services/api/api-error';

describe('env normalization and utility helpers', () => {
	const originalEnv = { ...process.env };

	afterEach(() => {
		process.env = { ...originalEnv };
	});

	it('normalizes API base URLs with or without trailing slashes and prefixes', () => {
		expect(normalizeApiBaseUrl('https://armoniq-api.onrender.com/')).toBe(
			'https://armoniq-api.onrender.com/api/v1',
		);
		expect(normalizeApiBaseUrl('https://armoniq-api.onrender.com/api/')).toBe(
			'https://armoniq-api.onrender.com/api/v1',
		);
		expect(
			normalizeApiBaseUrl('https://armoniq-api.onrender.com/api/v1///'),
		).toBe('https://armoniq-api.onrender.com/api/v1');
		expect(normalizeApiBaseUrl(undefined)).toBe(
			'http://localhost:4000/api/v1',
		);
	});

	it('reads public environment variables safely', () => {
		process.env.NEXT_PUBLIC_API_URL = 'https://api.armoniq.test/';
		process.env.NEXT_PUBLIC_APP_URL = 'https://armoniq.vercel.app///';
		process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY = 'maps-key-123';
		process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID = 'map-id-456';
		process.env.NEXT_PUBLIC_WOMPI_PUBLIC_KEY = 'pub_test_123';
		process.env.NEXT_PUBLIC_WOMPI_ENV = 'production';

		expect(getApiBaseUrl()).toBe('https://api.armoniq.test/api/v1');
		expect(getAppBaseUrl()).toBe('https://armoniq.vercel.app');
		expect(getGoogleMapsConfig()).toEqual({
			apiKey: 'maps-key-123',
			mapId: 'map-id-456',
			isConfigured: true,
		});
		expect(getWompiPublicConfig()).toEqual({
			publicKey: 'pub_test_123',
			environment: 'production',
			isConfigured: true,
		});
	});

	it('handles missing optional third-party config values', () => {
		delete process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
		delete process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID;
		delete process.env.NEXT_PUBLIC_WOMPI_PUBLIC_KEY;
		delete process.env.NEXT_PUBLIC_WOMPI_ENV;

		expect(getGoogleMapsConfig().isConfigured).toBe(false);
		expect(getWompiPublicConfig()).toEqual({
			publicKey: '',
			environment: 'sandbox',
			isConfigured: false,
		});
	});

	it('combines class names and clamps numeric ranges', () => {
		expect(cn('a', false, null, undefined, 'b')).toBe('a b');
		expect(clampNumber(15, 0, 10)).toBe(10);
		expect(clampNumber(-3, 0, 10)).toBe(0);
		expect(clampNumber(5, 0, 10)).toBe(5);
	});
});

describe('TanStack Query configuration and key factory', () => {
	it('skips retries on 4xx ApiClientErrors and retries up to 2 times on 5xx/network errors', () => {
		const clientError = new ApiClientError({
			message: 'Not found',
			statusCode: 404,
		});
		const serverError = new ApiClientError({
			message: 'Internal error',
			statusCode: 500,
		});

		expect(shouldRetryQuery(0, clientError)).toBe(false);
		expect(shouldRetryQuery(0, serverError)).toBe(true);
		expect(shouldRetryQuery(1, serverError)).toBe(true);
		expect(shouldRetryQuery(2, serverError)).toBe(false);
		expect(shouldRetryQuery(0, new Error('network'))).toBe(true);
	});

	it('creates a configured QueryClient and deterministic query keys', () => {
		const client = createQueryClient();
		expect(client.getDefaultOptions().queries?.staleTime).toBe(60_000);
		expect(client.getDefaultOptions().mutations?.retry).toBe(false);

		expect(QUERY_KEYS.auth.me()).toEqual(['auth', 'me']);
		expect(QUERY_KEYS.auth.dashboard()).toEqual(['auth', 'dashboard']);
		expect(QUERY_KEYS.branding.settings()).toEqual([
			'branding',
			'store-settings',
		]);
		expect(QUERY_KEYS.home.slides()).toEqual(['home', 'slides']);
		expect(QUERY_KEYS.home.banners()).toEqual(['home', 'banners']);
		expect(QUERY_KEYS.home.featuredProducts()).toEqual([
			'home',
			'featured-products',
		]);
		expect(QUERY_KEYS.products.list({ page: 2 })).toEqual([
			'products',
			'list',
			{ page: 2 },
		]);
		expect(QUERY_KEYS.products.detail('fender-strat')).toEqual([
			'products',
			'detail',
			'fender-strat',
		]);
		expect(QUERY_KEYS.categories.list()).toEqual(['categories', 'list']);
		expect(QUERY_KEYS.categories.subcategoriesAll()).toEqual([
			'categories',
			'subcategories-all',
		]);
		expect(QUERY_KEYS.categories.bySlug('guitars')).toEqual([
			'categories',
			'slug',
			'guitars',
		]);
		expect(QUERY_KEYS.reviews.byProduct('p1')).toEqual([
			'reviews',
			'product',
			'p1',
			{},
		]);
		expect(QUERY_KEYS.reviews.summary('p1')).toEqual([
			'reviews',
			'summary',
			'p1',
		]);
		expect(QUERY_KEYS.cart.current()).toEqual(['cart', 'current']);
		expect(QUERY_KEYS.cart.validation()).toEqual(['cart', 'validation']);
		expect(QUERY_KEYS.favorites.list()).toEqual(['favorites', 'list']);
		expect(QUERY_KEYS.orders.list()).toEqual(['orders', 'list', {}]);
		expect(QUERY_KEYS.orders.detail('o1')).toEqual([
			'orders',
			'detail',
			'o1',
		]);
		expect(QUERY_KEYS.addresses.list()).toEqual(['addresses', 'list']);
		expect(QUERY_KEYS.blog.list()).toEqual(['blog', 'list', {}]);
		expect(QUERY_KEYS.blog.detail('guide')).toEqual([
			'blog',
			'detail',
			'guide',
		]);
	});
});
