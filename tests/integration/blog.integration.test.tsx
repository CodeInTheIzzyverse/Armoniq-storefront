import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';
import { BlogListingView, BlogPostView } from '@/components/Blog';
import { ApiClientError } from '@/services/api/api-error';
import { blogApi } from '@/services/api/blog.api';
import type { BlogPost, PaginatedResponse } from '@/types/home/home.types';

const replaceMock = vi.fn();
let currentSearchParams = new URLSearchParams();

vi.mock('next/navigation', () => ({
	useRouter: () => ({
		replace: replaceMock,
		push: vi.fn(),
	}),
	usePathname: () => '/blog',
	useSearchParams: () => currentSearchParams,
}));

const POST_ONE: BlogPost = {
	id: 'post-1',
	authorId: 'a-1',
	author: { id: 'a-1', firstName: 'Carlos', lastName: 'Santana' },
	title: 'Choosing Your First Tube Amplifier',
	slug: 'choosing-first-tube-amplifier',
	excerpt: 'A complete guide to warm harmonic overdrive and headroom.',
	content: [
		'## Why Tubes Still Matter',
		'',
		'Vacuum tubes respond dynamically to picking attack.',
		'',
		'### Top Picks',
		'',
		'- Fender Blues Junior',
		'- Vox AC15',
	].join('\n'),
	coverImage: 'https://cdn.armoniq.com/blog/tube-amp.jpg',
	status: 'published',
	tags: ['Amplifiers', 'Tone'],
	publishedAt: '2026-11-30T12:00:00.000Z',
	createdAt: '2026-11-30T12:00:00.000Z',
	updatedAt: '2026-11-30T12:00:00.000Z',
};

const POST_TWO: BlogPost = {
	id: 'post-2',
	authorId: 'a-2',
	title: 'Acoustic Treatment Basics',
	slug: 'acoustic-treatment-basics',
	excerpt: 'Tame room reflections in any home studio.',
	content: 'Bass traps and broadband absorbers transform your mix.',
	status: 'published',
	tags: ['Studio'],
	createdAt: '2026-11-28T12:00:00.000Z',
	updatedAt: '2026-11-28T12:00:00.000Z',
};

function renderWithQuery(ui: React.ReactElement) {
	const queryClient = new QueryClient({
		defaultOptions: {
			queries: { retry: false, retryDelay: 0 },
		},
	});
	return render(
		<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>,
	);
}

