export interface CartItem {
	productId: string;
	slug: string;
	name: string;
	price: number;
	quantity: number;
	stock: number;
	imageUrl?: string;
	isAvailable?: boolean;
	priceChanged?: boolean;
}

export interface CartSummary {
	itemCount: number;
	uniqueItems: number;
	subtotal: number;
	hasIssues: boolean;
}
