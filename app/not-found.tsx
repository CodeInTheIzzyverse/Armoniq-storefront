import { Section } from '@/components/Layout';
import { NotFoundState } from '@/components/UI';

export default function NotFound() {
	return (
		<main id="main-content" tabIndex={-1}>
			<Section containerSize="narrow">
				<NotFoundState />
			</Section>
		</main>
	);
}
