import type { HTMLAttributes, ReactNode } from 'react';
import { Container, type ContainerSize } from '../Container/Container';

export type SectionVariant = 'default' | 'compact' | 'hero';

export interface SectionProps extends HTMLAttributes<HTMLElement> {
	variant?: SectionVariant;
	tinted?: boolean;
	containerSize?: ContainerSize;
	children: ReactNode;
}

export function Section({
	variant = 'default',
	tinted = false,
	containerSize = 'default',
	className = '',
	children,
	...props
}: SectionProps) {
	const variantClass = variant === 'default' ? '' : `sf-section--${variant}`;
	const tintedClass = tinted ? 'sf-section--tinted' : '';
	const classes = ['sf-section', variantClass, tintedClass, className]
		.filter(Boolean)
		.join(' ');

	return (
		<section className={classes} {...props}>
			<Container size={containerSize}>{children}</Container>
		</section>
	);
}
