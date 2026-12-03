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
		id: '60d0fe4f5311236168a109ca',
		name: 'Guitars',
		slug: 'guitars',
		description: 'Electric and acoustic guitars.',
		isActive: true,
	},
	{
		id: '60d0fe4f5311236168a109cb',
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
		categoryId: '60d0fe4f5311236168a109ca',
		rating: 4.8,
		reviewCount: 24,
		isFeatured: true,
		isActive: true,
	},
];

const MOCK_PAGINATED_PRODUCTS = {
	data: MOCK_FEATURED_PRODUCTS,
	meta: {
		page: 1,
		limit: 12,
		total: 24,
		pages: 2,
		hasNextPage: true,
		hasPreviousPage: false,
	},
};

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

test.describe('Storefront M1–M4 Layout, Home & Product Catalog', () => {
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
		await page.route('**/api/v1/products/slug/fender-player-stratocaster', (route) =>
			route.fulfill({
				status: 200,
				contentType: 'application/json',
				body: JSON.stringify({
					...MOCK_FEATURED_PRODUCTS[0],
					specifications: { brand: 'Fender', frets: 22 },
				}),
			}),
		);
		await page.route('**/api/v1/reviews/products/prod-1/summary', (route) =>
			route.fulfill({
				status: 200,
				contentType: 'application/json',
				body: JSON.stringify({
					averageRating: 4.8,
					totalReviews: 1,
					distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 1 },
				}),
			}),
		);
		await page.route('**/api/v1/reviews/products/prod-1**', (route) =>
			route.fulfill({
				status: 200,
				contentType: 'application/json',
				body: JSON.stringify({
					data: [
						{
							id: 'rev-1',
							userId: 'u-1',
							productId: 'prod-1',
							rating: 5,
							title: 'Amazing Stratocaster',
							comment: 'Great tone out of the box.',
							isApproved: true,
							author: { id: 'u-1', firstName: 'Carlos', lastName: 'Santana' },
							createdAt: '2026-11-30T12:00:00.000Z',
							updatedAt: '2026-11-30T12:00:00.000Z',
						},
					],
					meta: {
						page: 1,
						limit: 6,
						total: 1,
						pages: 1,
						hasNextPage: false,
						hasPreviousPage: false,
					},
				}),
			}),
		);
		await page.route('**/api/v1/products?**', (route) =>
			route.fulfill({
				status: 200,
				contentType: 'application/json',
				body: JSON.stringify(MOCK_PAGINATED_PRODUCTS),
			}),
		);
		await page.route('**/api/v1/banners/active', (route) =>
			route.fulfill({
				status: 200,
				contentType: 'application/json',
				body: JSON.stringify(MOCK_BANNERS),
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
				body: JSON.stringify(isSinglePost ? MOCK_BLOG.data[0] : MOCK_BLOG),
			});
		});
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

		// Shopping Cart Page (M6)
		await page.goto('/cart');
		await expect(
			page.getByRole('heading', { level: 1, name: 'Shopping Cart' }),
		).toBeVisible();
		await expect(
			page.getByText('Fender Player Stratocaster'),
		).toBeVisible();
		await page
			.getByRole('button', {
				name: 'Increase quantity for Fender Player Stratocaster',
			})
			.click();
		await expect(
			page.getByRole('link', { name: /Shopping cart \(2 items\)/i }),
		).toBeVisible();

		// Desktop search navigates to /search?q=...
		const searchInput = page.getByLabel(
			/Search musical instruments and studio gear/i,
		);
		await searchInput.fill('piano');
		await searchInput.press('Enter');
		await expect(page).toHaveURL(/\/search\?q=piano/);
		await expect(
			page.getByRole('heading', {
				level: 1,
				name: /Search results for "piano"/i,
			}),
		).toBeVisible();

		// Catalog filtering, sorting & pagination URL sync
		await page.goto('/products');
		await expect(
			page.getByRole('heading', {
				level: 1,
				name: /Musical Instruments & Studio Gear/i,
			}),
		).toBeVisible();
		await page.getByLabel('Sort by').selectOption('price-asc');
		await expect(page).toHaveURL(/sort=price-asc/);
		await page.getByRole('button', { name: 'Page 2' }).click();
		await expect(page).toHaveURL(/page=2/);

		// Product Details Page (M5)
		await page.goto('/products/fender-player-stratocaster');
		await expect(
			page.getByRole('heading', {
				level: 1,
				name: 'Fender Player Stratocaster',
			}),
		).toBeVisible();
		await expect(
			page.getByRole('heading', { name: 'Technical Specifications' }),
		).toBeVisible();
		await expect(page.getByText('Amazing Stratocaster')).toBeVisible();

		// Authentication Pages (M7)
		await page.goto('/login');
		await expect(
			page.getByRole('heading', { level: 1, name: 'Welcome back' }),
		).toBeVisible();
		await page.goto('/register');
		await expect(
			page.getByRole('heading', {
				level: 1,
				name: 'Create your account',
			}),
		).toBeVisible();
		await page.goto('/forgot-password');
		await expect(
			page.getByRole('heading', {
				level: 1,
				name: 'Forgot your password?',
			}),
		).toBeVisible();

		// Checkout & Payment Result (M8)
		await page.goto('/checkout');
		await expect(
			page.getByText('Sign in to complete checkout'),
		).toBeVisible();
		await page.goto('/checkout/result?status=success');
		await expect(
			page.getByRole('heading', { level: 1, name: 'Order Confirmed' }),
		).toBeVisible();

		// Customer Account & Favorites (M9)
		await page.goto('/favorites');
		await expect(
			page.getByRole('heading', { level: 1, name: 'Favorites' }),
		).toBeVisible();
		await page.goto('/account');
		await expect(
			page.getByText('Sign in to access your account'),
		).toBeVisible();

		// Blog Listing & Article Detail (M10)
		await page.goto('/blog');
		await expect(
			page.getByRole('heading', { level: 1, name: 'Armoniq Blog' }),
		).toBeVisible();
		await expect(
			page.getByText('Choosing Your First Tube Amplifier'),
		).toBeVisible();
		await page.goto('/blog/choosing-first-tube-amplifier');
		await expect(
			page.getByRole('heading', {
				level: 1,
				name: 'Choosing Your First Tube Amplifier',
			}),
		).toBeVisible();

		// Contact, About & Legal Pages (M11)
		await page.goto('/contact');
		await expect(
			page.getByRole('heading', { level: 1, name: /Contact Armoniq/i }),
		).toBeVisible();
		await expect(
			page
				.getByLabel('Armoniq store information')
				.getByRole('link', { name: 'support@armoniq.com' }),
		).toBeVisible();
		await page.goto('/about');
		await expect(
			page.getByRole('heading', { level: 1, name: /About Armoniq/i }),
		).toBeVisible();
		await page.goto('/privacy');
		await expect(
			page.getByRole('heading', { level: 1, name: 'Privacy Policy' }),
		).toBeVisible();
		await page.goto('/terms');
		await expect(
			page.getByRole('heading', { level: 1, name: 'Terms of Service' }),
		).toBeVisible();
		await page.goto('/shipping');
		await expect(
			page.getByRole('heading', { level: 1, name: 'Shipping & Returns' }),
		).toBeVisible();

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

	test('renders custom branded 404 Not Found and 403 Forbidden states', async ({
		page,
	}) => {
		await page.goto('/non-existent-armoniq-route');

		await expect(
			page.getByRole('heading', { level: 1, name: /Page not found/i }),
		).toBeVisible();
		await expect(
			page.getByRole('link', { name: /Return to Homepage/i }),
		).toBeVisible();

		await page.goto('/forbidden');
		await expect(
			page.getByRole('heading', { level: 1, name: /Access denied/i }),
		).toBeVisible();
		await expect(
			page.getByRole('link', { name: /Return to Homepage/i }),
		).toBeVisible();
	});
});
