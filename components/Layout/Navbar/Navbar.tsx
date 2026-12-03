'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
	PRIMARY_NAV_LINKS,
	isNavLinkActive,
	type NavLinkItem,
} from '@/constants/navigation';
import { cn } from '@/lib/utils';
import './Navbar.scss';

export interface NavbarProps {
	links?: readonly NavLinkItem[];
	className?: string;
}

export function Navbar({
	links = PRIMARY_NAV_LINKS,
	className,
}: NavbarProps) {
	const pathname = usePathname() ?? '/';

	return (
		<nav className={cn('sf-navbar', className)} aria-label="Primary">
			<ul className="sf-navbar__list">
				{links.map((item) => {
					const isActive = isNavLinkActive(pathname, item.href);
					return (
						<li key={item.id} className="sf-navbar__item">
							<Link
								href={item.href}
								className="sf-navbar__link"
								aria-current={isActive ? 'page' : undefined}
							>
								{item.label}
							</Link>
						</li>
					);
				})}
			</ul>
		</nav>
	);
}
