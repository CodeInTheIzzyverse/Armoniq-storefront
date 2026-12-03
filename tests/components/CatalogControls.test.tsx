import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CatalogFiltersPanel } from '@/components/Catalog/CatalogFiltersPanel/CatalogFiltersPanel';
import { CatalogPagination } from '@/components/Catalog/CatalogPagination/CatalogPagination';
import { CatalogSortBar } from '@/components/Catalog/CatalogSortBar/CatalogSortBar';
import { CategoriesDirectory } from '@/components/Catalog/CategoriesDirectory/CategoriesDirectory';
import { CategoryDetailView } from '@/components/Catalog/CategoryDetailView/CategoryDetailView';
import { DEFAULT_CATALOG_FILTERS } from '@/lib/catalog-query';
import type { Subcategory } from '@/types/catalog/catalog.types';
import type { Category } from '@/types/home/home.types';

const mockRefetch = vi.fn();

let mockCategoriesHook: {
	data: Category[] | undefined;
	isLoading: boolean;
	isError: boolean;
	refetch: typeof mockRefetch;
} = { data: [], isLoading: false, isError: false, refetch: mockRefetch };

let mockSubcategoriesHook: { data: Subcategory[] } = { data: [] };

let mockCategorySlugHook: {
	data: Category | undefined;
	isLoading: boolean;
	isError: boolean;
	refetch: typeof mockRefetch;
} = { data: undefined, isLoading: false, isError: false, refetch: mockRefetch };

vi.mock('@/hooks/useHomeData', () => ({
	useCategories: () => mockCategoriesHook,
}));

vi.mock('@/hooks/useCatalog', () => ({
	useSubcategories: () => mockSubcategoriesHook,
	useCategoryBySlug: () => mockCategorySlugHook,
	useProductsQuery: () => ({
		data: {
			data: [],
			meta: {
				page: 1,
				limit: 12,
				total: 0,
				pages: 0,
				hasNextPage: false,
				hasPreviousPage: false,
			},
		},
		isLoading: false,
		isFetching: false,
		isError: false,
		refetch: mockRefetch,
	}),
}));

vi.mock('next/navigation', () => ({
	useRouter: () => ({ replace: vi.fn() }),
	usePathname: () => '/categories/guitars',
	useSearchParams: () => new URLSearchParams(),
}));

const SAMPLE_CATEGORIES: Category[] = [
	{
		id: '60d0fe4f5311236168a109ca',
		name: 'Guitars',
		slug: 'guitars',
		description: 'Electric and acoustic guitars.',
		isActive: true,
	},
];

const SAMPLE_SUBCATEGORIES: Subcategory[] = [
	{
		id: '60d0fe4f5311236168a109cb',
		name: 'Electric Guitars',
		slug: 'electric-guitars',
		categoryId: '60d0fe4f5311236168a109ca',
		isActive: true,
	},
];

