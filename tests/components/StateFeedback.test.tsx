import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
	EmptyState,
	ErrorState,
	LoadingState,
	NotFoundState,
} from '@/components/UI';

describe('Reusable Storefront Feedback States', () => {
	it('renders LoadingState variants with progressbar accessibility semantics', () => {
		const { rerender, container } = render(
			<LoadingState variant="page" cardCount={4} label="Loading catalog" />,
		);

		const progress = screen.getByRole('progressbar', {
			name: 'Loading catalog',
		});
		expect(progress).toHaveAttribute('aria-busy', 'true');
		expect(container.querySelectorAll('.sf-loading__card')).toHaveLength(4);

		rerender(<LoadingState variant="section" label="Loading section" />);
		expect(
			screen.getByRole('progressbar', { name: 'Loading section' }),
		).toBeInTheDocument();
		expect(container.querySelectorAll('.sf-loading__card')).toHaveLength(1);

		rerender(<LoadingState variant="inline" label="Updating cart" />);
		expect(
			screen.getByRole('progressbar', { name: 'Updating cart' }),
		).toBeInTheDocument();
		expect(screen.getByText('Updating cart')).toBeInTheDocument();
	});

	it('renders ErrorState with alert role and invokes retry handler', async () => {
		const user = userEvent.setup();
		const onRetry = vi.fn();

		render(
			<ErrorState
				asPageHeading
				title="Catalog unavailable"
				message="Unable to reach the Armoniq API."
				onRetry={onRetry}
				retryLabel="Retry request"
			/>,
		);

		expect(screen.getByRole('alert')).toBeInTheDocument();
		expect(
			screen.getByRole('heading', { level: 1, name: 'Catalog unavailable' }),
		).toBeInTheDocument();
		expect(
			screen.getByText('Unable to reach the Armoniq API.'),
		).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Retry request' }));
		expect(onRetry).toHaveBeenCalledTimes(1);
		expect(
			screen.getByRole('link', { name: 'Back to Homepage' }),
		).toHaveAttribute('href', '/');
	});

	it('renders EmptyState with link and button actions', async () => {
		const user = userEvent.setup();
		const onAction = vi.fn();

		const { rerender } = render(
			<EmptyState
				title="No instruments found"
				description="Try clearing your filters."
				actionLabel="Reset filters"
				onAction={onAction}
				secondaryLabel="Browse all"
				secondaryHref="/products"
			/>,
		);

		await user.click(screen.getByRole('button', { name: 'Reset filters' }));
		expect(onAction).toHaveBeenCalledTimes(1);
		expect(
			screen.getByRole('link', { name: 'Browse all' }),
		).toHaveAttribute('href', '/products');

		rerender(
			<EmptyState
				title="Your favorites list is empty"
				description="Save gear to revisit anytime."
				actionLabel="Explore catalog"
				actionHref="/products"
			/>,
		);
		expect(
			screen.getByRole('link', { name: 'Explore catalog' }),
		).toHaveAttribute('href', '/products');
	});

	it('renders NotFoundState with 404 heading and recovery links', () => {
		render(<NotFoundState />);

		expect(screen.getByText('404')).toBeInTheDocument();
		expect(
			screen.getByRole('heading', { level: 1, name: 'Page not found' }),
		).toBeInTheDocument();
		expect(
			screen.getByRole('link', { name: 'Return to Homepage' }),
		).toHaveAttribute('href', '/');
		expect(
			screen.getByRole('link', { name: 'Browse Instruments' }),
		).toHaveAttribute('href', '/products');
	});
});
