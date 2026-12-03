'use client';

import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/lib/query-keys';
import {
	DEFAULT_STORE_SETTINGS,
	settingsApi,
} from '@/services/api/settings.api';
import type { StoreSettings } from '@/types/branding/store-settings.types';

export function useStoreSettings() {
	return useQuery<StoreSettings>({
		queryKey: QUERY_KEYS.branding.settings(),
		queryFn: () => settingsApi.getStoreSettings(),
		staleTime: 5 * 60_000,
		placeholderData: DEFAULT_STORE_SETTINGS,
		retry: 1,
	});
}
