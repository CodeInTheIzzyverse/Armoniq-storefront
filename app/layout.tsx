import '@/styles/global.scss';
import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { BRAND } from '@/constants/brand';
import { StorefrontShell } from '@/components/Layout';
import { StorefrontProviders } from '@/components/Providers/StorefrontProviders';

const plusJakartaSans = localFont({
	src: './fonts/plus-jakarta-sans-latin.woff2',
	variable: '--font-plus-jakarta',
	weight: '200 800',
	display: 'swap',
});

const jetbrainsMono = localFont({
	src: './fonts/jetbrains-mono-latin.woff2',
	variable: '--font-jetbrains-mono',
	weight: '100 800',
	display: 'swap',
});

export const metadata: Metadata = {
	title: {
		default: `${BRAND.name} — ${BRAND.tagline}`,
		template: `%s | ${BRAND.name}`,
	},
	description: BRAND.description,
	openGraph: {
		title: `${BRAND.name} — ${BRAND.tagline}`,
		description: BRAND.description,
		siteName: BRAND.name,
		type: 'website',
	},
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html
			lang="en"
			data-scroll-behavior="smooth"
			className={`${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
			suppressHydrationWarning
		>
			<body>
				<a href="#main-content" className="skip-link">
					Skip to main content
				</a>
				<StorefrontProviders>
					<StorefrontShell>{children}</StorefrontShell>
				</StorefrontProviders>
			</body>
		</html>
	);
}
