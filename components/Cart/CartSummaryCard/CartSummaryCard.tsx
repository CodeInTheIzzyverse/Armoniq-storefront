'use client';

import Link from 'next/link';
import {
	AlertTriangle,
	ArrowRight,
	RefreshCw,
	ShieldCheck,
} from 'lucide-react';
import { STORE_ROUTES } from '@/constants/routes';
import { formatCurrency } from '@/lib/formatters';
import type { CartSummary } from '@/types/cart/cart.types';
import './CartSummaryCard.scss';

export interface CartSummaryCardProps {
	summary: CartSummary;
	currency?: string;
	isAuthenticated: boolean;
	hasBlockingIssues: boolean;
	isValidating: boolean;
	onValidate: () => void;
}

export function CartSummaryCard({
	summary,
	currency,
	isAuthenticated,
	hasBlockingIssues,
	isValidating,
	onValidate,
}: CartSummaryCardProps) {
	const checkoutHref = isAuthenticated
		? STORE_ROUTES.CHECKOUT
		: `${STORE_ROUTES.LOGIN}?next=${encodeURIComponent(STORE_ROUTES.CHECKOUT)}`;

	return (
		<aside className="sf-cart-summary" aria-label="Order summary">
			<h2 className="sf-cart-summary__title">Order Summary</h2>

			<dl className="sf-cart-summary__rows">
				<div className="sf-cart-summary__row">
					<dt>Items ({summary.itemCount})</dt>
					<dd className="font-mono">
						{formatCurrency(summary.subtotal, currency)}
					</dd>
				</div>
				<div className="sf-cart-summary__row">
					<dt>Shipping</dt>
					<dd>Calculated at checkout</dd>
				</div>
				<div className="sf-cart-summary__row sf-cart-summary__row--total">
					<dt>Estimated Total</dt>
					<dd className="font-mono">
						{formatCurrency(summary.subtotal, currency)}
					</dd>
				</div>
			</dl>

			{hasBlockingIssues ? (
				<div className="sf-cart-summary__warning" role="alert">
					<AlertTriangle size={16} aria-hidden="true" />
					<span>
						Resolve stock or availability issues before checkout.
					</span>
				</div>
			) : null}

			<div className="sf-cart-summary__actions">
				{hasBlockingIssues ? (
					<button
						type="button"
						className="sf-cart-summary__checkout-btn"
						disabled
					>
						<span>Proceed to Checkout</span>
						<ArrowRight size={16} aria-hidden="true" />
					</button>
				) : (
					<Link
						href={checkoutHref}
						className="sf-cart-summary__checkout-btn"
					>
						<span>
							{isAuthenticated
								? 'Proceed to Checkout'
								: 'Sign in to Checkout'}
						</span>
						<ArrowRight size={16} aria-hidden="true" />
					</Link>
				)}

				<button
					type="button"
					className="sf-cart-summary__validate-btn"
					disabled={isValidating}
					onClick={onValidate}
				>
					<RefreshCw size={15} aria-hidden="true" />
					<span>
						{isValidating
							? 'Checking inventory...'
							: 'Verify Stock & Prices'}
					</span>
				</button>
			</div>

			<p className="sf-cart-summary__trust">
				<ShieldCheck size={15} aria-hidden="true" />
				<span>
					Secure checkout with real-time stock reservation
				</span>
			</p>
		</aside>
	);
}
