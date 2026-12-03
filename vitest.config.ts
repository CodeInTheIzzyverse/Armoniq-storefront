import path from 'node:path';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
	plugins: [react()],
	resolve: {
		alias: {
			'@': path.resolve(__dirname, '.'),
		},
	},
	test: {
		environment: 'jsdom',
		globals: true,
		setupFiles: ['./vitest.setup.ts'],
		include: ['**/*.{test,spec}.{ts,tsx}'],
		exclude: ['**/e2e/**', 'node_modules/**', '.next/**'],
		coverage: {
			provider: 'v8',
			reporter: ['text', 'json', 'html', 'lcov'],
			include: [
				'constants/navigation.ts',
				'hooks/useAuth.ts',
				'hooks/useCart.ts',
				'hooks/useCatalog.ts',
				'hooks/useHomeData.ts',
				'hooks/useProductDetail.ts',
				'hooks/useStoreSettings.ts',
				'lib/auth-validation.ts',
				'lib/catalog-query.ts',
				'lib/env.ts',
				'lib/formatters.ts',
				'lib/query-client.ts',
				'lib/query-keys.ts',
				'lib/utils.ts',
				'services/api/api-error.ts',
				'services/api/auth.api.ts',
				'services/api/cart.api.ts',
				'services/api/catalog.api.ts',
				'services/api/client.ts',
				'services/api/home.api.ts',
				'services/api/product-detail.api.ts',
				'services/api/settings.api.ts',
				'store/**/*.ts',
				'components/Auth/**/*.tsx',
				'components/Cart/**/*.tsx',
				'components/Catalog/**/*.tsx',
				'components/Home/**/*.tsx',
				'components/Layout/**/*.tsx',
				'components/Products/**/*.tsx',
				'components/UI/**/*.tsx',
				'components/Providers/**/*.tsx',
			],
			exclude: ['**/index.ts', '**/*.d.ts'],
			thresholds: {
				lines: 80,
				functions: 80,
				branches: 80,
				statements: 80,
			},
		},
	},
});
