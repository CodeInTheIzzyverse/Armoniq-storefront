import { QueryClient } from '@tanstack/react-query';
import { ApiClientError } from '@/services/api/api-error';

export const CACHE_TIMES = {
	STATIC_STALE_MS: 5 * 60_000,
	STATIC_GC_MS: 30 * 60_000,
	CATALOG_STALE_MS: 2 * 60_000,
	DEFAULT_STALE_MS: 60_000,
	DEFAULT_GC_MS: 10 * 60_000,
	DYNAMIC_STALE_MS: 30_000,
} as const;

export function shouldRetryQuery(
	failureCount: number,
	error: unknown,
): boolean {
	if (error instanceof ApiClientError) {
		if (error.statusCode >= 400 && error.statusCode < 500) {
			return false;
		}
	}

	return failureCount < 2;
}

export function getRetryDelay(attemptIndex: number): number {
	return Math.min(1000 * 2 ** attemptIndex, 5000);
}

export function createQueryClient(): QueryClient {
	return new QueryClient({
		defaultOptions: {
			queries: {
				staleTime: CACHE_TIMES.DEFAULT_STALE_MS,
				gcTime: CACHE_TIMES.DEFAULT_GC_MS,
				retry: shouldRetryQuery,
				retryDelay: getRetryDelay,
				refetchOnWindowFocus: false,
				refetchOnReconnect: true,
			},
			mutations: {
				retry: false,
			},
		},
	});
}
