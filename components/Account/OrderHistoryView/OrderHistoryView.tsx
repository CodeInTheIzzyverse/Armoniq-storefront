'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Package } from 'lucide-react';
import { STORE_ROUTES } from '@/constants/routes';
import { useMyOrders } from '@/hooks/useAccount';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { useAuthStore } from '@/store/auth.store';
import { CatalogPagination } from '@/components/Catalog/CatalogPagination/CatalogPagination';
import { EmptyState, ErrorState, LoadingState } from '@/components/UI';
import { AccountShell } from '../AccountShell/AccountShell';

export function OrderHistoryView() {
	const [page, setPage] = useState(1);
	const authStatus = useAuthStore((state) => state.status);
	const isAuthenticated = authStatus === 'authenticated';
	const { data: settings } = useStoreSettings();

	const {
		data: ordersResponse,
		isLoading,
		isError,
		refetch,
	} = useMyOrders(page, 10, isAuthenticated);

	const orders = ordersResponse?.data ?? [];
	const meta = ordersResponse?.meta;

	return (
		<AccountShell
			title="Order History"
			subtitle="View every order you have placed with Armoniq and track delivery status."
		>
			{isLoading ? (
				<LoadingState variant="section" label="Loading order history" />
			) : null}

			{!isLoading && isError ? (
				<ErrorState
					title="Unable to load orders"
					message="We could not retrieve your order history right now."
					onRetry={() => {
						void refetch();
					}}
					homeHref=""
				/>
			) : null}

			{!isLoading && !isError && orders.length === 0 ? (
				<EmptyState
					icon={<Package size={26} />}
					title="No orders yet"
					description="Once you purchase instruments or studio gear, your orders will appear here."
					actionLabel="Explore Instruments"
					actionHref={STORE_ROUTES.PRODUCTS}
				/>
			) : null}

			{!isLoading && !isError && orders.length > 0 ? (
				<>
					<div className="sf-orders-list">
						{orders.map((order) => (
							<Link
								key={order.id}
								href={`${STORE_ROUTES.ACCOUNT_ORDERS}/${encodeURIComponent(order.id)}`}
								className="sf-order-row"
							>
								<div>
									<p className="sf-order-row__id font-mono">
										#{order.id.slice(-8).toUpperCase()}
									</p>
									<p className="sf-order-row__meta">
										Placed on {formatDate(order.createdAt)}{' '}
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
									<span
										className={`sf-status-pill sf-status-pill--${order.paymentStatus.toLowerCase()}`}
									>
										{order.paymentStatus}
									</span>
									<strong className="font-mono">
										{formatCurrency(
											order.total,
											settings?.currency,
										)}
									</strong>
									<ArrowRight size={15} aria-hidden="true" />
								</div>
							</Link>
						))}
					</div>

					{meta ? (
						<CatalogPagination
							page={meta.page}
							totalPages={meta.pages}
							totalItems={meta.total}
							limit={meta.limit}
							onPageChange={setPage}
						/>
					) : null}
				</>
			) : null}
		</AccountShell>
	);
}
