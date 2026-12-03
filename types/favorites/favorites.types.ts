export interface FavoriteItem {
	productId: string;
	slug: string;
	name: string;
	price: number;
	imageUrl?: string;
	rating?: number;
	stock?: number;
	addedAt: string;
}
