import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { FavoriteItem } from '@/types/favorites/favorites.types';

export interface FavoritesState {
	items: FavoriteItem[];
	setFavorites: (items: FavoriteItem[]) => void;
	toggleFavorite: (item: Omit<FavoriteItem, 'addedAt'>) => void;
	removeFavorite: (productId: string) => void;
	clearFavorites: () => void;
	isFavorite: (productId: string) => boolean;
}

export const useFavoritesStore = create<FavoritesState>()(
	persist(
		(set, get) => ({
			items: [],

			setFavorites: (items) => set({ items }),

			toggleFavorite: (incoming) =>
				set((state) => {
					const exists = state.items.some(
						(item) => item.productId === incoming.productId,
					);
					if (exists) {
						return {
							items: state.items.filter(
								(item) => item.productId !== incoming.productId,
							),
						};
					}

					return {
						items: [
							{
								...incoming,
								addedAt: new Date().toISOString(),
							},
							...state.items,
						],
					};
				}),

			removeFavorite: (productId) =>
				set((state) => ({
					items: state.items.filter(
						(item) => item.productId !== productId,
					),
				})),

			clearFavorites: () => set({ items: [] }),

			isFavorite: (productId) =>
				get().items.some((item) => item.productId === productId),
		}),
		{
			name: 'armoniq-storefront-favorites',
			partialize: (state) => ({ items: state.items }),
		},
	),
);
