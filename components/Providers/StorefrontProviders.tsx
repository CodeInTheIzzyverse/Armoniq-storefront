'use client';

import { type ReactNode, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { X } from 'lucide-react';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import { authApi } from '@/services/api/auth.api';
import { cartApi, mapServerCartItems } from '@/services/api/cart.api';
import { registerApiClientAuthCallbacks } from '@/services/api/client';
import { sanitizeExternalUrl } from '@/services/api/settings.api';
import { useAuthStore } from '@/store/auth.store';
import { useCartStore } from '@/store/cart.store';
import { useUiStore } from '@/store/ui.store';
import { QueryProvider } from './QueryProvider';
import './StorefrontProviders.scss';

const REFRESH_LEAD_MS = 60_000;

function StorefrontRuntimeEffects() {
	const queryClient = useQueryClient();
	const { data: storeSettings } = useStoreSettings();
	const theme = useUiStore((state) => state.theme);
	const toasts = useUiStore((state) => state.toasts);
	const dismissToast = useUiStore((state) => state.dismissToast);
	const addToast = useUiStore((state) => state.addToast);

	const authStatus = useAuthStore((state) => state.status);
	const authUserId = useAuthStore((state) => state.user?.id);
	const sessionExpiresAt = useAuthStore((state) => state.sessionExpiresAt);
	const setSession = useAuthStore((state) => state.setSession);
	const markSessionExpired = useAuthStore(
		(state) => state.markSessionExpired,
	);
	const setCartItems = useCartStore((state) => state.setItems);

	// Persist & merge guest cart with authenticated server cart on sign-in
	useEffect(() => {
		if (authStatus !== 'authenticated' || !authUserId) {
			return;
		}
		let active = true;
		const syncCart = async () => {
			try {
				const guestItems = useCartStore.getState().items;
				const serverCart = await cartApi.getCart();
				const serverIds = new Set(
					serverCart.items.map((item) => item.productId),
				);
				let latest = serverCart;
				for (const guest of guestItems) {
					if (!serverIds.has(guest.productId) && guest.quantity > 0) {
						try {
							latest = await cartApi.addItem(
								guest.productId,
								guest.quantity,
							);
						} catch {
							// Ignore unavailable guest items
						}
					}
				}
				if (active) {
					setCartItems(mapServerCartItems(latest.items));
				}
			} catch {
				// Keep local cart intact if server sync is temporarily unavailable
			}
		};
		void syncCart();
		return () => {
			active = false;
		};
	}, [authStatus, authUserId, setCartItems]);

	useEffect(() => {
		const root = document.documentElement;
		if (theme === 'system') {
			delete root.dataset.theme;
		} else {
			root.dataset.theme = theme;
		}
	}, [theme]);

	useEffect(() => {
		const safeFavicon = sanitizeExternalUrl(storeSettings?.favicon);
		if (!safeFavicon) {
			return;
		}
		let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
		if (!link) {
			link = document.createElement('link');
			link.rel = 'icon';
			document.head.appendChild(link);
		}
		link.href = safeFavicon;
	}, [storeSettings?.favicon]);

	useEffect(() => {
		registerApiClientAuthCallbacks({
			onUnauthorized: () => {
				const wasAuthenticated =
					useAuthStore.getState().status === 'authenticated';
				markSessionExpired();
				queryClient.clear();
				if (wasAuthenticated) {
					addToast({
						title: 'Session expired',
						description: 'Please sign in again to continue.',
						variant: 'warning',
					});
				}
			},
			onForbidden: () => {
				addToast({
					title: 'Access denied',
					description:
						'You do not have permission to perform this action.',
					variant: 'warning',
				});
			},
		});
	}, [addToast, markSessionExpired, queryClient]);

	// Proactive silent access-token refresh before expiry
	useEffect(() => {
		if (authStatus !== 'authenticated' || !sessionExpiresAt) {
			return;
		}

		const delay = Math.max(
			5_000,
			sessionExpiresAt - Date.now() - REFRESH_LEAD_MS,
		);

		const timer = globalThis.setTimeout(async () => {
			try {
				const refreshed = await authApi.refresh();
				setSession(
					{
						id: refreshed.id,
						firstName: refreshed.firstName,
						lastName: refreshed.lastName,
						email: refreshed.email,
						role: refreshed.role,
						isEmailVerified: true,
					},
					refreshed.accessTokenExpiresIn,
				);
			} catch {
				markSessionExpired();
				queryClient.clear();
				addToast({
					title: 'Session expired',
					description: 'Please sign in again to continue.',
					variant: 'warning',
				});
			}
		}, delay);

		return () => globalThis.clearTimeout(timer);
	}, [
		addToast,
		authStatus,
		markSessionExpired,
		queryClient,
		sessionExpiresAt,
		setSession,
	]);

	if (toasts.length === 0) {
		return null;
	}

	return (
		<div
			className="sf-toast-region"
			aria-live="polite"
			aria-label="Storefront notifications"
		>
			{toasts.map((toast) => (
				<div
					key={toast.id}
					className={`sf-toast sf-toast--${toast.variant}`}
					role="status"
				>
					<div>
						<p className="sf-toast__title">{toast.title}</p>
						{toast.description && (
							<p className="sf-toast__description">
								{toast.description}
							</p>
						)}
					</div>
					<button
						type="button"
						className="sf-toast__close"
						aria-label={`Dismiss ${toast.title}`}
						onClick={() => dismissToast(toast.id)}
					>
						<X size={16} aria-hidden="true" />
					</button>
				</div>
			))}
		</div>
	);
}

export interface StorefrontProvidersProps {
	children: ReactNode;
}

export function StorefrontProviders({ children }: StorefrontProvidersProps) {
	return (
		<QueryProvider>
			{children}
			<StorefrontRuntimeEffects />
		</QueryProvider>
	);
}
