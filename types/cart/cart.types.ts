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

export interface ServerCartItem {
	productId: string;
	name: string;
	slug: string;
	price: number;
	quantity: number;
	subtotal: number;
	image?: string;
	stock: number;
	isActive: boolean;
}

export interface ServerCartResponse {
	id: string;
	userId: string;
	items: ServerCartItem[];
	totalItems: number;
	subtotal: number;
	updatedAt: string;
}

export type CartValidationIssueType =
	| 'OUT_OF_STOCK'
	| 'INSUFFICIENT_STOCK'
	| 'PRICE_CHANGED'
	| 'INACTIVE';

export interface CartValidationIssue {
	productId: string;
	productName?: string;
	type: CartValidationIssueType;
	message: string;
	availableStock?: number;
	oldPrice?: number;
	newPrice?: number;
}

export interface CartValidationResponse {
	isValid: boolean;
	issues: CartValidationIssue[];
	cart: ServerCartResponse;
}
