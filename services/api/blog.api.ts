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
	| { type: 'list'; ordered: boolean; items: string[] }
	| { type: 'blockquote'; text: string }
	| { type: 'paragraph'; text: string };

export type InlineToken =
	| { type: 'text'; value: string }
	| { type: 'strong'; value: string }
	| { type: 'em'; value: string }
	| { type: 'code'; value: string };

export function estimateReadingMinutes(content: string): number {
	const words = content
		.trim()
		.split(/\s+/)
		.filter((token) => token.length > 0).length;
	return Math.max(1, Math.ceil(words / 200));
}

export function parseInlineMarkdown(text: string): InlineToken[] {
	const tokens: InlineToken[] = [];
	const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g;
	let lastIndex = 0;

	for (const match of text.matchAll(pattern)) {
		const index = match.index ?? 0;
		if (index > lastIndex) {
			tokens.push({ type: 'text', value: text.slice(lastIndex, index) });
		}
		const raw = match[0];
		if (raw.startsWith('**') && raw.endsWith('**')) {
			tokens.push({ type: 'strong', value: raw.slice(2, -2) });
		} else if (raw.startsWith('`') && raw.endsWith('`')) {
			tokens.push({ type: 'code', value: raw.slice(1, -1) });
		} else if (raw.startsWith('*') && raw.endsWith('*')) {
			tokens.push({ type: 'em', value: raw.slice(1, -1) });
		}
		lastIndex = index + raw.length;
	}

	if (lastIndex < text.length) {
		tokens.push({ type: 'text', value: text.slice(lastIndex) });
	}

	return tokens.length > 0 ? tokens : [{ type: 'text', value: text }];
}

const UNORDERED_ITEM_RE = /^[-*•]\s+(.*)$/;
const ORDERED_ITEM_RE = /^\d+\.\s+(.*)$/;
const HEADING_RE = /^(#{1,3})\s+(.*)$/;
const BLOCKQUOTE_RE = /^>\s?(.*)$/;

export function parseArticleBlocks(content: string): ArticleBlock[] {
	const normalized = content.replaceAll('\r\n', '\n').trim();
	if (!normalized) {
		return [];
	}

	const lines = normalized.split('\n');
	const blocks: ArticleBlock[] = [];

	let paragraphLines: string[] = [];
	let listItems: string[] = [];
	let listOrdered = false;
	let quoteLines: string[] = [];

	const flushParagraph = () => {
		if (paragraphLines.length > 0) {
			blocks.push({ type: 'paragraph', text: paragraphLines.join(' ') });
			paragraphLines = [];
		}
	};

	const flushList = () => {
		if (listItems.length > 0) {
			blocks.push({
				type: 'list',
				ordered: listOrdered,
				items: listItems,
			});
			listItems = [];
		}
	};

	const flushQuote = () => {
		if (quoteLines.length > 0) {
			blocks.push({ type: 'blockquote', text: quoteLines.join(' ') });
			quoteLines = [];
		}
	};

	const flushAll = () => {
		flushParagraph();
		flushList();
		flushQuote();
	};

	for (const rawLine of lines) {
		const trimmed = rawLine.trim();

		if (!trimmed) {
			flushAll();
			continue;
		}

		const headingMatch = HEADING_RE.exec(trimmed);
		if (headingMatch) {
			flushAll();
			const hashes = headingMatch[1];
			blocks.push({
				type: 'heading',
				level: hashes.length >= 3 ? 3 : 2,
				text: headingMatch[2].trim(),
			});
			continue;
		}

		const unorderedMatch = UNORDERED_ITEM_RE.exec(trimmed);
		if (unorderedMatch) {
			flushParagraph();
			flushQuote();
			if (listItems.length > 0 && listOrdered) {
				flushList();
			}
			listOrdered = false;
			listItems.push(unorderedMatch[1].trim());
			continue;
		}

		const orderedMatch = ORDERED_ITEM_RE.exec(trimmed);
		if (orderedMatch) {
			flushParagraph();
			flushQuote();
			if (listItems.length > 0 && !listOrdered) {
				flushList();
			}
			listOrdered = true;
			listItems.push(orderedMatch[1].trim());
			continue;
		}

		const quoteMatch = BLOCKQUOTE_RE.exec(trimmed);
		if (quoteMatch) {
			flushParagraph();
			flushList();
			quoteLines.push(quoteMatch[1].trim());
			continue;
		}

		flushList();
		flushQuote();
		paragraphLines.push(trimmed);
	}

	flushAll();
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
