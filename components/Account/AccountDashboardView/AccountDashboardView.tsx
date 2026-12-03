'use client';

import Link from 'next/link';
import { ArrowRight, MapPin } from 'lucide-react';
import { STORE_ROUTES } from '@/constants/routes';
import { useAccountDashboard, useMyOrders } from '@/hooks/useAccount';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { useAuthStore } from '@/store/auth.store';
import { ErrorState, LoadingState } from '@/components/UI';
import { AccountShell } from '../AccountShell/AccountShell';

export function AccountDashboardView() {
	const authStatus = useAuthStore((state) => state.status);
	const isAuthenticated = authStatus === 'authenticated';
	const { data: settings } = useStoreSettings();

	const {
		data: dashboard,
		isLoading,
		isError,
		refetch,
	} = useAccountDashboard(isAuthenticated);
	const { data: recentOrders } = useMyOrders(1, 3, isAuthenticated);

	return (
		<AccountShell
			title={
				dashboard?.user.firstName
					? `Hello, ${dashboard.user.firstName}`
					: 'Account Overview'
			}
			subtitle="Track your studio orders, saved addresses, and favorite instruments."
		>
			{isLoading ? (
				<LoadingState variant="section" label="Loading account overview" />
			) : null}

			{!isLoading && isError ? (
				<ErrorState
					title="Unable to load account summary"
					message="Please try again to refresh your dashboard."
					onRetry={() => {
						void refetch();
					}}
					homeHref=""
				/>
			) : null}

			{!isLoading && !isError && dashboard ? (
				<>
					<div className="sf-kpi-grid">
						<Link
							href={STORE_ROUTES.ACCOUNT_ORDERS}
							className="sf-kpi-card"
						>
							<span className="sf-kpi-card__label">Orders</span>
							<span className="sf-kpi-card__value font-mono">
								{dashboard.ordersCount}
							</span>
						</Link>
						<Link
							href={STORE_ROUTES.ACCOUNT_ADDRESSES}
							className="sf-kpi-card"
						>
							<span className="sf-kpi-card__label">
								Saved Addresses
							</span>
							<span className="sf-kpi-card__value font-mono">
								{dashboard.addressesCount}
							</span>
						</Link>
						<Link
							href={STORE_ROUTES.ACCOUNT_FAVORITES}
							className="sf-kpi-card"
						>
							<span className="sf-kpi-card__label">
								Favorites
							</span>
							<span className="sf-kpi-card__value font-mono">
								{dashboard.favoritesCount}
							</span>
						</Link>
					</div>

					<div className="sf-account-panel">
						<h2>Default Shipping Address</h2>
						{dashboard.defaultAddress ? (
							<div>
								<p>
									<MapPin size={15} aria-hidden="true" />{' '}
									<strong>
										{dashboard.defaultAddress.name}
									</strong>{' '}
									&mdash; {dashboard.defaultAddress.address},{' '}
									{dashboard.defaultAddress.city},{' '}
									{dashboard.defaultAddress.country}
								</p>
								<Link
									href={STORE_ROUTES.ACCOUNT_ADDRESSES}
									className="sf-account-btn sf-account-btn--secondary"
								>
									Manage Addresses
								</Link>
							</div>
						) : (
							<div>
								<p>No default shipping address saved yet.</p>
								<Link
									href={STORE_ROUTES.ACCOUNT_ADDRESSES}
									className="sf-account-btn"
								>
									Add Shipping Address
								</Link>
							</div>
						)}
					</div>

					<div className="sf-account-panel">
						<h2>Recent Orders</h2>
						{recentOrders && recentOrders.data.length > 0 ? (
							<div className="sf-orders-list">
								{recentOrders.data.map((order) => (
									<Link
										key={order.id}
										href={`${STORE_ROUTES.ACCOUNT_ORDERS}/${encodeURIComponent(order.id)}`}
										className="sf-order-row"
									>
										<div>
											<p className="sf-order-row__id font-mono">
												#
												{order.id
													.slice(-8)
													.toUpperCase()}
											</p>
											<p className="sf-order-row__meta">
												{formatDate(order.createdAt)}{' '}
												&middot; {order.items.length}{' '}
												{order.items.length === 1
													? 'item'
													: 'items'}
											</p>
										</div>
										<div className="sf-order-row__right">
											<span
												className={`sf-status-pill sf-status-pill--${order.status.toLowerCase()}`}
											>
												{order.status}
											</span>
											<strong className="font-mono">
												{formatCurrency(
													order.total,
													settings?.currency,
												)}
											</strong>
											<ArrowRight
												size={15}
												aria-hidden="true"
											/>
										</div>
									</Link>
								))}
							</div>
						) : (
							<p>You have not placed any orders yet.</p>
						)}
					</div>
				</>
			) : null}
		</AccountShell>
	);
}
