import { Section, Stack } from '@/components/Layout';

export interface RoutePlaceholderProps {
	eyebrow: string;
	title: string;
	description: string;
}

export function RoutePlaceholder({
	eyebrow,
	title,
	description,
}: RoutePlaceholderProps) {
	return (
		<main id="main-content" tabIndex={-1}>
			<Section containerSize="md">
				<Stack gap="sm" align="start">
					<p className="font-mono">{eyebrow}</p>
					<h1>{title}</h1>
					<p>{description}</p>
				</Stack>
			</Section>
		</main>
	);
}
