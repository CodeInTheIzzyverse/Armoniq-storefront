import { sanitizeExternalUrl } from '@/services/api/settings.api';

export interface CloudinaryTransformOptions {
	width?: number;
	height?: number;
	crop?: 'limit' | 'fill' | 'fit' | 'scale';
	quality?: 'auto' | 'auto:good' | 'auto:eco' | number;
	format?: 'auto' | 'webp' | 'avif';
}

export const IMAGE_PRESETS = {
	productCard: {
		width: 640,
		crop: 'limit' as const,
		sizes: '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw',
		widths: [320, 480, 640, 960],
	},
	productGallery: {
		width: 1200,
		crop: 'limit' as const,
		sizes: '(max-width: 1024px) 100vw, 55vw',
		widths: [600, 900, 1200],
	},
	heroBanner: {
		width: 1600,
		crop: 'limit' as const,
		sizes: '100vw',
		widths: [640, 1024, 1440, 1600],
	},
	blogCard: {
		width: 720,
		crop: 'limit' as const,
		sizes: '(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw',
		widths: [360, 540, 720],
	},
	blogCover: {
		width: 1280,
		crop: 'limit' as const,
		sizes: '(max-width: 1024px) 100vw, 800px',
		widths: [640, 960, 1280],
	},
} as const;

const CLOUDINARY_UPLOAD_SEGMENT = '/image/upload/';

export function optimizeCloudinaryUrl(
	rawUrl: string | undefined,
	options: CloudinaryTransformOptions = {},
): string | null {
	const safeUrl = sanitizeExternalUrl(rawUrl);
	if (!safeUrl) {
		return null;
	}

	let parsed: URL;
	try {
		parsed = new URL(safeUrl);
	} catch {
		return safeUrl;
	}

	if (
		parsed.hostname !== 'res.cloudinary.com' ||
		!parsed.pathname.includes(CLOUDINARY_UPLOAD_SEGMENT)
	) {
		return safeUrl;
	}

	const [prefix, rest] = parsed.pathname.split(CLOUDINARY_UPLOAD_SEGMENT);
	if (!rest) {
		return safeUrl;
	}

	// Avoid duplicating transformations if URL already carries f_auto or q_auto
	const firstSegment = rest.split('/')[0] ?? '';
	if (/(^|,)(f_|q_|w_|c_)/.test(firstSegment)) {
		return safeUrl;
	}

	const transforms = [
		`f_${options.format ?? 'auto'}`,
		`q_${options.quality ?? 'auto'}`,
		'dpr_auto',
	];

	if (options.width && options.width > 0) {
		transforms.push(`w_${Math.round(options.width)}`);
	}
	if (options.height && options.height > 0) {
		transforms.push(`h_${Math.round(options.height)}`);
	}
	if (options.width || options.height) {
		transforms.push(`c_${options.crop ?? 'limit'}`);
	}

	parsed.pathname = `${prefix}${CLOUDINARY_UPLOAD_SEGMENT}${transforms.join(',')}/${rest}`;
	return parsed.toString();
}

export function buildResponsiveSrcSet(
	rawUrl: string | undefined,
	widths: readonly number[],
): string | undefined {
	const safeUrl = sanitizeExternalUrl(rawUrl);
	if (!safeUrl) {
		return undefined;
	}

	try {
		const parsed = new URL(safeUrl);
		if (
			parsed.hostname !== 'res.cloudinary.com' ||
			!parsed.pathname.includes(CLOUDINARY_UPLOAD_SEGMENT)
		) {
			return undefined;
		}
	} catch {
		return undefined;
	}

	const entries = widths
		.map((width) => {
			const optimized = optimizeCloudinaryUrl(safeUrl, { width });
			return optimized ? `${optimized} ${width}w` : null;
		})
		.filter((entry): entry is string => entry !== null);

	return entries.length > 0 ? entries.join(', ') : undefined;
}
