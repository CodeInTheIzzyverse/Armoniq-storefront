import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StorefrontShell } from '@/components/Layout';
import { StorefrontProviders } from '@/components/Providers/StorefrontProviders';
import { apiClient } from '@/services/api/client';
import { useAuthStore } from '@/store/auth.store';
import { useCartStore } from '@/store/cart.store';
import { useFavoritesStore } from '@/store/favorites.store';
import { useUiStore } from '@/store/ui.store';

vi.mock('next/navigation', () => ({
	useRouter: () => ({ push: vi.fn() }),
	usePathname: () => '/',
}));

describe('Global Layout & Dynamic Branding Integration', () => {
	beforeEach(() => {
		useUiStore.setState({ theme: 'system', mobileMenuOpen: false });
		useAuthStore.getState().clearSession();
		useCartStore.getState().clearCart();
		useFavoritesStore.getState().clearFavorites();
	});

	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('hydrates remote store branding into Header, MobileMenu, and Footer with live store counts', async () => {
		vi.spyOn(apiClient, 'get').mockResolvedValue({
			data: {
				id: 'live-settings',
				storeName: 'Armoniq Live',
				slogan: 'Precision Audio Worldwide',
				description: 'Pro studio instruments delivered nationwide.',
				contact: {
					email: 'concierge@armoniq.live',
					phone: '+57 310 555 8888',
					address: 'Medellin, Colombia',
				},
				socialLinks: {
					instagram: 'https://instagram.com/armoniqlive',
				},
				currency: 'COP',
			},
		});

		useCartStore.getState().addItem({
			productId: 'piano-1',
			name: 'Nord Stage 4',
			slug: 'nord-stage-4',
			price: 4999,
			quantity: 2,
			stock: 4,
		});

		const user = userEvent.setup();

		render(
			<StorefrontProviders>
				<StorefrontShell>
					<main id="main-content" tabIndex={-1}>
						<h1>Storefront Home</h1>
					</main>
				</StorefrontShell>
			</StorefrontProviders>,
		);

		const footer = screen.getByRole('contentinfo');
		expect(
			await within(footer).findByText('concierge@armoniq.live'),
		).toBeInTheDocument();
		expect(within(footer).getByText('Medellin, Colombia')).toBeInTheDocument();

		const header = screen.getByRole('banner');
		expect(
			within(header).getByRole('link', {
				name: /Shopping cart \(2 items\)/i,
			}),
		).toBeInTheDocument();

		await user.click(
			within(header).getByRole('button', { name: 'Open menu' }),
		);
		const dialog = document.getElementById(
			'mobile-nav-drawer',
		) as HTMLDialogElement;
		expect(dialog).toHaveAttribute('open');
		expect(within(dialog).getByText('2')).toBeInTheDocument();
	});
});
