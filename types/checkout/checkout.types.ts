export type PaymentMethod = 'CASH_ON_DELIVERY' | 'WOMPI';

export type OrderStatus =
	| 'PENDING'
	| 'CONFIRMED'
	| 'PROCESSING'
	| 'SHIPPED'
	| 'DELIVERED'
	| 'CANCELLED';

export type PaymentStatus = 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';

export interface CustomerAddress {
	id: string;
	userId: string;
	name: string;
	address: string;
	details?: string;
	city: string;
	state: string;
	country: string;
	postalCode?: string;
	latitude?: number;
	longitude?: number;
	isDefault: boolean;
	createdAt?: string;
	updatedAt?: string;
}

export interface CreateAddressPayload {
	name: string;
	address: string;
	details?: string;
	city: string;
	state: string;
	country: string;
	postalCode?: string;
	isDefault?: boolean;
}

export interface OrderItem {
	productId: string;
	name: string;
	price: number;
	quantity: number;
	image?: string;
	subtotal: number;
}

export interface Order {
	id: string;
	userId: string;
	items: OrderItem[];
	subtotal: number;
	shippingCost: number;
	total: number;
	status: OrderStatus;
	paymentMethod: PaymentMethod;
	paymentStatus: PaymentStatus;
	shippingAddress: {
		name?: string;
		address: string;
		details?: string;
		city: string;
		state: string;
		country: string;
		postalCode?: string;
	};
	trackingNumber?: string;
	shippingCarrier?: string;
	notes?: string;
	createdAt: string;
	updatedAt: string;
}

export interface CreateOrderPayload {
	shippingAddressId: string;
	paymentMethod: PaymentMethod;
	notes?: string;
}

export interface WompiCheckoutInfo {
	publicKey: string;
	reference: string;
	amountInCents: number;
	currency: string;
	integritySignature: string;
	redirectUrl?: string;
	checkoutUrl?: string;
}

export interface PaymentResponse {
	id: string;
	orderId: string;
	userId: string;
	provider: string;
	method: string;
	amount: number;
	currency: string;
	status: PaymentStatus;
	transactionId?: string;
	reference: string;
	paidAt?: string;
	wompiCheckout?: WompiCheckoutInfo;
	instructions?: string;
	createdAt: string;
	updatedAt: string;
}

export type PaymentResultState = 'success' | 'pending' | 'failed';
