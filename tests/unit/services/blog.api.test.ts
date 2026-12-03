import { afterEach, describe, expect, it, vi } from 'vitest';
import {
	blogApi,
	estimateReadingMinutes,
	parseArticleBlocks,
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

		it('parses h2, h3, bullet lists, and paragraphs safely', () => {
			const markdown = [
				'# Intro Heading',
				'',
				'## Choosing Tubes',
				'',
				'### Power Stage',
				'',
				'- EL34 for British crunch',
				'* 6L6 for American headroom',
				'• EL84 for chime',
				'',
				'First line of paragraph\ncontinues smoothly.',
			].join('\r\n');

			expect(parseArticleBlocks(markdown)).toEqual([
				{ type: 'heading', level: 2, text: 'Intro Heading' },
				{ type: 'heading', level: 2, text: 'Choosing Tubes' },
				{ type: 'heading', level: 3, text: 'Power Stage' },
				{
					type: 'list',
					items: [
						'EL34 for British crunch',
						'6L6 for American headroom',
						'EL84 for chime',
					],
				},
				{
					type: 'paragraph',
					text: 'First line of paragraph continues smoothly.',
				},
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
