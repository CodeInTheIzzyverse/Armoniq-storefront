export interface ApiErrorPayload {
	statusCode?: number;
	message?: string | string[];
	error?: string;
	path?: string;
	timestamp?: string;
	requestId?: string;
}

export interface PaginatedMeta {
	total: number;
	page: number;
	limit: number;
	pages: number;
	hasNextPage: boolean;
	hasPreviousPage: boolean;
}

export interface PaginatedResponse<T> {
	data: T[];
	meta: PaginatedMeta;
}

export interface MessageResponse {
	message: string;
}
