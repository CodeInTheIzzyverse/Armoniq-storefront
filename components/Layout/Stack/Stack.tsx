import type { HTMLAttributes, ReactNode } from 'react';

export type StackDirection = 'vertical' | 'horizontal';
export type StackGap = 'sm' | 'md' | 'lg' | 'xl';
export type StackAlign = 'start' | 'center' | 'end';
export type StackJustify = 'start' | 'center' | 'between';

export interface StackProps extends HTMLAttributes<HTMLDivElement> {
	direction?: StackDirection;
	gap?: StackGap;
	align?: StackAlign;
	justify?: StackJustify;
	children: ReactNode;
}

export function Stack({
	direction = 'vertical',
	gap = 'md',
	align,
	justify,
	className = '',
	children,
	...props
}: StackProps) {
	const classes = [
		'sf-stack',
		direction === 'horizontal' ? 'sf-stack--horizontal' : '',
		`sf-stack--gap-${gap}`,
		align ? `sf-stack--align-${align}` : '',
		justify && justify !== 'start' ? `sf-stack--justify-${justify}` : '',
		className,
	]
		.filter(Boolean)
		.join(' ');

	return (
		<div className={classes} {...props}>
			{children}
		</div>
	);
}
