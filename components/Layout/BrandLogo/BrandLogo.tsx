'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Music2 } from 'lucide-react';
import { STORE_ROUTES } from '@/constants/routes';
import { cn } from '@/lib/utils';
import {
	DEFAULT_STORE_SETTINGS,
	sanitizeExternalUrl,
} from '@/services/api/settings.api';
import type { StoreSettings } from '@/types/branding/store-settings.types';
import './BrandLogo.scss';

export type BrandLogoVariant = 'header' | 'footer' | 'compact';

export interface BrandLogoProps {
	settings?: StoreSettings;
	variant?: BrandLogoVariant;
	href?: string;
	className?: string;
	onClick?: () => void;
}

function resolveLogoUrl(
	settings: StoreSettings | undefined,
	variant: BrandLogoVariant,
): string | null {
	if (!settings) {
		return null;
	}
	if (variant === 'footer') {
		return sanitizeExternalUrl(settings.footerLogo ?? settings.headerLogo);
	}
	if (variant === 'compact') {
		return sanitizeExternalUrl(settings.isotipo ?? settings.headerLogo);
	}
	return sanitizeExternalUrl(settings.headerLogo);
}

export function BrandLogo({
	settings,
	variant = 'header',
	href = STORE_ROUTES.HOME,
	className,
	onClick,
}: BrandLogoProps) {
	const storeName =
		settings?.storeName?.trim() || DEFAULT_STORE_SETTINGS.storeName;
	const slogan = settings?.slogan?.trim();
	const logoUrl = resolveLogoUrl(settings, variant);
	const [failedUrl, setFailedUrl] = useState<string | null>(null);

	const showImage = Boolean(logoUrl && failedUrl !== logoUrl);

	return (
		<Link
			href={href}
			className={cn(
				'sf-brand-logo',
				`sf-brand-logo--${variant}`,
				className,
			)}
			aria-label={`${storeName} — Home`}
			onClick={onClick}
		>
			{showImage && logoUrl ? (
				// eslint-disable-next-line @next/next/no-img-element
				<img
					src={logoUrl}
					alt={storeName}
					className="sf-brand-logo__image"
					onError={() => setFailedUrl(logoUrl)}
				/>
			) : (
				<span className="sf-brand-logo__fallback">
					<span className="sf-brand-logo__mark" aria-hidden="true">
						<Music2 size={variant === 'compact' ? 18 : 20} />
					</span>
					<span className="sf-brand-logo__text">
						<span className="sf-brand-logo__name">{storeName}</span>
						{variant === 'footer' && slogan ? (
							<span className="sf-brand-logo__slogan">
								{slogan}
							</span>
						) : null}
					</span>
				</span>
			)}
		</Link>
	);
}
