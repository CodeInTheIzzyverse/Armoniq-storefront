'use client';

import {
	useCallback,
	useEffect,
	useRef,
	useState,
	type FormEvent,
	type MouseEvent,
} from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
	ChevronRight,
	Heart,
	Monitor,
	Moon,
	Search,
	ShoppingBag,
	Sun,
	User,
	X,
} from 'lucide-react';
import {
	PRIMARY_NAV_LINKS,
	isNavLinkActive,
} from '@/constants/navigation';
import { STORE_ROUTES } from '@/constants/routes';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import { useAuthStore } from '@/store/auth.store';
import { selectCartSummary, useCartStore } from '@/store/cart.store';
import { useFavoritesStore } from '@/store/favorites.store';
import { useUiStore } from '@/store/ui.store';
import type { ThemeMode } from '@/types/ui/ui.types';
import { BrandLogo } from '../BrandLogo/BrandLogo';
import './MobileMenu.scss';

const THEME_OPTIONS: readonly {
	value: ThemeMode;
	label: string;
	icon: typeof Sun;
}[] = [
	{ value: 'light', label: 'Light', icon: Sun },
	{ value: 'dark', label: 'Dark', icon: Moon },
	{ value: 'system', label: 'Auto', icon: Monitor },
];

export function MobileMenu() {
	const router = useRouter();
	const pathname = usePathname() ?? '/';
	const { data: settings } = useStoreSettings();

	const mobileMenuOpen = useUiStore((state) => state.mobileMenuOpen);
	const setMobileMenuOpen = useUiStore((state) => state.setMobileMenuOpen);
	const theme = useUiStore((state) => state.theme);
	const setTheme = useUiStore((state) => state.setTheme);

	const authStatus = useAuthStore((state) => state.status);
	const authUser = useAuthStore((state) => state.user);
	const cartCount = selectCartSummary(
		useCartStore((state) => state.items),
	).itemCount;
	const favoritesCount = useFavoritesStore((state) => state.items.length);

	const [query, setQuery] = useState('');
	const dialogRef = useRef<HTMLDialogElement>(null);
	const sheetRef = useRef<HTMLDivElement>(null);
	const closeBtnRef = useRef<HTMLButtonElement>(null);

	const closeMenu = useCallback(() => {
		setMobileMenuOpen(false);
	}, [setMobileMenuOpen]);

	// Synchronize Zustand open state with native modal <dialog>
	useEffect(() => {
		const dialog = dialogRef.current;
		if (!dialog) {
			return;
		}

		if (mobileMenuOpen) {
			if (!dialog.open) {
				if (typeof dialog.showModal === 'function') {
					dialog.showModal();
				} else {
					dialog.setAttribute('open', '');
				}
			}
			closeBtnRef.current?.focus();
		} else if (dialog.open) {
			if (typeof dialog.close === 'function') {
				dialog.close();
			} else {
				dialog.removeAttribute('open');
			}
		}
	}, [mobileMenuOpen]);

	// Close drawer automatically on route transitions
	useEffect(() => {
		setMobileMenuOpen(false);
	}, [pathname, setMobileMenuOpen]);

	// Close drawer when viewport grows to desktop breakpoint (1024px)
	useEffect(() => {
		if (typeof globalThis.matchMedia !== 'function') {
			return;
		}
		const mediaQuery = globalThis.matchMedia('(min-width: 1024px)');
		const handleViewportChange = (event: MediaQueryListEvent) => {
			if (event.matches) {
				setMobileMenuOpen(false);
			}
		};
		mediaQuery.addEventListener('change', handleViewportChange);
		return () =>
			mediaQuery.removeEventListener('change', handleViewportChange);
	}, [setMobileMenuOpen]);

	// Handle native Escape cancel event on modal <dialog>
	useEffect(() => {
		const dialog = dialogRef.current;
		if (!dialog) {
			return;
		}
		const handleCancel = (event: Event) => {
			event.preventDefault();
			closeMenu();
		};
		dialog.addEventListener('cancel', handleCancel);
		return () => dialog.removeEventListener('cancel', handleCancel);
	}, [closeMenu]);

	const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
		if (
			sheetRef.current &&
			!sheetRef.current.contains(event.target as Node)
		) {
			closeMenu();
		}
	};

	const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const trimmed = query.trim();
		const target = trimmed
			? `${STORE_ROUTES.SEARCH}?q=${encodeURIComponent(trimmed)}`
			: STORE_ROUTES.SEARCH;
		closeMenu();
		router.push(target);
	};

	const isAuthenticated = authStatus === 'authenticated' && Boolean(authUser);

	return (
		<dialog
			ref={dialogRef}
			id="mobile-nav-drawer"
			className="sf-mobile-menu"
			aria-label="Mobile menu"
			onClick={handleBackdropClick}
			onKeyDown={(event) => {
				if (event.key === 'Escape') {
					closeMenu();
				}
			}}
		>
			<div ref={sheetRef} className="sf-mobile-menu__sheet">
				<div className="sf-mobile-menu__header">
					<BrandLogo
						settings={settings}
						variant="compact"
						onClick={closeMenu}
					/>
					<button
						ref={closeBtnRef}
						type="button"
						className="sf-mobile-menu__close-btn"
						aria-label="Close menu"
						onClick={closeMenu}
					>
						<X size={20} aria-hidden="true" />
					</button>
				</div>

				<form
					role="search"
					className="sf-mobile-menu__search"
					onSubmit={handleSearchSubmit}
					aria-label="Mobile catalog search"
				>
					<label htmlFor="mobile-search-input" className="sr-only">
						Search instruments and gear
					</label>
					<Search
						size={16}
						className="sf-mobile-menu__search-icon"
						aria-hidden="true"
					/>
					<input
						id="mobile-search-input"
						type="search"
						name="q"
						value={query}
						onChange={(event) => setQuery(event.target.value)}
						placeholder="Search catalog..."
						className="sf-mobile-menu__search-input"
						autoComplete="off"
					/>
				</form>

				<nav className="sf-mobile-menu__nav" aria-label="Mobile">
					<ul className="sf-mobile-menu__list">
						{PRIMARY_NAV_LINKS.map((item) => {
							const isActive = isNavLinkActive(
								pathname,
								item.href,
							);
							return (
								<li key={item.id}>
									<Link
										href={item.href}
										className="sf-mobile-menu__link"
										aria-current={
											isActive ? 'page' : undefined
										}
										onClick={closeMenu}
									>
										<span>{item.label}</span>
										<ChevronRight
											size={16}
											aria-hidden="true"
										/>
									</Link>
								</li>
							);
						})}
					</ul>
				</nav>

				<div className="sf-mobile-menu__section">
					<p className="sf-mobile-menu__section-title">
						Quick Access
					</p>
					<div className="sf-mobile-menu__quick-links">
						<Link
							href={STORE_ROUTES.FAVORITES}
							className="sf-mobile-menu__quick-link"
							onClick={closeMenu}
						>
							<Heart size={16} aria-hidden="true" />
							<span>Favorites</span>
							<span className="sf-mobile-menu__pill font-mono">
								{favoritesCount}
							</span>
						</Link>
						<Link
							href={STORE_ROUTES.CART}
							className="sf-mobile-menu__quick-link"
							onClick={closeMenu}
						>
							<ShoppingBag size={16} aria-hidden="true" />
							<span>Shopping Cart</span>
							<span className="sf-mobile-menu__pill font-mono">
								{cartCount}
							</span>
						</Link>
					</div>
				</div>

				<div className="sf-mobile-menu__section">
					<p className="sf-mobile-menu__section-title">Appearance</p>
					<div
						className="sf-mobile-menu__theme-group"
						role="group"
						aria-label="Color theme"
					>
						{THEME_OPTIONS.map((option) => {
							const Icon = option.icon;
							const active = theme === option.value;
							return (
								<button
									key={option.value}
									type="button"
									className="sf-mobile-menu__theme-btn"
									aria-pressed={active}
									onClick={() => setTheme(option.value)}
								>
									<Icon size={15} aria-hidden="true" />
									<span>{option.label}</span>
								</button>
							);
						})}
					</div>
				</div>

				<div className="sf-mobile-menu__footer">
					{isAuthenticated && authUser ? (
						<Link
							href={STORE_ROUTES.ACCOUNT}
							className="sf-mobile-menu__cta"
							onClick={closeMenu}
						>
							<User size={16} aria-hidden="true" />
							<span>
								{authUser.firstName}&apos;s Account
							</span>
						</Link>
					) : (
						<div className="sf-mobile-menu__auth-actions">
							<Link
								href={STORE_ROUTES.LOGIN}
								className="sf-mobile-menu__cta"
								onClick={closeMenu}
							>
								Sign in
							</Link>
							<Link
								href={STORE_ROUTES.REGISTER}
								className="sf-mobile-menu__cta sf-mobile-menu__cta--secondary"
								onClick={closeMenu}
							>
								Create Account
							</Link>
						</div>
					)}
				</div>
			</div>
		</dialog>
	);
}
