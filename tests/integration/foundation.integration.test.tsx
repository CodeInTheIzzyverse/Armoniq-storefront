import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useQuery } from '@tanstack/react-query';
import { StorefrontProviders } from '@/components/Providers/StorefrontProviders';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useUiStore } from '@/store/ui.store';

function FoundationProbe() {
	const addToast = useUiStore((state) => state.addToast);
	const setTheme = useUiStore((state) => state.setTheme);
	const { data } = useQuery({
		queryKey: QUERY_KEYS.branding.settings(),
		queryFn: async () => ({ storeName: 'Armoniq' }),
	});

	return (
		<div>
			<p data-testid="store-name">{data?.storeName ?? 'loading'}</p>
			<button
				type="button"
				onClick={() => {
					setTheme('dark');
					addToast({
						title: 'Theme updated',
						description: 'Switched to dark studio mode.',
						variant: 'info',
					});
				}}
			>
				Enable Dark Mode
			</button>
		</div>
	);
}

describe('Storefront Foundation Integration', () => {
	beforeEach(() => {
		useUiStore.getState().clearToasts();
		useUiStore.getState().setTheme('system');
		delete document.documentElement.dataset.theme;
	});

	it('wires TanStack Query, theme synchronization, and live toast notifications', async () => {
		const user = userEvent.setup();
		render(
			<StorefrontProviders>
				<FoundationProbe />
			</StorefrontProviders>,
		);

		expect(await screen.findByText('Armoniq')).toBeInTheDocument();

		await user.click(
			screen.getByRole('button', { name: /Enable Dark Mode/i }),
		);

		expect(document.documentElement.dataset.theme).toBe('dark');
		expect(screen.getByText('Theme updated')).toBeInTheDocument();

		await user.click(
			screen.getByRole('button', { name: /Dismiss Theme updated/i }),
		);
		expect(screen.queryByText('Theme updated')).not.toBeInTheDocument();
	});
});
