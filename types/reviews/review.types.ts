export interface ReviewAuthor {
	id: string;
	firstName: string;
	lastName: string;
	avatar?: string;
}

export interface Review {
	id: string;
	userId: string;
	productId: string;
	rating: number;
	title: string;
	comment?: string;
	isApproved: boolean;
	author?: ReviewAuthor;
	createdAt: string;
	updatedAt: string;
}

export interface RatingDistribution {
	1: number;
	2: number;
	3: number;
	4: number;
	5: number;
}

export interface ReviewSummary {
	averageRating: number;
	totalReviews: number;
	distribution: RatingDistribution;
}

export interface CreateReviewPayload {
	rating: number;
	title: string;
	comment?: string;
}

export interface UpdateReviewPayload {
	rating?: number;
	title?: string;
	comment?: string;
}
