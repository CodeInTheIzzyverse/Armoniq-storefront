import { create } from 'zustand';
import type { AuthStatus, CustomerUser } from '@/types/auth/auth.types';

export interface AuthState {
	user: CustomerUser | null;
	status: AuthStatus;
	error: string | null;
	sessionExpiresAt: number | null;
	sessionExpired: boolean;
	setSession: (user: CustomerUser, accessTokenExpiresIn?: number) => void;
	updateSessionExpiry: (accessTokenExpiresIn: number) => void;
	setStatus: (status: AuthStatus) => void;
	setError: (error: string | null) => void;
	markSessionExpired: () => void;
	clearSession: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
	user: null,
	status: 'idle',
	error: null,
	sessionExpiresAt: null,
	sessionExpired: false,

	setSession: (user, accessTokenExpiresIn) =>
		set((state) => ({
			user,
			status: 'authenticated',
			error: null,
			sessionExpired: false,
			sessionExpiresAt:
				typeof accessTokenExpiresIn === 'number'
					? Date.now() + accessTokenExpiresIn * 1000
					: state.sessionExpiresAt,
		})),

	updateSessionExpiry: (accessTokenExpiresIn) =>
		set({
			sessionExpiresAt: Date.now() + accessTokenExpiresIn * 1000,
			sessionExpired: false,
		}),

	setStatus: (status) => set({ status }),

	setError: (error) => set({ error }),

	markSessionExpired: () =>
		set({
			user: null,
			status: 'unauthenticated',
			error: 'Your session has expired. Please sign in again.',
			sessionExpiresAt: null,
			sessionExpired: true,
		}),

	clearSession: () =>
		set({
			user: null,
			status: 'unauthenticated',
			error: null,
			sessionExpiresAt: null,
			sessionExpired: false,
		}),
}));
