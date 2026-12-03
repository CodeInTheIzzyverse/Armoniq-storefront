import { expect, test, type Page } from '@playwright/test';

const STORE_SETTINGS = {
	id: 'e2e-settings',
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
		youtube: 'https://youtube.com/@armoniq',
	},
	currency: 'USD',
};

const PRODUCT = {
	id: 'prod-strat-1',
	name: 'Fender Player Stratocaster',
	slug: 'fender-player-stratocaster',
	description: 'Classic electric guitar tone with alder body.',
	price: 849.99,
	stock: 6,
	images: [],
	categoryId: 'cat-guitars',
	rating: 4.9,
	reviewCount: 12,
	isFeatured: true,
	isActive: true,
	specifications: { body: 'Alder', frets: 22 },
};

const BLOG_POST = {
	id: 'post-tube-1',
	authorId: 'author-1',
	author: { id: 'author-1', firstName: 'Carlos', lastName: 'Santana' },
	title: 'Choosing Your First Tube Amplifier',
	slug: 'choosing-first-tube-amplifier',
	excerpt: 'Warm harmonic saturation and dynamic headroom explained.',
	content: '## Why Tubes Matter\n\nVacuum tubes react dynamically to your touch.',
	status: 'published',
	tags: ['Amplifiers', 'Tone'],
	publishedAt: '2026-11-30T12:00:00.000Z',
	createdAt: '2026-11-30T12:00:00.000Z',
	updatedAt: '2026-11-30T12:00:00.000Z',
};

async function mockCommonApi(page: Page) {
	await page.route('**/api/v1/store-settings', (route) =>
		route.fulfill({
			status: 200,
			contentType: 'application/json',
			body: JSON.stringify(STORE_SETTINGS),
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
			body: JSON.stringify([
				{
					id: 'cat-guitars',
					name: 'Guitars',
					slug: 'guitars',
					description: 'Electric and acoustic guitars',
					isActive: true,
				},
			]),
		}),
	);
	await page.route('**/api/v1/products/slug/fender-player-stratocaster', (route) =>
		route.fulfill({
			status: 200,
			contentType: 'application/json',
			body: JSON.stringify(PRODUCT),
		}),
	);
	await page.route('**/api/v1/products?**', (route) =>
		route.fulfill({
			status: 200,
			contentType: 'application/json',
			body: JSON.stringify({
				data: [PRODUCT],
				meta: {
					page: 1,
					limit: 12,
					total: 1,
					pages: 1,
					hasNextPage: false,
					hasPreviousPage: false,
				},
			}),
		}),
	);
	await page.route('**/api/v1/reviews/products/prod-strat-1/summary', (route) =>
		route.fulfill({
			status: 200,
			contentType: 'application/json',
			body: JSON.stringify({
				averageRating: 4.9,
				totalReviews: 0,
				distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
			}),
		}),
	);
	await page.route('**/api/v1/reviews/products/prod-strat-1**', (route) =>
		route.fulfill({
			status: 200,
			contentType: 'application/json',
			body: JSON.stringify({
				data: [],
				meta: {
					page: 1,
					limit: 6,
					total: 0,
					pages: 1,
					hasNextPage: false,
					hasPreviousPage: false,
				},
			}),
		}),
	);
	await page.route('**/api/v1/blog**', (route) => {
		const isSinglePost = route
			.request()
			.url()
			.includes('choosing-first-tube-amplifier');
		return route.fulfill({
			status: 200,
			contentType: 'application/json',
			body: JSON.stringify(
				isSinglePost
					? BLOG_POST
					: {
							data: [BLOG_POST],
							meta: {
								page: 1,
								limit: 9,
								total: 1,
								pages: 1,
								hasNextPage: false,
								hasPreviousPage: false,
							},
						},
			),
		});
	});
}

test.describe('Critical Customer Journeys (M12)', () => {
	test.beforeEach(async ({ page }) => {
		await mockCommonApi(page);
	});

	test('completes catalog discovery -> product detail -> cart quantity & removal journey', async ({
		page,
	}) => {
		await page.goto('/products');
		await expect(
			page.getByText('Fender Player Stratocaster'),
		).toBeVisible();

		await page
			.getByRole('link', { name: 'Fender Player Stratocaster' })
			.first()
			.click();
		await expect(page).toHaveURL(/\/products\/fender-player-stratocaster/);
		await expect(
			page.getByRole('heading', {
				level: 1,
				name: 'Fender Player Stratocaster',
			}),
		).toBeVisible();

		await page.getByRole('button', { name: /Add to cart/i }).click();
		await page.goto('/cart');
		await expect(
			page.getByRole('heading', { level: 1, name: 'Shopping Cart' }),
		).toBeVisible();
		await expect(
			page.getByText('Fender Player Stratocaster'),
		).toBeVisible();

		await page
			.getByRole('button', {
				name: 'Remove Fender Player Stratocaster from cart',
			})
			.click();
		await expect(
			page.getByText(/Your shopping cart is empty/i),
		).toBeVisible();
	});

	test('validates login form and renders checkout payment result states', async ({
		page,
	}) => {
		await page.goto('/login');
		await page.getByRole('button', { name: /Sign In/i }).click();
		await expect(page.getByRole('alert').first()).toBeVisible();

		await page.goto('/checkout/result?status=success');
		await expect(
			page.getByRole('heading', { level: 1, name: 'Order Confirmed' }),
		).toBeVisible();

		await page.goto('/checkout/result?status=failed');
		await expect(
			page.getByRole('heading', { level: 1, name: 'Payment Failed' }),
		).toBeVisible();
	});

	test('navigates blog listing to article detail and submits contact inquiry', async ({
		page,
	}) => {
		await page.goto('/blog');
		await expect(
			page.getByText('Choosing Your First Tube Amplifier'),
		).toBeVisible();
		await page.getByRole('link', { name: 'Read article' }).click();
		await expect(page).toHaveURL(/\/blog\/choosing-first-tube-amplifier/);
		await expect(
			page.getByRole('heading', { level: 2, name: 'Why Tubes Matter' }),
		).toBeVisible();

		await page.goto('/contact');
		await page.getByLabel('Full Name').fill('Carlos Santana');
		await page.getByLabel('Email Address').fill('carlos@example.com');
		await page
			.getByLabel('Message')
			.fill('I would like advice on matching a tube combo with a Stratocaster.');
		await page.getByRole('button', { name: /Send Message/i }).click();
		await expect(
			page.getByText(/Message prepared for Armoniq/i),
		).toBeVisible();
	});
});
