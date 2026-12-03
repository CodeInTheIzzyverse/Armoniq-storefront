export interface StoreContact {
	email?: string;
	phone?: string;
	address?: string;
}

export interface StoreSocialLinks {
	facebook?: string;
	instagram?: string;
	twitter?: string;
	youtube?: string;
	tiktok?: string;
}

export interface StoreSettings {
	id: string;
	storeName: string;
	slogan?: string;
	description?: string;
	favicon?: string;
	headerLogo?: string;
	footerLogo?: string;
	isotipo?: string;
	contact: StoreContact;
	socialLinks: StoreSocialLinks;
	currency: string;
	createdAt?: string;
	updatedAt?: string;
}
