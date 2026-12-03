import { expect, test } from '@playwright/test';

const MOCK_STORE_SETTINGS = {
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

const MOCK_SLIDES = [
	{
		id: 'slide-1',
		title: 'Precision Instruments & Studio Gear',
		description: 'Discover guitars, stage pianos, and studio monitors.',
		image: '',
		ctaText: 'Explore Collection',
		ctaLink: '/products',
		order: 1,
		isActive: true,
	},
];

const MOCK_CATEGORIES = [
	{
		id: 'cat-1',
		name: 'Guitars',
		slug: 'guitars',
		description: 'Electric and acoustic guitars.',
		isActive: true,
	},
	{
		id: 'cat-2',
		name: 'Synthesizers',
		slug: 'synthesizers',
		description: 'Analog and digital synthesizers.',
		isActive: true,
	},
];

const MOCK_FEATURED_PRODUCTS = [
	{
		id: 'prod-1',
		name: 'Fender Player Stratocaster',
		slug: 'fender-player-stratocaster',
		description: 'Classic electric guitar tone.',
		price: 849.99,
		stock: 8,
		images: [],
		categoryId: 'cat-1',
		rating: 4.8,
		reviewCount: 24,
		isFeatured: true,
		isActive: true,
	},
];

const MOCK_BANNERS = [
	{
		id: 'ban-1',
		title: 'Studio Upgrade Week',
		description: 'Save on select studio bundles.',
		image: '',
		link: '/products',
		position: 1,
		isActive: true,
	},
];

const MOCK_BLOG = {
	data: [
		{
			id: 'post-1',
			authorId: 'a-1',
			author: { id: 'a-1', firstName: 'Carlos', lastName: 'Santana' },
			title: 'Choosing Your First Tube Amplifier',
			slug: 'choosing-first-tube-amplifier',
			excerpt: 'Everything you need to know about tube amps.',
			content: 'Full article',
			status: 'published',
			tags: ['Amplifiers'],
			publishedAt: '2026-11-30T12:00:00.000Z',
			createdAt: '2026-11-30T12:00:00.000Z',
			updatedAt: '2026-11-30T12:00:00.000Z',
		},
	],
	meta: {
		page: 1,
		limit: 3,
		total: 1,
		pages: 1,
		hasNextPage: false,
		hasPreviousPage: false,
	},
};

test.describe('Storefront M1–M3 Layout, Branding & Home Page', () => {
	test.beforeEach(async ({ page }) => {
		await page.route('**/api/v1/store-settings', (route) =>
			route.fulfill({
				status: 200,
				contentType: 'application/json',
				body: JSON.stringify(MOCK_STORE_SETTINGS),
			}),
		);
		await page.route('**/api/v1/slides/active', (route) =>
			route.fulfill({
				status: 200,
				contentType: 'application/json',
				body: JSON.stringify(MOCK_SLIDES),
			}),
		);
		await page.route('**/api/v1/categories**', (route) =>
			route.fulfill({
				status: 200,
				contentType: 'application/json',
				body: JSON.stringify(MOCK_CATEGORIES),
			}),
		);
		await page.route('**/api/v1/products/featured**', (route) =>
			route.fulfill({
				status: 200,
				contentType: 'application/json',
				body: JSON.stringify(MOCK_FEATURED_PRODUCTS),
			}),
		);
		await page.route('**/api/v1/banners/active', (route) =>
			route.fulfill({
				status: 200,
				contentType: 'application/json',
				body: JSON.stringify(MOCK_BANNERS),
			}),
		);
		await page.route('**/api/v1/blog**', (route) =>
			route.fulfill({
				status: 200,
				contentType: 'application/json',
				body: JSON.stringify(MOCK_BLOG),
			}),
		);
	});

	test('renders all homepage sections responsively with search and mobile drawer', async ({
		page,
	}) => {
		const consoleErrors: string[] = [];
		page.on('console', (msg) => {
			if (msg.type() === 'error') {
				consoleErrors.push(msg.text());
			}
		});

		await page.goto('/');

		// Global landmarks & all 5 homepage sections
		await expect(page.getByRole('banner')).toBeVisible();
		await expect(page.locator('main#main-content')).toBeVisible();
		await expect(page.getByRole('contentinfo')).toBeVisible();

		await expect(
			page.getByRole('heading', {
				level: 1,
				name: /Precision Instruments & Studio Gear/i,
			}),
		).toBeVisible();
		await expect(
			page.getByRole('heading', { name: /Browse Categories/i }),
		).toBeVisible();
		await expect(
			page.getByRole('heading', { name: /Featured Instruments/i }),
		).toBeVisible();
		await expect(
			page.getByText('Fender Player Stratocaster'),
		).toBeVisible();
		await expect(page.getByText('Studio Upgrade Week')).toBeVisible();
		await expect(
			page.getByText('Choosing Your First Tube Amplifier'),
		).toBeVisible();

		// Add featured product to cart updates header badge
		await page
			.getByRole('button', {
				name: 'Add Fender Player Stratocaster to cart',
			})
			.click();
		await expect(
			page.getByRole('link', { name: /Shopping cart \(1 items\)/i }),
		).toBeVisible();

		// Desktop search navigates to /search?q=...
		const searchInput = page.getByLabel(
			/Search musical instruments and studio gear/i,
		);
		await searchInput.fill('piano');
		await searchInput.press('Enter');
		await expect(page).toHaveURL(/\/search\?q=piano/);

		// Tablet & Mobile viewport responsiveness without overflow
		for (const viewport of [
			{ width: 768, height: 1024 },
			{ width: 390, height: 844 },
		]) {
			await page.setViewportSize(viewport);
			await page.goto('/');
			const hasHorizontalOverflow = await page.evaluate(
				() =>
					document.documentElement.scrollWidth >
					document.documentElement.clientWidth,
			);
			expect(hasHorizontalOverflow).toBe(false);
		}

		// Native <dialog> mobile drawer at 390px
		await page.getByRole('button', { name: 'Open menu' }).click();
		const drawer = page.locator('#mobile-nav-drawer');
		await expect(drawer).toBeVisible();
		await drawer.getByRole('button', { name: 'Close menu' }).click();
		await expect(drawer).not.toBeVisible();

		expect(consoleErrors).toEqual([]);
	});

	test('renders custom branded 404 Not Found state for unknown routes', async ({
		page,
	}) => {
		await page.goto('/non-existent-armoniq-route');

		await expect(
			page.getByRole('heading', { level: 1, name: /Page not found/i }),
		).toBeVisible();
		await expect(
			page.getByRole('link', { name: /Return to Homepage/i }),
		).toBeVisible();
	});
});
