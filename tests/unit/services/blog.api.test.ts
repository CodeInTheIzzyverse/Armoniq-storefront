import { afterEach, describe, expect, it, vi } from 'vitest';
import {
	blogApi,
	estimateReadingMinutes,
	parseArticleBlocks,
	parseInlineMarkdown,
} from '@/services/api/blog.api';
import { apiClient } from '@/services/api/client';

describe('blog.api utilities and service', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	describe('estimateReadingMinutes', () => {
		it('returns at least 1 minute for short or empty content', () => {
			expect(estimateReadingMinutes('')).toBe(1);
			expect(estimateReadingMinutes('Short guitar guide')).toBe(1);
		});

		it('rounds up based on 200 words per minute', () => {
			const words = Array.from({ length: 401 }, () => 'tone').join(' ');
			expect(estimateReadingMinutes(words)).toBe(3);
		});
	});

	describe('parseArticleBlocks', () => {
		it('returns an empty array for blank content', () => {
			expect(parseArticleBlocks('   \n\n  ')).toEqual([]);
		});

		it('parses headings followed immediately by unordered/ordered lists, blockquotes, and paragraphs', () => {
			const markdown = [
				'# Intro Heading',
				'## Choosing Tubes',
				'- **EL34** for British crunch',
				'* 6L6 for American headroom',
				'• EL84 for chime',
				'### Maintenance Steps',
				'1. Always use a humidifier',
				'2. Avoid sudden temperature shocks',
				'> Keep humidity between 45% and 55%.',
				'',
				'First line of paragraph\ncontinues smoothly.',
			].join('\r\n');

			expect(parseArticleBlocks(markdown)).toEqual([
				{ type: 'heading', level: 2, text: 'Intro Heading' },
				{ type: 'heading', level: 2, text: 'Choosing Tubes' },
				{
					type: 'list',
					ordered: false,
					items: [
						'**EL34** for British crunch',
						'6L6 for American headroom',
						'EL84 for chime',
					],
				},
				{ type: 'heading', level: 3, text: 'Maintenance Steps' },
				{
					type: 'list',
					ordered: true,
					items: [
						'Always use a humidifier',
						'Avoid sudden temperature shocks',
					],
				},
				{
					type: 'blockquote',
					text: 'Keep humidity between 45% and 55%.',
				},
				{
					type: 'paragraph',
					text: 'First line of paragraph continues smoothly.',
				},
			]);
		});

		it('parses inline bold, italic, and code tokens safely', () => {
			expect(
				parseInlineMarkdown(
					'Use **Boveda** packs at *49% RH* with `hygrometer`.',
				),
			).toEqual([
				{ type: 'text', value: 'Use ' },
				{ type: 'strong', value: 'Boveda' },
				{ type: 'text', value: ' packs at ' },
				{ type: 'em', value: '49% RH' },
				{ type: 'text', value: ' with ' },
				{ type: 'code', value: 'hygrometer' },
				{ type: 'text', value: '.' },
			]);
		});
	});

	describe('blogApi HTTP methods', () => {
		it('calls GET /blog with default pagination parameters', async () => {
			const payload = {
				data: [],
				meta: {
					page: 1,
					limit: 9,
					total: 0,
					pages: 1,
					hasNextPage: false,
					hasPreviousPage: false,
				},
			};
			const getSpy = vi
				.spyOn(apiClient, 'get')
				.mockResolvedValueOnce({ data: payload } as never);

			const result = await blogApi.getPosts();

			expect(getSpy).toHaveBeenCalledWith('/blog', {
				params: {
					page: 1,
					limit: 9,
					search: undefined,
					tag: undefined,
				},
			});
			expect(result).toEqual(payload);
		});

		it('passes explicit search, tag, page, and limit parameters', async () => {
			const getSpy = vi
				.spyOn(apiClient, 'get')
				.mockResolvedValueOnce({ data: { data: [], meta: {} } } as never);

			await blogApi.getPosts({
				page: 2,
				limit: 4,
				search: 'tube',
				tag: 'Amplifiers',
			});

			expect(getSpy).toHaveBeenCalledWith('/blog', {
				params: {
					page: 2,
					limit: 4,
					search: 'tube',
					tag: 'Amplifiers',
				},
			});
		});

		it('calls GET /blog/:slug for single article lookup', async () => {
			const post = { id: 'post-1', slug: 'tube-amps', title: 'Tube Amps' };
			const getSpy = vi
				.spyOn(apiClient, 'get')
				.mockResolvedValueOnce({ data: post } as never);

			const result = await blogApi.getPostBySlug('tube-amps');

			expect(getSpy).toHaveBeenCalledWith('/blog/tube-amps');
			expect(result).toEqual(post);
		});
	});
});
