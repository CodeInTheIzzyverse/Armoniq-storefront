'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Tag } from 'lucide-react';
import { STORE_ROUTES } from '@/constants/routes';
import { useActiveBanners } from '@/hooks/useHomeData';
import { sanitizeNavigationHref } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import { sanitizeExternalUrl } from '@/services/api/settings.api';
import { Section } from '@/components/Layout';
import { ErrorState, LoadingState } from '@/components/UI';
import type { Banner } from '@/types/home/home.types';
import './PromoBannersSection.scss';

function BannerCard({
	banner,
	featured,
}: {
	banner: Banner;
	featured: boolean;
}) {
	const [imageFailed, setImageFailed] = useState(false);
	const imageUrl = sanitizeExternalUrl(banner.image);
	const showImage = Boolean(imageUrl && !imageFailed);
	const resolvedLink = sanitizeNavigationHref(banner.link);

	const inner = (
		<>
			{showImage && imageUrl ? (
				// eslint-disable-next-line @next/next/no-img-element
				<img
					src={imageUrl}
					alt={banner.title}
					className="sf-banner-card__image"
					loading="lazy"
					decoding="async"
					onError={() => setImageFailed(true)}
				/>
			) : null}
			<div className="sf-banner-card__scrim" aria-hidden="true" />
			<div className="sf-banner-card__content">
				<span className="sf-banner-card__pill font-mono">
					<Tag size={12} aria-hidden="true" />
					<span>Special Offer</span>
				</span>
				<h3 className="sf-banner-card__title">{banner.title}</h3>
				{banner.description ? (
					<p className="sf-banner-card__description">
						{banner.description}
					</p>
				) : null}
				<span className="sf-banner-card__cta">
					<span>Shop promotion</span>
					<ArrowRight size={15} aria-hidden="true" />
				</span>
			</div>
		</>
	);

	const cardClassName = cn(
		'sf-banner-card',
		featured && 'sf-banner-card--featured',
	);

	if (resolvedLink?.isExternal) {
		return (
			<a
				href={resolvedLink.href}
				target="_blank"
				rel="noopener noreferrer"
				className={cardClassName}
			>
				{inner}
			</a>
		);
	}

	return (
		<Link
			href={resolvedLink?.href ?? STORE_ROUTES.PRODUCTS}
			className={cardClassName}
		>
			{inner}
		</Link>
	);
}

export function PromoBannersSection() {
	const { data: banners, isLoading, isError, refetch } = useActiveBanners();

	if (isLoading) {
		return (
			<Section
				containerSize="wide"
				variant="compact"
				aria-labelledby="promo-banners-heading"
			>
				<h2 id="promo-banners-heading" className="sr-only">
					Promotional Offers
				</h2>
				<LoadingState
					variant="section"
					label="Loading promotional banners"
				/>
			</Section>
		);
	}

	if (isError) {
		return (
			<Section
				containerSize="wide"
				variant="compact"
				aria-labelledby="promo-banners-heading"
			>
				<h2 id="promo-banners-heading" className="sr-only">
					Promotional Offers
				</h2>
				<ErrorState
					title="Unable to load promotions"
					message="Please try again to view current Armoniq offers."
					onRetry={() => {
						void refetch();
					}}
					homeHref=""
				/>
			</Section>
		);
	}

	if (!banners || banners.length === 0) {
		return null;
	}

	const isSingle = banners.length === 1;

	return (
		<Section
			containerSize="wide"
			variant="compact"
			aria-labelledby="promo-banners-heading"
		>
			<div className="sf-home-section__header">
				<div className="sf-home-section__heading-group">
					<span className="sf-home-section__eyebrow font-mono">
						<Tag size={13} aria-hidden="true" />
						<span>Limited Time</span>
					</span>
					<h2 id="promo-banners-heading">Promotions &amp; Drops</h2>
				</div>
			</div>

			<div
				className={cn(
					'sf-banners-grid',
					isSingle && 'sf-banners-grid--single',
				)}
			>
				{banners.map((banner) => (
					<BannerCard
						key={banner.id}
						banner={banner}
						featured={isSingle}
					/>
				))}
			</div>
		</Section>
	);
}
