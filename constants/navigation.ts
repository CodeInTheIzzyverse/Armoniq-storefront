import { STORE_ROUTES } from '@/constants/routes';

export interface NavLinkItem {
	id: string;
	label: string;
	href: string;
}

export const PRIMARY_NAV_LINKS: readonly NavLinkItem[] = [
	{ id: 'home', label: 'Home', href: STORE_ROUTES.HOME },
	{ id: 'products', label: 'Shop', href: STORE_ROUTES.PRODUCTS },
	{ id: 'categories', label: 'Categories', href: STORE_ROUTES.CATEGORIES },
	{ id: 'blog', label: 'Blog', href: STORE_ROUTES.BLOG },
	{ id: 'contact', label: 'Contact', href: STORE_ROUTES.CONTACT },
];

export const FOOTER_SHOP_LINKS: readonly NavLinkItem[] = [
	{ id: 'shop-all', label: 'All Instruments', href: STORE_ROUTES.PRODUCTS },
	{ id: 'categories', label: 'Categories', href: STORE_ROUTES.CATEGORIES },
	{ id: 'search', label: 'Search Catalog', href: STORE_ROUTES.SEARCH },
	{ id: 'favorites', label: 'Favorites', href: STORE_ROUTES.FAVORITES },
	{ id: 'cart', label: 'Shopping Cart', href: STORE_ROUTES.CART },
];

export const FOOTER_COMPANY_LINKS: readonly NavLinkItem[] = [
	{ id: 'about', label: 'About Us', href: STORE_ROUTES.ABOUT },
	{ id: 'blog', label: 'Armoniq Blog', href: STORE_ROUTES.BLOG },
	{ id: 'contact', label: 'Contact & Support', href: STORE_ROUTES.CONTACT },
	{ id: 'account', label: 'My Account', href: STORE_ROUTES.ACCOUNT },
	{ id: 'orders', label: 'Track Orders', href: STORE_ROUTES.ACCOUNT_ORDERS },
];

export const FOOTER_LEGAL_LINKS: readonly NavLinkItem[] = [
	{
		id: 'privacy',
		label: 'Privacy Policy',
		href: STORE_ROUTES.PRIVACY,
	},
	{
		id: 'terms',
		label: 'Terms of Service',
		href: STORE_ROUTES.TERMS,
	},
	{
		id: 'shipping',
		label: 'Shipping & Returns',
		href: STORE_ROUTES.SHIPPING,
	},
];

export function isNavLinkActive(pathname: string, href: string): boolean {
	if (href === STORE_ROUTES.HOME) {
		return pathname === STORE_ROUTES.HOME;
	}
	return pathname === href || pathname.startsWith(`${href}/`);
}
