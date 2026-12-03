'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/lib/query-keys';
import { ApiClientError } from '@/services/api/api-error';
import { blogApi, type BlogListParams } from '@/services/api/blog.api';
import type { BlogPost, PaginatedResponse } from '@/types/home/home.types';

export function useBlogPosts(params: BlogListParams) {
	return useQuery<PaginatedResponse<BlogPost>>({
		queryKey: QUERY_KEYS.blog.list(params as Record<string, unknown>),
		queryFn: () => blogApi.getPosts(params),
		placeholderData: keepPreviousData,
		staleTime: 60_000,
		retry: 1,
	});
}

export function useBlogPostBySlug(slug: string) {
	return useQuery<BlogPost>({
		queryKey: QUERY_KEYS.blog.detail(slug),
		queryFn: () => blogApi.getPostBySlug(slug),
		staleTime: 60_000,
		retry: (failureCount, error) => {
			if (error instanceof ApiClientError && error.statusCode === 404) {
				return false;
			}
			return failureCount < 1;
		},
		enabled: Boolean(slug),
	});
}

export function useRelatedBlogPosts(
	currentPostId: string | undefined,
	primaryTag?: string,
) {
	return useQuery<BlogPost[]>({
		queryKey: QUERY_KEYS.blog.list({
			relatedTo: currentPostId,
			tag: primaryTag ?? '',
		}),
		queryFn: async () => {
			const response = await blogApi.getPosts({
				page: 1,
				limit: 4,
				tag: primaryTag,
			});
			return response.data
				.filter((post) => post.id !== currentPostId)
				.slice(0, 3);
		},
		staleTime: 60_000,
		retry: 1,
		enabled: Boolean(currentPostId),
	});
}
