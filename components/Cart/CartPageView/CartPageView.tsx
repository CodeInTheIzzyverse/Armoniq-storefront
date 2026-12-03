'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
	AlertTriangle,
	ArrowLeft,
	ShoppingBag,
	Trash2,
} from 'lucide-react';
import { STORE_ROUTES } from '@/constants/routes';
import { useCartActions } from '@/hooks/useCart';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import { useAuthStore } from '@/store/auth.store';
import { selectCartSummary, useCartStore } from '@/store/cart.store';
import { useUiStore } from '@/store/ui.store';
import { Section } from '@/components/Layout';
import { EmptyState } from '@/components/UI';
import type { CartValidationIssue } from '@/types/cart/cart.types';
import { CartItemRow } from '../CartItemRow/CartItemRow';
import { CartSummaryCard } from '../CartSummaryCard/CartSummaryCard';
import './CartPageView.scss';

export function CartPageView() {
	const items = useCartStore((state) => state.items);
	const authStatus = useAuthStore((state) => state.status);
	const isAuthenticated = authStatus === 'authenticated';
	const { data: settings } = useStoreSettings();
	const addToast = useUiStore((state) => state.addToast);

	const { validateCart, updateQuantity, removeItem, clearCart } =
		useCartActions();

	const [issues, setIssues] = useState<CartValidationIssue[]>([]);
	const [isValidating, setIsValidating] = useState(false);
	const [busyProductId, setBusyProductId] = useState<string | null>(null);
	const [confirmClear, setConfirmClear] = useState(false);

	const summary = selectCartSummary(items);

	const runValidation = useCallback(
		async (notifyOnValid = false) => {
			setIsValidating(true);
			try {
				const report = await validateCart();
				setIssues(report.issues);
				if (notifyOnValid && report.isValid) {
					addToast({
						title: 'Cart verified',
						description:
							'All items are in stock with up-to-date pricing.',
						variant: 'success',
					});
				}
			} catch {
				addToast({
					title: 'Validation unavailable',
					description:
						'Could not verify cart with the server right now.',
					variant: 'warning',
				});
			} finally {
				setIsValidating(false);
			}
		},
		[addToast, validateCart],
	);

	// Auto-validate cart on mount when authenticated and cart has items
	useEffect(() => {
		if (!isAuthenticated || useCartStore.getState().items.length === 0) {
			return;
		}
		let active = true;
		validateCart()
			.then((report) => {
				if (active) {
					setIssues(report.issues);
				}
			})
			.catch(() => undefined);
		return () => {
			active = false;
		};
	}, [isAuthenticated, validateCart]);

	const handleUpdateQuantity = async (
		productId: string,
		nextQuantity: number,
	) => {
		setBusyProductId(productId);
		try {
			await updateQuantity(productId, nextQuantity);
			setIssues((prev) =>
				prev.filter((issue) => issue.productId !== productId),
			);
		} catch {
			// Error toast already emitted by useCartActions
		} finally {
			setBusyProductId(null);
		}
	};

	const handleRemoveItem = async (productId: string, name: string) => {
		setBusyProductId(productId);
		try {
			await removeItem(productId, name);
			setIssues((prev) =>
				prev.filter((issue) => issue.productId !== productId),
			);
		} catch {
			// Error toast already emitted by useCartActions
		} finally {
			setBusyProductId(null);
		}
	};

	const handleClearCart = async () => {
		try {
			await clearCart();
			setIssues([]);
			setConfirmClear(false);
		} catch {
			// Error toast already emitted by useCartActions
		}
	};

	const hasBlockingIssues =
		summary.hasIssues ||
		issues.some(
			(issue) =>
				issue.type === 'OUT_OF_STOCK' ||
				issue.type === 'INSUFFICIENT_STOCK' ||
				issue.type === 'INACTIVE',
		);

	return (
		<Section containerSize="wide" variant="compact">
			<header className="sf-cart-header">
				<div>
					<Link
						href={STORE_ROUTES.PRODUCTS}
						className="sf-cart-header__back"
					>
						<ArrowLeft size={15} aria-hidden="true" />
						<span>Continue shopping</span>
					</Link>
					<h1 className="sf-cart-header__title">Shopping Cart</h1>
				</div>

				{items.length > 0 ? (
					<div className="sf-cart-header__actions">
						{confirmClear ? (
							<button
								type="button"
								className="sf-cart-header__clear-btn sf-cart-header__clear-btn--confirm"
								onClick={() => {
									void handleClearCart();
								}}
							>
								Confirm clear cart
							</button>
						) : (
							<button
								type="button"
								className="sf-cart-header__clear-btn"
								onClick={() => setConfirmClear(true)}
							>
								<Trash2 size={15} aria-hidden="true" />
								<span>Clear cart</span>
							</button>
						)}
					</div>
				) : null}
			</header>

			{items.length === 0 ? (
				<EmptyState
					icon={<ShoppingBag size={28} />}
					title="Your shopping cart is empty"
					description="Add guitars, synthesizers, pianos, or studio monitors to your cart to begin checkout."
					actionLabel="Explore Instruments"
					actionHref={STORE_ROUTES.PRODUCTS}
					secondaryLabel="View Favorites"
					secondaryHref={STORE_ROUTES.FAVORITES}
				/>
			) : (
				<>
					{issues.length > 0 ? (
						<div className="sf-cart-banner" role="alert">
							<AlertTriangle size={18} aria-hidden="true" />
							<div>
								<p className="sf-cart-banner__title">
									Your cart needs attention ({issues.length}{' '}
									{issues.length === 1 ? 'issue' : 'issues'})
								</p>
								<p className="sf-cart-banner__copy">
									Review highlighted items below to adjust
									quantities or remove unavailable products.
								</p>
							</div>
						</div>
					) : null}

					<div className="sf-cart-layout">
						<div className="sf-cart-list">
							{items.map((item) => (
								<CartItemRow
									key={item.productId}
									item={item}
									currency={settings?.currency}
									issues={issues.filter(
										(issue) =>
											issue.productId === item.productId,
									)}
									isBusy={busyProductId === item.productId}
									onUpdateQuantity={(id, qty) => {
										void handleUpdateQuantity(id, qty);
									}}
									onRemove={(id, name) => {
										void handleRemoveItem(id, name);
									}}
								/>
							))}
						</div>

						<CartSummaryCard
							summary={summary}
							currency={settings?.currency}
							isAuthenticated={isAuthenticated}
							hasBlockingIssues={hasBlockingIssues}
							isValidating={isValidating}
							onValidate={() => {
								void runValidation(true);
							}}
						/>
					</div>
				</>
			)}
		</Section>
	);
}
