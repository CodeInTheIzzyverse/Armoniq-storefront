'use client';

import Link from 'next/link';
import { ChevronRight, ShieldCheck } from 'lucide-react';
import {
	buildLegalDocument,
	LEGAL_NAV_ITEMS,
	type LegalDocumentSlug,
} from '@/constants/legal';
import { STORE_ROUTES } from '@/constants/routes';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import { DEFAULT_STORE_SETTINGS } from '@/services/api/settings.api';
import { Section } from '@/components/Layout';
import '../Info.scss';

export interface LegalPageViewProps {
	slug: LegalDocumentSlug;
}

export function LegalPageView({ slug }: LegalPageViewProps) {
	const { data: settings = DEFAULT_STORE_SETTINGS } = useStoreSettings();
	const doc = buildLegalDocument(slug, settings);

	return (
		<Section containerSize="wide" variant="compact">
			<nav className="sf-info-breadcrumb" aria-label="Breadcrumb">
				<ol>
					<li>
						<Link href={STORE_ROUTES.HOME}>Home</Link>
					</li>
					<li aria-hidden="true">
						<ChevronRight size={14} />
					</li>
					<li aria-current="page">{doc.title}</li>
				</ol>
			</nav>

			<header className="sf-info-hero">
				<span className="sf-info-eyebrow font-mono">
					<ShieldCheck size={13} aria-hidden="true" />
					<span>{doc.eyebrow}</span>
				</span>
				<h1>{doc.title}</h1>
				<p>{doc.summary}</p>
				<small className="font-mono">
					Last updated: {doc.lastUpdated}
				</small>
			</header>

			<nav className="sf-legal-tabs" aria-label="Legal policies">
				{LEGAL_NAV_ITEMS.map((item) => {
					const isActive = item.slug === slug;
					return (
						<Link
							key={item.slug}
							href={item.href}
							aria-current={isActive ? 'page' : undefined}
							className={
								isActive
									? 'sf-legal-tab sf-legal-tab--active'
									: 'sf-legal-tab'
							}
						>
							{item.label}
						</Link>
					);
				})}
			</nav>

			<div className="sf-legal-body">
				<aside className="sf-legal-toc" aria-label="On this page">
					<h2>Contents</h2>
					<ul>
						{doc.sections.map((section) => (
							<li key={section.id}>
								<a href={`#${section.id}`}>{section.heading}</a>
							</li>
						))}
					</ul>
				</aside>

				<article className="sf-legal-article">
					{doc.sections.map((section) => (
						<section
							key={section.id}
							id={section.id}
							className="sf-legal-section"
						>
							<h2>{section.heading}</h2>
							{section.paragraphs.map((paragraph, idx) => (
								<p key={idx}>{paragraph}</p>
							))}
							{section.bullets && section.bullets.length > 0 ? (
								<ul>
									{section.bullets.map((bullet, idx) => (
										<li key={idx}>{bullet}</li>
									))}
								</ul>
							) : null}
						</section>
					))}

					<footer className="sf-legal-footer">
						<p>
							Have questions about this policy? Contact{' '}
							<strong>{settings.storeName}</strong> at{' '}
							{settings.contact.email ?? 'support@armoniq.com'}.
						</p>
						<Link href={STORE_ROUTES.CONTACT} className="sf-info-btn">
							Contact Support
						</Link>
					</footer>
				</article>
			</div>
		</Section>
	);
}
