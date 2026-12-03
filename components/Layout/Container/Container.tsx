import type { HTMLAttributes, ReactNode } from 'react';

export type ContainerSize = 'narrow' | 'md' | 'default' | 'wide' | 'fluid';

export interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
	size?: ContainerSize;
	children: ReactNode;
}

export function Container({
	size = 'default',
	className = '',
	children,
	...props
}: ContainerProps) {
	const sizeClass = size === 'default' ? '' : `sf-container--${size}`;
	const classes = ['sf-container', sizeClass, className]
		.filter(Boolean)
		.join(' ');

	return (
		<div className={classes} {...props}>
			{children}
		</div>
	);
}
