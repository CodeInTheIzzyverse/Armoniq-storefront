'use client';

import Link from 'next/link';
import { Heart, Music2, ShoppingBag, Trash2 } from 'lucide-react';
import { STORE_ROUTES } from '@/constants/routes';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import { formatCurrency } from '@/lib/formatters';
import { productDetailApi } from '@/services/api/product-detail.api';
import { sanitizeExternalUrl } from '@/services/api/settings.api';
import { useAuthStore } from '@/store/auth.store';
import { useCartStore } from '@/store/cart.store';
import { useFavoritesStore } from '@/store/favorites.store';
import { useUiStore } from '@/store/ui.store';
import { Section } from '@/components/Layout';
import { EmptyState } from '@/components/UI';
import type { FavoriteItem } from '@/types/favorites/favorites.types';
import { AccountShell } from '../AccountShell/AccountShell';

export interface FavoritesViewProps {
	inAccountShell?: boolean;
}

export function FavoritesView({ inAccountShell = false }: FavoritesViewProps) {
	const items = useFavoritesStore((state) => state.items);
	const removeFavorite = useFavoritesStore((state) => state.removeFavorite);
	const addCartItem = useCartStore((state) => state.addItem);
	const addToast = useUiStore((state) => state.addToast);
	const authStatus = useAuthStore((state) => state.status);
	const isAuthenticated = authStatus === 'authenticated';
	const { data: settings } = useStoreSettings();

	const handleRemove = async (item: FavoriteItem) => {
		if (isAuthenticated) {
			try {
				await productDetailApi.removeServerFavorite(item.productId);
			} catch {
				// Still remove locally for responsive UX
			}
		}
		removeFavorite(item.productId);
		addToast({
			title: 'Removed from favorites',
			description: item.name,
			variant: 'info',
		});
	};

	const handleAddToCart = async (item: FavoriteItem) => {
		const stock = item.stock ?? 1;
		if (stock <= 0) {
			addToast({
				title: 'Out of stock',
				description: `${item.name} is currently unavailable.`,
				variant: 'warning',
			});
			return;
		}
		if (isAuthenticated) {
			try {
				await productDetailApi.addToServerCart(item.productId, 1);
			} catch {
				// Fallback to local cart
			}
		}
		addCartItem({
			productId: item.productId,
			name: item.name,
			slug: item.slug,
			price: item.price,
			imageUrl: item.imageUrl,
			quantity: 1,
			stock,
		});
		addToast({
			title: 'Added to cart',
			description: `${item.name} added to your cart.`,
			variant: 'success',
		});
	};

	const content =
		items.length === 0 ? (
			<EmptyState
				icon={<Heart size={26} />}
				title="No favorite instruments yet"
				description="Tap the heart icon on any instrument to save it here for easy comparison and checkout."
				actionLabel="Explore Instruments"
				actionHref={STORE_ROUTES.PRODUCTS}
			/>
		) : (
			<div className="sf-favorites-grid">
				{items.map((item) => {
					const imageUrl = sanitizeExternalUrl(item.imageUrl);
					const detailHref = `${STORE_ROUTES.PRODUCTS}/${encodeURIComponent(item.slug)}`;
					return (
						<article key={item.productId} className="sf-fav-card">
							<Link
								href={detailHref}
								className="sf-fav-card__media"
							>
								{imageUrl ? (
									// eslint-disable-next-line @next/next/no-img-element
									<img
										src={imageUrl}
										alt={item.name}
										loading="lazy"
										decoding="async"
									/>
								) : (
									<span
										className="sf-fav-card__fallback"
										aria-hidden="true"
									>
										<Music2 size={28} />
									</span>
								)}
							</Link>

							<div className="sf-fav-card__body">
								<h2>
									<Link href={detailHref}>{item.name}</Link>
								</h2>
								<p className="font-mono">
									<strong>
										{formatCurrency(
											item.price,
											settings?.currency,
										)}
									</strong>
								</p>
								<div className="sf-fav-card__actions">
									<button
										type="button"
										className="sf-account-btn"
										onClick={() => {
											void handleAddToCart(item);
										}}
									>
										<ShoppingBag
											size={15}
											aria-hidden="true"
										/>
										<span>Add to Cart</span>
									</button>
									<button
										type="button"
										className="sf-account-btn sf-account-btn--danger"
										aria-label={`Remove ${item.name} from favorites`}
										onClick={() => {
											void handleRemove(item);
										}}
									>
										<Trash2 size={15} aria-hidden="true" />
									</button>
								</div>
							</div>
						</article>
					);
				})}
			</div>
		);

	if (inAccountShell) {
		return (
			<AccountShell
				title="Saved Favorites"
				subtitle="Your curated list of instruments and studio gear."
			>
				{content}
			</AccountShell>
		);
	}

	return (
		<Section containerSize="wide" variant="compact">
			<header className="sf-account-header">
				<h1>Favorites</h1>
				<p>Your saved musical instruments and studio gear.</p>
			</header>
			{content}
		</Section>
	);
}
