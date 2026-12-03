import { BRAND } from '@/constants/brand';
import { sanitizeExternalUrl } from '@/services/api/settings.api';

export function formatCurrency(
	amount: number,
	currency: string = BRAND.defaultCurrency,
): string {
	const safeAmount = Number.isFinite(amount) ? amount : 0;
	const normalizedCurrency = currency.trim().toUpperCase() || 'USD';

	try {
		return new Intl.NumberFormat('en-US', {
			style: 'currency',
			currency: normalizedCurrency,
			minimumFractionDigits: normalizedCurrency === 'COP' ? 0 : 2,
			maximumFractionDigits: normalizedCurrency === 'COP' ? 0 : 2,
		}).format(safeAmount);
	} catch {
		return `$${safeAmount.toFixed(2)}`;
	}
}

export function formatDate(isoDate?: string): string {
	if (!isoDate) {
		return '';
	}
	const parsed = new Date(isoDate);
	if (Number.isNaN(parsed.getTime())) {
		return '';
	}
	return new Intl.DateTimeFormat('en-US', {
		month: 'short',
		day: 'numeric',
		year: 'numeric',
		timeZone: 'UTC',
	}).format(parsed);
}

export function sanitizeNavigationHref(raw?: string): {
	href: string;
	isExternal: boolean;
} | null {
	if (!raw) {
		return null;
	}
	const trimmed = raw.trim();
	if (!trimmed) {
		return null;
	}
	if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
		return { href: trimmed, isExternal: false };
	}
	const external = sanitizeExternalUrl(trimmed);
	if (external) {
		return { href: external, isExternal: true };
	}
	return null;
}
