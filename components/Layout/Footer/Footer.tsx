'use client';

import Link from 'next/link';
import {
	ExternalLink,
	Mail,
	MapPin,
	Phone,
} from 'lucide-react';
import {
	FOOTER_COMPANY_LINKS,
	FOOTER_LEGAL_LINKS,
	FOOTER_SHOP_LINKS,
} from '@/constants/navigation';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import {
	DEFAULT_STORE_SETTINGS,
	sanitizeExternalUrl,
} from '@/services/api/settings.api';
import type { StoreSocialLinks } from '@/types/branding/store-settings.types';
import { BrandLogo } from '../BrandLogo/BrandLogo';
import { Container } from '../Container/Container';
import './Footer.scss';

interface SocialLinkEntry {
	key: keyof StoreSocialLinks;
	label: string;
	href: string;
}

const SOCIAL_LABELS: ReadonlyArray<{
	key: keyof StoreSocialLinks;
	label: string;
}> = [
	{ key: 'instagram', label: 'Instagram' },
	{ key: 'youtube', label: 'YouTube' },
	{ key: 'facebook', label: 'Facebook' },
	{ key: 'twitter', label: 'X / Twitter' },
	{ key: 'tiktok', label: 'TikTok' },
];

function getValidSocialLinks(
	links?: StoreSocialLinks,
): SocialLinkEntry[] {
	if (!links) {
		return [];
	}
	const resolved: SocialLinkEntry[] = [];
	for (const entry of SOCIAL_LABELS) {
		const safeUrl = sanitizeExternalUrl(links[entry.key]);
		if (safeUrl) {
			resolved.push({
				key: entry.key,
				label: entry.label,
				href: safeUrl,
			});
		}
	}
	return resolved;
}

export function Footer() {
	const { data } = useStoreSettings();
	const settings = data ?? DEFAULT_STORE_SETTINGS;
	const socialLinks = getValidSocialLinks(settings.socialLinks);
	const currentYear = new Date().getFullYear();

	return (
		<footer className="sf-footer">
			<Container size="wide">
				<div className="sf-footer__grid">
					<div className="sf-footer__brand">
						<BrandLogo settings={settings} variant="footer" />
						<p className="sf-footer__description">
							{settings.description ||
								DEFAULT_STORE_SETTINGS.description}
						</p>
						{socialLinks.length > 0 ? (
							<ul
								className="sf-footer__socials"
								aria-label="Social media"
							>
								{socialLinks.map((social) => (
									<li key={social.key}>
										<a
											href={social.href}
											target="_blank"
											rel="noopener noreferrer"
											className="sf-footer__social-link"
											aria-label={`${settings.storeName} on ${social.label}`}
										>
											<span>{social.label}</span>
											<ExternalLink
												size={12}
												aria-hidden="true"
											/>
										</a>
									</li>
								))}
							</ul>
						) : null}
					</div>

					<nav className="sf-footer__column" aria-label="Shop">
						<h2 className="sf-footer__heading">Shop</h2>
						<ul className="sf-footer__list">
							{FOOTER_SHOP_LINKS.map((item) => (
								<li key={item.id}>
									<Link
										href={item.href}
										className="sf-footer__link"
									>
										{item.label}
									</Link>
								</li>
							))}
						</ul>
					</nav>

					<nav className="sf-footer__column" aria-label="Company">
						<h2 className="sf-footer__heading">Company</h2>
						<ul className="sf-footer__list">
							{FOOTER_COMPANY_LINKS.map((item) => (
								<li key={item.id}>
									<Link
										href={item.href}
										className="sf-footer__link"
									>
										{item.label}
									</Link>
								</li>
							))}
						</ul>
					</nav>

					<div className="sf-footer__column">
						<h2 className="sf-footer__heading">Contact</h2>
						<address className="sf-footer__contact">
							{settings.contact.email ? (
								<a
									href={`mailto:${settings.contact.email}`}
									className="sf-footer__contact-item"
								>
									<Mail size={15} aria-hidden="true" />
									<span>{settings.contact.email}</span>
								</a>
							) : null}
							{settings.contact.phone ? (
								<a
									href={`tel:${settings.contact.phone.replaceAll(/\s+/g, '')}`}
									className="sf-footer__contact-item"
								>
									<Phone size={15} aria-hidden="true" />
									<span>{settings.contact.phone}</span>
								</a>
							) : null}
							{settings.contact.address ? (
								<span className="sf-footer__contact-item">
									<MapPin size={15} aria-hidden="true" />
									<span>{settings.contact.address}</span>
								</span>
							) : null}
						</address>
					</div>
				</div>

				<div className="sf-footer__bottom">
					<p className="sf-footer__copyright">
						&copy; {currentYear} {settings.storeName}. All rights
						reserved.
					</p>
					<nav className="sf-footer__legal" aria-label="Legal">
						<ul className="sf-footer__legal-list">
							{FOOTER_LEGAL_LINKS.map((item) => (
								<li key={item.id}>
									<Link
										href={item.href}
										className="sf-footer__legal-link"
									>
										{item.label}
									</Link>
								</li>
							))}
						</ul>
					</nav>
				</div>
			</Container>
		</footer>
	);
}
