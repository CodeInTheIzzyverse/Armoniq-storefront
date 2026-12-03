import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CheckoutView, PaymentResultView } from '@/components/Checkout';
import { StorefrontProviders } from '@/components/Providers/StorefrontProviders';
import { cartApi } from '@/services/api/cart.api';
import { checkoutApi } from '@/services/api/checkout.api';
import { useAuthStore } from '@/store/auth.store';
import { useCartStore } from '@/store/cart.store';
import { useUiStore } from '@/store/ui.store';
import type {
	CustomerAddress,
	Order,
	PaymentResponse,
} from '@/types/checkout/checkout.types';

const mockPush = vi.fn();
let mockSearchParams = new URLSearchParams();

vi.mock('next/navigation', () => ({
	useRouter: () => ({ push: mockPush }),
	useSearchParams: () => mockSearchParams,
}));

const SAMPLE_ADDRESS: CustomerAddress = {
	id: '60d0fe4f5311236168a109ca',
	userId: 'cust-1',
	name: 'Home Studio',
	address: 'Calle 100 # 15-20',
	city: 'Bogota',
	state: 'Cundinamarca',
	country: 'Colombia',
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
	shippingAddress: {
		name: 'Home Studio',
		address: 'Calle 100 # 15-20',
		city: 'Bogota',
		state: 'Cundinamarca',
		country: 'Colombia',
	},
	createdAt: '2026-12-01T12:00:00Z',
	updatedAt: '2026-12-01T12:00:00Z',
};

