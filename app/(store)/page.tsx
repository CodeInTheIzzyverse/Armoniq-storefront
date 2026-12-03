import {
	CategoriesSection,
	FeaturedProductsSection,
	HeroSlider,
	HomeBlogSection,
	PromoBannersSection,
} from '@/components/Home';
import './page.scss';

export default function StorefrontHomePage() {
	return (
		<main id="main-content" className="sf-home" tabIndex={-1}>
			<HeroSlider />
			<CategoriesSection />
			<FeaturedProductsSection />
			<PromoBannersSection />
			<HomeBlogSection />
		</main>
	);
}
