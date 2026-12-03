'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
	AlertTriangle,
	ArrowLeft,
	Banknote,
	CreditCard,
	ExternalLink,
	Lock,
	ShoppingBag,
	User,
} from 'lucide-react';
import { STORE_ROUTES } from '@/constants/routes';
import { useCustomerAddresses } from '@/hooks/useCheckout';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import { formatCurrency } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import { ApiClientError } from '@/services/api/api-error';
import { cartApi } from '@/services/api/cart.api';
import { checkoutApi } from '@/services/api/checkout.api';
import { sanitizeExternalUrl } from '@/services/api/settings.api';
import { useAuthStore } from '@/store/auth.store';
import { selectCartSummary, useCartStore } from '@/store/cart.store';
import { useUiStore } from '@/store/ui.store';
import { Section } from '@/components/Layout';
import { EmptyState, LoadingState } from '@/components/UI';
import type {
	Order,
	PaymentMethod,
	PaymentResponse,
} from '@/types/checkout/checkout.types';
import { AddressSelector } from '../AddressSelector/AddressSelector';
import './Checkout.scss';

interface WompiHandoffState {
	order: Order;
	payment: PaymentResponse;
	checkoutUrl: string | null;
}

export function CheckoutView() {
	const router = useRouter();
	const authStatus = useAuthStore((state) => state.status);
	const authUser = useAuthStore((state) => state.user);
	const isAuthenticated = authStatus === 'authenticated' && Boolean(authUser);

	const items = useCartStore((state) => state.items);
	const clearCart = useCartStore((state) => state.clearCart);
	const addToast = useUiStore((state) => state.addToast);
	const { data: settings } = useStoreSettings();

	const {
		data: addresses = [],
		isLoading: loadingAddresses,
	} = useCustomerAddresses(isAuthenticated);

	const [manualAddressId, setManualAddressId] = useState<string>('');
	const [paymentMethod, setPaymentMethod] =
		useState<PaymentMethod>('CASH_ON_DELIVERY');
	const [notes, setNotes] = useState('');
	const [isPlacingOrder, setIsPlacingOrder] = useState(false);
	const [checkoutError, setCheckoutError] = useState<string | null>(null);
	const [wompiHandoff, setWompiHandoff] = useState<WompiHandoffState | null>(
		null,
	);

	const defaultAddressId =
		addresses.find((addr) => addr.isDefault)?.id ?? addresses[0]?.id ?? '';
	const selectedAddressId = manualAddressId || defaultAddressId;

	const summary = selectCartSummary(items);

	if (!isAuthenticated) {
		return (
			<Section containerSize="narrow" variant="compact">
				<EmptyState
					icon={<Lock size={26} />}
					title="Sign in to complete checkout"
					description="Log in to your Armoniq account to select a shipping address and place your order securely."
					actionLabel="Sign in to Checkout"
					actionHref={`${STORE_ROUTES.LOGIN}?next=${encodeURIComponent(STORE_ROUTES.CHECKOUT)}`}
					secondaryLabel="Back to Cart"
					secondaryHref={STORE_ROUTES.CART}
				/>
			</Section>
		);
	}

	if (wompiHandoff) {
		const { order, payment, checkoutUrl } = wompiHandoff;
		const pendingResultUrl = `${STORE_ROUTES.CHECKOUT}/result?orderId=${encodeURIComponent(order.id)}&status=pending&method=WOMPI`;

		return (
			<Section containerSize="narrow" variant="compact">
				<div className="sf-wompi-handoff animate-fade-up">
					<span className="sf-wompi-handoff__badge font-mono">
						Wompi Sandbox
					</span>
					<h1>Complete your payment with Wompi</h1>
					<p className="sf-wompi-handoff__copy">
						Your order <strong className="font-mono">#{order.id.slice(-8).toUpperCase()}</strong> has
						been created and reserved. Continue to Wompi Sandbox to
						authorize your payment.
					</p>

					<dl className="sf-wompi-handoff__details">
						<div>
							<dt>Reference</dt>
							<dd className="font-mono">{payment.reference}</dd>
						</div>
						<div>
							<dt>Amount</dt>
							<dd className="font-mono">
								{formatCurrency(
									payment.amount,
									payment.currency,
								)}
							</dd>
						</div>
					</dl>

					<div className="sf-wompi-handoff__actions">
						{checkoutUrl ? (
							<a
								href={checkoutUrl}
								target="_blank"
								rel="noopener noreferrer"
								className="sf-checkout-submit"
							>
								<span>Pay with Wompi Sandbox</span>
								<ExternalLink size={16} aria-hidden="true" />
							</a>
						) : null}
						<Link
							href={pendingResultUrl}
							className="sf-checkout-secondary-btn"
						>
							View Order &amp; Payment Status
						</Link>
					</div>
				</div>
			</Section>
		);
	}

	if (items.length === 0) {
		return (
			<Section containerSize="narrow" variant="compact">
				<EmptyState
					icon={<ShoppingBag size={26} />}
					title="Your cart is empty"
					description="Add instruments to your cart before proceeding to checkout."
					actionLabel="Explore Instruments"
					actionHref={STORE_ROUTES.PRODUCTS}
				/>
			</Section>
		);
	}

	const handlePlaceOrder = async () => {
		setCheckoutError(null);

		if (!selectedAddressId) {
			setCheckoutError(
				'Please select or create a shipping address before placing your order.',
			);
			return;
		}

		setIsPlacingOrder(true);
		try {
			// Step 1: Validate live cart stock and pricing
			const validation = await cartApi.validateCart();
			if (!validation.isValid) {
				const firstIssue =
					validation.issues[0]?.message ||
					'Some items in your cart are unavailable or exceed stock.';
				setCheckoutError(firstIssue);
				return;
			}

			// Step 2: Create order
			const order = await checkoutApi.createOrder({
				shippingAddressId: selectedAddressId,
				paymentMethod,
				notes: notes.trim() || undefined,
			});

			// Step 3: Initiate payment
			const origin =
				typeof globalThis.window !== 'undefined'
					? globalThis.window.location.origin
					: '';
			const redirectUrl = origin
				? `${origin}${STORE_ROUTES.CHECKOUT}/result?orderId=${encodeURIComponent(order.id)}&method=${paymentMethod}`
				: undefined;

			const payment = await checkoutApi.initiatePayment(
				order.id,
				paymentMethod === 'WOMPI' ? redirectUrl : undefined,
			);

			clearCart();

			if (paymentMethod === 'WOMPI') {
				const safeCheckoutUrl = sanitizeExternalUrl(
					payment.wompiCheckout?.checkoutUrl,
				);
				setWompiHandoff({
					order,
					payment,
					checkoutUrl: safeCheckoutUrl,
				});
				addToast({
					title: 'Order created',
					description: 'Continue to Wompi Sandbox to complete payment.',
					variant: 'info',
				});
				return;
			}

			addToast({
				title: 'Order placed!',
				description: 'Your Cash on Delivery order is confirmed.',
				variant: 'success',
			});
			router.push(
				`${STORE_ROUTES.CHECKOUT}/result?orderId=${encodeURIComponent(order.id)}&status=success&method=CASH_ON_DELIVERY`,
			);
		} catch (error) {
			const message =
				error instanceof ApiClientError
					? error.message
					: 'We could not complete your order. Please try again.';
			setCheckoutError(message);
		} finally {
			setIsPlacingOrder(false);
		}
	};

	return (
		<Section containerSize="wide" variant="compact">
			<header className="sf-checkout-header">
				<Link href={STORE_ROUTES.CART} className="sf-checkout-back">
					<ArrowLeft size={15} aria-hidden="true" />
					<span>Back to cart</span>
				</Link>
				<h1>Checkout</h1>
			</header>

			{checkoutError ? (
				<div className="sf-checkout-alert" role="alert">
					<AlertTriangle size={18} aria-hidden="true" />
					<span>{checkoutError}</span>
				</div>
			) : null}

			<div className="sf-checkout-layout">
				<div className="sf-checkout-main">
					{/* Customer Summary */}
					<div className="sf-checkout-block">
						<h2 className="sf-checkout-block__title">
							<User size={18} aria-hidden="true" />
							<span>Customer Information</span>
						</h2>
						<p className="sf-checkout-customer">
							<strong>
								{authUser?.firstName} {authUser?.lastName}
							</strong>{' '}
							&middot; {authUser?.email}
						</p>
					</div>

					{/* Shipping Address Selection */}
					{loadingAddresses ? (
						<LoadingState
							variant="section"
							label="Loading saved addresses"
						/>
					) : (
						<AddressSelector
							addresses={addresses}
							selectedAddressId={selectedAddressId}
							onSelect={setManualAddressId}
						/>
					)}

					{/* Payment Method Selection */}
					<div className="sf-checkout-block">
						<h2 className="sf-checkout-block__title">
							<CreditCard size={18} aria-hidden="true" />
							<span>Payment Method</span>
						</h2>

						<div
							className="sf-payment-grid"
							role="radiogroup"
							aria-label="Payment method"
						>
							<button
								type="button"
								role="radio"
								aria-checked={
									paymentMethod === 'CASH_ON_DELIVERY'
								}
								className={cn(
									'sf-payment-option',
									paymentMethod === 'CASH_ON_DELIVERY' &&
										'sf-payment-option--selected',
								)}
								onClick={() =>
									setPaymentMethod('CASH_ON_DELIVERY')
								}
							>
								<Banknote size={22} aria-hidden="true" />
								<div>
									<strong>Cash on Delivery</strong>
									<p>
										Pay in cash when your instruments arrive
										at your door.
									</p>
								</div>
							</button>

							<button
								type="button"
								role="radio"
								aria-checked={paymentMethod === 'WOMPI'}
								className={cn(
									'sf-payment-option',
									paymentMethod === 'WOMPI' &&
										'sf-payment-option--selected',
								)}
								onClick={() => setPaymentMethod('WOMPI')}
							>
								<CreditCard size={22} aria-hidden="true" />
								<div>
									<strong>Wompi Sandbox</strong>
									<p>
										Pay online with cards, PSE, or Nequi via
										Wompi checkout.
									</p>
								</div>
							</button>
						</div>

						<div className="sf-checkout-field sf-checkout-notes">
							<label htmlFor="checkout-notes">
								Delivery notes (optional)
							</label>
							<textarea
								id="checkout-notes"
								rows={2}
								maxLength={500}
								value={notes}
								onChange={(event) =>
									setNotes(event.target.value)
								}
								placeholder="Gate code, delivery window, or studio reception instructions..."
							/>
						</div>
					</div>
				</div>

				{/* Order Summary Sidebar */}
				<aside
					className="sf-checkout-summary"
					aria-label="Checkout order summary"
				>
					<h2>Order Summary</h2>
					<ul className="sf-checkout-items">
						{items.map((item) => (
							<li key={item.productId}>
								<div>
									<p className="sf-checkout-items__name">
										{item.name}
									</p>
									<p className="sf-checkout-items__qty font-mono">
										Qty {item.quantity} ×{' '}
										{formatCurrency(
											item.price,
											settings?.currency,
										)}
									</p>
								</div>
								<span className="font-mono">
									{formatCurrency(
										item.price * item.quantity,
										settings?.currency,
									)}
								</span>
							</li>
						))}
					</ul>

					<dl className="sf-checkout-totals">
						<div>
							<dt>Subtotal ({summary.itemCount} items)</dt>
							<dd className="font-mono">
								{formatCurrency(
									summary.subtotal,
									settings?.currency,
								)}
							</dd>
						</div>
						<div>
							<dt>Shipping</dt>
							<dd>Free</dd>
						</div>
						<div className="sf-checkout-totals__grand">
							<dt>Total</dt>
							<dd className="font-mono">
								{formatCurrency(
									summary.subtotal,
									settings?.currency,
								)}
							</dd>
						</div>
					</dl>

					<button
						type="button"
						className="sf-checkout-submit"
						disabled={isPlacingOrder}
						onClick={() => {
							void handlePlaceOrder();
						}}
					>
						<Lock size={16} aria-hidden="true" />
						<span>
							{isPlacingOrder
								? 'Processing order...'
								: paymentMethod === 'WOMPI'
									? 'Place Order & Pay with Wompi'
									: 'Place Order (Cash on Delivery)'}
						</span>
					</button>
				</aside>
			</div>
		</Section>
	);
}
