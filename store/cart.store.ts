import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem, CartSummary } from '@/types/cart/cart.types';

export interface CartState {
	items: CartItem[];
	setItems: (items: CartItem[]) => void;
	addItem: (item: CartItem) => void;
	updateQuantity: (productId: string, quantity: number) => void;
	removeItem: (productId: string) => void;
	clearCart: () => void;
}

function clampQuantity(quantity: number, stock: number): number {
	const safeQty = Math.max(0, Math.floor(quantity));
	if (stock > 0) {
		return Math.min(safeQty, stock);
	}
	return safeQty;
}

export function selectCartSummary(items: readonly CartItem[]): CartSummary {
	let itemCount = 0;
	let subtotal = 0;
	let hasIssues = false;

	for (const item of items) {
		itemCount += item.quantity;
		subtotal += item.price * item.quantity;
		if (
			item.isAvailable === false ||
			item.priceChanged === true ||
			(item.stock >= 0 && item.quantity > item.stock)
		) {
			hasIssues = true;
		}
	}

	return {
		itemCount,
		uniqueItems: items.length,
		subtotal: Math.round(subtotal * 100) / 100,
		hasIssues,
	};
}

export const useCartStore = create<CartState>()(
	persist(
		(set) => ({
			items: [],

			setItems: (items) => set({ items }),

			addItem: (incoming) =>
				set((state) => {
					const existing = state.items.find(
						(item) => item.productId === incoming.productId,
					);
					if (existing) {
						const nextQty = clampQuantity(
							existing.quantity + incoming.quantity,
							incoming.stock || existing.stock,
						);
						return {
							items: state.items.map((item) =>
								item.productId === incoming.productId
									? {
											...item,
											...incoming,
											quantity: nextQty,
										}
									: item,
							),
						};
					}

					const initialQty = clampQuantity(
						incoming.quantity,
						incoming.stock,
					);
					if (initialQty <= 0) {
						return state;
					}

					return {
						items: [
							...state.items,
							{ ...incoming, quantity: initialQty },
						],
					};
				}),

			updateQuantity: (productId, quantity) =>
				set((state) => {
					if (quantity <= 0) {
						return {
							items: state.items.filter(
								(item) => item.productId !== productId,
							),
						};
					}

					return {
						items: state.items.map((item) =>
							item.productId === productId
								? {
										...item,
										quantity: clampQuantity(
											quantity,
											item.stock,
										),
									}
								: item,
						),
					};
				}),

			removeItem: (productId) =>
				set((state) => ({
					items: state.items.filter(
						(item) => item.productId !== productId,
					),
				})),

			clearCart: () => set({ items: [] }),
		}),
		{
			name: 'armoniq-storefront-cart',
			partialize: (state) => ({ items: state.items }),
		},
	),
);
