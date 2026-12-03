import { describe, expect, it } from 'vitest';
import {
	buildResponsiveSrcSet,
	IMAGE_PRESETS,
	optimizeCloudinaryUrl,
} from '@/lib/image-optimization';
import { CACHE_TIMES, createQueryClient, getRetryDelay } from '@/lib/query-client';

describe('image-optimization utilities', () => {
	const cloudinaryUrl =
		'https://res.cloudinary.com/armoniq/image/upload/v1700000000/products/stratocaster.jpg';

	it('returns null for empty or unsafe URLs', () => {
		expect(optimizeCloudinaryUrl(undefined)).toBeNull();
		expect(optimizeCloudinaryUrl('javascript:alert(1)')).toBeNull();
	});

	it('injects Cloudinary f_auto, q_auto, dpr_auto, width, height, and crop transforms', () => {
		const optimized = optimizeCloudinaryUrl(cloudinaryUrl, {
			width: 640,
			height: 480,
			crop: 'fill',
		});

		expect(optimized).toBe(
			'https://res.cloudinary.com/armoniq/image/upload/f_auto,q_auto,dpr_auto,w_640,h_480,c_fill/v1700000000/products/stratocaster.jpg',
		);
	});

	it('does not double-transform already transformed Cloudinary URLs', () => {
		const preTransformed =
			'https://res.cloudinary.com/armoniq/image/upload/f_webp,q_80/v1700000000/products/strat.jpg';
		expect(optimizeCloudinaryUrl(preTransformed, { width: 800 })).toBe(
			preTransformed,
		);
	});

	it('passes through non-Cloudinary external URLs unchanged', () => {
		const unsplash = 'https://images.unsplash.com/photo-12345';
		expect(optimizeCloudinaryUrl(unsplash, { width: 800 })).toBe(unsplash);
		expect(buildResponsiveSrcSet(unsplash, IMAGE_PRESETS.productCard.widths)).toBeUndefined();
	});

	it('builds a responsive srcSet for Cloudinary URLs', () => {
		const srcSet = buildResponsiveSrcSet(cloudinaryUrl, [320, 640]);
		expect(srcSet).toContain('w_320,c_limit');
		expect(srcSet).toContain('320w');
		expect(srcSet).toContain('w_640,c_limit');
		expect(srcSet).toContain('640w');
		expect(buildResponsiveSrcSet(undefined, [320])).toBeUndefined();
	});
});

describe('query-client caching & backoff policy', () => {
	it('computes capped exponential retry backoff', () => {
		expect(getRetryDelay(0)).toBe(1000);
		expect(getRetryDelay(1)).toBe(2000);
		expect(getRetryDelay(2)).toBe(4000);
		expect(getRetryDelay(5)).toBe(5000);
	});

	it('creates a QueryClient with tuned cache defaults', () => {
		const client = createQueryClient();
		const defaults = client.getDefaultOptions().queries;
		expect(defaults?.staleTime).toBe(CACHE_TIMES.DEFAULT_STALE_MS);
		expect(defaults?.gcTime).toBe(CACHE_TIMES.DEFAULT_GC_MS);
		expect(defaults?.refetchOnWindowFocus).toBe(false);
		expect(defaults?.refetchOnReconnect).toBe(true);
	});
});
