'use client';

import type { ReactNode } from 'react';
import { Footer } from '../Footer/Footer';
import { Header } from '../Header/Header';
import { MobileMenu } from '../MobileMenu/MobileMenu';
import './StorefrontShell.scss';

export interface StorefrontShellProps {
	children: ReactNode;
}

export function StorefrontShell({ children }: StorefrontShellProps) {
	return (
		<div className="sf-shell">
			<Header />
			<MobileMenu />
			<div className="sf-shell__body">{children}</div>
			<Footer />
		</div>
	);
}
