'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
	Heart,
	Menu,
	Monitor,
	Moon,
	Search,
	ShoppingBag,
	Sun,
	User,
	X,
} from 'lucide-react';
import { STORE_ROUTES } from '@/constants/routes';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import { useAuthStore } from '@/store/auth.store';
import { selectCartSummary, useCartStore } from '@/store/cart.store';
import { useFavoritesStore } from '@/store/favorites.store';
import { useUiStore } from '@/store/ui.store';
import type { ThemeMode } from '@/types/ui/ui.types';
import { BrandLogo } from '../BrandLogo/BrandLogo';
import { Container } from '../Container/Container';
import { Navbar } from '../Navbar/Navbar';
import './Header.scss';

const THEME_CYCLE: readonly ThemeMode[] = ['system', 'light', 'dark'];

function getNextTheme(current: ThemeMode): ThemeMode {
	const index = THEME_CYCLE.indexOf(current);
	return THEME_CYCLE[(index + 1) % THEME_CYCLE.length];
}

function getThemeLabel(current: ThemeMode, next: ThemeMode): string {
	return `Color theme: ${current}. Switch to ${next} mode`;
}

function ThemeIcon({ theme }: { theme: ThemeMode }) {
	if (theme === 'dark') {
		return <Moon size={18} aria-hidden="true" />;
	}
	if (theme === 'light') {
		return <Sun size={18} aria-hidden="true" />;
	}
	return <Monitor size={18} aria-hidden="true" />;
}

export function Header() {
	const router = useRouter();
	const { data: settings } = useStoreSettings();
	const [query, setQuery] = useState('');

	const theme = useUiStore((state) => state.theme);
	const setTheme = useUiStore((state) => state.setTheme);
	const mobileMenuOpen = useUiStore((state) => state.mobileMenuOpen);
	const setMobileMenuOpen = useUiStore((state) => state.setMobileMenuOpen);

	const authStatus = useAuthStore((state) => state.status);
	const authUser = useAuthStore((state) => state.user);

	const cartItems = useCartStore((state) => state.items);
	const cartCount = selectCartSummary(cartItems).itemCount;

	const favoritesCount = useFavoritesStore((state) => state.items.length);

	const isAuthenticated = authStatus === 'authenticated' && Boolean(authUser);
	const nextTheme = getNextTheme(theme);

	const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const trimmed = query.trim();
		const target = trimmed
			? `${STORE_ROUTES.SEARCH}?q=${encodeURIComponent(trimmed)}`
			: STORE_ROUTES.SEARCH;
		router.push(target);
	};

	const displayCartBadge = cartCount > 99 ? '99+' : String(cartCount);
	const displayFavoritesBadge =
		favoritesCount > 99 ? '99+' : String(favoritesCount);

	return (
		<header className="sf-header">
			<Container size="wide" className="sf-header__container">
				<div className="sf-header__row">
					<div className="sf-header__brand-group">
						<button
							type="button"
							className="sf-header__menu-btn"
							aria-label="Open menu"
							aria-expanded={mobileMenuOpen}
							aria-controls="mobile-nav-drawer"
							onClick={() => setMobileMenuOpen(true)}
						>
							<Menu size={20} aria-hidden="true" />
						</button>
						<BrandLogo settings={settings} variant="header" />
					</div>

					<Navbar />

					<form
						role="search"
						className="sf-header__search"
						onSubmit={handleSearchSubmit}
						aria-label="Catalog search"
					>
						<label htmlFor="header-search-input" className="sr-only">
							Search musical instruments and studio gear
						</label>
						<Search
							size={16}
							className="sf-header__search-icon"
							aria-hidden="true"
						/>
						<input
							id="header-search-input"
							type="search"
							name="q"
							value={query}
							onChange={(event) => setQuery(event.target.value)}
							placeholder="Search guitars, synths, audio..."
							className="sf-header__search-input"
							autoComplete="off"
						/>
						{query ? (
							<button
								type="button"
								className="sf-header__search-clear"
								aria-label="Clear search"
								onClick={() => setQuery('')}
							>
								<X size={14} aria-hidden="true" />
							</button>
						) : null}
					</form>

					<div className="sf-header__actions">
						<Link
							href={STORE_ROUTES.SEARCH}
							className="sf-header__icon-btn sf-header__mobile-search-link"
							aria-label="Search catalog"
						>
							<Search size={18} aria-hidden="true" />
						</Link>

						<button
							type="button"
							className="sf-header__icon-btn"
							aria-label={getThemeLabel(theme, nextTheme)}
							title={`Theme: ${theme}`}
							onClick={() => setTheme(nextTheme)}
						>
							<ThemeIcon theme={theme} />
						</button>

						<Link
							href={STORE_ROUTES.FAVORITES}
							className="sf-header__icon-btn"
							aria-label={
								favoritesCount > 0
									? `Favorites (${favoritesCount} saved)`
									: 'Favorites'
							}
						>
							<Heart size={18} aria-hidden="true" />
							{favoritesCount > 0 ? (
								<span
									className="sf-header__badge font-mono"
									aria-hidden="true"
								>
									{displayFavoritesBadge}
								</span>
							) : null}
						</Link>

						<Link
							href={STORE_ROUTES.CART}
							className="sf-header__icon-btn"
							aria-label={
								cartCount > 0
									? `Shopping cart (${cartCount} items)`
									: 'Shopping cart'
							}
						>
							<ShoppingBag size={18} aria-hidden="true" />
							{cartCount > 0 ? (
								<span
									className="sf-header__badge sf-header__badge--accent font-mono"
									aria-hidden="true"
								>
									{displayCartBadge}
								</span>
							) : null}
						</Link>

						{isAuthenticated && authUser ? (
							<Link
								href={STORE_ROUTES.ACCOUNT}
								className="sf-header__auth-btn sf-header__auth-btn--account"
								aria-label={`Account for ${authUser.firstName}`}
							>
								<span
									className="sf-header__avatar"
									aria-hidden="true"
								>
									{authUser.firstName.charAt(0).toUpperCase()}
								</span>
								<span className="sf-header__auth-label">
									{authUser.firstName}
								</span>
							</Link>
						) : (
							<Link
								href={STORE_ROUTES.LOGIN}
								className="sf-header__auth-btn"
								aria-label="Sign in"
							>
								<User size={16} aria-hidden="true" />
								<span className="sf-header__auth-label">
									Sign in
								</span>
							</Link>
						)}
					</div>
				</div>
			</Container>
		</header>
	);
}
