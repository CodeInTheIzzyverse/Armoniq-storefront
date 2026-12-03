import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ThemeMode, ToastMessage } from '@/types/ui/ui.types';

let toastCounter = 0;

function generateToastId(): string {
	if (
		typeof globalThis.crypto !== 'undefined' &&
		typeof globalThis.crypto.randomUUID === 'function'
	) {
		return globalThis.crypto.randomUUID();
	}
	toastCounter += 1;
	return `toast-${Date.now()}-${toastCounter}`;
}

export interface UiState {
	theme: ThemeMode;
	mobileMenuOpen: boolean;
	cartDrawerOpen: boolean;
	searchOpen: boolean;
	toasts: ToastMessage[];
	setTheme: (theme: ThemeMode) => void;
	setMobileMenuOpen: (open: boolean) => void;
	toggleMobileMenu: () => void;
	setCartDrawerOpen: (open: boolean) => void;
	setSearchOpen: (open: boolean) => void;
	addToast: (toast: Omit<ToastMessage, 'id'>) => string;
	dismissToast: (id: string) => void;
	clearToasts: () => void;
}

export const useUiStore = create<UiState>()(
	persist(
		(set) => ({
			theme: 'system',
			mobileMenuOpen: false,
			cartDrawerOpen: false,
			searchOpen: false,
			toasts: [],

			setTheme: (theme) => set({ theme }),

			setMobileMenuOpen: (mobileMenuOpen) => set({ mobileMenuOpen }),

			toggleMobileMenu: () =>
				set((state) => ({ mobileMenuOpen: !state.mobileMenuOpen })),

			setCartDrawerOpen: (cartDrawerOpen) => set({ cartDrawerOpen }),

			setSearchOpen: (searchOpen) => set({ searchOpen }),

			addToast: (toast) => {
				const id = generateToastId();
				set((state) => ({
					toasts: [...state.toasts.slice(-4), { ...toast, id }],
				}));
				return id;
			},

			dismissToast: (id) =>
				set((state) => ({
					toasts: state.toasts.filter((toast) => toast.id !== id),
				})),

			clearToasts: () => set({ toasts: [] }),
		}),
		{
			name: 'armoniq-storefront-ui',
			partialize: (state) => ({ theme: state.theme }),
		},
	),
);
