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
				'lib/env.ts',
				'lib/query-client.ts',
				'lib/query-keys.ts',
				'lib/utils.ts',
				'services/api/api-error.ts',
				'services/api/client.ts',
				'store/**/*.ts',
				'components/Layout/Container/**/*.tsx',
				'components/Layout/Section/**/*.tsx',
				'components/Layout/Grid/**/*.tsx',
				'components/Layout/Stack/**/*.tsx',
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
