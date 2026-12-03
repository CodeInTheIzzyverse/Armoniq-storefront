'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, Minus, Music2, Plus, Trash2 } from 'lucide-react';
import { STORE_ROUTES } from '@/constants/routes';
import { formatCurrency } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import { sanitizeExternalUrl } from '@/services/api/settings.api';
import type {
	CartItem,
	CartValidationIssue,
} from '@/types/cart/cart.types';
import './CartItemRow.scss';

export interface CartItemRowProps {
	item: CartItem;
	currency?: string;
	issues?: readonly CartValidationIssue[];
	isBusy?: boolean;
	onUpdateQuantity: (productId: string, nextQuantity: number) => void;
	onRemove: (productId: string, productName: string) => void;
}

export function CartItemRow({
	item,
	currency,
	issues = [],
	isBusy = false,
	onUpdateQuantity,
	onRemove,
}: CartItemRowProps) {
	const [imageFailed, setImageFailed] = useState(false);
	const imageUrl = sanitizeExternalUrl(item.imageUrl);
	const showImage = Boolean(imageUrl && !imageFailed);
	const detailHref = `${STORE_ROUTES.PRODUCTS}/${encodeURIComponent(item.slug)}`;
	const lineTotal = item.price * item.quantity;
	const unavailable = item.isAvailable === false || item.stock <= 0;

	return (
		<article
			className={cn(
				'sf-cart-row',
				(unavailable || issues.length > 0) && 'sf-cart-row--issue',
			)}
		>
			<Link
				href={detailHref}
				className="sf-cart-row__media"
				aria-label={`View ${item.name}`}
			>
				{showImage && imageUrl ? (
					// eslint-disable-next-line @next/next/no-img-element
					<img
						src={imageUrl}
						alt={item.name}
						className="sf-cart-row__image"
						loading="lazy"
						decoding="async"
						onError={() => setImageFailed(true)}
					/>
				) : (
					<span
						className="sf-cart-row__fallback"
						aria-hidden="true"
					>
						<Music2 size={24} />
					</span>
				)}
			</Link>

			<div className="sf-cart-row__details">
				<div className="sf-cart-row__top">
					<div>
						<h2 className="sf-cart-row__title">
							<Link href={detailHref}>{item.name}</Link>
						</h2>
						<p className="sf-cart-row__unit-price font-mono">
							{formatCurrency(item.price, currency)} each
						</p>
					</div>

					<p className="sf-cart-row__subtotal font-mono">
						{formatCurrency(lineTotal, currency)}
					</p>
				</div>

				{issues.length > 0 ? (
					<ul className="sf-cart-row__issues" role="alert">
						{issues.map((issue, index) => (
							<li
								key={`${issue.type}-${index}`}
								className="sf-cart-row__issue-item"
							>
								<AlertTriangle size={14} aria-hidden="true" />
								<span>{issue.message}</span>
							</li>
						))}
					</ul>
				) : null}

				<div className="sf-cart-row__controls">
					<div className="sf-cart-row__qty">
						<button
							type="button"
							className="sf-cart-row__qty-btn"
							aria-label={`Decrease quantity for ${item.name}`}
							disabled={isBusy || item.quantity <= 1}
							onClick={() =>
								onUpdateQuantity(
									item.productId,
									item.quantity - 1,
								)
							}
						>
							<Minus size={14} aria-hidden="true" />
						</button>
						<span
							className="sf-cart-row__qty-val font-mono"
							aria-label={`Quantity: ${item.quantity}`}
						>
							{item.quantity}
						</span>
						<button
							type="button"
							className="sf-cart-row__qty-btn"
							aria-label={`Increase quantity for ${item.name}`}
							disabled={
								isBusy ||
								unavailable ||
								item.quantity >= item.stock
							}
							onClick={() =>
								onUpdateQuantity(
									item.productId,
									item.quantity + 1,
								)
							}
						>
							<Plus size={14} aria-hidden="true" />
						</button>
					</div>

					<span className="sf-cart-row__stock font-mono">
						{unavailable
							? 'Unavailable'
							: `${item.stock} in stock`}
					</span>

					<button
						type="button"
						className="sf-cart-row__remove-btn"
						aria-label={`Remove ${item.name} from cart`}
						disabled={isBusy}
						onClick={() => onRemove(item.productId, item.name)}
					>
						<Trash2 size={15} aria-hidden="true" />
						<span>Remove</span>
					</button>
				</div>
			</div>
		</article>
	);
}
