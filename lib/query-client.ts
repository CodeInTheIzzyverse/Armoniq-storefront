import { QueryClient } from '@tanstack/react-query';
import { ApiClientError } from '@/services/api/api-error';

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

export function createQueryClient(): QueryClient {
	return new QueryClient({
		defaultOptions: {
			queries: {
				staleTime: 60_000,
				gcTime: 10 * 60_000,
				retry: shouldRetryQuery,
				refetchOnWindowFocus: false,
			},
			mutations: {
				retry: false,
			},
		},
	});
}
