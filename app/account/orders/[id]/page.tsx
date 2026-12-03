import { OrderDetailView } from '@/components/Account';

export default async function AccountOrderDetailPage({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	const { id } = await params;

	return (
		<main id="main-content" tabIndex={-1}>
			<OrderDetailView orderId={id} />
		</main>
	);
}
