import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Header } from '@/components/Layout/Header/Header';
import { MobileMenu } from '@/components/Layout/MobileMenu/MobileMenu';
import { DEFAULT_STORE_SETTINGS } from '@/services/api/settings.api';
import { useAuthStore } from '@/store/auth.store';
import { useCartStore } from '@/store/cart.store';
import { useFavoritesStore } from '@/store/favorites.store';
import { useUiStore } from '@/store/ui.store';

const mockPush = vi.fn();
let mockPathname = '/products';

vi.mock('next/navigation', () => ({
	useRouter: () => ({ push: mockPush }),
	usePathname: () => mockPathname,
}));

vi.mock('@/hooks/useStoreSettings', () => ({
	useStoreSettings: () => ({
		data: DEFAULT_STORE_SETTINGS,
		isLoading: false,
	}),
}));

function renderWithQuery(ui: React.ReactNode) {
	const client = new QueryClient({
		defaultOptions: { queries: { retry: false } },
	});
	return render(
		<QueryClientProvider client={client}>{ui}</QueryClientProvider>,
	);
}

describe('Header, Navbar, and MobileMenu', () => {
	beforeEach(() => {
		mockPush.mockReset();
		mockPathname = '/products';
		useUiStore.setState({
			theme: 'system',
			mobileMenuOpen: false,
		});
		useAuthStore.getState().clearSession();
		useCartStore.getState().clearCart();
		useFavoritesStore.getState().clearFavorites();
	});

	it('marks active navigation link with aria-current="page" and submits search queries', async () => {
		const user = userEvent.setup();
		renderWithQuery(<Header />);

		const primaryNav = screen.getByRole('navigation', { name: 'Primary' });
		const shopLink = within(primaryNav).getByRole('link', { name: 'Shop' });
		expect(shopLink).toHaveAttribute('aria-current', 'page');

		const searchInput = screen.getByLabelText(
			/Search musical instruments and studio gear/i,
		);
		await user.type(searchInput, 'Roland RD-88');
		expect(
			screen.getByRole('button', { name: 'Clear search' }),
		).toBeInTheDocument();

		fireEvent.submit(searchInput.closest('form')!);
		expect(mockPush).toHaveBeenCalledWith('/search?q=Roland%20RD-88');

		await user.click(screen.getByRole('button', { name: 'Clear search' }));
		expect(searchInput).toHaveValue('');

		fireEvent.submit(searchInput.closest('form')!);
		expect(mockPush).toHaveBeenLastCalledWith('/search');
	});

	it('cycles theme modes and displays live cart, favorites, and auth states', async () => {
		const user = userEvent.setup();
		useFavoritesStore.getState().toggleFavorite({
			productId: 'prod-1',
			name: 'Fender Jazzmaster',
			slug: 'fender-jazzmaster',
			price: 1200,
			stock: 5,
		});
		useCartStore.getState().addItem({
			productId: 'prod-2',
			name: 'Moog Matriarch',
			slug: 'moog-matriarch',
			price: 1999,
			quantity: 3,
			stock: 10,
		});
		useAuthStore.getState().setSession({
			id: 'cust-1',
			email: 'isabela@armoniq.com',
			firstName: 'Isabela',
			lastName: 'Rojas',
			role: 'CLIENT',
			isEmailVerified: true,
		});

		renderWithQuery(<Header />);

		expect(
			screen.getByRole('link', { name: /Favorites \(1 saved\)/i }),
		).toBeInTheDocument();
		expect(
			screen.getByRole('link', { name: /Shopping cart \(3 items\)/i }),
		).toBeInTheDocument();
		expect(
			screen.getByRole('link', { name: /Account for Isabela/i }),
		).toHaveAttribute('href', '/account');

		const themeBtn = screen.getByRole('button', {
			name: /Color theme: system/i,
		});
		await user.click(themeBtn);
		expect(useUiStore.getState().theme).toBe('light');

		await user.click(
			screen.getByRole('button', { name: /Color theme: light/i }),
		);
		expect(useUiStore.getState().theme).toBe('dark');

		await user.click(
			screen.getByRole('button', { name: /Color theme: dark/i }),
		);
		expect(useUiStore.getState().theme).toBe('system');
	});

	it('opens and closes the MobileMenu drawer via trigger, close button, Escape, and backdrop', async () => {
		const user = userEvent.setup();
		renderWithQuery(
			<>
				<Header />
				<MobileMenu />
			</>,
		);

		const openBtn = screen.getByRole('button', { name: 'Open menu' });
		expect(openBtn).toHaveAttribute('aria-expanded', 'false');

		await user.click(openBtn);
		expect(useUiStore.getState().mobileMenuOpen).toBe(true);
		expect(openBtn).toHaveAttribute('aria-expanded', 'true');

		const dialog = document.getElementById(
			'mobile-nav-drawer',
		) as HTMLDialogElement;
		expect(dialog).toHaveAttribute('open');

		// Submit mobile search inside drawer
		const mobileInput = within(dialog).getByLabelText(
			/Search instruments and gear/i,
		);
		await user.type(mobileInput, 'synth');
		fireEvent.submit(mobileInput.closest('form')!);
		expect(mockPush).toHaveBeenCalledWith('/search?q=synth');
		expect(useUiStore.getState().mobileMenuOpen).toBe(false);

		// Re-open and close via Escape cancel event
		await user.click(openBtn);
		expect(useUiStore.getState().mobileMenuOpen).toBe(true);
		fireEvent(dialog, new Event('cancel', { cancelable: true }));
		expect(useUiStore.getState().mobileMenuOpen).toBe(false);

		// Re-open and close via backdrop click on dialog element
		await user.click(openBtn);
		fireEvent.click(dialog);
		expect(useUiStore.getState().mobileMenuOpen).toBe(false);

		// Re-open, switch theme inside drawer, and close with close button
		await user.click(openBtn);
		await user.click(within(dialog).getByRole('button', { name: 'Dark' }));
		expect(useUiStore.getState().theme).toBe('dark');
		await user.click(
			within(dialog).getByRole('button', { name: 'Close menu' }),
		);
		expect(useUiStore.getState().mobileMenuOpen).toBe(false);
	});
});
