import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StorefrontProviders } from '@/components/Providers/StorefrontProviders';
import { useAuthActions } from '@/hooks/useAuth';
import { authApi } from '@/services/api/auth.api';
import { useAuthStore } from '@/store/auth.store';
import { useUiStore } from '@/store/ui.store';

function AuthSessionProbe() {
	const { hydrateSession, refreshSession, logout } = useAuthActions();
	const user = useAuthStore((state) => state.user);
	const status = useAuthStore((state) => state.status);

	return (
		<div>
			<p data-testid="auth-status">{status}</p>
			<p data-testid="auth-user">{user?.email ?? 'anonymous'}</p>
			<button
				type="button"
				onClick={() => {
					void hydrateSession();
				}}
			>
				Hydrate
			</button>
			<button
				type="button"
				onClick={() => {
					void refreshSession().catch(() => undefined);
				}}
			>
				Refresh
			</button>
			<button
				type="button"
				onClick={() => {
					void logout();
				}}
			>
				Logout
			</button>
		</div>
	);
}

describe('Authentication Session Synchronization Integration (M7)', () => {
	beforeEach(() => {
		useAuthStore.getState().clearSession();
		useUiStore.getState().clearToasts();
	});

	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('hydrates, refreshes, and logs out customer sessions cleanly', async () => {
		vi.spyOn(authApi, 'getMe').mockResolvedValue({
			id: 'cust-1',
			firstName: 'Isabela',
			lastName: 'Rojas',
			email: 'isa@armoniq.com',
			role: 'CLIENT',
			isEmailVerified: true,
		});
		vi.spyOn(authApi, 'refresh').mockResolvedValue({
			id: 'cust-1',
			firstName: 'Isabela',
			lastName: 'Rojas',
			email: 'isa@armoniq.com',
			role: 'CLIENT',
			accessTokenExpiresIn: 900,
			refreshTokenExpiresIn: 2592000,
		});
		vi.spyOn(authApi, 'logout').mockResolvedValue({
			message: 'Logged out',
		});

		const user = userEvent.setup();

		render(
			<StorefrontProviders>
				<AuthSessionProbe />
			</StorefrontProviders>,
		);

		await user.click(screen.getByRole('button', { name: 'Hydrate' }));
		expect(await screen.findByText('isa@armoniq.com')).toBeInTheDocument();
		expect(screen.getByTestId('auth-status')).toHaveTextContent(
			'authenticated',
		);

		await user.click(screen.getByRole('button', { name: 'Refresh' }));
		expect(useAuthStore.getState().sessionExpiresAt).not.toBeNull();

		await user.click(screen.getByRole('button', { name: 'Logout' }));
		expect(await screen.findByText('anonymous')).toBeInTheDocument();
		expect(screen.getByTestId('auth-status')).toHaveTextContent(
			'unauthenticated',
		);
	});
});
