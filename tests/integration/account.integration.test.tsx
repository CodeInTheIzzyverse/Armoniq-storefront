import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
	AccountDashboardView,
	AddressManagementView,
	FavoritesView,
	OrderDetailView,
	OrderHistoryView,
	ProfileManagementView,
} from '@/components/Account';
import { StorefrontProviders } from '@/components/Providers/StorefrontProviders';
import { accountApi } from '@/services/api/account.api';
import { cartApi } from '@/services/api/cart.api';
import { checkoutApi } from '@/services/api/checkout.api';
import { productDetailApi } from '@/services/api/product-detail.api';
import { useAuthStore } from '@/store/auth.store';
import { useCartStore } from '@/store/cart.store';
import { useFavoritesStore } from '@/store/favorites.store';
import { useUiStore } from '@/store/ui.store';
import type { CustomerAddress, Order } from '@/types/checkout/checkout.types';

const mockPush = vi.fn();

vi.mock('next/navigation', () => ({
	useRouter: () => ({ push: mockPush }),
	usePathname: () => '/account',
}));

const SAMPLE_ADDRESS: CustomerAddress = {
	id: 'addr-1',
	userId: 'cust-1',
	name: 'Home Studio',
	address: 'Calle 100 # 15-20',
	city: 'Bogota',
	state: 'Cundinamarca',
	country: 'Colombia',
	latitude: 4.60971,
	longitude: -74.08175,
	isDefault: true,
};

const SAMPLE_ORDER: Order = {
	id: '60d0fe4f5311236168a109ff',
	userId: 'cust-1',
	items: [
		{
			productId: 'p1',
			name: 'Fender Stratocaster',
			price: 850,
			quantity: 1,
			subtotal: 850,
		},
	],
	subtotal: 850,
	shippingCost: 0,
	total: 850,
	status: 'PENDING',
	paymentMethod: 'CASH_ON_DELIVERY',
	paymentStatus: 'PENDING',
	trackingNumber: 'TRK-12345',
	shippingCarrier: 'DHL Express',
	shippingAddress: {
		address: 'Calle 100 # 15-20',
		city: 'Bogota',
		state: 'Cundinamarca',
		country: 'Colombia',
	},
	createdAt: '2026-12-01T12:00:00Z',
	updatedAt: '2026-12-01T12:00:00Z',
};

function signInCustomer() {
	useAuthStore.getState().setSession({
		id: 'cust-1',
		firstName: 'Isabela',
		lastName: 'Rojas',
		email: 'isa@armoniq.com',
		role: 'CLIENT',
		isEmailVerified: true,
	});
}

