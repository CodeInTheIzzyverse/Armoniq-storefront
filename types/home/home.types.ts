export interface PaginationMeta {
	page: number;
	limit: number;
	total: number;
	pages: number;
	hasNextPage: boolean;
	hasPreviousPage: boolean;
}

export interface PaginatedResponse<T> {
	data: T[];
	meta: PaginationMeta;
}

export interface Slide {
	id: string;
	title: string;
	description?: string;
	image: string;
	link?: string;
	ctaText?: string;
	ctaLink?: string;
	order: number;
	isActive: boolean;
	createdAt?: string;
	updatedAt?: string;
}

export interface Banner {
	id: string;
	title: string;
	description?: string;
	image: string;
	link?: string;
	position: number;
	isActive: boolean;
	startAt?: string;
	endAt?: string;
	createdAt?: string;
	updatedAt?: string;
}

export interface ProductImage {
	url: string;
	publicId: string;
	alt?: string;
	order: number;
	width?: number;
	height?: number;
	format?: string;
	bytes?: number;
}

export interface Product {
	id: string;
	name: string;
	slug: string;
	description?: string;
	price: number;
	stock: number;
	images: ProductImage[];
	categoryId: string;
	subcategoryId?: string;
	specifications?: Record<string, unknown>;
	rating: number;
	reviewCount: number;
	isFeatured: boolean;
	isActive: boolean;
	createdAt?: string;
	updatedAt?: string;
}

export interface Category {
	id: string;
	name: string;
	slug: string;
	description?: string;
	image?: string;
	isActive: boolean;
	createdAt?: string;
	updatedAt?: string;
}

export interface BlogPostAuthor {
	id: string;
	firstName: string;
	lastName: string;
	email?: string;
}

export interface BlogPost {
	id: string;
	authorId: string;
	author?: BlogPostAuthor;
	title: string;
	slug: string;
	excerpt?: string;
	content: string;
	coverImage?: string;
	status: string;
	tags: string[];
	metaTitle?: string;
	metaDescription?: string;
	publishedAt?: string;
	createdAt: string;
	updatedAt: string;
}
