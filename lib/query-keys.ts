export const QUERY_KEYS = {
	auth: {
		all: ['auth'] as const,
		me: () => ['auth', 'me'] as const,
		dashboard: () => ['auth', 'dashboard'] as const,
	},
	branding: {
		settings: () => ['branding', 'store-settings'] as const,
	},
	home: {
		slides: () => ['home', 'slides'] as const,
		banners: () => ['home', 'banners'] as const,
		featuredProducts: () => ['home', 'featured-products'] as const,
	},
	products: {
		all: ['products'] as const,
		list: (params?: Record<string, unknown>) =>
			['products', 'list', params ?? {}] as const,
		detail: (slugOrId: string) => ['products', 'detail', slugOrId] as const,
	},
	categories: {
		all: ['categories'] as const,
		list: () => ['categories', 'list'] as const,
		subcategoriesAll: () => ['categories', 'subcategories-all'] as const,
		bySlug: (slug: string) => ['categories', 'slug', slug] as const,
	},
	reviews: {
		all: ['reviews'] as const,
		byProduct: (productId: string, params?: Record<string, unknown>) =>
			['reviews', 'product', productId, params ?? {}] as const,
		summary: (productId: string) =>
			['reviews', 'summary', productId] as const,
	},
	cart: {
		current: () => ['cart', 'current'] as const,
		validation: () => ['cart', 'validation'] as const,
	},
	favorites: {
		all: ['favorites'] as const,
		list: () => ['favorites', 'list'] as const,
	},
	orders: {
		all: ['orders'] as const,
		list: (params?: Record<string, unknown>) =>
			['orders', 'list', params ?? {}] as const,
		detail: (id: string) => ['orders', 'detail', id] as const,
	},
	addresses: {
		all: ['addresses'] as const,
		list: () => ['addresses', 'list'] as const,
	},
	blog: {
		all: ['blog'] as const,
		list: (params?: Record<string, unknown>) =>
			['blog', 'list', params ?? {}] as const,
		detail: (slug: string) => ['blog', 'detail', slug] as const,
	},
} as const;
