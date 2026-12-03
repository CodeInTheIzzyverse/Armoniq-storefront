import type { AxiosError } from 'axios';
import type { ApiErrorPayload } from '@/types/api/api.types';

export interface ApiClientErrorOptions {
	message: string;
	statusCode: number;
	code?: string;
	details?: string[];
	requestId?: string;
}

function normalizeMessage(payload?: ApiErrorPayload): {
	message: string;
	details?: string[];
} {
	if (!payload?.message) {
		return { message: '' };
	}

	if (Array.isArray(payload.message)) {
		const cleaned = payload.message.filter(
			(item): item is string =>
				typeof item === 'string' && item.trim().length > 0,
		);
		return {
			message: cleaned[0] ?? '',
			details: cleaned.length > 0 ? cleaned : undefined,
		};
	}

	return { message: payload.message };
}

export class ApiClientError extends Error {
	readonly statusCode: number;
	readonly code?: string;
	readonly details?: string[];
	readonly requestId?: string;

	constructor(options: ApiClientErrorOptions) {
		super(options.message);
		this.name = 'ApiClientError';
		this.statusCode = options.statusCode;
		this.code = options.code;
		this.details = options.details;
		this.requestId = options.requestId;
		Object.setPrototypeOf(this, ApiClientError.prototype);
	}

	static fromAxiosError(error: AxiosError<ApiErrorPayload>): ApiClientError {
		if (error.code === 'ECONNABORTED') {
			return new ApiClientError({
				message: 'The request timed out. Please try again.',
				statusCode: 408,
				code: error.code,
			});
		}

		const statusCode = error.response?.status ?? 0;
		const payload = error.response?.data;
		const parsed = normalizeMessage(payload);

		if (statusCode === 0) {
			return new ApiClientError({
				message:
					'Unable to reach the Armoniq server. Please check your connection and try again.',
				statusCode: 0,
				code: error.code ?? 'NETWORK_ERROR',
			});
		}

		return new ApiClientError({
			message:
				parsed.message ||
				payload?.error ||
				error.message ||
				'An unexpected server error occurred.',
			statusCode,
			code: payload?.error ?? error.code,
			details: parsed.details,
			requestId: payload?.requestId,
		});
	}
}
