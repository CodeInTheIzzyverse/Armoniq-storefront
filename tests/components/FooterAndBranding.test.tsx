import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { BrandLogo } from '@/components/Layout/BrandLogo/BrandLogo';
import { Footer } from '@/components/Layout/Footer/Footer';
import type { StoreSettings } from '@/types/branding/store-settings.types';

const mockSettings: StoreSettings = {
	id: 'store-1',
	storeName: 'Armoniq Acoustic',
	slogan: 'Crafted for Sound',
	description: 'Curated instruments and studio acoustics.',
	headerLogo: 'https://cdn.armoniq.com/header-logo.png',
	footerLogo: 'https://cdn.armoniq.com/footer-logo.png',
	isotipo: 'https://cdn.armoniq.com/iso.png',
	contact: {
		email: 'studio@armoniq.com',
		phone: '+57 300 999 0000',
		address: 'Bogota, Colombia',
	},
	socialLinks: {
		instagram: 'https://instagram.com/armoniq',
		youtube: 'https://youtube.com/@armoniq',
		tiktok: 'javascript:alert(1)',
	},
	currency: 'USD',
};

vi.mock('@/hooks/useStoreSettings', () => ({
	useStoreSettings: () => ({
		data: mockSettings,
		isLoading: false,
	}),
}));

describe('BrandLogo and Footer', () => {
	it('renders remote logo images and falls back to brand mark when image loading fails', () => {
		render(<BrandLogo settings={mockSettings} variant="header" />);

		const img = screen.getByRole('img', { name: 'Armoniq Acoustic' });
		expect(img).toHaveAttribute(
			'src',
			'https://cdn.armoniq.com/header-logo.png',
		);

		fireEvent.error(img);
		expect(
			screen.queryByRole('img', { name: 'Armoniq Acoustic' }),
		).not.toBeInTheDocument();
		expect(screen.getByText('Armoniq Acoustic')).toBeInTheDocument();
	});

	it('renders compact and footer fallback branding safely when logo URL is missing or invalid', () => {
		const unsafeSettings: StoreSettings = {
			...mockSettings,
			headerLogo: 'javascript:void(0)',
			footerLogo: undefined,
			isotipo: undefined,
		};

		const { rerender } = render(
			<BrandLogo settings={unsafeSettings} variant="footer" />,
		);
		expect(screen.getByText('Armoniq Acoustic')).toBeInTheDocument();
		expect(screen.getByText('Crafted for Sound')).toBeInTheDocument();

		rerender(<BrandLogo settings={unsafeSettings} variant="compact" />);
		expect(screen.getByText('Armoniq Acoustic')).toBeInTheDocument();
	});

	it('renders footer navigation columns, contact links, legal links, and only sanitized social URLs', () => {
		render(<Footer />);

		const footer = screen.getByRole('contentinfo');
		expect(
			within(footer).getByRole('navigation', { name: 'Shop' }),
		).toBeInTheDocument();
		expect(
			within(footer).getByRole('navigation', { name: 'Company' }),
		).toBeInTheDocument();
		expect(
			within(footer).getByRole('navigation', { name: 'Legal' }),
		).toBeInTheDocument();

		expect(
			within(footer).getByRole('link', { name: 'studio@armoniq.com' }),
		).toHaveAttribute('href', 'mailto:studio@armoniq.com');
		expect(
			within(footer).getByRole('link', { name: '+57 300 999 0000' }),
		).toHaveAttribute('href', 'tel:+573009990000');
		expect(within(footer).getByText('Bogota, Colombia')).toBeInTheDocument();

		const instagramLink = within(footer).getByRole('link', {
			name: 'Armoniq Acoustic on Instagram',
		});
		expect(instagramLink).toHaveAttribute(
			'href',
			'https://instagram.com/armoniq',
		);
		expect(instagramLink).toHaveAttribute('rel', 'noopener noreferrer');

		// Unsafe javascript: tiktok URL must be filtered out
		expect(
			within(footer).queryByRole('link', {
				name: /TikTok/i,
			}),
		).not.toBeInTheDocument();
	});
});
