'use client';

import Link from 'next/link';
import {
	ArrowLeft,
	ArrowRight,
	Calendar,
	ChevronRight,
	Clock,
	User,
} from 'lucide-react';
import { STORE_ROUTES } from '@/constants/routes';
import { useBlogPostBySlug, useRelatedBlogPosts } from '@/hooks/useBlog';
import { formatDate } from '@/lib/formatters';
import {
	buildResponsiveSrcSet,
	IMAGE_PRESETS,
	optimizeCloudinaryUrl,
} from '@/lib/image-optimization';
import { ApiClientError } from '@/services/api/api-error';
import {
	estimateReadingMinutes,
	parseArticleBlocks,
	parseInlineMarkdown,
} from '@/services/api/blog.api';
import { Section } from '@/components/Layout';
import { ErrorState, LoadingState, NotFoundState } from '@/components/UI';
import '../Blog.scss';

function renderInlineMarkdown(text: string) {
	return parseInlineMarkdown(text).map((token, idx) => {
		if (token.type === 'strong') {
			return <strong key={idx}>{token.value}</strong>;
		}
		if (token.type === 'em') {
			return <em key={idx}>{token.value}</em>;
		}
		if (token.type === 'code') {
			return <code key={idx}>{token.value}</code>;
		}
		return <span key={idx}>{token.value}</span>;
	});
}

export interface BlogPostViewProps {
	slug: string;
}

export function BlogPostView({ slug }: BlogPostViewProps) {
	const {
		data: post,
		isLoading,
		isError,
		error,
		refetch,
	} = useBlogPostBySlug(slug);

	const { data: relatedPosts = [] } = useRelatedBlogPosts(
		post?.id,
		post?.tags?.[0],
	);

	if (isLoading) {
		return (
			<Section containerSize="narrow" variant="compact">
				<LoadingState variant="page" label="Loading article" />
			</Section>
		);
	}

	const isNotFound =
		error instanceof ApiClientError && error.statusCode === 404;

	if (isNotFound || (!isError && !post)) {
		return (
			<Section containerSize="narrow" variant="compact">
				<NotFoundState
					title="Article not found"
					description="The blog article you requested could not be found."
					primaryHref={STORE_ROUTES.BLOG}
					primaryLabel="Back to Blog"
				/>
			</Section>
		);
	}

	if (isError || !post) {
		return (
			<Section containerSize="narrow" variant="compact">
				<ErrorState
					asPageHeading
					title="Unable to load article"
					message="Please try again to read this article."
					onRetry={() => {
						void refetch();
					}}
				/>
			</Section>
		);
	}

	const coverUrl = optimizeCloudinaryUrl(post.coverImage, {
		width: IMAGE_PRESETS.blogCover.width,
	});
	const coverSrcSet = buildResponsiveSrcSet(
		post.coverImage,
		IMAGE_PRESETS.blogCover.widths,
	);
	const dateIso = post.publishedAt ?? post.createdAt;
	const readingMinutes = estimateReadingMinutes(post.content);
	const authorName = post.author
		? `${post.author.firstName} ${post.author.lastName}`.trim()
		: 'Armoniq Editorial';
	const blocks = parseArticleBlocks(post.content);

	return (
		<Section containerSize="wide" variant="compact">
			<article className="sf-article">
				<nav className="sf-breadcrumb" aria-label="Breadcrumb">
					<ol className="sf-breadcrumb__list">
						<li>
							<Link href={STORE_ROUTES.HOME}>Home</Link>
						</li>
						<li aria-hidden="true">
							<ChevronRight size={14} />
						</li>
						<li>
							<Link href={STORE_ROUTES.BLOG}>Blog</Link>
						</li>
						<li aria-hidden="true">
							<ChevronRight size={14} />
						</li>
						<li aria-current="page">{post.title}</li>
					</ol>
				</nav>

				<header className="sf-article__header">
					{post.tags.length > 0 ? (
						<div className="sf-blog-card__tags">
							{post.tags.map((tag) => (
								<Link
									key={tag}
									href={`${STORE_ROUTES.BLOG}?tag=${encodeURIComponent(tag)}`}
									className="sf-blog-card__tag"
								>
									{tag}
								</Link>
							))}
						</div>
					) : null}

					<h1>{post.title}</h1>

					<div className="sf-article__meta">
						<span>
							<User size={14} aria-hidden="true" />
							{authorName}
						</span>
						<span>
							<Calendar size={14} aria-hidden="true" />
							<time dateTime={dateIso}>
								{formatDate(dateIso)}
							</time>
						</span>
						<span>
							<Clock size={14} aria-hidden="true" />
							{readingMinutes} min read
						</span>
					</div>
				</header>

				{coverUrl ? (
					// eslint-disable-next-line @next/next/no-img-element
					<img
						src={coverUrl}
						srcSet={coverSrcSet}
						sizes={IMAGE_PRESETS.blogCover.sizes}
						alt={post.title}
						className="sf-article__cover"
						fetchPriority="high"
						decoding="async"
					/>
				) : null}

				<div className="sf-article__body">
					{blocks.map((block, index) => {
						if (block.type === 'heading') {
							return block.level === 2 ? (
								<h2 key={index}>
									{renderInlineMarkdown(block.text)}
								</h2>
							) : (
								<h3 key={index}>
									{renderInlineMarkdown(block.text)}
								</h3>
							);
						}
						if (block.type === 'list') {
							const ListTag = block.ordered ? 'ol' : 'ul';
							return (
								<ListTag key={index}>
									{block.items.map((item, itemIdx) => (
										<li key={itemIdx}>
											{renderInlineMarkdown(item)}
										</li>
									))}
								</ListTag>
							);
						}
						if (block.type === 'blockquote') {
							return (
								<blockquote key={index}>
									{renderInlineMarkdown(block.text)}
								</blockquote>
							);
						}
						return (
							<p key={index}>{renderInlineMarkdown(block.text)}</p>
						);
					})}
				</div>

				<div>
					<Link
						href={STORE_ROUTES.BLOG}
						className="sf-blog-card__read-more"
					>
						<ArrowLeft size={15} aria-hidden="true" />
						<span>All blog articles</span>
					</Link>
				</div>

				{relatedPosts.length > 0 ? (
					<section
						className="sf-article__related"
						aria-labelledby="related-articles-heading"
					>
						<h2 id="related-articles-heading">Related Articles</h2>
						<div className="sf-blog-grid">
							{relatedPosts.map((related) => (
								<article
									key={related.id}
									className="sf-blog-card"
								>
									<div className="sf-blog-card__body">
										<h3 className="sf-blog-card__title">
											<Link
												href={`${STORE_ROUTES.BLOG}/${encodeURIComponent(related.slug)}`}
											>
												{related.title}
											</Link>
										</h3>
										{related.excerpt ? (
											<p className="sf-blog-card__excerpt">
												{related.excerpt}
											</p>
										) : null}
										<Link
											href={`${STORE_ROUTES.BLOG}/${encodeURIComponent(related.slug)}`}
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
							))}
						</div>
					</section>
				) : null}
			</article>
		</Section>
	);
}