describe('Catalog UI Controls, Directory, and Category Detail', () => {
	beforeEach(() => {
		mockRefetch.mockReset();
		mockCategoriesHook = {
			data: SAMPLE_CATEGORIES,
			isLoading: false,
			isError: false,
			refetch: mockRefetch,
		};
		mockSubcategoriesHook = { data: SAMPLE_SUBCATEGORIES };
		mockCategorySlugHook = {
			data: SAMPLE_CATEGORIES[0],
			isLoading: false,
			isError: false,
			refetch: mockRefetch,
		};
	});

	it('navigates pages via CatalogPagination and hides when totalPages <= 1', async () => {
		const user = userEvent.setup();
		const onPageChange = vi.fn();

		const { container, rerender } = render(
			<CatalogPagination
				page={1}
				totalPages={1}
				totalItems={4}
				limit={12}
				onPageChange={onPageChange}
			/>,
		);
		expect(container).toBeEmptyDOMElement();

		rerender(
			<CatalogPagination
				page={2}
				totalPages={10}
				totalItems={120}
				limit={12}
				onPageChange={onPageChange}
			/>,
		);

		expect(screen.getByText(/Showing 13–24 of 120/i)).toBeInTheDocument();
		expect(
			screen.getByRole('button', { name: 'Page 2' }),
		).toHaveAttribute('aria-current', 'page');

		await user.click(screen.getByRole('button', { name: 'Next page' }));
		expect(onPageChange).toHaveBeenCalledWith(3);

		await user.click(screen.getByRole('button', { name: 'Previous page' }));
		expect(onPageChange).toHaveBeenCalledWith(1);

		await user.click(screen.getByRole('button', { name: 'Page 10' }));
		expect(onPageChange).toHaveBeenCalledWith(10);
	});

	it('changes sort preset and toggles mobile filters via CatalogSortBar', async () => {
		const user = userEvent.setup();
		const onSortChange = vi.fn();
		const onToggleFilters = vi.fn();

		render(
			<CatalogSortBar
				totalItems={18}
				sort="newest"
				activeFilterCount={2}
				filtersOpen={false}
				isFetching
				onSortChange={onSortChange}
				onToggleFilters={onToggleFilters}
			/>,
		);

		expect(screen.getByText('18 instruments found')).toBeInTheDocument();
		expect(screen.getByText('Updating...')).toBeInTheDocument();

		await user.selectOptions(
			screen.getByLabelText('Sort by'),
			'price-desc',
		);
		expect(onSortChange).toHaveBeenCalledWith('price-desc');

		await user.click(screen.getByRole('button', { name: /Filters/i }));
		expect(onToggleFilters).toHaveBeenCalledTimes(1);
	});

	it('dispatches search, category, subcategory, price, rating, in-stock, and reset actions from CatalogFiltersPanel', async () => {
		const user = userEvent.setup();
		const onChange = vi.fn();
		const onReset = vi.fn();
		const onCloseMobile = vi.fn();

		render(
			<CatalogFiltersPanel
				filters={{
					...DEFAULT_CATALOG_FILTERS,
					categoryId: '60d0fe4f5311236168a109ca',
				}}
				categories={SAMPLE_CATEGORIES}
				subcategories={SAMPLE_SUBCATEGORIES}
				activeFilterCount={1}
				isOpen
				onChange={onChange}
				onReset={onReset}
				onCloseMobile={onCloseMobile}
			/>,
		);

		// Search
		const searchInput = screen.getByLabelText('Search catalog');
		await user.type(searchInput, 'les paul');
		fireEvent.submit(searchInput.closest('form')!);
		expect(onChange).toHaveBeenCalledWith({ q: 'les paul', page: 1 });

		// Subcategory
		await user.click(
			screen.getByRole('button', { name: 'Electric Guitars' }),
		);
		expect(onChange).toHaveBeenCalledWith({
			subcategoryId: '60d0fe4f5311236168a109cb',
			page: 1,
		});

		// Price range
		await user.type(screen.getByLabelText('Min price'), '300');
		await user.type(screen.getByLabelText('Max price'), '1200');
		await user.click(screen.getByRole('button', { name: 'Apply price' }));
		expect(onChange).toHaveBeenCalledWith({
			minPrice: '300',
			maxPrice: '1200',
			page: 1,
		});

		// Rating
		await user.click(screen.getByRole('button', { name: '4 stars & up' }));
		expect(onChange).toHaveBeenCalledWith({ minRating: 4, page: 1 });

		// In stock
		await user.click(screen.getByLabelText('In stock only'));
		expect(onChange).toHaveBeenCalledWith({ inStock: true, page: 1 });

		// Reset & Close mobile
		await user.click(screen.getByRole('button', { name: /Reset all/i }));
		expect(onReset).toHaveBeenCalledTimes(1);

		await user.click(screen.getByRole('button', { name: 'Close filters' }));
		expect(onCloseMobile).toHaveBeenCalledTimes(1);
	});

	it('renders CategoriesDirectory with subcategories and handles CategoryDetailView states', async () => {
		const user = userEvent.setup();
		render(<CategoriesDirectory />);

		expect(
			screen.getByRole('heading', {
				level: 1,
				name: 'Explore Instrument Families',
			}),
		).toBeInTheDocument();
		expect(
			screen.getByRole('link', { name: 'Electric Guitars' }),
		).toHaveAttribute(
			'href',
			'/products?categoryId=60d0fe4f5311236168a109ca&subcategoryId=60d0fe4f5311236168a109cb',
		);

		mockCategorySlugHook = {
			data: undefined,
			isLoading: false,
			isError: true,
			refetch: mockRefetch,
		};
		const { rerender } = render(<CategoryDetailView slug="guitars" />);
		await user.click(screen.getByRole('button', { name: 'Try again' }));
		expect(mockRefetch).toHaveBeenCalledTimes(1);

		mockCategorySlugHook = {
			data: undefined,
			isLoading: false,
			isError: false,
			refetch: mockRefetch,
		};
		rerender(<CategoryDetailView slug="unknown" />);
		expect(
			screen.getByRole('heading', { level: 1, name: 'Category not found' }),
		).toBeInTheDocument();
	});
});