describe('Checkout, Address Selection, COD, Wompi & Result Pages (M8)', () => {
	beforeEach(() => {
		mockPush.mockReset();
		mockSearchParams = new URLSearchParams();
		useAuthStore.getState().clearSession();
		useCartStore.getState().clearCart();
		useUiStore.getState().clearToasts();

		vi.spyOn(cartApi, 'getCart').mockResolvedValue({
			id: 'cart-1',
			userId: 'cust-1',
			items: [
				{
					productId: 'p1',
					name: 'Fender Stratocaster',
					slug: 'fender-stratocaster',
					price: 850,
					quantity: 1,
					subtotal: 850,
					stock: 5,
					isActive: true,
				},
			],
			totalItems: 1,
			subtotal: 850,
			updatedAt: '2026-12-01T12:00:00Z',
		});
	});

	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('prompts unauthenticated users to sign in before checkout', () => {
		render(
			<StorefrontProviders>
				<CheckoutView />
			</StorefrontProviders>,
		);

		expect(
			screen.getByText('Sign in to complete checkout'),
		).toBeInTheDocument();
		expect(
			screen.getByRole('link', { name: 'Sign in to Checkout' }),
		).toHaveAttribute('href', '/login?next=%2Fcheckout');
	});

	it('creates a new address, blocks invalid cart, and completes Cash on Delivery checkout', async () => {
		const user = userEvent.setup();
		useAuthStore.getState().setSession({
			id: 'cust-1',
			firstName: 'Isabela',
			lastName: 'Rojas',
			email: 'isa@armoniq.com',
			role: 'CLIENT',
			isEmailVerified: true,
		});
		useCartStore.getState().setItems([
			{
				productId: 'p1',
				name: 'Fender Stratocaster',
				slug: 'fender-stratocaster',
				price: 850,
				quantity: 1,
				stock: 5,
			},
		]);

		vi.spyOn(checkoutApi, 'getAddresses')
			.mockResolvedValueOnce([])
			.mockResolvedValue([SAMPLE_ADDRESS]);
		vi.spyOn(checkoutApi, 'createAddress').mockResolvedValue(
			SAMPLE_ADDRESS,
		);
		vi.spyOn(cartApi, 'validateCart')
			.mockResolvedValueOnce({
				isValid: false,
				issues: [
					{
						productId: 'p1',
						type: 'OUT_OF_STOCK',
						message: 'Fender Stratocaster is out of stock.',
					},
				],
				cart: {
					id: 'cart-1',
					userId: 'cust-1',
					items: [],
					totalItems: 0,
					subtotal: 0,
					updatedAt: '2026-12-01T12:00:00Z',
				},
			})
			.mockResolvedValueOnce({
				isValid: true,
				issues: [],
				cart: {
					id: 'cart-1',
					userId: 'cust-1',
					items: [],
					totalItems: 1,
					subtotal: 850,
					updatedAt: '2026-12-01T12:00:00Z',
				},
			});
		vi.spyOn(checkoutApi, 'createOrder').mockResolvedValue(SAMPLE_ORDER);
		vi.spyOn(checkoutApi, 'initiatePayment').mockResolvedValue({
			id: 'pay-1',
			orderId: SAMPLE_ORDER.id,
			userId: 'cust-1',
			provider: 'CASH_ON_DELIVERY',
			method: 'CASH_ON_DELIVERY',
			amount: 850,
			currency: 'USD',
			status: 'PENDING',
			reference: 'ARM-COD-1',
			instructions: 'Have cash ready upon delivery.',
			createdAt: '2026-12-01T12:00:00Z',
			updatedAt: '2026-12-01T12:00:00Z',
		});

		render(
			<StorefrontProviders>
				<CheckoutView />
			</StorefrontProviders>,
		);

		// Create new address inline
		await user.type(await screen.findByLabelText('Address label'), 'Home Studio');
		await user.type(screen.getByLabelText('Street address'), 'Calle 100 # 15-20');
		await user.type(screen.getByLabelText('City'), 'Bogota');
		await user.type(screen.getByLabelText('State / Department'), 'Cundinamarca');
		await user.click(
			screen.getByRole('button', { name: 'Save & Use Address' }),
		);

		expect(await screen.findByText('Home Studio')).toBeInTheDocument();

		// First attempt hits validation failure
		await user.click(
			screen.getByRole('button', {
				name: /Place Order \(Cash on Delivery\)/i,
			}),
		);
		expect(
			await screen.findByText('Fender Stratocaster is out of stock.'),
		).toBeInTheDocument();

		// Second attempt succeeds -> COD result redirect
		await user.click(
			screen.getByRole('button', {
				name: /Place Order \(Cash on Delivery\)/i,
			}),
		);
		expect(mockPush).toHaveBeenCalledWith(
			`/checkout/result?orderId=${SAMPLE_ORDER.id}&status=success&method=CASH_ON_DELIVERY`,
		);
	});

	it('initiates Wompi Sandbox checkout and displays payment handoff card', async () => {
		const user = userEvent.setup();
		useAuthStore.getState().setSession({
			id: 'cust-1',
			firstName: 'Isabela',
			lastName: 'Rojas',
			email: 'isa@armoniq.com',
			role: 'CLIENT',
			isEmailVerified: true,
		});
		useCartStore.getState().setItems([
			{
				productId: 'p1',
				name: 'Fender Stratocaster',
				slug: 'fender-stratocaster',
				price: 850,
				quantity: 1,
				stock: 5,
			},
		]);

		vi.spyOn(checkoutApi, 'getAddresses').mockResolvedValue([
			SAMPLE_ADDRESS,
		]);
		vi.spyOn(cartApi, 'validateCart').mockResolvedValue({
			isValid: true,
			issues: [],
			cart: {
				id: 'cart-1',
				userId: 'cust-1',
				items: [],
				totalItems: 1,
				subtotal: 850,
				updatedAt: '2026-12-01T12:00:00Z',
			},
		});
		vi.spyOn(checkoutApi, 'createOrder').mockResolvedValue({
			...SAMPLE_ORDER,
			paymentMethod: 'WOMPI',
		});
		vi.spyOn(checkoutApi, 'initiatePayment').mockResolvedValue({
			id: 'pay-2',
			orderId: SAMPLE_ORDER.id,
			userId: 'cust-1',
			provider: 'WOMPI',
			method: 'CARD',
			amount: 850,
			currency: 'COP',
			status: 'PENDING',
			reference: 'ARM-WOMPI-123',
			wompiCheckout: {
				publicKey: 'pub_test_123',
				reference: 'ARM-WOMPI-123',
				amountInCents: 85000,
				currency: 'COP',
				integritySignature: 'sig_abc',
				checkoutUrl: 'https://checkout.wompi.co/p/?reference=ARM-WOMPI-123',
			},
			createdAt: '2026-12-01T12:00:00Z',
			updatedAt: '2026-12-01T12:00:00Z',
		});

		render(
			<StorefrontProviders>
				<CheckoutView />
			</StorefrontProviders>,
		);

		await screen.findByText('Home Studio');
		await user.click(screen.getByRole('radio', { name: /Wompi Sandbox/i }));
		await user.click(
			screen.getByRole('button', {
				name: /Place Order & Pay with Wompi/i,
			}),
		);

		expect(
			await screen.findByRole('heading', {
				level: 1,
				name: 'Complete your payment with Wompi',
			}),
		).toBeInTheDocument();
		expect(
			screen.getByRole('link', { name: /Pay with Wompi Sandbox/i }),
		).toHaveAttribute(
			'href',
			'https://checkout.wompi.co/p/?reference=ARM-WOMPI-123',
		);
	});

	it('renders PaymentResultView for success, pending, and failed states', async () => {
		const user = userEvent.setup();
		const mockPayment: PaymentResponse = {
			id: 'pay-3',
			orderId: SAMPLE_ORDER.id,
			userId: 'cust-1',
			provider: 'WOMPI',
			method: 'CARD',
			amount: 850,
			currency: 'USD',
			status: 'COMPLETED',
			reference: 'ARM-OK-1',
			instructions: 'Receipt emailed to customer.',
			createdAt: '2026-12-01T12:00:00Z',
			updatedAt: '2026-12-01T12:00:00Z',
		};

		vi.spyOn(checkoutApi, 'getOrderById').mockResolvedValue({
			...SAMPLE_ORDER,
			paymentMethod: 'WOMPI',
			paymentStatus: 'COMPLETED',
		});
		const paySpy = vi
			.spyOn(checkoutApi, 'getPaymentByOrder')
			.mockResolvedValueOnce(mockPayment)
			.mockResolvedValueOnce({ ...mockPayment, status: 'PENDING' })
			.mockResolvedValueOnce({ ...mockPayment, status: 'FAILED' });

		mockSearchParams = new URLSearchParams(
			`orderId=${SAMPLE_ORDER.id}&status=success`,
		);
		const successView = render(
			<StorefrontProviders>
				<PaymentResultView />
			</StorefrontProviders>,
		);
		expect(
			await screen.findByRole('heading', {
				level: 1,
				name: 'Order Confirmed',
			}),
		).toBeInTheDocument();
		expect(
			screen.getByText('Receipt emailed to customer.'),
		).toBeInTheDocument();
		successView.unmount();

		// Pending state + refresh button
		mockSearchParams = new URLSearchParams(
			`orderId=${SAMPLE_ORDER.id}&status=pending&method=WOMPI`,
		);
		const pendingView = render(
			<StorefrontProviders>
				<PaymentResultView />
			</StorefrontProviders>,
		);
		expect(
			await screen.findByRole('heading', {
				level: 1,
				name: 'Payment Pending',
			}),
		).toBeInTheDocument();
		await user.click(
			screen.getByRole('button', { name: /Refresh Payment Status/i }),
		);
		expect(paySpy).toHaveBeenCalled();
		pendingView.unmount();

		// Failed state (without orderId query fallback)
		mockSearchParams = new URLSearchParams('status=failed');
		render(
			<StorefrontProviders>
				<PaymentResultView />
			</StorefrontProviders>,
		);
		expect(
			screen.getByRole('heading', { level: 1, name: 'Payment Failed' }),
		).toBeInTheDocument();
		expect(
			screen.getByRole('link', { name: /Try Checkout Again/i }),
		).toHaveAttribute('href', '/checkout');
	});
});
