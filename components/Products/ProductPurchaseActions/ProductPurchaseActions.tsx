'use client';

import { useState } from 'react';
import {
	CheckCircle2,
	Heart,
	Minus,
	Plus,
	ShoppingBag,
	XCircle,
} from 'lucide-react';
import { clampNumber, cn } from '@/lib/utils';
import { productDetailApi } from '@/services/api/product-detail.api';
import { sanitizeExternalUrl } from '@/services/api/settings.api';
import { useAuthStore } from '@/store/auth.store';
import { useCartStore } from '@/store/cart.store';
import { useFavoritesStore } from '@/store/favorites.store';
import { useUiStore } from '@/store/ui.store';
import type { Product } from '@/types/home/home.types';
import './ProductPurchaseActions.scss';

export interface ProductPurchaseActionsProps {
	product: Product;
}

export function ProductPurchaseActions({
	product,
}: ProductPurchaseActionsProps) {
	const [quantity, setQuantity] = useState(1);
	const [isSyncingCart, setIsSyncingCart] = useState(false);
	const [isSyncingFavorite, setIsSyncingFavorite] = useState(false);

	const authStatus = useAuthStore((state) => state.status);
	const isAuthenticated = authStatus === 'authenticated';

	const cartItems = useCartStore((state) => state.items);
	const addItem = useCartStore((state) => state.addItem);

	const isFavorited = useFavoritesStore((state) =>
		state.items.some((item) => item.productId === product.id),
	);
	const toggleFavorite = useFavoritesStore((state) => state.toggleFavorite);
	const addToast = useUiStore((state) => state.addToast);

	const existingInCart =
		cartItems.find((item) => item.productId === product.id)?.quantity ?? 0;
	const remainingStock = Math.max(0, product.stock - existingInCart);
	const inStock = product.stock > 0;
	const maxSelectable = Math.max(1, remainingStock);
	const safeQuantity = clampNumber(quantity, 1, maxSelectable);

	const primaryImageUrl =
		product.images && product.images.length > 0
			? sanitizeExternalUrl(
					[...product.images].sort((a, b) => a.order - b.order)[0]
						.url,
				)
			: null;

	const handleQuantityInput = (rawValue: string) => {
		const parsed = Number.parseInt(rawValue, 10);
		if (Number.isNaN(parsed)) {
			setQuantity(1);
			return;
		}
		setQuantity(clampNumber(parsed, 1, maxSelectable));
	};

	const handleAddToCart = async () => {
		if (!inStock || remainingStock <= 0) {
			addToast({
				title: 'Stock limit reached',
				description: `You already have all ${product.stock} available units in your cart.`,
				variant: 'warning',
			});
			return;
		}

		setIsSyncingCart(true);
		try {
			if (isAuthenticated) {
				await productDetailApi.addToServerCart(
					product.id,
					safeQuantity,
				);
			}
			addItem({
				productId: product.id,
				name: product.name,
				slug: product.slug,
				price: product.price,
				imageUrl: primaryImageUrl ?? undefined,
				quantity: safeQuantity,
				stock: product.stock,
			});
			addToast({
				title: 'Added to cart',
				description: `${safeQuantity} × ${product.name} added to your cart.`,
				variant: 'success',
			});
			setQuantity(1);
		} catch {
			addToast({
				title: 'Unable to update cart',
				description: 'Please try again in a moment.',
				variant: 'error',
			});
		} finally {
			setIsSyncingCart(false);
		}
	};

	const handleToggleFavorite = async () => {
		const willAdd = !isFavorited;
		setIsSyncingFavorite(true);
		try {
			if (isAuthenticated) {
				if (willAdd) {
					await productDetailApi.addServerFavorite(product.id);
				} else {
					await productDetailApi.removeServerFavorite(product.id);
				}
			}
			toggleFavorite({
				productId: product.id,
				name: product.name,
				slug: product.slug,
				price: product.price,
				imageUrl: primaryImageUrl ?? undefined,
				rating: product.rating,
				stock: product.stock,
			});
			addToast({
				title: willAdd
					? 'Saved to favorites'
					: 'Removed from favorites',
				description: product.name,
				variant: 'info',
			});
		} catch {
			addToast({
				title: 'Unable to update favorites',
				description: 'Please try again in a moment.',
				variant: 'error',
			});
		} finally {
			setIsSyncingFavorite(false);
		}
	};

	const stockToneClass = !inStock
		? 'sf-purchase__stock--out'
		: product.stock <= 5
			? 'sf-purchase__stock--low'
			: 'sf-purchase__stock--in';

	const stockLabel = !inStock
		? 'Out of stock'
		: product.stock <= 5
			? `Low stock — only ${product.stock} left`
			: `In stock — ${product.stock} available`;

	return (
		<div className="sf-purchase">
			<div className={cn('sf-purchase__stock', stockToneClass)}>
				{inStock ? (
					<CheckCircle2 size={16} aria-hidden="true" />
				) : (
					<XCircle size={16} aria-hidden="true" />
				)}
				<span>{stockLabel}</span>
				{existingInCart > 0 ? (
					<span className="sf-purchase__in-cart font-mono">
						({existingInCart} in cart)
					</span>
				) : null}
			</div>

			<div className="sf-purchase__row">
				<div className="sf-purchase__qty">
					<label
						htmlFor="product-quantity-input"
						className="sr-only"
					>
						Quantity
					</label>
					<button
						type="button"
						className="sf-purchase__qty-btn"
						aria-label="Decrease quantity"
						disabled={!inStock || safeQuantity <= 1}
						onClick={() =>
							setQuantity(Math.max(1, safeQuantity - 1))
						}
					>
						<Minus size={15} aria-hidden="true" />
					</button>
					<input
						id="product-quantity-input"
						type="number"
						min={1}
						max={maxSelectable}
						value={safeQuantity}
						disabled={!inStock || remainingStock <= 0}
						onChange={(event) =>
							handleQuantityInput(event.target.value)
						}
						className="sf-purchase__qty-input font-mono"
					/>
					<button
						type="button"
						className="sf-purchase__qty-btn"
						aria-label="Increase quantity"
						disabled={
							!inStock ||
							remainingStock <= 0 ||
							safeQuantity >= maxSelectable
						}
						onClick={() =>
							setQuantity(
								Math.min(maxSelectable, safeQuantity + 1),
							)
						}
					>
						<Plus size={15} aria-hidden="true" />
					</button>
				</div>

				<button
					type="button"
					className="sf-purchase__cart-btn"
					disabled={!inStock || isSyncingCart}
					onClick={() => {
						void handleAddToCart();
					}}
				>
					<ShoppingBag size={17} aria-hidden="true" />
					<span>
						{!inStock
							? 'Out of Stock'
							: isSyncingCart
								? 'Adding...'
								: 'Add to Cart'}
					</span>
				</button>

				<button
					type="button"
					className={cn(
						'sf-purchase__fav-btn',
						isFavorited && 'sf-purchase__fav-btn--active',
					)}
					aria-label={
						isFavorited
							? `Remove ${product.name} from favorites`
							: `Add ${product.name} to favorites`
					}
					aria-pressed={isFavorited}
					disabled={isSyncingFavorite}
					onClick={() => {
						void handleToggleFavorite();
					}}
				>
					<Heart
						size={18}
						fill={isFavorited ? 'currentColor' : 'none'}
						aria-hidden="true"
					/>
					<span>{isFavorited ? 'Saved' : 'Favorite'}</span>
				</button>
			</div>
		</div>
	);
}
