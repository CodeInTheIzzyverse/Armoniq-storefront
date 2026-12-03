import { afterEach, describe, expect, it, vi } from 'vitest';
import { isNavLinkActive } from '@/constants/navigation';
import { apiClient } from '@/services/api/client';
import {
	DEFAULT_STORE_SETTINGS,
	sanitizeExternalUrl,
	settingsApi,
} from '@/services/api/settings.api';

describe('settingsApi & navigation helpers', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	describe('sanitizeExternalUrl', () => {
		it('accepts valid http and https URLs', () => {
			expect(sanitizeExternalUrl('https://armoniq.com/logo.png')).toBe(
				'https://armoniq.com/logo.png',
			);
			expect(sanitizeExternalUrl('  http://cdn.armoniq.com/a.svg  ')).toBe(
				'http://cdn.armoniq.com/a.svg',
			);
		});

		it('rejects empty, malformed, and unsafe protocols', () => {
			expect(sanitizeExternalUrl(undefined)).toBeNull();
			expect(sanitizeExternalUrl('   ')).toBeNull();
			expect(sanitizeExternalUrl('not-a-url')).toBeNull();
			expect(sanitizeExternalUrl('javascript:alert(1)')).toBeNull();
			expect(sanitizeExternalUrl('data:text/html,<svg/>')).toBeNull();
		});
	});

	describe('settingsApi.getStoreSettings', () => {
		it('merges remote settings over safe defaults', async () => {
			vi.spyOn(apiClient, 'get').mockResolvedValue({
				data: {
					id: 'settings-1',
					storeName: 'Armoniq Studio',
					slogan: 'Sound Perfected',
					headerLogo: 'https://cdn.armoniq.com/header.png',
					contact: {
						email: 'hello@armoniq.studio',
					},
					socialLinks: {
						instagram: 'https://instagram.com/armoniqstudio',
					},
					currency: 'USD',
				},
			});

			const result = await settingsApi.getStoreSettings();

			expect(result.storeName).toBe('Armoniq Studio');
			expect(result.slogan).toBe('Sound Perfected');
			expect(result.headerLogo).toBe('https://cdn.armoniq.com/header.png');
			expect(result.contact.email).toBe('hello@armoniq.studio');
			expect(result.contact.phone).toBe(
				DEFAULT_STORE_SETTINGS.contact.phone,
			);
			expect(result.socialLinks.instagram).toBe(
				'https://instagram.com/armoniqstudio',
			);
		});

		it('falls back to default storeName when remote storeName is blank', async () => {
			vi.spyOn(apiClient, 'get').mockResolvedValue({
				data: {
					id: 'settings-2',
					storeName: '   ',
					contact: {},
					socialLinks: {},
					currency: 'COP',
				},
			});

			const result = await settingsApi.getStoreSettings();
			expect(result.storeName).toBe(DEFAULT_STORE_SETTINGS.storeName);
		});
	});

	describe('isNavLinkActive', () => {
		it('matches root exactly and nested routes by prefix', () => {
			expect(isNavLinkActive('/', '/')).toBe(true);
			expect(isNavLinkActive('/products', '/')).toBe(false);
			expect(isNavLinkActive('/products', '/products')).toBe(true);
			expect(isNavLinkActive('/products/fender-strat', '/products')).toBe(
				true,
			);
			expect(isNavLinkActive('/products-sale', '/products')).toBe(false);
		});
	});
});
