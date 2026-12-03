'use client';

import { useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { authApi } from '@/services/api/auth.api';
import { useAuthStore } from '@/store/auth.store';
import { useUiStore } from '@/store/ui.store';
import type {
	CustomerUser,
	LoginCredentials,
	LoginResponse,
	RegisterPayload,
} from '@/types/auth/auth.types';

function toCustomerUser(response: LoginResponse): CustomerUser {
	return {
		id: response.id,
		firstName: response.firstName,
		lastName: response.lastName,
		email: response.email,
		role: response.role,
		isEmailVerified: true,
	};
}

export function useAuthActions() {
	const queryClient = useQueryClient();
	const setSession = useAuthStore((state) => state.setSession);
	const setStatus = useAuthStore((state) => state.setStatus);
	const clearSession = useAuthStore((state) => state.clearSession);
	const markSessionExpired = useAuthStore(
		(state) => state.markSessionExpired,
	);
	const addToast = useUiStore((state) => state.addToast);

	const login = useCallback(
		async (credentials: LoginCredentials) => {
			setStatus('loading');
			try {
				const response = await authApi.login(credentials);
				setSession(
					toCustomerUser(response),
					response.accessTokenExpiresIn,
				);
				addToast({
					title: `Welcome back, ${response.firstName}`,
					description: 'You are now signed in to Armoniq.',
					variant: 'success',
				});
				return response;
			} catch (error) {
				setStatus('unauthenticated');
				throw error;
			}
		},
		[addToast, setSession, setStatus],
	);

	const register = useCallback(async (payload: RegisterPayload) => {
		return authApi.register(payload);
	}, []);

	const refreshSession = useCallback(async () => {
		try {
			const response = await authApi.refresh();
			setSession(toCustomerUser(response), response.accessTokenExpiresIn);
			return response;
		} catch (error) {
			markSessionExpired();
			queryClient.clear();
			throw error;
		}
	}, [markSessionExpired, queryClient, setSession]);

	const hydrateSession = useCallback(async () => {
		setStatus('loading');
		try {
			const user = await authApi.getMe();
			setSession(user);
			return user;
		} catch {
			clearSession();
			return null;
		}
	}, [clearSession, setSession, setStatus]);

	const logout = useCallback(async () => {
		try {
			await authApi.logout();
		} catch {
			// Always clear local session even if server cookie already expired
		} finally {
			clearSession();
			queryClient.clear();
			addToast({
				title: 'Signed out',
				description: 'You have been signed out safely.',
				variant: 'info',
			});
		}
	}, [addToast, clearSession, queryClient]);

	return {
		login,
		register,
		logout,
		refreshSession,
		hydrateSession,
	};
}
