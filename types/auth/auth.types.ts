export type UserRole = 'CLIENT' | 'ADMIN';

export type AuthStatus =
	| 'idle'
	| 'loading'
	| 'authenticated'
	| 'unauthenticated';

export interface CustomerUser {
	id: string;
	firstName: string;
	lastName: string;
	email: string;
	role: UserRole;
	phone?: string;
	avatar?: string;
	isActive?: boolean;
	isEmailVerified?: boolean;
	createdAt?: string;
	updatedAt?: string;
}

export interface LoginCredentials {
	email: string;
	password: string;
}

export interface RegisterPayload {
	firstName: string;
	lastName: string;
	email: string;
	password: string;
}

export interface LoginResponse {
	id: string;
	firstName: string;
	lastName: string;
	email: string;
	role: UserRole;
	accessTokenExpiresIn: number;
	refreshTokenExpiresIn: number;
}
