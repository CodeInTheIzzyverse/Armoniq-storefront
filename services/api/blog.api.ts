import { API_ENDPOINTS } from '@/constants/routes';
import type { BlogPost, PaginatedResponse } from '@/types/home/home.types';
import { apiClient } from './client';

export interface BlogListParams {
	page?: number;
	limit?: number;
	search?: string;
	tag?: string;
}

export type ArticleBlock =
	| { type: 'heading'; level: 2 | 3; text: string }
	| { type: 'list'; items: string[] }
	| { type: 'paragraph'; text: string };

export function estimateReadingMinutes(content: string): number {
	const words = content
		.trim()
		.split(/\s+/)
		.filter((token) => token.length > 0).length;
	return Math.max(1, Math.ceil(words / 200));
}

export function parseArticleBlocks(content: string): ArticleBlock[] {
	const normalized = content.replaceAll('\r\n', '\n').trim();
	if (!normalized) {
		return [];
	}

	const rawSections = normalized.split(/\n{2,}/);
	const blocks: ArticleBlock[] = [];

	for (const section of rawSections) {
		const trimmed = section.trim();
		if (!trimmed) {
			continue;
		}
		if (trimmed.startsWith('### ')) {
			blocks.push({
				type: 'heading',
				level: 3,
				text: trimmed.slice(4).trim(),
			});
			continue;
		}
		if (trimmed.startsWith('## ') || trimmed.startsWith('# ')) {
			const text = trimmed.replace(/^#{1,2}\s+/, '').trim();
			blocks.push({ type: 'heading', level: 2, text });
			continue;
		}

		const lines = trimmed
			.split('\n')
			.map((line) => line.trim())
			.filter(Boolean);
		if (lines.every((line) => /^[-*•]\s+/.test(line))) {
			blocks.push({
				type: 'list',
				items: lines.map((line) => line.replace(/^[-*•]\s+/, '').trim()),
			});
			continue;
		}

		blocks.push({ type: 'paragraph', text: lines.join(' ') });
	}

	return blocks;
}

export const blogApi = {
	async getPosts(
		params: BlogListParams = {},
	): Promise<PaginatedResponse<BlogPost>> {
		const { data } = await apiClient.get<PaginatedResponse<BlogPost>>(
			API_ENDPOINTS.CONTENT.BLOG,
			{
				params: {
					page: params.page ?? 1,
					limit: params.limit ?? 9,
					search: params.search || undefined,
					tag: params.tag || undefined,
				},
			},
		);
		return data;
	},

	async getPostBySlug(slug: string): Promise<BlogPost> {
		const { data } = await apiClient.get<BlogPost>(
			API_ENDPOINTS.CONTENT.BLOG_BY_SLUG(slug),
		);
		return data;
	},
};
