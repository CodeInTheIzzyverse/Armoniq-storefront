import { ProductDetailView } from '@/components/Products';

export default async function ProductDetailPage({
	params,
}: {
	params: Promise<{ slug: string }>;
}) {
	const { slug } = await params;

	return (
		<main id="main-content" tabIndex={-1}>
			<ProductDetailView slug={slug} />
		</main>
	);
}
