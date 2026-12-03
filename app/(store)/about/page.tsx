import type { Metadata } from 'next';
import { AboutView } from '@/components/Info';

export const metadata: Metadata = {
	title: 'About Us',
	description:
		'Learn about Armoniq, our curated musical instruments, acoustic studio gear, and store information.',
};

export default function AboutPage() {
	return (
		<main id="main-content" tabIndex={-1}>
			<AboutView />
		</main>
	);
}
