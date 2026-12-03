'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { ArrowRight, BookOpen, Calendar, Clock, User, X } from 'lucide-react';
import { STORE_ROUTES } from '@/constants/routes';
import { useBlogPosts } from '@/hooks/useBlog';
import { formatDate } from '@/lib/formatters';
import {
	buildResponsiveSrcSet,
	IMAGE_PRESETS,
	optimizeCloudinaryUrl,
} from '@/lib/image-optimization';
import { estimateReadingMinutes } from '@/services/api/blog.api';
import { CatalogPagination } from '@/components/Catalog/CatalogPagination/CatalogPagination';
import { Section } from '@/components/Layout';
import { EmptyState, ErrorState, LoadingState } from '@/components/UI';
import '../Blog.scss';

export function BlogListingView() {
	const router = useRouter();
	const pathname = usePathname() ?? STORE_ROUTES.BLOG;
	const searchParams = useSearchParams();

	const page = Math.max(
		1,
		Number.parseInt(searchParams.get('page') ?? '1', 10) || 1,
	);
	const activeTag = searchParams.get('tag')?.trim() ?? '';
	const activeSearch = searchParams.get('search')?.trim() ?? '';

	const [draftSearch, setDraftSearch] = useState(activeSearch);

	const {
		data: response,
		isLoading,
		isError,
		refetch,
	} = useBlogPosts({
		page,
		limit: 9,
		search: activeSearch || undefined,
		tag: activeTag || undefined,
	});

	const updateQuery = (patch: {
		page?: number;
		search?: string;
		tag?: string;
	}) => {
		const next = new URLSearchParams();
		const nextSearch =
			patch.search !== undefined ? patch.search : activeSearch;
		const nextTag = patch.tag !== undefined ? patch.tag : activeTag;
		const nextPage = patch.page ?? 1;

		if (nextSearch) {
			next.set('search', nextSearch);
		}
		if (nextTag) {
			next.set('tag', nextTag);
		}
		if (nextPage > 1) {
			next.set('page', String(nextPage));
		}

		const qs = next.toString();
		router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
	};

	const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		updateQuery({ search: draftSearch.trim(), page: 1 });
	};

	const posts = response?.data ?? [];
	const meta = response?.meta;

	return (
		<Section containerSize="wide" variant="compact">
			<header className="sf-blog-hero">
				<span className="sf-home-section__eyebrow font-mono">
					<BookOpen size={13} aria-hidden="true" />
					<span>Studio Journal</span>
				</span>
				<h1>Armoniq Blog</h1>
				<p>
					Tone guides, studio acoustics walkthroughs, and instrument
					spotlights from the Armoniq team.
				</p>
			</header>

			<div className="sf-blog-toolbar">
				<form
					role="search"
					className="sf-blog-search"
					onSubmit={handleSearchSubmit}
					aria-label="Search blog articles"
				>
					<label htmlFor="blog-search-input" className="sr-only">
						Search articles
					</label>
					<input
						id="blog-search-input"
						type="search"
						value={draftSearch}
						onChange={(event) => setDraftSearch(event.target.value)}
						placeholder="Search articles, guides, topics..."
					/>
					<button type="submit" className="sf-blog-search__btn">
						Search
					</button>
				</form>

				{activeTag ? (
					<button
						type="button"
						className="sf-blog-active-tag"
						onClick={() => updateQuery({ tag: '', page: 1 })}
					>
						<span>Tag: {activeTag}</span>
						<X size={14} aria-hidden="true" />
					</button>
				) : null}
			</div>

			{isLoading ? (
				<LoadingState
					variant="cards"
					cardCount={6}
					label="Loading blog articles"
				/>
			) : null}

			{!isLoading && isError ? (
				<ErrorState
					title="Unable to load blog articles"
					message="Please try again to explore our studio journal."
					onRetry={() => {
						void refetch();
					}}
					homeHref=""
				/>
			) : null}

			{!isLoading && !isError && posts.length === 0 ? (
				<EmptyState
					icon={<BookOpen size={26} />}
					title="No articles found"
					description="Try clearing your search or tag filter to browse all published stories."
					actionLabel={
						activeTag || activeSearch
							? 'Show all articles'
							: undefined
					}
					onAction={
						activeTag || activeSearch
							? () => {
									setDraftSearch('');
									updateQuery({
										search: '',
										tag: '',
										page: 1,
									});
								}
							: undefined
					}
				/>
			) : null}

			{!isLoading && !isError && posts.length > 0 ? (
				<>
					<div className="sf-blog-grid">
						{posts.map((post) => {
							const coverUrl = optimizeCloudinaryUrl(
								post.coverImage,
								{ width: IMAGE_PRESETS.blogCard.width },
							);
							const coverSrcSet = buildResponsiveSrcSet(
								post.coverImage,
								IMAGE_PRESETS.blogCard.widths,
							);
							const href = `${STORE_ROUTES.BLOG}/${encodeURIComponent(post.slug)}`;
							const authorName = post.author
								? `${post.author.firstName} ${post.author.lastName}`.trim()
								: null;
							const dateIso = post.publishedAt ?? post.createdAt;
							const readingMins = estimateReadingMinutes(
								post.content,
							);

							return (
								<article key={post.id} className="sf-blog-card">
									<Link
										href={href}
										className="sf-blog-card__media"
										aria-label={`Read ${post.title}`}
									>
										{coverUrl ? (
											// eslint-disable-next-line @next/next/no-img-element
											<img
												src={coverUrl}
												srcSet={coverSrcSet}
												sizes={IMAGE_PRESETS.blogCard.sizes}
												alt={post.title}
												className="sf-blog-card__image"
												loading="lazy"
												decoding="async"
											/>
										) : (
											<span
												className="sf-blog-card__fallback"
												aria-hidden="true"
											>
												<BookOpen size={28} />
											</span>
										)}
									</Link>

									<div className="sf-blog-card__body">
										{post.tags.length > 0 ? (
											<div className="sf-blog-card__tags">
												{post.tags
													.slice(0, 3)
													.map((tag) => (
														<button
															key={tag}
															type="button"
															className="sf-blog-card__tag"
															onClick={() =>
																updateQuery({
																	tag,
																	page: 1,
																})
															}
														>
															{tag}
														</button>
													))}
											</div>
										) : null}

										<h2 className="sf-blog-card__title">
											<Link href={href}>
												{post.title}
											</Link>
										</h2>

										{post.excerpt ? (
											<p className="sf-blog-card__excerpt">
												{post.excerpt}
											</p>
										) : null}

										<div className="sf-blog-card__meta">
											<span className="sf-blog-card__meta-item">
												<Calendar
													size={13}
													aria-hidden="true"
												/>
												<time dateTime={dateIso}>
													{formatDate(dateIso)}
												</time>
											</span>
											<span className="sf-blog-card__meta-item">
												<Clock
													size={13}
													aria-hidden="true"
												/>
												<span>
													{readingMins} min read
												</span>
											</span>
											{authorName ? (
												<span className="sf-blog-card__meta-item">
													<User
														size={13}
														aria-hidden="true"
													/>
													<span>{authorName}</span>
												</span>
											) : null}
										</div>

										<Link
											href={href}
											className="sf-blog-card__read-more"
										>
											<span>Read article</span>
											<ArrowRight
												size={14}
												aria-hidden="true"
											/>
										</Link>
									</div>
								</article>
							);
						})}
					</div>

					{meta ? (
						<CatalogPagination
							page={meta.page}
							totalPages={meta.pages}
							totalItems={meta.total}
							limit={meta.limit}
							onPageChange={(nextPage) =>
								updateQuery({ page: nextPage })
							}
						/>
					) : null}
				</>
			) : null}
		</Section>
	);
}
