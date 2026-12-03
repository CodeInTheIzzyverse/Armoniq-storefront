import '@/styles/global.scss';
import type { Metadata } from 'next';
import { JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import { BRAND } from '@/constants/brand';
import { StorefrontShell } from '@/components/Layout';
import { StorefrontProviders } from '@/components/Providers/StorefrontProviders';

const plusJakartaSans = Plus_Jakarta_Sans({
	subsets: ['latin'],
	weight: ['400', '500', '600', '700', '800'],
	variable: '--font-plus-jakarta',
	display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
	subsets: ['latin'],
	weight: ['400', '500', '600', '700'],
	variable: '--font-jetbrains-mono',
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