describe('Customer Account Portal Integration (M9)', () => {
	beforeEach(() => {
		mockPush.mockReset();
		useAuthStore.getState().clearSession();
		useCartStore.getState().clearCart();
		useFavoritesStore.getState().clearFavorites();
		useUiStore.getState().clearToasts();

		vi.spyOn(cartApi, 'getCart').mockResolvedValue({
			id: 'cart-1',
			userId: 'cust-1',
			items: [],
			totalItems: 0,
			subtotal: 0,
			updatedAt: '2026-12-01T12:00:00Z',
		});
	});

	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('guards account pages when unauthenticated and renders dashboard KPIs when signed in', async () => {
		const guestView = render(
			<StorefrontProviders>
				<AccountDashboardView />
			</StorefrontProviders>,
		);
		expect(
			screen.getByText('Sign in to access your account'),
		).toBeInTheDocument();
		guestView.unmount();

		signInCustomer();
		vi.spyOn(accountApi, 'getDashboard').mockResolvedValue({
			user: {
				id: 'cust-1',
				firstName: 'Isabela',
				lastName: 'Rojas',
				email: 'isa@armoniq.com',
				role: 'CLIENT',
			},
			defaultAddress: SAMPLE_ADDRESS,
			addressesCount: 2,
			ordersCount: 4,
			favoritesCount: 5,
		});
		vi.spyOn(accountApi, 'getMyOrders').mockResolvedValue({
			data: [SAMPLE_ORDER],
			meta: {
				page: 1,
				limit: 3,
				total: 1,
				pages: 1,
				hasNextPage: false,
				hasPreviousPage: false,
			},
		});

		render(
			<StorefrontProviders>
				<AccountDashboardView />
			</StorefrontProviders>,
		);

		expect(
			await screen.findByRole('heading', {
				level: 1,
				name: 'Hello, Isabela',
			}),
		).toBeInTheDocument();
		expect(screen.getByText('4')).toBeInTheDocument();
		expect(screen.getByText('Home Studio')).toBeInTheDocument();
	});

	it('renders OrderHistoryView and OrderDetailView with tracking and cancel action', async () => {
		const user = userEvent.setup();
		signInCustomer();
		vi.spyOn(accountApi, 'getMyOrders').mockResolvedValue({
			data: [SAMPLE_ORDER],
			meta: {
				page: 1,
				limit: 10,
				total: 1,
				pages: 1,
				hasNextPage: false,
				hasPreviousPage: false,
			},
		});
		vi.spyOn(checkoutApi, 'getOrderById').mockResolvedValue(SAMPLE_ORDER);
		const cancelSpy = vi
			.spyOn(accountApi, 'cancelOrder')
			.mockResolvedValue({ ...SAMPLE_ORDER, status: 'CANCELLED' });

		const historyView = render(
			<StorefrontProviders>
				<OrderHistoryView />
			</StorefrontProviders>,
		);
		expect(await screen.findByText('#68A109FF')).toBeInTheDocument();
		historyView.unmount();

		render(
			<StorefrontProviders>
				<OrderDetailView orderId={SAMPLE_ORDER.id} />
			</StorefrontProviders>,
		);
		expect(await screen.findByText('TRK-12345')).toBeInTheDocument();
		await user.click(screen.getByRole('button', { name: 'Cancel Order' }));
		await user.click(
			screen.getByRole('button', { name: 'Confirm Cancel Order' }),
		);
		expect(cancelSpy).toHaveBeenCalledWith(
			SAMPLE_ORDER.id,
			'Cancelled by customer',
		);
	});

	it('supports AddressManagementView CRUD with map coordinates, ProfileManagementView, and FavoritesView', async () => {
		const user = userEvent.setup();
		signInCustomer();

		vi.spyOn(checkoutApi, 'getAddresses').mockResolvedValue([
			{ ...SAMPLE_ADDRESS, isDefault: false },
		]);
		vi.spyOn(accountApi, 'reverseGeocode').mockResolvedValue({
			address: 'Carrera 7 # 32-16',
			city: 'Bogota',
			state: 'Cundinamarca',
			country: 'Colombia',
		});
		const setDefaultSpy = vi
			.spyOn(accountApi, 'setDefaultAddress')
			.mockResolvedValue(SAMPLE_ADDRESS);
		const deleteSpy = vi
			.spyOn(accountApi, 'deleteAddress')
			.mockResolvedValue();

		const addrView = render(
			<StorefrontProviders>
				<AddressManagementView />
			</StorefrontProviders>,
		);

		expect(await screen.findByText('Home Studio')).toBeInTheDocument();
		await user.click(screen.getByRole('button', { name: /Set Default/i }));
		expect(setDefaultSpy).toHaveBeenCalledWith('addr-1');

		await user.click(
			screen.getByRole('button', { name: /Add New Address/i }),
		);
		await user.click(
			screen.getByRole('button', { name: /Use Bogotá Center Pin/i }),
		);
		expect(screen.getByLabelText('Latitude')).toHaveValue(4.60971);

		await user.click(
			screen.getByRole('button', { name: 'Delete Home Studio' }),
		);
		await user.click(
			screen.getByRole('button', { name: 'Confirm Delete' }),
		);
		expect(deleteSpy).toHaveBeenCalledWith('addr-1');
		addrView.unmount();

		// ProfileManagementView
		const updateProfileSpy = vi
			.spyOn(accountApi, 'updateProfile')
			.mockResolvedValue({
				id: 'cust-1',
				firstName: 'Isa',
				lastName: 'Rojas',
				email: 'isa@armoniq.com',
				role: 'CLIENT',
			});
		const changePwdSpy = vi
			.spyOn(accountApi, 'changePassword')
			.mockResolvedValue({ message: 'Password updated' });

		const profileView = render(
			<StorefrontProviders>
				<ProfileManagementView />
			</StorefrontProviders>,
		);
		const firstInput = screen.getByLabelText('First name');
		await user.clear(firstInput);
		await user.type(firstInput, 'Isa');
		await user.click(screen.getByRole('button', { name: 'Save Profile' }));
		expect(updateProfileSpy).toHaveBeenCalled();

		await user.type(
			screen.getByLabelText('Current password'),
			'OldPassword1!',
		);
		await user.type(screen.getByLabelText('New password'), 'NewPassword1!');
		await user.click(
			screen.getByRole('button', { name: 'Update Password' }),
		);
		expect(changePwdSpy).toHaveBeenCalled();
		profileView.unmount();

		// FavoritesView
		vi.spyOn(productDetailApi, 'addToServerCart').mockResolvedValue();
		vi.spyOn(productDetailApi, 'removeServerFavorite').mockResolvedValue();
		useFavoritesStore.getState().toggleFavorite({
			productId: 'p1',
			name: 'Moog Matriarch',
			slug: 'moog-matriarch',
			price: 1999,
			stock: 3,
		});

		render(
			<StorefrontProviders>
				<FavoritesView />
			</StorefrontProviders>,
		);

		expect(screen.getByText('Moog Matriarch')).toBeInTheDocument();
		await user.click(screen.getByRole('button', { name: 'Add to Cart' }));
		expect(await screen.findByText('Added to cart')).toBeInTheDocument();
		expect(useCartStore.getState().items).toHaveLength(1);

		await user.click(
			screen.getByRole('button', {
				name: 'Remove Moog Matriarch from favorites',
			}),
		);
		expect(
			screen.getByText('No favorite instruments yet'),
		).toBeInTheDocument();
	});

	it('covers address editing, profile validation errors, and favorites inside AccountShell', async () => {
		const user = userEvent.setup();
		signInCustomer();

		vi.spyOn(checkoutApi, 'getAddresses').mockResolvedValue([
			SAMPLE_ADDRESS,
		]);
		const updateAddrSpy = vi
			.spyOn(accountApi, 'updateAddress')
			.mockResolvedValue({ ...SAMPLE_ADDRESS, name: 'Studio 2' });

		const editAddrView = render(
			<StorefrontProviders>
				<AddressManagementView />
			</StorefrontProviders>,
		);

		expect(await screen.findByText('Home Studio')).toBeInTheDocument();
		await user.click(screen.getByRole('button', { name: 'Edit' }));
		const labelInput = screen.getByLabelText('Label');
		await user.clear(labelInput);
		await user.type(labelInput, 'Studio 2');
		await user.click(screen.getByRole('button', { name: 'Save Changes' }));
		expect(updateAddrSpy).toHaveBeenCalled();
		editAddrView.unmount();

		// Profile validation errors
		const profileView = render(
			<StorefrontProviders>
				<ProfileManagementView />
			</StorefrontProviders>,
		);
		await user.clear(screen.getByLabelText('First name'));
		await user.click(screen.getByRole('button', { name: 'Save Profile' }));
		expect(
			screen.getByText('First name and last name are required.'),
		).toBeInTheDocument();
		await user.click(
			screen.getByRole('button', { name: 'Update Password' }),
		);
		expect(
			screen.getByText(/Enter your current password/i),
		).toBeInTheDocument();
		profileView.unmount();

		// FavoritesView inAccountShell with out-of-stock item
		useFavoritesStore.getState().toggleFavorite({
			productId: 'p-out',
			name: 'Sold Out Synth',
			slug: 'sold-out-synth',
			price: 500,
			stock: 0,
		});

		render(
			<StorefrontProviders>
				<FavoritesView inAccountShell />
			</StorefrontProviders>,
		);

		expect(
			screen.getByRole('heading', { level: 1, name: 'Saved Favorites' }),
		).toBeInTheDocument();
		await user.click(screen.getByRole('button', { name: 'Add to Cart' }));
		expect(await screen.findByText('Out of stock')).toBeInTheDocument();
	});
});
