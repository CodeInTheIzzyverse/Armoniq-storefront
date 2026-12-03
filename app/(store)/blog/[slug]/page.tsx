import { BlogPostView } from '@/components/Blog';

export default async function BlogPostPage({
	params,
}: {
	params: Promise<{ slug: string }>;
}) {
	const { slug } = await params;

	return (
		<main id="main-content" tabIndex={-1}>
			<BlogPostView slug={slug} />
		</main>
	);
}
