'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getPaginationRange } from '@/lib/catalog-query';
import { cn } from '@/lib/utils';
import './CatalogPagination.scss';

export interface CatalogPaginationProps {
	page: number;
	totalPages: number;
	totalItems: number;
	limit: number;
	onPageChange: (nextPage: number) => void;
	className?: string;
}

export function CatalogPagination({
	page,
	totalPages,
	totalItems,
	limit,
	onPageChange,
	className,
}: CatalogPaginationProps) {
	if (totalPages <= 1) {
		return null;
	}

	const range = getPaginationRange(page, totalPages);
	const startItem = (page - 1) * limit + 1;
	const endItem = Math.min(page * limit, totalItems);

	return (
		<nav
			className={cn('sf-pagination', className)}
			aria-label="Pagination"
		>
			<p className="sf-pagination__summary font-mono">
				Showing {startItem}&ndash;{endItem} of {totalItems}
			</p>

			<ul className="sf-pagination__list">
				<li>
					<button
						type="button"
						className="sf-pagination__btn sf-pagination__btn--nav"
						disabled={page <= 1}
						aria-label="Previous page"
						onClick={() => onPageChange(page - 1)}
					>
						<ChevronLeft size={16} aria-hidden="true" />
						<span>Previous</span>
					</button>
				</li>

				{range.map((entry, index) =>
					entry === 'ellipsis' ? (
						<li
							key={`ellipsis-${index}`}
							className="sf-pagination__ellipsis"
							aria-hidden="true"
						>
							&hellip;
						</li>
					) : (
						<li key={entry}>
							<button
								type="button"
								className="sf-pagination__btn font-mono"
								aria-label={`Page ${entry}`}
								aria-current={
									entry === page ? 'page' : undefined
								}
								onClick={() => onPageChange(entry)}
							>
								{entry}
							</button>
						</li>
					),
				)}

				<li>
					<button
						type="button"
						className="sf-pagination__btn sf-pagination__btn--nav"
						disabled={page >= totalPages}
						aria-label="Next page"
						onClick={() => onPageChange(page + 1)}
					>
						<span>Next</span>
						<ChevronRight size={16} aria-hidden="true" />
					</button>
				</li>
			</ul>
		</nav>
	);
}
