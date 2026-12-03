import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AxiosAdapter, AxiosError, AxiosResponse } from 'axios';
import { ApiClientError } from '@/services/api/api-error';
import {
	createApiClient,
	registerApiClientAuthCallbacks,
	resetApiClientState,
} from '@/services/api/client';
import type { ApiErrorPayload } from '@/types/api/api.types';

function makeAxiosError(
	status: number | undefined,
	data?: ApiErrorPayload,
	code?: string,
	url = '/products',
): AxiosError<ApiErrorPayload> {
	const error = new Error(
		typeof data?.message === 'string' ? data.message : 'Request failed',
	) as AxiosError<ApiErrorPayload>;
	error.isAxiosError = true;
	error.code = code;
	error.config = { url, headers: {} } as AxiosError['config'];
	if (status !== undefined) {
		error.response = {
			status,
			statusText: 'Error',
			headers: {},
			config: error.config!,
			data: data ?? {},
		};
	}
	return error;
}

describe('ApiClientError', () => {
	it('normalizes validation arrays, timeouts, and network errors', () => {
		const validationErr = ApiClientError.fromAxiosError(
			makeAxiosError(400, {
				message: ['Email is invalid', 'Password too short'],
				error: 'Bad Request',
				requestId: 'req-1',
			}),
		);
		expect(validationErr.statusCode).toBe(400);
		expect(validationErr.message).toBe('Email is invalid');
		expect(validationErr.details).toEqual([
			'Email is invalid',
			'Password too short',
		]);
		expect(validationErr.requestId).toBe('req-1');

		const timeoutErr = ApiClientError.fromAxiosError(
			makeAxiosError(undefined, undefined, 'ECONNABORTED'),
		);
		expect(timeoutErr.statusCode).toBe(408);
		expect(timeoutErr.message).toContain('timed out');

		const networkErr = ApiClientError.fromAxiosError(
			makeAxiosError(undefined, undefined, 'ERR_NETWORK'),
		);
		expect(networkErr.statusCode).toBe(0);
		expect(networkErr.code).toBe('ERR_NETWORK');
	});
});

describe('createApiClient interceptors', () => {
	beforeEach(() => {
		resetApiClientState();
	});

	it('retries a 401 request once after a successful refresh', async () => {
		let protectedCalls = 0;
		let refreshCalls = 0;

		const adapter: AxiosAdapter = async (config) => {
			if (config.url?.includes('/auth/refresh')) {
				refreshCalls += 1;
				return {
					data: { ok: true },
					status: 200,
					statusText: 'OK',
					headers: {},
					config,
				} as AxiosResponse;
			}

			protectedCalls += 1;
			if (protectedCalls === 1) {
				const err = makeAxiosError(
					401,
					{ message: 'Unauthorized' },
					undefined,
					config.url,
				);
				err.config = config;
				throw err;
			}

			return {
				data: { id: 'user-1' },
				status: 200,
				statusText: 'OK',
				headers: {},
				config,
			} as AxiosResponse;
		};

		const client = createApiClient('https://api.armoniq.test/api/v1');
		client.defaults.adapter = adapter;

		const response = await client.get<{ id: string }>('/users/me');
		expect(response.data).toEqual({ id: 'user-1' });
		expect(refreshCalls).toBe(1);
		expect(protectedCalls).toBe(2);
	});

	it('triggers onUnauthorized when refresh fails and skips refresh on auth bypass routes', async () => {
		const onUnauthorized = vi.fn();
		const onForbidden = vi.fn();
		registerApiClientAuthCallbacks({ onUnauthorized, onForbidden });

		const adapter: AxiosAdapter = async (config) => {
			if (config.url?.includes('/admin-only')) {
				const err = makeAxiosError(
					403,
					{ message: 'Forbidden' },
					undefined,
					config.url,
				);
				err.config = config;
				throw err;
			}
			const err = makeAxiosError(
				401,
				{ message: 'Invalid credentials' },
				undefined,
				config.url,
			);
			err.config = config;
			throw err;
		};

		const client = createApiClient('https://api.armoniq.test/api/v1');
		client.defaults.adapter = adapter;

		// Login bypasses refresh
		await expect(client.post('/auth/login', {})).rejects.toBeInstanceOf(
			ApiClientError,
		);
		expect(onUnauthorized).not.toHaveBeenCalled();

		// Protected route triggers refresh -> fails -> calls onUnauthorized
		await expect(client.get('/users/me')).rejects.toBeInstanceOf(
			ApiClientError,
		);
		expect(onUnauthorized).toHaveBeenCalledTimes(1);

		// 403 calls onForbidden
		await expect(client.get('/admin-only')).rejects.toBeInstanceOf(
			ApiClientError,
		);
		expect(onForbidden).toHaveBeenCalledTimes(1);
	});
});
