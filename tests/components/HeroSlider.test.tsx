import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HeroSlider } from '@/components/Home/HeroSlider/HeroSlider';
import type { Slide } from '@/types/home/home.types';

let mockSlidesState: {
	data: Slide[] | undefined;
	isLoading: boolean;
} = {
	data: [],
	isLoading: false,
};

vi.mock('@/hooks/useHomeData', () => ({
	useActiveSlides: () => mockSlidesState,
}));

const SAMPLE_SLIDES: Slide[] = [
	{
		id: 'slide-1',
		title: 'Craft Your Sound With Iconic Guitars',
		description: 'Hand-selected electric and acoustic instruments.',
		image: 'https://cdn.armoniq.com/hero-1.jpg',
		ctaText: 'Shop Guitars',
		ctaLink: '/products?category=guitars',
		order: 1,
		isActive: true,
	},
	{
		id: 'slide-2',
		title: 'Analog Synthesizers & Studio Keys',
		description: 'Expressive polyphonic workstations for stage and studio.',
		image: 'https://cdn.armoniq.com/hero-2.jpg',
		ctaText: 'Explore Synths',
		ctaLink: 'https://armoniq.com/synths',
		order: 2,
		isActive: true,
	},
];

describe('HeroSlider', () => {
	beforeEach(() => {
		mockSlidesState = { data: SAMPLE_SLIDES, isLoading: false };
	});

	it('renders loading skeleton while slides are fetching', () => {
		mockSlidesState = { data: undefined, isLoading: true };
		render(<HeroSlider />);

		expect(
			screen.getByRole('progressbar', {
				name: 'Loading homepage highlights',
			}),
		).toBeInTheDocument();
	});

	it('renders branded fallback hero when no active slides exist', () => {
		mockSlidesState = { data: [], isLoading: false };
		render(<HeroSlider />);

		expect(
			screen.getByRole('heading', {
				level: 1,
				name: /Precision Instruments & Studio Gear/i,
			}),
		).toBeInTheDocument();
		expect(
			screen.getByRole('link', { name: /Shop Instruments/i }),
		).toHaveAttribute('href', '/products');
	});

	it('navigates slides via buttons, dots, keyboard arrows, and toggles pause', async () => {
		const user = userEvent.setup();
		render(<HeroSlider />);

		expect(
			screen.getByRole('heading', {
				level: 1,
				name: 'Craft Your Sound With Iconic Guitars',
			}),
		).toBeInTheDocument();
		expect(
			screen.getByRole('link', { name: /Shop Guitars/i }),
		).toHaveAttribute('href', '/products?category=guitars');

		// Image fallback on error
		const img = screen.getByRole('img', {
			name: 'Craft Your Sound With Iconic Guitars',
		});
		fireEvent.error(img);
		expect(
			screen.queryByRole('img', {
				name: 'Craft Your Sound With Iconic Guitars',
			}),
		).not.toBeInTheDocument();

		// Next slide -> external link
		await user.click(screen.getByRole('button', { name: 'Next slide' }));
		expect(
			screen.getByRole('heading', {
				level: 1,
				name: 'Analog Synthesizers & Studio Keys',
			}),
		).toBeInTheDocument();
		const externalCta = screen.getByRole('link', { name: /Explore Synths/i });
		expect(externalCta).toHaveAttribute('href', 'https://armoniq.com/synths');
		expect(externalCta).toHaveAttribute('rel', 'noopener noreferrer');

		// Previous slide
		await user.click(screen.getByRole('button', { name: 'Previous slide' }));
		expect(
			screen.getByRole('heading', {
				level: 1,
				name: 'Craft Your Sound With Iconic Guitars',
			}),
		).toBeInTheDocument();

		// Dot click
		await user.click(
			screen.getByRole('button', {
				name: /Go to slide 2: Analog Synthesizers/i,
			}),
		);
		expect(
			screen.getByRole('heading', {
				level: 1,
				name: 'Analog Synthesizers & Studio Keys',
			}),
		).toBeInTheDocument();

		// Keyboard ArrowLeft
		const carousel = screen.getByRole('region', {
			name: 'Featured highlights',
		});
		fireEvent.keyDown(carousel, { key: 'ArrowLeft' });
		expect(
			screen.getByRole('heading', {
				level: 1,
				name: 'Craft Your Sound With Iconic Guitars',
			}),
		).toBeInTheDocument();

		// Pause / Resume
		const pauseBtn = screen.getByRole('button', { name: 'Pause slideshow' });
		await user.click(pauseBtn);
		expect(
			screen.getByRole('button', { name: 'Resume slideshow' }),
		).toHaveAttribute('aria-pressed', 'true');
	});
});
