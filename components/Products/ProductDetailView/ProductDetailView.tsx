'use client';

import Link from 'next/link';
import { ChevronRight, ShieldCheck, Star, Truck } from 'lucide-react';
import { STORE_ROUTES } from '@/constants/routes';
import { useProductBySlug } from '@/hooks/useProductDetail';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import { formatCurrency } from '@/lib/formatters';
import { ApiClientError } from '@/services/api/api-error';
import { Section } from '@/components/Layout';
import { ErrorState, LoadingState, NotFoundState } from '@/components/UI';
import { ProductImageGallery } from '../ProductImageGallery/ProductImageGallery';
import { ProductPurchaseActions } from '../ProductPurchaseActions/ProductPurchaseActions';
import { ProductReviewsSection } from '../ProductReviewsSection/ProductReviewsSection';
import './ProductDetailView.scss';

export interface ProductDetailViewProps {
	slug: string;
}

function formatSpecLabel(key: string): string {
	return key
		.replaceAll(/([a-z])([A-Z])/g, '$1 $2')
		.replaceAll(/[_-]+/g, ' ')
		.replace(/^./, (char) => char.toUpperCase());
}

export function ProductDetailView({ slug }: ProductDetailViewProps) {
	const {
		data: product,
		isLoading,
		isError,
		error,
		refetch,
	} = useProductBySlug(slug);
	const { data: settings } = useStoreSettings();

	if (isLoading) {
		return (
			<Section containerSize="wide" variant="compact">
				<LoadingState variant="page" label="Loading instrument details" />
			</Section>
		);
	}

	const isNotFound =
		error instanceof ApiClientError && error.statusCode === 404;

	if (isNotFound || (!isError && !product)) {
		return (
			<Section containerSize="narrow" variant="compact">
				<NotFoundState
					title="Instrument not found"
					description="The instrument you requested is unavailable or may have been moved."
				/>
			</Section>
		);
	}

	if (isError || !product) {
		return (
			<Section containerSize="narrow" variant="compact">
				<ErrorState
					asPageHeading
					title="Unable to load instrument"
					message="We could not retrieve this instrument from the Armoniq catalog."
					onRetry={() => {
						void refetch();
					}}
				/>
			</Section>
		);
	}

	const specEntries = product.specifications
		? Object.entries(product.specifications).filter(
				([, value]) =>
					value !== null &&
					value !== undefined &&
					String(value).trim() !== '',
			)
		: [];

	return (
		<Section containerSize="wide" variant="compact">
			<nav className="sf-breadcrumb" aria-label="Breadcrumb">
				<ol className="sf-breadcrumb__list">
					<li>
						<Link href={STORE_ROUTES.HOME}>Home</Link>
					</li>
					<li aria-hidden="true">
						<ChevronRight size={14} />
					</li>
					<li>
						<Link href={STORE_ROUTES.PRODUCTS}>Shop</Link>
					</li>
					<li aria-hidden="true">
						<ChevronRight size={14} />
					</li>
					<li aria-current="page">{product.name}</li>
				</ol>
			</nav>

			<div className="sf-pdp-grid">
				<ProductImageGallery
					images={product.images}
					productName={product.name}
				/>

				<div className="sf-pdp-info">
					{product.isFeatured ? (
						<span className="sf-pdp-info__badge font-mono">
							Featured Instrument
						</span>
					) : null}

					<h1 className="sf-pdp-info__title">{product.name}</h1>

					<a
						href="#product-reviews"
						className="sf-pdp-info__rating-link"
					>
						<Star
							size={16}
							className="sf-rating-summary__star sf-rating-summary__star--filled"
							fill="currentColor"
							aria-hidden="true"
						/>
						<span className="font-mono">
							{product.rating.toFixed(1)}
						</span>
						<span className="sf-pdp-info__review-count">
							({product.reviewCount}{' '}
							{product.reviewCount === 1 ? 'review' : 'reviews'})
						</span>
					</a>

					<p className="sf-pdp-info__price font-mono">
						{formatCurrency(product.price, settings?.currency)}
					</p>

					{product.description ? (
						<p className="sf-pdp-info__description">
							{product.description}
						</p>
					) : null}

					<ProductPurchaseActions product={product} />

					<ul className="sf-pdp-info__perks">
						<li>
							<ShieldCheck size={16} aria-hidden="true" />
							<span>
								Authorized studio warranty &amp; quality
								inspection
							</span>
						</li>
						<li>
							<Truck size={16} aria-hidden="true" />
							<span>
								Protected acoustic packaging &amp; tracked
								delivery
							</span>
						</li>
					</ul>
				</div>
			</div>

			{specEntries.length > 0 ? (
				<section
					className="sf-pdp-specs"
					aria-labelledby="pdp-specs-heading"
				>
					<h2 id="pdp-specs-heading">Technical Specifications</h2>
					<dl className="sf-pdp-specs__list">
						{specEntries.map(([key, value]) => (
							<div key={key} className="sf-pdp-specs__row">
								<dt>{formatSpecLabel(key)}</dt>
								<dd>{String(value)}</dd>
							</div>
						))}
					</dl>
				</section>
			) : null}

			<ProductReviewsSection product={product} />
		</Section>
	);
}
