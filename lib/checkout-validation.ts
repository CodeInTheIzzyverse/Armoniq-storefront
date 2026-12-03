import { z } from 'zod';
import type {
	PaymentMethod,
	PaymentResultState,
	PaymentStatus,
} from '@/types/checkout/checkout.types';

export const createAddressSchema = z.object({
	name: z
		.string()
		.trim()
		.min(1, 'Address label is required (e.g., Home, Studio).')
		.max(100, 'Label cannot exceed 100 characters.'),
	address: z
		.string()
		.trim()
		.min(3, 'Street address is required.')
		.max(255, 'Address cannot exceed 255 characters.'),
	details: z.string().trim().max(255).optional().or(z.literal('')),
	city: z
		.string()
		.trim()
		.min(2, 'City is required.')
		.max(100, 'City cannot exceed 100 characters.'),
	state: z
		.string()
		.trim()
		.min(2, 'State or department is required.')
		.max(100, 'State cannot exceed 100 characters.'),
	country: z
		.string()
		.trim()
		.min(2, 'Country is required.')
		.max(100, 'Country cannot exceed 100 characters.'),
	postalCode: z.string().trim().max(20).optional().or(z.literal('')),
	isDefault: z.boolean().optional(),
});

export type CreateAddressFormValues = z.infer<typeof createAddressSchema>;

export function resolvePaymentResultState(params: {
	queryStatus?: string | null;
	paymentStatus?: PaymentStatus;
	paymentMethod?: PaymentMethod | string | null;
}): PaymentResultState {
	if (params.paymentStatus === 'COMPLETED') {
		return 'success';
	}
	if (
		params.paymentStatus === 'FAILED' ||
		params.paymentStatus === 'REFUNDED'
	) {
		return 'failed';
	}
	if (params.paymentStatus === 'PENDING') {
		return params.paymentMethod === 'CASH_ON_DELIVERY'
			? 'success'
			: 'pending';
	}

	const normalized = (params.queryStatus ?? '').trim().toLowerCase();
	if (normalized === 'success' || normalized === 'approved') {
		return 'success';
	}
	if (
		normalized === 'failed' ||
		normalized === 'declined' ||
		normalized === 'error'
	) {
		return 'failed';
	}
	return 'pending';
}
