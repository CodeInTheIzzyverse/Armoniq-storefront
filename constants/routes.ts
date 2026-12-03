export const STORE_ROUTES = {
	HOME: '/',
	PRODUCTS: '/products',
	CATEGORIES: '/categories',
	SEARCH: '/search',
	CART: '/cart',
	FAVORITES: '/favorites',
	CHECKOUT: '/checkout',
	BLOG: '/blog',
	CONTACT: '/contact',
	ABOUT: '/about',
	PRIVACY: '/privacy',
	TERMS: '/terms',
	SHIPPING: '/shipping',
	FORBIDDEN: '/forbidden',
	LOGIN: '/login',
	REGISTER: '/register',
	VERIFY_EMAIL: '/verify-email',
	FORGOT_PASSWORD: '/forgot-password',
	RESET_PASSWORD: '/reset-password',
	ACCOUNT: '/account',
	ACCOUNT_PROFILE: '/account/profile',
	ACCOUNT_ORDERS: '/account/orders',
	ACCOUNT_ADDRESSES: '/account/addresses',
	ACCOUNT_FAVORITES: '/account/favorites',
} as const;

export const PROTECTED_ACCOUNT_ROUTES: readonly string[] = [
	STORE_ROUTES.ACCOUNT,
	STORE_ROUTES.ACCOUNT_PROFILE,
	STORE_ROUTES.ACCOUNT_ORDERS,
	STORE_ROUTES.ACCOUNT_ADDRESSES,
	STORE_ROUTES.ACCOUNT_FAVORITES,
	STORE_ROUTES.CHECKOUT,
];

export const API_ENDPOINTS = {
	AUTH: {
		LOGIN: '/auth/login',
		REGISTER: '/auth/register',
		LOGOUT: '/auth/logout',
		REFRESH: '/auth/refresh',
		VERIFY_EMAIL: '/auth/verify-email',
		RESEND_VERIFICATION: '/auth/resend-verification',
		FORGOT_PASSWORD: '/auth/forgot-password',
		RESET_PASSWORD: '/auth/reset-password',
	},
	USERS: {
		ME: '/users/me',
		CHANGE_PASSWORD: '/users/me/change-password',
		DASHBOARD: '/users/me/dashboard',
	},
	PRODUCTS: {
		BASE: '/products',
		FEATURED: '/products/featured',
		BY_SLUG: (slug: string) =>
			`/products/slug/${encodeURIComponent(slug)}`,
		BY_ID: (id: string) => `/products/${encodeURIComponent(id)}`,
	},
	CATEGORIES: {
		BASE: '/categories',
		SUBCATEGORIES_ALL: '/categories/subcategories/all',
		BY_SLUG: (slug: string) =>
			`/categories/slug/${encodeURIComponent(slug)}`,
		SUBCATEGORIES: (categoryId: string) =>
			`/categories/${encodeURIComponent(categoryId)}/subcategories`,
	},
	REVIEWS: {
		BASE: '/reviews',
		BY_PRODUCT: (productId: string) =>
			`/reviews/products/${encodeURIComponent(productId)}`,
		SUMMARY: (productId: string) =>
			`/reviews/products/${encodeURIComponent(productId)}/summary`,
		BY_ID: (id: string) => `/reviews/${encodeURIComponent(id)}`,
	},
	CART: {
		BASE: '/cart',
		ITEMS: '/cart/items',
		ITEM: (productId: string) =>
			`/cart/items/${encodeURIComponent(productId)}`,
		VALIDATE: '/cart/validate',
	},
	FAVORITES: {
		BASE: '/favorites',
		ITEM: (productId: string) =>
			`/favorites/${encodeURIComponent(productId)}`,
	},
	ADDRESSES: {
		BASE: '/addresses',
		DEFAULT: '/addresses/default',
		BY_ID: (id: string) => `/addresses/${encodeURIComponent(id)}`,
		SET_DEFAULT: (id: string) =>
			`/addresses/${encodeURIComponent(id)}/default`,
		GEOCODE: '/addresses/geocode',
		REVERSE_GEOCODE: '/addresses/reverse-geocode',
		AUTOCOMPLETE: '/addresses/autocomplete',
		PLACE_DETAILS: (placeId: string) =>
			`/addresses/place-details/${encodeURIComponent(placeId)}`,
	},
	ORDERS: {
		BASE: '/orders',
		ME: '/orders/me',
		BY_ID: (id: string) => `/orders/${encodeURIComponent(id)}`,
		CANCEL: (id: string) => `/orders/${encodeURIComponent(id)}/cancel`,
	},
	PAYMENTS: {
		INITIATE: '/payments/initiate',
		BY_ORDER: (orderId: string) =>
			`/payments/order/${encodeURIComponent(orderId)}`,
		BY_ID: (id: string) => `/payments/${encodeURIComponent(id)}`,
	},
	CONTENT: {
		BANNERS_ACTIVE: '/banners/active',
		SLIDES_ACTIVE: '/slides/active',
		BLOG: '/blog',
		BLOG_BY_SLUG: (slug: string) => `/blog/${encodeURIComponent(slug)}`,
		STORE_SETTINGS: '/store-settings',
	},
	HEALTH: '/health',
} as const;
