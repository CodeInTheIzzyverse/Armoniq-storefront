'use client';

import { useState, type KeyboardEvent } from 'react';
import { ChevronLeft, ChevronRight, Music2 } from 'lucide-react';
import { sanitizeExternalUrl } from '@/services/api/settings.api';
import type { ProductImage } from '@/types/home/home.types';
import './ProductImageGallery.scss';

export interface ProductImageGalleryProps {
	images: readonly ProductImage[];
	productName: string;
}

interface GalleryItem {
	key: string;
	url: string;
	alt: string;
}

export function ProductImageGallery({
	images,
	productName,
}: ProductImageGalleryProps) {
	const [activeIndex, setActiveIndex] = useState(0);
	const [failedKeys, setFailedKeys] = useState<Record<string, boolean>>({});

	const items: GalleryItem[] = [...images]
		.sort((a, b) => a.order - b.order)
		.map((image, index) => {
			const safeUrl = sanitizeExternalUrl(image.url);
			if (!safeUrl) {
				return null;
			}
			return {
				key: image.publicId || `${safeUrl}-${index}`,
				url: safeUrl,
				alt: image.alt?.trim() || `${productName} image ${index + 1}`,
			};
		})
		.filter((item): item is GalleryItem => item !== null);

	const total = items.length;
	const safeIndex = total > 0 ? activeIndex % total : 0;
	const activeItem = total > 0 ? items[safeIndex] : null;
	const showActiveImage = Boolean(activeItem && !failedKeys[activeItem.key]);

	const goNext = () => {
		if (total > 1) {
			setActiveIndex((prev) => (prev + 1) % total);
		}
	};

	const goPrev = () => {
		if (total > 1) {
			setActiveIndex((prev) => (prev - 1 + total) % total);
		}
	};

	const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
		if (event.key === 'ArrowRight') {
			event.preventDefault();
			goNext();
		} else if (event.key === 'ArrowLeft') {
			event.preventDefault();
			goPrev();
		}
	};

	return (
		<section
			className="sf-gallery"
			aria-label={`${productName} image gallery`}
			onKeyDown={handleKeyDown}
		>
			<div className="sf-gallery__stage">
				{showActiveImage && activeItem ? (
					// eslint-disable-next-line @next/next/no-img-element
					<img
						src={activeItem.url}
						alt={activeItem.alt}
						className="sf-gallery__main-image"
						fetchPriority="high"
						decoding="async"
						onError={() =>
							setFailedKeys((prev) => ({
								...prev,
								[activeItem.key]: true,
							}))
						}
					/>
				) : (
					<div
						className="sf-gallery__fallback"
						aria-label={`No preview image available for ${productName}`}
					>
						<Music2 size={44} aria-hidden="true" />
						<span>{productName}</span>
					</div>
				)}

				{total > 1 ? (
					<>
						<button
							type="button"
							className="sf-gallery__nav-btn sf-gallery__nav-btn--prev"
							aria-label="Previous image"
							onClick={goPrev}
						>
							<ChevronLeft size={20} aria-hidden="true" />
						</button>
						<button
							type="button"
							className="sf-gallery__nav-btn sf-gallery__nav-btn--next"
							aria-label="Next image"
							onClick={goNext}
						>
							<ChevronRight size={20} aria-hidden="true" />
						</button>
						<span className="sf-gallery__counter font-mono">
							{safeIndex + 1} / {total}
						</span>
					</>
				) : null}
			</div>

			{total > 1 ? (
				<div
					className="sf-gallery__thumbs"
					role="group"
					aria-label="Product thumbnails"
				>
					{items.map((item, index) => {
						const isCurrent = index === safeIndex;
						const failed = Boolean(failedKeys[item.key]);
						return (
							<button
								key={item.key}
								type="button"
								className="sf-gallery__thumb"
								aria-label={`View image ${index + 1} of ${total}`}
								aria-current={isCurrent ? 'true' : undefined}
								onClick={() => setActiveIndex(index)}
							>
								{!failed ? (
									// eslint-disable-next-line @next/next/no-img-element
									<img
										src={item.url}
										alt=""
										className="sf-gallery__thumb-img"
										loading="lazy"
										decoding="async"
										onError={() =>
											setFailedKeys((prev) => ({
												...prev,
												[item.key]: true,
											}))
										}
									/>
								) : (
									<Music2 size={18} aria-hidden="true" />
								)}
							</button>
						);
					})}
				</div>
			) : null}
		</section>
	);
}
