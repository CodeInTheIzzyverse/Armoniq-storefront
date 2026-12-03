import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';

export type GridColumns = 'auto' | 2 | 3 | 4;

export interface GridProps extends HTMLAttributes<HTMLDivElement> {
	columns?: GridColumns;
	minItemWidth?: string;
	subgridRows?: boolean;
	children: ReactNode;
}

export function Grid({
	columns = 'auto',
	minItemWidth,
	subgridRows = false,
	className = '',
	style,
	children,
	...props
}: GridProps) {
	const colClass = columns === 'auto' ? '' : `sf-grid--cols-${columns}`;
	const subgridClass = subgridRows ? 'sf-grid--subgrid-rows' : '';
	const classes = ['sf-grid', colClass, subgridClass, className]
		.filter(Boolean)
		.join(' ');

	const mergedStyle: CSSProperties | undefined = minItemWidth
		? ({
				...style,
				'--grid-min': minItemWidth,
			} as CSSProperties)
		: style;

	return (
		<div className={classes} style={mergedStyle} {...props}>
			{children}
		</div>
	);
}
