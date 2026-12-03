import { BRAND } from '@/constants/brand';
import { API_ENDPOINTS } from '@/constants/routes';
import type { StoreSettings } from '@/types/branding/store-settings.types';
import { apiClient } from './client';

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
	id: 'default',
	storeName: BRAND.name,
	slogan: BRAND.tagline,
	description: BRAND.description,
	contact: {
		email: 'support@armoniq.com',
		phone: '+57 300 123 4567',
		address: 'Calle 100 #15-20, Bogota, Colombia',
	},
	socialLinks: {
		instagram: 'https://instagram.com/armoniq',
		youtube: 'https://youtube.com/@armoniq',
		facebook: 'https://facebook.com/armoniq',
	},
	currency: BRAND.defaultCurrency,
};

export function sanitizeExternalUrl(raw?: string): string | null {
	if (!raw) {
		return null;
	}
	const trimmed = raw.trim();
	if (!trimmed) {
		return null;
	}
	try {
		const parsed = new URL(trimmed);
		if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
			return parsed.toString();
		}
		return null;
	} catch {
		return null;
	}
}

export const settingsApi = {
	async getStoreSettings(): Promise<StoreSettings> {
		const { data } = await apiClient.get<StoreSettings>(
			API_ENDPOINTS.CONTENT.STORE_SETTINGS,
		);
		return {
			...DEFAULT_STORE_SETTINGS,
			...data,
			storeName: data.storeName?.trim() || DEFAULT_STORE_SETTINGS.storeName,
			contact: {
				...DEFAULT_STORE_SETTINGS.contact,
				...data.contact,
			},
			socialLinks: {
				...DEFAULT_STORE_SETTINGS.socialLinks,
				...data.socialLinks,
			},
		};
	},
};