describe('M10 Blog Listing & Article Detail Integration', () => {
	beforeEach(() => {
		currentSearchParams = new URLSearchParams();
		replaceMock.mockReset();
	});

	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('renders blog posts, supports search, tag filtering, active tag removal, and pagination', async () => {
		const paginated: PaginatedResponse<BlogPost> = {
			data: [POST_ONE, POST_TWO],
			meta: {
				page: 1,
				limit: 9,
				total: 18,
				pages: 2,
				hasNextPage: true,
				hasPreviousPage: false,
			},
		};
		vi.spyOn(blogApi, 'getPosts').mockResolvedValue(paginated);

		renderWithQuery(<BlogListingView />);

		expect(
			await screen.findByText('Choosing Your First Tube Amplifier'),
		).toBeInTheDocument();
		expect(screen.getByText('Acoustic Treatment Basics')).toBeInTheDocument();
		expect(screen.getByText('Carlos Santana')).toBeInTheDocument();

		// Click tag button updates query string
		fireEvent.click(screen.getByRole('button', { name: 'Amplifiers' }));
		expect(replaceMock).toHaveBeenCalledWith('/blog?tag=Amplifiers', {
			scroll: false,
		});

		// Submit search form updates query string
		const searchInput = screen.getByLabelText('Search articles');
		fireEvent.change(searchInput, { target: { value: 'tube' } });
		fireEvent.submit(searchInput.closest('form')!);
		expect(replaceMock).toHaveBeenCalledWith('/blog?search=tube', {
			scroll: false,
		});

		// Pagination updates page query param
		fireEvent.click(screen.getByRole('button', { name: 'Page 2' }));
		expect(replaceMock).toHaveBeenCalledWith('/blog?page=2', {
			scroll: false,
		});
	});

	it('shows active tag chip and clears filters from empty state', async () => {
		currentSearchParams = new URLSearchParams('tag=Amplifiers&search=nope');
		vi.spyOn(blogApi, 'getPosts').mockResolvedValue({
			data: [],
			meta: {
				page: 1,
				limit: 9,
				total: 0,
				pages: 1,
				hasNextPage: false,
				hasPreviousPage: false,
			},
		});

		renderWithQuery(<BlogListingView />);

		expect(await screen.findByText('No articles found')).toBeInTheDocument();
		fireEvent.click(screen.getByRole('button', { name: /Tag: Amplifiers/i }));
		expect(replaceMock).toHaveBeenCalledWith('/blog?search=nope', {
			scroll: false,
		});

		fireEvent.click(
			screen.getByRole('button', { name: 'Show all articles' }),
		);
		expect(replaceMock).toHaveBeenCalledWith('/blog', { scroll: false });
	});

	it('renders error state and retries blog listing fetch', async () => {
		const getPostsSpy = vi
			.spyOn(blogApi, 'getPosts')
			.mockRejectedValueOnce(new Error('Network down'))
			.mockRejectedValueOnce(new Error('Network down'))
			.mockResolvedValueOnce({
				data: [POST_ONE],
				meta: {
					page: 1,
					limit: 9,
					total: 1,
					pages: 1,
					hasNextPage: false,
					hasPreviousPage: false,
				},
			});

		renderWithQuery(<BlogListingView />);

		expect(
			await screen.findByText('Unable to load blog articles'),
		).toBeInTheDocument();

		fireEvent.click(screen.getByRole('button', { name: /Try again/i }));
		expect(
			await screen.findByText('Choosing Your First Tube Amplifier'),
		).toBeInTheDocument();
		expect(getPostsSpy).toHaveBeenCalledTimes(3);
	});

	it('renders full article detail with structured blocks, cover image, metadata, tags, and related articles', async () => {
		vi.spyOn(blogApi, 'getPostBySlug').mockResolvedValue(POST_ONE);
		vi.spyOn(blogApi, 'getPosts').mockResolvedValue({
			data: [POST_ONE, POST_TWO],
			meta: {
				page: 1,
				limit: 4,
				total: 2,
				pages: 1,
				hasNextPage: false,
				hasPreviousPage: false,
			},
		});

		renderWithQuery(<BlogPostView slug="choosing-first-tube-amplifier" />);

		expect(
			await screen.findByRole('heading', {
				level: 1,
				name: 'Choosing Your First Tube Amplifier',
			}),
		).toBeInTheDocument();
		expect(
			screen.getByRole('heading', {
				level: 2,
				name: 'Why Tubes Still Matter',
			}),
		).toBeInTheDocument();
		expect(
			screen.getByRole('heading', { level: 3, name: 'Top Picks' }),
		).toBeInTheDocument();
		expect(screen.getByText('Fender Blues Junior')).toBeInTheDocument();
		expect(screen.getByText('Carlos Santana')).toBeInTheDocument();
		expect(
			screen.getByAltText('Choosing Your First Tube Amplifier'),
		).toBeInTheDocument();
		expect(
			screen.getByRole('link', { name: 'Amplifiers' }),
		).toHaveAttribute('href', '/blog?tag=Amplifiers');

		// Related articles excludes current post and shows POST_TWO
		expect(
			await screen.findByRole('heading', {
				level: 2,
				name: 'Related Articles',
			}),
		).toBeInTheDocument();
		expect(screen.getByText('Acoustic Treatment Basics')).toBeInTheDocument();
	});

	it('renders NotFoundState immediately on 404 article error', async () => {
		vi.spyOn(blogApi, 'getPostBySlug').mockRejectedValue(
			new ApiClientError({ message: 'Not Found', statusCode: 404 }),
		);

		renderWithQuery(<BlogPostView slug="missing-article" />);

		expect(
			await screen.findByRole('heading', {
				level: 1,
				name: 'Article not found',
			}),
		).toBeInTheDocument();
		expect(
			screen.getByRole('link', { name: 'Back to Blog' }),
		).toHaveAttribute('href', '/blog');
	});

	it('renders ErrorState on non-404 article failure and supports retry', async () => {
		const getBySlugSpy = vi
			.spyOn(blogApi, 'getPostBySlug')
			.mockRejectedValueOnce(
				new ApiClientError({ message: 'Server error', statusCode: 500 }),
			)
			.mockRejectedValueOnce(
				new ApiClientError({ message: 'Server error', statusCode: 500 }),
			)
			.mockResolvedValueOnce(POST_TWO);
		vi.spyOn(blogApi, 'getPosts').mockResolvedValue({
			data: [],
			meta: {
				page: 1,
				limit: 4,
				total: 0,
				pages: 1,
				hasNextPage: false,
				hasPreviousPage: false,
			},
		});

		renderWithQuery(<BlogPostView slug="acoustic-treatment-basics" />);

		expect(
			await screen.findByText('Unable to load article'),
		).toBeInTheDocument();
		fireEvent.click(screen.getByRole('button', { name: /Try again/i }));

		expect(
			await screen.findByRole('heading', {
				level: 1,
				name: 'Acoustic Treatment Basics',
			}),
		).toBeInTheDocument();
		expect(screen.getByText('Armoniq Editorial')).toBeInTheDocument();
		expect(getBySlugSpy).toHaveBeenCalledTimes(3);
	});
});
