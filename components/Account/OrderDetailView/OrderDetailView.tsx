'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Truck } from 'lucide-react';
import { STORE_ROUTES } from '@/constants/routes';
import { useCancelOrder } from '@/hooks/useAccount';
import { useOrderDetail } from '@/hooks/useCheckout';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { useAuthStore } from '@/store/auth.store';
import { useUiStore } from '@/store/ui.store';
import { ErrorState, LoadingState, NotFoundState } from '@/components/UI';
import { AccountShell } from '../AccountShell/AccountShell';

export interface OrderDetailViewProps {
	orderId: string;
}

export function OrderDetailView({ orderId }: OrderDetailViewProps) {
	const [confirmCancel, setConfirmCancel] = useState(false);
	const authStatus = useAuthStore((state) => state.status);
	const isAuthenticated = authStatus === 'authenticated';
	const { data: settings } = useStoreSettings();
	const addToast = useUiStore((state) => state.addToast);

	const {
		data: order,
		isLoading,
		isError,
		refetch,
	} = useOrderDetail(orderId, isAuthenticated);
	const cancelMutation = useCancelOrder();

	const canCancel =
		order &&
		(order.status === 'PENDING' || order.status === 'CONFIRMED');

	const handleCancel = async () => {
		if (!order) {
			return;
		}
		try {
			await cancelMutation.mutateAsync({
				orderId: order.id,
				reason: 'Cancelled by customer',
			});
			setConfirmCancel(false);
			addToast({
				title: 'Order cancelled',
				description: `Order #${order.id.slice(-8).toUpperCase()} has been cancelled.`,
				variant: 'info',
			});
		} catch {
			addToast({
				title: 'Unable to cancel order',
				description: 'Please contact support if you need assistance.',
				variant: 'error',
			});
		}
	};

	return (
		<AccountShell
			title={
				order
					? `Order #${order.id.slice(-8).toUpperCase()}`
					: 'Order Details'
			}
			subtitle={
				order ? `Placed on ${formatDate(order.createdAt)}` : undefined
			}
		>
			<div>
				<Link
					href={STORE_ROUTES.ACCOUNT_ORDERS}
					className="sf-account-btn sf-account-btn--secondary"
				>
					<ArrowLeft size={15} aria-hidden="true" />
					<span>Back to Orders</span>
				</Link>
			</div>

			{isLoading ? (
				<LoadingState variant="section" label="Loading order details" />
			) : null}

			{!isLoading && isError ? (
				<ErrorState
					title="Unable to load order"
					message="We could not retrieve this order right now."
					onRetry={() => {
						void refetch();
					}}
					homeHref=""
				/>
			) : null}

			{!isLoading && !isError && !order ? (
				<NotFoundState
					title="Order not found"
					description="This order could not be found in your account."
					primaryHref={STORE_ROUTES.ACCOUNT_ORDERS}
					primaryLabel="View All Orders"
				/>
			) : null}

			{!isLoading && !isError && order ? (
				<>
					<div className="sf-account-panel">
						<div className="sf-order-row__right">
							<span
								className={`sf-status-pill sf-status-pill--${order.status.toLowerCase()}`}
							>
								Order: {order.status}
							</span>
							<span
								className={`sf-status-pill sf-status-pill--${order.paymentStatus.toLowerCase()}`}
							>
								Payment: {order.paymentStatus}
							</span>
							<span className="sf-status-pill">
								{order.paymentMethod === 'CASH_ON_DELIVERY'
									? 'Cash on Delivery'
									: 'Wompi'}
							</span>
						</div>

						{order.trackingNumber ? (
							<p>
								<Truck size={16} aria-hidden="true" /> Tracking:{' '}
								<strong className="font-mono">
									{order.trackingNumber}
								</strong>
								{order.shippingCarrier
									? ` (${order.shippingCarrier})`
									: ''}
							</p>
						) : null}

						<div>
							<h2>Items</h2>
							<div className="sf-orders-list">
								{order.items.map((item) => (
									<div
										key={item.productId}
										className="sf-order-row"
									>
										<div>
											<p className="sf-order-row__id">
												{item.name}
											</p>
											<p className="sf-order-row__meta font-mono">
												{item.quantity} ×{' '}
												{formatCurrency(
													item.price,
													settings?.currency,
												)}
											</p>
										</div>
										<strong className="font-mono">
											{formatCurrency(
												item.subtotal,
												settings?.currency,
											)}
										</strong>
									</div>
								))}
							</div>
						</div>

						<div>
							<h2>Shipping Address</h2>
							<p>
								{order.shippingAddress.address}
								{order.shippingAddress.details
									? `, ${order.shippingAddress.details}`
									: ''}
								<br />
								{order.shippingAddress.city},{' '}
								{order.shippingAddress.state},{' '}
								{order.shippingAddress.country}
							</p>
						</div>

						<div>
							<h2>Total</h2>
							<p className="font-mono">
								Subtotal:{' '}
								{formatCurrency(
									order.subtotal,
									settings?.currency,
								)}{' '}
								&middot; Shipping:{' '}
								{formatCurrency(
									order.shippingCost,
									settings?.currency,
								)}{' '}
								&middot;{' '}
								<strong>
									Total:{' '}
									{formatCurrency(
										order.total,
										settings?.currency,
									)}
								</strong>
							</p>
						</div>

						{canCancel ? (
							<div>
								{confirmCancel ? (
									<button
										type="button"
										className="sf-account-btn sf-account-btn--danger"
										disabled={cancelMutation.isPending}
										onClick={() => {
											void handleCancel();
										}}
									>
										Confirm Cancel Order
									</button>
								) : (
									<button
										type="button"
										className="sf-account-btn sf-account-btn--danger"
										onClick={() => setConfirmCancel(true)}
									>
										Cancel Order
									</button>
								)}
							</div>
						) : null}
					</div>
				</>
			) : null}
		</AccountShell>
	);
}
