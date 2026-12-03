import { expect, test, type Page } from '@playwright/test';

const STORE_SETTINGS = {
	id: 'a11y-settings',
	storeName: 'Armoniq',
	slogan: 'Precision Instruments & Studio Gear',
	description: 'Curated musical instruments and acoustic studio gear.',
	contact: {
		email: 'support@armoniq.com',
		phone: '+57 300 123 4567',
		address: 'Calle 100 #15-20, Bogota, Colombia',
	},
	socialLinks: {
		instagram: 'https://instagram.com/armoniq',
	},
	currency: 'USD',
};

async function mockBaselineApi(page: Page) {
	await page.route('**/api/v1/store-settings', (route) =>
		route.fulfill({
			status: 200,
			contentType: 'application/json',
			body: JSON.stringify(STORE_SETTINGS),
		}),
	);
	await page.route('**/api/v1/slides/active', (route) =>
		route.fulfill({
			status: 200,
			contentType: 'application/json',
			body: JSON.stringify([
				{
					id: 'slide-a11y-1',
					title: 'Precision Instruments & Studio Gear',
					description: 'Curated instruments for every stage and studio.',
					image: '',
					ctaText: 'Explore Collection',
					ctaLink: '/products',
					order: 1,
					isActive: true,
				},
			]),
		}),
	);
	await page.route('**/api/v1/categories/subcategories/all', (route) =>
		route.fulfill({
			status: 200,
			contentType: 'application/json',
			body: JSON.stringify([]),
		}),
	);
	await page.route('**/api/v1/categories**', (route) =>
		route.fulfill({
			status: 200,
			contentType: 'application/json',
			body: JSON.stringify([]),
		}),
	);
	await page.route('**/api/v1/products/featured**', (route) =>
		route.fulfill({
			status: 200,
			contentType: 'application/json',
			body: JSON.stringify([]),
		}),
	);
	await page.route('**/api/v1/products?**', (route) =>
		route.fulfill({
			status: 200,
			contentType: 'application/json',
			body: JSON.stringify({
				data: [],
				meta: {
					page: 1,
					limit: 12,
					total: 0,
					pages: 1,
					hasNextPage: false,
					hasPreviousPage: false,
				},
			}),
		}),
	);
	await page.route('**/api/v1/banners/active', (route) =>
		route.fulfill({
			status: 200,
			contentType: 'application/json',
			body: JSON.stringify([]),
		}),
	);
	await page.route('**/api/v1/blog**', (route) =>
		route.fulfill({
			status: 200,
			contentType: 'application/json',
			body: JSON.stringify({
				data: [],
				meta: {
					page: 1,
					limit: 9,
					total: 0,
					pages: 1,
					hasNextPage: false,
					hasPreviousPage: false,
				},
			}),
		}),
	);
}

test.describe('Accessibility & Core Web Vitals Baseline (M13)', () => {
	test.beforeEach(async ({ page }) => {
		await mockBaselineApi(page);
	});

	test('provides keyboard skip link, semantic landmarks, single h1, and alt text across core pages', async ({
		page,
	}) => {
		const routes = ['/', '/products', '/blog', '/contact', '/privacy'];

		for (const routePath of routes) {
			await page.goto(routePath);

			// Landmarks
			await expect(page.getByRole('banner')).toBeVisible();
			await expect(page.getByRole('main')).toBeVisible();
			await expect(page.getByRole('contentinfo')).toBeVisible();

			// Single H1 heading per page (auto-waits for hydration/data)
			await expect(page.locator('h1')).toHaveCount(1);

			// Skip-to-main-content link present and targets #main-content
			const skipLink = page.getByRole('link', {
				name: /Skip to main content/i,
			});
			await expect(skipLink).toHaveAttribute('href', '#main-content');

			// Every rendered <img> has a non-null alt attribute
			const missingAltCount = await page.evaluate(() => {
				const images = Array.from(document.querySelectorAll('img'));
				return images.filter((img) => !img.hasAttribute('alt')).length;
			});
			expect(missingAltCount).toBe(0);

			// No horizontal layout overflow
			const hasOverflow = await page.evaluate(
				() =>
					document.documentElement.scrollWidth >
					document.documentElement.clientWidth,
			);
			expect(hasOverflow).toBe(false);
		}
	});
});
