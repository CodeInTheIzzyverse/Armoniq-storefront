import { afterEach, describe, expect, it, vi } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';
import {
	AboutView,
	ContactView,
	LegalPageView,
	StoreInfoPanel,
} from '@/components/Info';
import { settingsApi } from '@/services/api/settings.api';
import type { StoreSettings } from '@/types/branding/store-settings.types';

const CUSTOM_SETTINGS: StoreSettings = {
	id: 'store-1',
	storeName: 'Armoniq Studio',
	slogan: 'Crafted Acoustic & Stage Gear',
	description: 'Curated instruments for touring and studio musicians.',
	headerLogo: 'https://cdn.armoniq.com/logo.svg',
	contact: {
		email: 'concierge@armoniq.com',
		phone: '+57 310 555 0199',
		address: 'Carrera 15 #93-40, Bogota, Colombia',
	},
	socialLinks: {
		instagram: 'https://instagram.com/armoniqstudio',
		youtube: 'https://youtube.com/@armoniqstudio',
		facebook: 'https://facebook.com/armoniqstudio',
		twitter: 'https://x.com/armoniqstudio',
		tiktok: 'https://tiktok.com/@armoniqstudio',
	},
	currency: 'USD',
};

function renderWithQuery(ui: React.ReactElement) {
	const queryClient = new QueryClient({
		defaultOptions: { queries: { retry: false } },
	});
	return render(
		<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>,
	);
}

describe('M11 Contact, Legal, and Store Information Integration', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('displays dynamic store branding, contact info, social links, and policy links in StoreInfoPanel', async () => {
		vi.spyOn(settingsApi, 'getStoreSettings').mockResolvedValue(
			CUSTOM_SETTINGS,
		);

		renderWithQuery(<StoreInfoPanel />);

		expect(await screen.findByText('Armoniq Studio')).toBeInTheDocument();
		expect(
			screen.getByText('Crafted Acoustic & Stage Gear'),
		).toBeInTheDocument();
		expect(screen.getByAltText('Armoniq Studio')).toHaveAttribute(
			'src',
			'https://cdn.armoniq.com/logo.svg',
		);
		expect(
			screen.getByRole('link', { name: 'concierge@armoniq.com' }),
		).toHaveAttribute('href', 'mailto:concierge@armoniq.com');
		expect(
			screen.getByRole('link', { name: '+57 310 555 0199' }),
		).toHaveAttribute('href', 'tel:+573105550199');
		expect(
			screen.getByText('Carrera 15 #93-40, Bogota, Colombia'),
		).toBeInTheDocument();
		expect(
			screen.getByRole('link', { name: /Instagram/i }),
		).toHaveAttribute('href', 'https://instagram.com/armoniqstudio');
		expect(
			screen.getByRole('link', { name: 'Privacy Policy' }),
		).toHaveAttribute('href', '/privacy');
	});

	it('validates ContactView form inputs, submits, displays confirmation with mailto link, and resets', async () => {
		vi.spyOn(settingsApi, 'getStoreSettings').mockResolvedValue(
			CUSTOM_SETTINGS,
		);

		renderWithQuery(<ContactView />);

		expect(
			await screen.findByRole('heading', {
				level: 1,
				name: 'Contact Armoniq Studio',
			}),
		).toBeInTheDocument();

		// Trigger validation errors
		fireEvent.click(screen.getByRole('button', { name: /Send Message/i }));
		expect(
			await screen.findByText(/Please enter your full name/i),
		).toBeInTheDocument();
		expect(
			screen.getByText(/Please enter a valid email address/i),
		).toBeInTheDocument();
		expect(
			screen.getByText(/Please include at least 10 characters/i),
		).toBeInTheDocument();

		// Fill valid inquiry
		fireEvent.change(screen.getByLabelText('Full Name'), {
			target: { value: 'Carlos Santana' },
		});
		fireEvent.change(screen.getByLabelText('Email Address'), {
			target: { value: 'carlos@example.com' },
		});
		fireEvent.change(screen.getByLabelText('Subject'), {
			target: { value: 'Product & Tone Advice' },
		});
		fireEvent.change(screen.getByLabelText('Order Number (optional)'), {
			target: { value: 'ARM-2026-0099' },
		});
		fireEvent.change(screen.getByLabelText('Message'), {
			target: {
				value: 'Looking for tube amplifier recommendations for studio recording.',
			},
		});

		fireEvent.click(screen.getByRole('button', { name: /Send Message/i }));

		expect(
			await screen.findByText(/Message prepared for Armoniq Studio/i),
		).toBeInTheDocument();
		const mailtoLink = screen.getByRole('link', {
			name: /Send via Email Client/i,
		});
		expect(mailtoLink.getAttribute('href')).toContain(
			'mailto:concierge%40armoniq.com?',
		);

		// Reset form
		fireEvent.click(
			screen.getByRole('button', { name: /Send Another Message/i }),
		);
		expect(await screen.findByLabelText('Full Name')).toHaveValue('');
	});

	it('renders Privacy Policy, Terms of Service, and Shipping & Returns legal pages with dynamic store info', async () => {
		vi.spyOn(settingsApi, 'getStoreSettings').mockResolvedValue(
			CUSTOM_SETTINGS,
		);

		const { unmount } = renderWithQuery(<LegalPageView slug="privacy" />);
		expect(
			await screen.findByRole('heading', {
				level: 1,
				name: 'Privacy Policy',
			}),
		).toBeInTheDocument();
		expect(
			(await screen.findAllByText(/concierge@armoniq\.com/i)).length,
		).toBeGreaterThanOrEqual(1);
		expect(
			screen.getByRole('link', { name: 'Privacy Policy' }),
		).toHaveAttribute('aria-current', 'page');
		unmount();

		const termsRender = renderWithQuery(<LegalPageView slug="terms" />);
		expect(
			await screen.findByRole('heading', {
				level: 1,
				name: 'Terms of Service',
			}),
		).toBeInTheDocument();
		expect(
			screen.getByRole('heading', { name: /Pricing, Currency & Stock/i }),
		).toBeInTheDocument();
		termsRender.unmount();

		renderWithQuery(<LegalPageView slug="shipping" />);
		expect(
			await screen.findByRole('heading', {
				level: 1,
				name: 'Shipping & Returns',
			}),
		).toBeInTheDocument();
		expect(
			screen.getByRole('heading', { name: /30-Day Return Window/i }),
		).toBeInTheDocument();
	});

	it('renders AboutView with dynamic store branding and pillars', async () => {
		vi.spyOn(settingsApi, 'getStoreSettings').mockResolvedValue(
			CUSTOM_SETTINGS,
		);

		renderWithQuery(<AboutView />);

		expect(
			await screen.findByRole('heading', {
				level: 1,
				name: 'About Armoniq Studio',
			}),
		).toBeInTheDocument();
		expect(screen.getByText('Authentic Instruments')).toBeInTheDocument();
		expect(
			screen.getByRole('link', { name: 'Explore Catalog' }),
		).toHaveAttribute('href', '/products');
	});
});
