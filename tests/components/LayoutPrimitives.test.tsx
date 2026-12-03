import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Container, Grid, Section, Stack } from '@/components/Layout';

describe('Responsive Layout Primitives', () => {
	it('renders Container, Section, Grid, and Stack with expected layout classes', () => {
		const { container } = render(
			<Section variant="hero" tinted containerSize="wide">
				<Container size="narrow" data-testid="inner-container">
					<Stack
						direction="horizontal"
						gap="lg"
						align="center"
						justify="between"
						data-testid="stack-row"
					>
						<span>Left</span>
						<span>Right</span>
					</Stack>
					<Grid
						columns={3}
						minItemWidth="18rem"
						subgridRows
						data-testid="product-grid"
					>
						<div>Card 1</div>
						<div>Card 2</div>
					</Grid>
				</Container>
			</Section>,
		);

		expect(container.querySelector('section.sf-section--hero')).toBeTruthy();
		expect(
			container.querySelector('section.sf-section--tinted'),
		).toBeTruthy();
		expect(screen.getByTestId('inner-container')).toHaveClass(
			'sf-container',
			'sf-container--narrow',
		);
		expect(screen.getByTestId('stack-row')).toHaveClass(
			'sf-stack',
			'sf-stack--horizontal',
			'sf-stack--gap-lg',
			'sf-stack--align-center',
			'sf-stack--justify-between',
		);
		expect(screen.getByTestId('product-grid')).toHaveClass(
			'sf-grid',
			'sf-grid--cols-3',
			'sf-grid--subgrid-rows',
		);
	});
});
