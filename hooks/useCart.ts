'use client';

import { useCallback } from 'react';
import { ApiClientError } from '@/services/api/api-error';
import { cartApi, mapServerCartItems } from '@/services/api/cart.api';
import { useAuthStore } from '@/store/auth.store';
import { useCartStore } from '@/store/cart.store';
import { useUiStore } from '@/store/ui.store';
import type {
	CartItem,
	CartValidationIssue,
} from '@/types/cart/cart.types';

export interface LocalValidationResult {
	isValid: boolean;
	issues: CartValidationIssue[];
}

export function validateLocalCartItems(
	items: readonly CartItem[],
): LocalValidationResult {
	const issues: CartValidationIssue[] = [];

	for (const item of items) {
		if (item.isAvailable === false || item.stock <= 0) {
			issues.push({
				productId: item.productId,
				productName: item.name,
				type: 'OUT_OF_STOCK',
				message: `${item.name} is currently out of stock.`,
				availableStock: 0,
			});
		} else if (item.quantity > item.stock) {
			issues.push({
				productId: item.productId,
				productName: item.name,
				type: 'INSUFFICIENT_STOCK',
				message: `Only ${item.stock} unit(s) of ${item.name} available.`,
				availableStock: item.stock,
			});
		}
	}

	return {
		isValid: issues.length === 0,
		issues,
	};
}

export function useCartActions() {
	const setItems = useCartStore((state) => state.setItems);
	const updateLocalQuantity = useCartStore((state) => state.updateQuantity);
	const removeLocalItem = useCartStore((state) => state.removeItem);
	const clearLocalCart = useCartStore((state) => state.clearCart);
	const addToast = useUiStore((state) => state.addToast);

	const syncWithServer = useCallback(async () => {
		if (useAuthStore.getState().status !== 'authenticated') {
			return;
		}
		const localItems = useCartStore.getState().items;
		const serverCart = await cartApi.getCart();
		const serverIds = new Set(
			serverCart.items.map((item) => item.productId),
		);

		let latestCart = serverCart;
		for (const guestItem of localItems) {
			if (!serverIds.has(guestItem.productId) && guestItem.quantity > 0) {
				try {
					latestCart = await cartApi.addItem(
						guestItem.productId,
						guestItem.quantity,
					);
				} catch {
					// Skip unavailable guest items during merge
				}
			}
		}

		setItems(mapServerCartItems(latestCart.items));
	}, [setItems]);

	const validateCart = useCallback(async (): Promise<LocalValidationResult> => {
		if (useAuthStore.getState().status !== 'authenticated') {
			return validateLocalCartItems(useCartStore.getState().items);
		}
		const report = await cartApi.validateCart();
		setItems(mapServerCartItems(report.cart.items, report.issues));
		return {
			isValid: report.isValid,
			issues: report.issues,
		};
	}, [setItems]);

	const updateQuantity = useCallback(
		async (productId: string, quantity: number) => {
			if (useAuthStore.getState().status === 'authenticated') {
				try {
					const updated =
						quantity <= 0
							? await cartApi.removeItem(productId)
							: await cartApi.updateItem(productId, quantity);
					setItems(mapServerCartItems(updated.items));
					return;
				} catch (error) {
					addToast({
						title: 'Could not update quantity',
						description:
							error instanceof ApiClientError
								? error.message
								: 'Please try again.',
						variant: 'error',
					});
					throw error;
				}
			}
			updateLocalQuantity(productId, quantity);
		},
		[addToast, setItems, updateLocalQuantity],
	);

	const removeItem = useCallback(
		async (productId: string, productName?: string) => {
			if (useAuthStore.getState().status === 'authenticated') {
				try {
					const updated = await cartApi.removeItem(productId);
					setItems(mapServerCartItems(updated.items));
				} catch (error) {
					addToast({
						title: 'Could not remove item',
						description:
							error instanceof ApiClientError
								? error.message
								: 'Please try again.',
						variant: 'error',
					});
					throw error;
				}
			} else {
				removeLocalItem(productId);
			}
			addToast({
				title: 'Removed from cart',
				description: productName ?? 'Item removed from your cart.',
				variant: 'info',
			});
		},
		[addToast, removeLocalItem, setItems],
	);

	const clearCart = useCallback(async () => {
		if (useAuthStore.getState().status === 'authenticated') {
			try {
				await cartApi.clearCart();
			} catch (error) {
				addToast({
					title: 'Could not clear cart',
					description:
						error instanceof ApiClientError
							? error.message
							: 'Please try again.',
					variant: 'error',
				});
				throw error;
			}
		}
		clearLocalCart();
		addToast({
			title: 'Cart cleared',
			description: 'All items have been removed from your cart.',
			variant: 'info',
		});
	}, [addToast, clearLocalCart]);

	return {
		syncWithServer,
		validateCart,
		updateQuantity,
		removeItem,
		clearCart,
	};
}
