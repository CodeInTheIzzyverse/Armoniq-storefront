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

test.describe('Storefront M1 & M2 Layout and Branding', () => {
	test.beforeEach(async ({ page }) => {
		await page.route('**/api/v1/store-settings', async (route) => {
			await route.fulfill({
				status: 200,
				contentType: 'application/json',
				body: JSON.stringify(MOCK_STORE_SETTINGS),
			});
		});
	});

	test('renders global header, homepage, footer, search, and mobile drawer without overflow', async ({
		page,
	}) => {
		const consoleErrors: string[] = [];
		page.on('console', (msg) => {
			if (msg.type() === 'error') {
				consoleErrors.push(msg.text());
			}
		});

		await page.goto('/');

		// Global landmarks
		await expect(page.getByRole('banner')).toBeVisible();
		await expect(
			page.getByRole('navigation', { name: 'Primary' }),
		).toBeVisible();
		await expect(page.locator('main#main-content')).toBeVisible();
		await expect(page.getByRole('contentinfo')).toBeVisible();

		await expect(
			page.getByRole('heading', {
				level: 1,
				name: /Precision Instruments & Studio Gear/i,
			}),
		).toBeVisible();
		await expect(
			page.getByRole('link', { name: 'support@armoniq.com' }),
		).toBeVisible();

		// Desktop search navigates to /search?q=...
		const searchInput = page.getByLabel(
			/Search musical instruments and studio gear/i,
		);
		await searchInput.fill('piano');
		await searchInput.press('Enter');
		await expect(page).toHaveURL(/\/search\?q=piano/);

		// Mobile viewport & native <dialog> drawer
		await page.setViewportSize({ width: 390, height: 844 });
		await page.goto('/');

		const hasHorizontalOverflow = await page.evaluate(
			() =>
				document.documentElement.scrollWidth >
				document.documentElement.clientWidth,
		);
		expect(hasHorizontalOverflow).toBe(false);

		await page.getByRole('button', { name: 'Open menu' }).click();
		const drawer = page.locator('#mobile-nav-drawer');
		await expect(drawer).toBeVisible();
		await expect(
			drawer.getByRole('navigation', { name: 'Mobile' }),
		).toBeVisible();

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
		await expect(
			page.getByRole('link', { name: /Browse Instruments/i }),
		).toBeVisible();
	});
});
