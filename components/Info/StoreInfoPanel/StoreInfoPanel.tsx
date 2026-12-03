'use client';

import Link from 'next/link';
import {
	Clock,
	ExternalLink,
	Globe,
	Mail,
	MapPin,
	Phone,
} from 'lucide-react';
import { STORE_ROUTES } from '@/constants/routes';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import {
	DEFAULT_STORE_SETTINGS,
	sanitizeExternalUrl,
} from '@/services/api/settings.api';
import '../Info.scss';

export interface StoreInfoPanelProps {
	showPolicyLinks?: boolean;
}

interface SocialItem {
	id: string;
	label: string;
	url: string;
}

export function StoreInfoPanel({
	showPolicyLinks = true,
}: StoreInfoPanelProps) {
	const { data: settings = DEFAULT_STORE_SETTINGS } = useStoreSettings();

	const logoUrl = sanitizeExternalUrl(settings.headerLogo ?? settings.isotipo);

	const socialItems: SocialItem[] = [
		{ id: 'instagram', label: 'Instagram', raw: settings.socialLinks.instagram },
		{ id: 'youtube', label: 'YouTube', raw: settings.socialLinks.youtube },
		{ id: 'facebook', label: 'Facebook', raw: settings.socialLinks.facebook },
		{ id: 'twitter', label: 'X / Twitter', raw: settings.socialLinks.twitter },
		{ id: 'tiktok', label: 'TikTok', raw: settings.socialLinks.tiktok },
	]
		.map((entry) => {
			const url = sanitizeExternalUrl(entry.raw);
			return url ? { id: entry.id, label: entry.label, url } : null;
		})
		.filter((item): item is SocialItem => item !== null);

	return (
		<aside
			className="sf-info-card"
			aria-label={`${settings.storeName} store information`}
		>
			<div className="sf-store-info__brand">
				{logoUrl ? (
					// eslint-disable-next-line @next/next/no-img-element
					<img
						src={logoUrl}
						alt={settings.storeName}
						className="sf-store-info__logo"
						decoding="async"
					/>
				) : null}
				<div>
					<h2 suppressHydrationWarning>{settings.storeName}</h2>
					{settings.slogan ? (
						<p
							className="sf-store-info__slogan"
							suppressHydrationWarning
						>
							{settings.slogan}
						</p>
					) : null}
				</div>
			</div>

			{settings.description ? (
				<p
					className="sf-store-info__description"
					suppressHydrationWarning
				>
					{settings.description}
				</p>
			) : null}

			<ul className="sf-store-info__list">
				{settings.contact.email ? (
					<li className="sf-store-info__item">
						<span className="sf-store-info__icon" aria-hidden="true">
							<Mail size={16} />
						</span>
						<div>
							<span className="sf-store-info__label">Email</span>
							<a
								href={`mailto:${settings.contact.email}`}
								className="sf-store-info__value"
							>
								{settings.contact.email}
							</a>
						</div>
					</li>
				) : null}

				{settings.contact.phone ? (
					<li className="sf-store-info__item">
						<span className="sf-store-info__icon" aria-hidden="true">
							<Phone size={16} />
						</span>
						<div>
							<span className="sf-store-info__label">Phone</span>
							<a
								href={`tel:${settings.contact.phone.replaceAll(/\s+/g, '')}`}
								className="sf-store-info__value"
							>
								{settings.contact.phone}
							</a>
						</div>
					</li>
				) : null}

				{settings.contact.address ? (
					<li className="sf-store-info__item">
						<span className="sf-store-info__icon" aria-hidden="true">
							<MapPin size={16} />
						</span>
						<div>
							<span className="sf-store-info__label">Showroom</span>
							<span className="sf-store-info__value">
								{settings.contact.address}
							</span>
						</div>
					</li>
				) : null}

				<li className="sf-store-info__item">
					<span className="sf-store-info__icon" aria-hidden="true">
						<Clock size={16} />
					</span>
					<div>
						<span className="sf-store-info__label">Support Hours</span>
						<span className="sf-store-info__value">
							Mon – Sat, 9:00 AM – 6:00 PM
						</span>
					</div>
				</li>

				<li className="sf-store-info__item">
					<span className="sf-store-info__icon" aria-hidden="true">
						<Globe size={16} />
					</span>
					<div>
						<span className="sf-store-info__label">Store Currency</span>
						<span className="sf-store-info__value">
							{settings.currency}
						</span>
					</div>
				</li>
			</ul>

			{socialItems.length > 0 ? (
				<div>
					<span className="sf-store-info__label">Connect With Us</span>
					<div className="sf-store-info__socials">
						{socialItems.map((social) => (
							<a
								key={social.id}
								href={social.url}
								target="_blank"
								rel="noopener noreferrer"
								className="sf-store-info__social-link"
							>
								<span>{social.label}</span>
								<ExternalLink size={12} aria-hidden="true" />
							</a>
						))}
					</div>
				</div>
			) : null}

			{showPolicyLinks ? (
				<div>
					<span className="sf-store-info__label">Store Policies</span>
					<div className="sf-store-info__socials">
						<Link
							href={STORE_ROUTES.PRIVACY}
							className="sf-store-info__social-link"
						>
							Privacy Policy
						</Link>
						<Link
							href={STORE_ROUTES.TERMS}
							className="sf-store-info__social-link"
						>
							Terms of Service
						</Link>
						<Link
							href={STORE_ROUTES.SHIPPING}
							className="sf-store-info__social-link"
						>
							Shipping &amp; Returns
						</Link>
					</div>
				</div>
			) : null}
		</aside>
	);
}
