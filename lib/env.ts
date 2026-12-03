const DEFAULT_API_ORIGIN = 'http://localhost:4000';
const DEFAULT_APP_URL = 'http://localhost:3000';
const API_VERSION_SUFFIX = '/api/v1';

function stripTrailingSlashes(value: string): string {
	let end = value.length;
	while (end > 0 && value.charCodeAt(end - 1) === 47) {
		end -= 1;
	}
	return value.slice(0, end);
}

export function normalizeApiBaseUrl(rawUrl?: string): string {
	const candidate = stripTrailingSlashes(rawUrl?.trim() || DEFAULT_API_ORIGIN);
	if (candidate.endsWith(API_VERSION_SUFFIX)) {
		return candidate;
	}
	if (candidate.endsWith('/api')) {
		return `${candidate}/v1`;
	}
	return `${candidate}${API_VERSION_SUFFIX}`;
}

export function getApiBaseUrl(): string {
	return normalizeApiBaseUrl(process.env.NEXT_PUBLIC_API_URL);
}

export function getAppBaseUrl(): string {
	return stripTrailingSlashes(
		process.env.NEXT_PUBLIC_APP_URL?.trim() || DEFAULT_APP_URL,
	);
}

export function getGoogleMapsConfig(): {
	apiKey: string;
	mapId: string;
	isConfigured: boolean;
} {
	const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim() || '';
	const mapId = process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID?.trim() || '';
	return {
		apiKey,
		mapId,
		isConfigured: apiKey.length > 0,
	};
}

export function getWompiPublicConfig(): {
	publicKey: string;
	environment: 'sandbox' | 'production';
	isConfigured: boolean;
} {
	const publicKey = process.env.NEXT_PUBLIC_WOMPI_PUBLIC_KEY?.trim() || '';
	const rawEnv = process.env.NEXT_PUBLIC_WOMPI_ENV?.trim().toLowerCase();
	return {
		publicKey,
		environment: rawEnv === 'production' ? 'production' : 'sandbox',
		isConfigured: publicKey.length > 0,
	};
}
