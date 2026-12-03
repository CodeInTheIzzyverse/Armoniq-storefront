'use client';

import { type ReactNode, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { X } from 'lucide-react';
import { registerApiClientAuthCallbacks } from '@/services/api/client';
import { useAuthStore } from '@/store/auth.store';
import { useUiStore } from '@/store/ui.store';
import { QueryProvider } from './QueryProvider';
import './StorefrontProviders.scss';

function StorefrontRuntimeEffects() {
	const queryClient = useQueryClient();
	const theme = useUiStore((state) => state.theme);
	const toasts = useUiStore((state) => state.toasts);
	const dismissToast = useUiStore((state) => state.dismissToast);
	const markSessionExpired = useAuthStore(
		(state) => state.markSessionExpired,
	);

	useEffect(() => {
		const root = document.documentElement;
		if (theme === 'system') {
			delete root.dataset.theme;
		} else {
			root.dataset.theme = theme;
		}
	}, [theme]);

	useEffect(() => {
		registerApiClientAuthCallbacks({
			onUnauthorized: () => {
				markSessionExpired();
				queryClient.clear();
			},
		});
	}, [markSessionExpired, queryClient]);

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
