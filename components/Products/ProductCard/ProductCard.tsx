'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Heart, Music2, ShoppingBag, Star } from 'lucide-react';
import { STORE_ROUTES } from '@/constants/routes';
import { formatCurrency } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import { sanitizeExternalUrl } from '@/services/api/settings.api';
import { useCartStore } from '@/store/cart.store';
import { useFavoritesStore } from '@/store/favorites.store';
import { useUiStore } from '@/store/ui.store';
import type { Product } from '@/types/home/home.types';
import './ProductCard.scss';

export interface ProductCardProps {
	product: Product;
	currency?: string;
	className?: string;
}

function getPrimaryImage(product: Product): {
	url: string | null;
	alt: string;
} {
	if (!product.images || product.images.length === 0) {
		return { url: null, alt: product.name };
	}
	const sorted = [...product.images].sort((a, b) => a.order - b.order);
	const first = sorted[0];
	return {
		url: sanitizeExternalUrl(first.url),
		alt: first.alt?.trim() || product.name,
	};
}

export function ProductCard({
	product,
	currency,
	className,
}: ProductCardProps) {
	const [imageFailed, setImageFailed] = useState(false);

	const addItem = useCartStore((state) => state.addItem);
	const toggleFavorite = useFavoritesStore((state) => state.toggleFavorite);
	const isFavorited = useFavoritesStore((state) =>
		state.items.some((item) => item.productId === product.id),
	);
	const addToast = useUiStore((state) => state.addToast);

	const primaryImage = getPrimaryImage(product);
	const showImage = Boolean(primaryImage.url && !imageFailed);
	const inStock = product.stock > 0;
	const detailHref = `${STORE_ROUTES.PRODUCTS}/${encodeURIComponent(product.slug)}`;

	const handleToggleFavorite = () => {
		const nextState = !isFavorited;
		toggleFavorite({
			productId: product.id,
			name: product.name,
			slug: product.slug,
			price: product.price,
			imageUrl: primaryImage.url ?? undefined,
			rating: product.rating,
			stock: product.stock,
		});
		addToast({
			title: nextState ? 'Saved to favorites' : 'Removed from favorites',
			description: product.name,
			variant: 'info',
		});
	};

	const handleAddToCart = () => {
		if (!inStock) {
			return;
		}
		addItem({
			productId: product.id,
			name: product.name,
			slug: product.slug,
			price: product.price,
			imageUrl: primaryImage.url ?? undefined,
			quantity: 1,
			stock: product.stock,
		});
		addToast({
			title: 'Added to cart',
			description: `${product.name} added to your shopping cart.`,
			variant: 'success',
		});
	};

	return (
		<article className={cn('sf-product-card', className)}>
			<div className="sf-product-card__media-wrap">
				<Link
					href={detailHref}
					className="sf-product-card__media-link"
					aria-label={`View ${product.name}`}
				>
					{showImage && primaryImage.url ? (
						// eslint-disable-next-line @next/next/no-img-element
						<img
							src={primaryImage.url}
							alt={primaryImage.alt}
							className="sf-product-card__image"
							loading="lazy"
							decoding="async"
							onError={() => setImageFailed(true)}
						/>
					) : (
						<span
							className="sf-product-card__fallback"
							aria-hidden="true"
						>
							<Music2 size={32} />
						</span>
					)}
				</Link>

				<div className="sf-product-card__badges">
					{product.isFeatured ? (
						<span className="sf-product-card__badge sf-product-card__badge--featured">
							Featured
						</span>
					) : null}
					{!inStock ? (
						<span className="sf-product-card__badge sf-product-card__badge--out">
							Out of stock
						</span>
					) : null}
				</div>

				<button
					type="button"
					className={cn(
						'sf-product-card__fav-btn',
						isFavorited && 'sf-product-card__fav-btn--active',
					)}
					aria-label={
						isFavorited
							? `Remove ${product.name} from favorites`
							: `Add ${product.name} to favorites`
					}
					aria-pressed={isFavorited}
					onClick={handleToggleFavorite}
				>
					<Heart
						size={17}
						fill={isFavorited ? 'currentColor' : 'none'}
						aria-hidden="true"
					/>
				</button>
			</div>

			<div className="sf-product-card__body">
				<div className="sf-product-card__rating">
					<Star
						size={14}
						className="sf-product-card__star"
						fill="currentColor"
						aria-hidden="true"
					/>
					<span className="font-mono">
						{product.rating.toFixed(1)}
					</span>
					<span className="sf-product-card__reviews">
						({product.reviewCount})
					</span>
				</div>

				<h3 className="sf-product-card__title">
					<Link href={detailHref}>{product.name}</Link>
				</h3>

				{product.description ? (
					<p className="sf-product-card__excerpt">
						{product.description}
					</p>
				) : null}

				<div className="sf-product-card__footer">
					<p className="sf-product-card__price font-mono">
						{formatCurrency(product.price, currency)}
					</p>
					<button
						type="button"
						className="sf-product-card__cart-btn"
						disabled={!inStock}
						aria-label={`Add ${product.name} to cart`}
						onClick={handleAddToCart}
					>
						<ShoppingBag size={15} aria-hidden="true" />
						<span>{inStock ? 'Add' : 'Sold out'}</span>
					</button>
				</div>
			</div>
		</article>
	);
}
