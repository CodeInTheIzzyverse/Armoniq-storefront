'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
	ArrowRight,
	CheckCircle2,
	Clock,
	RefreshCw,
	XCircle,
} from 'lucide-react';
import { STORE_ROUTES } from '@/constants/routes';
import { useOrderDetail, usePaymentByOrder } from '@/hooks/useCheckout';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import { resolvePaymentResultState } from '@/lib/checkout-validation';
import { formatCurrency } from '@/lib/formatters';
import { Section } from '@/components/Layout';
import { LoadingState } from '@/components/UI';
import '../CheckoutView/Checkout.scss';

export function PaymentResultView() {
	const searchParams = useSearchParams();
	const orderId = searchParams.get('orderId')?.trim() ?? '';
	const queryStatus = searchParams.get('status');
	const queryMethod = searchParams.get('method');

	const { data: settings } = useStoreSettings();
	const {
		data: order,
		isLoading: loadingOrder,
	} = useOrderDetail(orderId, Boolean(orderId));
	const {
		data: payment,
		isLoading: loadingPayment,
		refetch: refetchPayment,
	} = usePaymentByOrder(orderId, Boolean(orderId));

	if (orderId && (loadingOrder || loadingPayment)) {
		return (
			<Section containerSize="narrow" variant="compact">
				<LoadingState
					variant="section"
					label="Checking order and payment status"
				/>
			</Section>
		);
	}

	const resultState = resolvePaymentResultState({
		queryStatus,
		paymentStatus: payment?.status ?? order?.paymentStatus,
		paymentMethod: order?.paymentMethod ?? queryMethod,
	});

	const titleMap = {
		success: 'Order Confirmed',
		pending: 'Payment Pending',
		failed: 'Payment Failed',
	} as const;

	const descriptionMap = {
		success:
			'Thank you for shopping with Armoniq! Your order has been confirmed and is being prepared.',
		pending:
			'Your payment is still being processed by the payment gateway. Refresh status in a moment or check your orders page.',
		failed:
			'Your payment could not be authorized. No charge was completed—you can retry checkout anytime.',
	} as const;

	return (
		<Section containerSize="narrow" variant="compact">
			<div className="sf-result-card animate-fade-up">
				<span
					className={`sf-result-card__icon sf-result-card__icon--${resultState}`}
					aria-hidden="true"
				>
					{resultState === 'success' ? (
						<CheckCircle2 size={32} />
					) : resultState === 'pending' ? (
						<Clock size={32} />
					) : (
						<XCircle size={32} />
					)}
				</span>

				<h1 className="sf-result-card__title">
					{titleMap[resultState]}
				</h1>
				<p className="sf-result-card__copy">
					{descriptionMap[resultState]}
				</p>

				{order ? (
					<div className="sf-result-summary">
						<dl className="sf-result-summary__grid">
							<div>
								<dt>Order ID</dt>
								<dd className="font-mono">
									#{order.id.slice(-8).toUpperCase()}
								</dd>
							</div>
							<div>
								<dt>Total</dt>
								<dd className="font-mono">
									{formatCurrency(
										order.total,
										payment?.currency ?? settings?.currency,
									)}
								</dd>
							</div>
							<div>
								<dt>Payment Method</dt>
								<dd>
									{order.paymentMethod === 'CASH_ON_DELIVERY'
										? 'Cash on Delivery'
										: 'Wompi'}
								</dd>
							</div>
							<div>
								<dt>Status</dt>
								<dd className="font-mono">
									{payment?.status ?? order.paymentStatus}
								</dd>
							</div>
						</dl>

						{payment?.instructions ? (
							<p className="sf-result-summary__instructions">
								{payment.instructions}
							</p>
						) : null}
					</div>
				) : null}

				<div className="sf-result-card__actions">
					{resultState === 'pending' && orderId ? (
						<button
							type="button"
							className="sf-checkout-submit"
							onClick={() => {
								void refetchPayment();
							}}
						>
							<RefreshCw size={16} aria-hidden="true" />
							<span>Refresh Payment Status</span>
						</button>
					) : null}

					{resultState === 'failed' ? (
						<Link
							href={STORE_ROUTES.CHECKOUT}
							className="sf-checkout-submit"
						>
							<span>Try Checkout Again</span>
							<ArrowRight size={16} aria-hidden="true" />
						</Link>
					) : (
						<Link
							href={STORE_ROUTES.ACCOUNT_ORDERS}
							className="sf-checkout-submit"
						>
							<span>View My Orders</span>
							<ArrowRight size={16} aria-hidden="true" />
						</Link>
					)}

					<Link
						href={STORE_ROUTES.PRODUCTS}
						className="sf-checkout-secondary-btn"
					>
						Continue Shopping
					</Link>
				</div>
			</div>
		</Section>
	);
}
