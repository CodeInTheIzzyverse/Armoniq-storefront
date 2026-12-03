import { beforeEach, describe, expect, it } from 'vitest';
import {
	selectCartSummary,
	useAuthStore,
	useCartStore,
	useFavoritesStore,
	useUiStore,
} from '@/store';

describe('Zustand client stores', () => {
	beforeEach(() => {
		useAuthStore.getState().clearSession();
		useCartStore.getState().clearCart();
		useFavoritesStore.getState().clearFavorites();
		useUiStore.getState().clearToasts();
		useUiStore.getState().setTheme('system');
		useUiStore.getState().setMobileMenuOpen(false);
		useUiStore.getState().setCartDrawerOpen(false);
		useUiStore.getState().setSearchOpen(false);
	});

	it('manages customer auth session lifecycle', () => {
		const user = {
			id: 'u1',
			firstName: 'Carlos',
			lastName: 'Musico',
			email: 'carlos@armoniq.com',
			role: 'CLIENT' as const,
		};

		useAuthStore.getState().setStatus('loading');
		expect(useAuthStore.getState().status).toBe('loading');

		useAuthStore.getState().setSession(user, 900);
		expect(useAuthStore.getState().status).toBe('authenticated');
		expect(useAuthStore.getState().user?.email).toBe('carlos@armoniq.com');
		expect(useAuthStore.getState().sessionExpiresAt).toBeGreaterThan(
			Date.now(),
		);

		useAuthStore.getState().updateSessionExpiry(1200);
		expect(useAuthStore.getState().sessionExpired).toBe(false);

		useAuthStore.getState().setError('Temporary error');
		expect(useAuthStore.getState().error).toBe('Temporary error');

		useAuthStore.getState().markSessionExpired();
		expect(useAuthStore.getState().sessionExpired).toBe(true);
		expect(useAuthStore.getState().status).toBe('unauthenticated');
		expect(useAuthStore.getState().user).toBeNull();
	});

	it('manages shopping cart items, stock clamping, and summary calculations', () => {
		const guitar = {
			productId: 'p1',
			slug: 'fender-strat',
			name: 'Fender Stratocaster',
			price: 899.5,
			quantity: 1,
			stock: 3,
		};

		useCartStore.getState().addItem(guitar);
		useCartStore.getState().addItem({ ...guitar, quantity: 5 });
		expect(useCartStore.getState().items[0]?.quantity).toBe(3);

		useCartStore.getState().updateQuantity('p1', 2);
		const summary = selectCartSummary(useCartStore.getState().items);
		expect(summary).toEqual({
			itemCount: 2,
			uniqueItems: 1,
			subtotal: 1799,
			hasIssues: false,
		});

		useCartStore.getState().setItems([
			{
				...guitar,
				quantity: 1,
				priceChanged: true,
			},
		]);
		expect(selectCartSummary(useCartStore.getState().items).hasIssues).toBe(
			true,
		);

		useCartStore.getState().updateQuantity('p1', 0);
		expect(useCartStore.getState().items).toHaveLength(0);

		useCartStore.getState().addItem({ ...guitar, quantity: 0 });
		expect(useCartStore.getState().items).toHaveLength(0);

		useCartStore.getState().addItem(guitar);
		useCartStore.getState().removeItem('p1');
		expect(useCartStore.getState().items).toHaveLength(0);
	});

	it('toggles, removes, and replaces customer favorites', () => {
		const item = {
			productId: 'p2',
			slug: 'roland-fp-30x',
			name: 'Roland FP-30X',
			price: 749,
		};

		useFavoritesStore.getState().toggleFavorite(item);
		expect(useFavoritesStore.getState().isFavorite('p2')).toBe(true);

		useFavoritesStore.getState().toggleFavorite(item);
		expect(useFavoritesStore.getState().isFavorite('p2')).toBe(false);

		useFavoritesStore.getState().setFavorites([
			{ ...item, addedAt: '2026-12-01T00:00:00.000Z' },
		]);
		expect(useFavoritesStore.getState().items).toHaveLength(1);

		useFavoritesStore.getState().removeFavorite('p2');
		expect(useFavoritesStore.getState().items).toHaveLength(0);
	});

	it('manages UI theme, drawers, and bounded toast queue', () => {
		useUiStore.getState().setTheme('dark');
		expect(useUiStore.getState().theme).toBe('dark');

		useUiStore.getState().toggleMobileMenu();
		expect(useUiStore.getState().mobileMenuOpen).toBe(true);

		useUiStore.getState().setCartDrawerOpen(true);
		useUiStore.getState().setSearchOpen(true);
		expect(useUiStore.getState().cartDrawerOpen).toBe(true);
		expect(useUiStore.getState().searchOpen).toBe(true);

		const toastId = useUiStore.getState().addToast({
			title: 'Added to cart',
			description: 'Fender Stratocaster',
			variant: 'success',
		});
		expect(useUiStore.getState().toasts).toHaveLength(1);

		useUiStore.getState().dismissToast(toastId);
		expect(useUiStore.getState().toasts).toHaveLength(0);
	});
});
