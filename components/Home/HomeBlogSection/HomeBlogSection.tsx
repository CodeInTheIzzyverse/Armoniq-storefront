'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Calendar, User } from 'lucide-react';
import { STORE_ROUTES } from '@/constants/routes';
import { useRecentBlogPosts } from '@/hooks/useHomeData';
import { formatDate } from '@/lib/formatters';
import { sanitizeExternalUrl } from '@/services/api/settings.api';
import { Section } from '@/components/Layout';
import { EmptyState, ErrorState, LoadingState } from '@/components/UI';
import type { BlogPost } from '@/types/home/home.types';
import './HomeBlogSection.scss';

function HomeBlogCard({ post }: { post: BlogPost }) {
	const [imageFailed, setImageFailed] = useState(false);
	const coverUrl = sanitizeExternalUrl(post.coverImage);
	const showImage = Boolean(coverUrl && !imageFailed);
	const dateIso = post.publishedAt ?? post.createdAt;
	const formattedDate = formatDate(dateIso);
	const authorName = post.author
		? `${post.author.firstName} ${post.author.lastName}`.trim()
		: null;
	const articleHref = `${STORE_ROUTES.BLOG}/${encodeURIComponent(post.slug)}`;

	return (
		<article className="sf-blog-card">
			<Link
				href={articleHref}
				className="sf-blog-card__media"
				aria-label={`Read ${post.title}`}
			>
				{showImage && coverUrl ? (
					// eslint-disable-next-line @next/next/no-img-element
					<img
						src={coverUrl}
						alt={post.title}
						className="sf-blog-card__image"
						loading="lazy"
						decoding="async"
						onError={() => setImageFailed(true)}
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
				{post.tags && post.tags.length > 0 ? (
					<ul className="sf-blog-card__tags" aria-label="Article tags">
						{post.tags.slice(0, 2).map((tag) => (
							<li key={tag} className="sf-blog-card__tag">
								{tag}
							</li>
						))}
					</ul>
				) : null}

				<h3 className="sf-blog-card__title">
					<Link href={articleHref}>{post.title}</Link>
				</h3>

				{post.excerpt ? (
					<p className="sf-blog-card__excerpt">{post.excerpt}</p>
				) : null}

				<div className="sf-blog-card__meta">
					{formattedDate ? (
						<span className="sf-blog-card__meta-item">
							<Calendar size={13} aria-hidden="true" />
							<time dateTime={dateIso}>{formattedDate}</time>
						</span>
					) : null}
					{authorName ? (
						<span className="sf-blog-card__meta-item">
							<User size={13} aria-hidden="true" />
							<span>{authorName}</span>
						</span>
					) : null}
				</div>

				<Link href={articleHref} className="sf-blog-card__read-more">
					<span>Read article</span>
					<ArrowRight size={14} aria-hidden="true" />
				</Link>
			</div>
		</article>
	);
}

export function HomeBlogSection({ limit = 3 }: { limit?: number }) {
	const {
		data: posts,
		isLoading,
		isError,
		refetch,
	} = useRecentBlogPosts(limit);

	return (
		<Section containerSize="wide" aria-labelledby="home-blog-heading">
			<div className="sf-home-section__header">
				<div className="sf-home-section__heading-group">
					<span className="sf-home-section__eyebrow font-mono">
						<BookOpen size={13} aria-hidden="true" />
						<span>Studio Journal</span>
					</span>
					<h2 id="home-blog-heading">Latest from the Blog</h2>
				</div>
				<Link href={STORE_ROUTES.BLOG} className="sf-home-section__link">
					<span>View all articles</span>
					<ArrowRight size={16} aria-hidden="true" />
				</Link>
			</div>

			{isLoading ? (
				<LoadingState
					variant="cards"
					cardCount={3}
					label="Loading blog articles"
				/>
			) : null}

			{!isLoading && isError ? (
				<ErrorState
					title="Unable to load blog articles"
					message="Please try again to read our latest tone guides and studio stories."
					onRetry={() => {
						void refetch();
					}}
					homeHref=""
				/>
			) : null}

			{!isLoading && !isError && (!posts || posts.length === 0) ? (
				<EmptyState
					title="New stories coming soon"
					description="Check back soon for gear walkthroughs, acoustic studio guides, and artist spotlights."
					actionLabel="Visit Blog"
					actionHref={STORE_ROUTES.BLOG}
				/>
			) : null}

			{!isLoading && !isError && posts && posts.length > 0 ? (
				<div className="sf-blog-grid">
					{posts.map((post) => (
						<HomeBlogCard key={post.id} post={post} />
					))}
				</div>
			) : null}
		</Section>
	);
}
