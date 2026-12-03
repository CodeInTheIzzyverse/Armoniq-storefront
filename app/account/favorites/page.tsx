import { FavoritesView } from '@/components/Account';

export default function AccountFavoritesPage() {
	return (
		<main id="main-content" tabIndex={-1}>
			<FavoritesView inAccountShell />
		</main>
	);
}
