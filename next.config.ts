import path from 'node:path';
import type { NextConfig } from 'next';

const securityHeaders = [
	{ key: 'X-Content-Type-Options', value: 'nosniff' },
	{ key: 'X-Frame-Options', value: 'DENY' },
	{ key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
	{
		key: 'Permissions-Policy',
		value: 'camera=(), microphone=(), geolocation=(self)',
	},
];

const nextConfig: NextConfig = {
	poweredByHeader: false,
	reactStrictMode: true,
	sassOptions: {
		loadPaths: [path.join(process.cwd(), 'styles')],
	},
	images: {
		formats: ['image/avif', 'image/webp'],
		minimumCacheTTL: 31536000,
		deviceSizes: [390, 640, 768, 1024, 1280, 1536],
		imageSizes: [64, 128, 256, 384, 512],
		remotePatterns: [
			{
				protocol: 'https',
				hostname: 'res.cloudinary.com',
			},
			{
				protocol: 'https',
				hostname: 'images.unsplash.com',
			},
			{
				protocol: 'http',
				hostname: 'localhost',
			},
		],
	},
	async headers() {
		return [
			{
				source: '/:path*',
				headers: securityHeaders,
			},
		];
	},
};

export default nextConfig;
