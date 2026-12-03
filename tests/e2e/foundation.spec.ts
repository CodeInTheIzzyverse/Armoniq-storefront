import { expect, test } from '@playwright/test';

test.describe('Storefront M1 Foundation', () => {
	test('renders the homepage with semantic landmarks and responsive layout', async ({
		page,
	}) => {
		const consoleErrors: string[] = [];
		page.on('console', (msg) => {
			if (msg.type() === 'error') {
				consoleErrors.push(msg.text());
			}
		});

		await page.goto('/');

		await expect(
			page.getByRole('heading', {
				level: 1,
				name: /Precision Instruments & Studio Gear/i,
			}),
		).toBeVisible();
		await expect(
			page.getByRole('heading', { name: /Storefront Foundation/i }),
		).toBeVisible();
		await expect(page.locator('main#main-content')).toBeVisible();

		// Verify mobile viewport renders without horizontal overflow
		await page.setViewportSize({ width: 390, height: 844 });
		const hasHorizontalOverflow = await page.evaluate(
			() =>
				document.documentElement.scrollWidth >
				document.documentElement.clientWidth,
		);
		expect(hasHorizontalOverflow).toBe(false);
		expect(consoleErrors).toEqual([]);
	});
});
