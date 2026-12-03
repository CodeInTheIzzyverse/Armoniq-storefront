'use client';

import {
	useCallback,
	useEffect,
	useState,
	type KeyboardEvent,
} from 'react';
import Link from 'next/link';
import {
	ArrowRight,
	ChevronLeft,
	ChevronRight,
	Music2,
	Pause,
	Play,
} from 'lucide-react';
import { BRAND } from '@/constants/brand';
import { STORE_ROUTES } from '@/constants/routes';
import { useActiveSlides } from '@/hooks/useHomeData';
import { sanitizeNavigationHref } from '@/lib/formatters';
import { sanitizeExternalUrl } from '@/services/api/settings.api';
import { Section } from '@/components/Layout';
import type { Slide } from '@/types/home/home.types';
import './HeroSlider.scss';

const AUTO_ADVANCE_MS = 6500;

function SlideCta({ slide }: { slide: Slide }) {
	const resolved = sanitizeNavigationHref(slide.ctaLink ?? slide.link);
	const label = slide.ctaText?.trim() || 'Explore Collection';

	if (!resolved) {
		return (
			<Link href={STORE_ROUTES.PRODUCTS} className="sf-hero__cta">
				<span>{label}</span>
				<ArrowRight size={17} aria-hidden="true" />
			</Link>
		);
	}

	if (resolved.isExternal) {
		return (
			<a
				href={resolved.href}
				target="_blank"
				rel="noopener noreferrer"
				className="sf-hero__cta"
			>
				<span>{label}</span>
				<ArrowRight size={17} aria-hidden="true" />
			</a>
		);
	}

	return (
		<Link href={resolved.href} className="sf-hero__cta">
			<span>{label}</span>
			<ArrowRight size={17} aria-hidden="true" />
		</Link>
	);
}

function FallbackHero() {
	return (
		<div className="sf-hero sf-hero--fallback animate-fade-up">
			<div className="sf-hero__content">
				<span className="sf-hero__eyebrow font-mono">
					<Music2 size={14} aria-hidden="true" />
					<span>{BRAND.name} Studio</span>
				</span>
				<h1 className="sf-hero__title">
					<span className="text-gradient">{BRAND.tagline}</span>
				</h1>
				<p className="sf-hero__description">{BRAND.description}</p>
				<div className="sf-hero__actions">
					<Link href={STORE_ROUTES.PRODUCTS} className="sf-hero__cta">
						<span>Shop Instruments</span>
						<ArrowRight size={17} aria-hidden="true" />
					</Link>
					<Link
						href={STORE_ROUTES.CATEGORIES}
						className="sf-hero__cta sf-hero__cta--secondary"
					>
						<span>Browse Categories</span>
					</Link>
				</div>
			</div>
		</div>
	);
}

export function HeroSlider() {
	const { data: slides, isLoading } = useActiveSlides();
	const [activeIndex, setActiveIndex] = useState(0);
	const [isPaused, setIsPaused] = useState(false);
	const [isHovered, setIsHovered] = useState(false);
	const [failedImages, setFailedImages] = useState<Record<string, boolean>>(
		{},
	);

	const totalSlides = slides?.length ?? 0;
	const safeIndex = totalSlides > 0 ? activeIndex % totalSlides : 0;

	const goToNext = useCallback(() => {
		if (totalSlides <= 1) {
			return;
		}
		setActiveIndex((prev) => (prev + 1) % totalSlides);
	}, [totalSlides]);

	const goToPrevious = useCallback(() => {
		if (totalSlides <= 1) {
			return;
		}
		setActiveIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
	}, [totalSlides]);

	useEffect(() => {
		if (totalSlides <= 1 || isPaused || isHovered) {
			return;
		}
		if (
			typeof globalThis.matchMedia === 'function' &&
			globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches
		) {
			return;
		}
		const timer = globalThis.setInterval(goToNext, AUTO_ADVANCE_MS);
		return () => globalThis.clearInterval(timer);
	}, [totalSlides, isPaused, isHovered, goToNext]);

	const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
		if (event.key === 'ArrowRight') {
			event.preventDefault();
			goToNext();
		} else if (event.key === 'ArrowLeft') {
			event.preventDefault();
			goToPrevious();
		}
	};

	if (isLoading) {
		return (
			<Section variant="hero" containerSize="wide">
				<div
					className="sf-hero sf-hero--skeleton"
					role="progressbar"
					aria-label="Loading homepage highlights"
					aria-busy="true"
				>
					<span className="sr-only">
						Loading homepage highlights
					</span>
				</div>
			</Section>
		);
	}

	if (!slides || slides.length === 0) {
		return (
			<Section variant="hero" containerSize="wide">
				<FallbackHero />
			</Section>
		);
	}

	const activeSlide = slides[safeIndex];
	const safeImageUrl = sanitizeExternalUrl(activeSlide.image);
	const showImage = Boolean(safeImageUrl && !failedImages[activeSlide.id]);

	return (
		<Section variant="hero" containerSize="wide">
			<section
				className="sf-hero"
				aria-roledescription="carousel"
				aria-label="Featured highlights"
				onMouseEnter={() => setIsHovered(true)}
				onMouseLeave={() => setIsHovered(false)}
				onFocus={() => setIsHovered(true)}
				onBlur={() => setIsHovered(false)}
				onKeyDown={handleKeyDown}
			>
				{showImage && safeImageUrl ? (
					// eslint-disable-next-line @next/next/no-img-element
					<img
						src={safeImageUrl}
						alt={activeSlide.title}
						className="sf-hero__media"
						fetchPriority={safeIndex === 0 ? 'high' : 'auto'}
						decoding="async"
						onError={() =>
							setFailedImages((prev) => ({
								...prev,
								[activeSlide.id]: true,
							}))
						}
					/>
				) : null}

				<div className="sf-hero__scrim" aria-hidden="true" />

				<div
					className="sf-hero__content"
					role="group"
					aria-roledescription="slide"
					aria-label={`Slide ${safeIndex + 1} of ${totalSlides}`}
				>
					<span className="sf-hero__eyebrow font-mono">
						<Music2 size={14} aria-hidden="true" />
						<span>{BRAND.name} Featured</span>
					</span>
					<h1 className="sf-hero__title">{activeSlide.title}</h1>
					{activeSlide.description ? (
						<p className="sf-hero__description">
							{activeSlide.description}
						</p>
					) : null}
					<div className="sf-hero__actions">
						<SlideCta slide={activeSlide} />
						<Link
							href={STORE_ROUTES.CATEGORIES}
							className="sf-hero__cta sf-hero__cta--ghost"
						>
							<span>Explore Categories</span>
						</Link>
					</div>
				</div>

				{totalSlides > 1 ? (
					<div className="sf-hero__controls">
						<div className="sf-hero__nav-group">
							<button
								type="button"
								className="sf-hero__icon-btn"
								aria-label="Previous slide"
								onClick={goToPrevious}
							>
								<ChevronLeft size={18} aria-hidden="true" />
							</button>
							<button
								type="button"
								className="sf-hero__icon-btn"
								aria-label="Next slide"
								onClick={goToNext}
							>
								<ChevronRight size={18} aria-hidden="true" />
							</button>
							<button
								type="button"
								className="sf-hero__icon-btn"
								aria-label={
									isPaused
										? 'Resume slideshow'
										: 'Pause slideshow'
								}
								aria-pressed={isPaused}
								onClick={() => setIsPaused((prev) => !prev)}
							>
								{isPaused ? (
									<Play size={16} aria-hidden="true" />
								) : (
									<Pause size={16} aria-hidden="true" />
								)}
							</button>
						</div>

						<div
							className="sf-hero__dots"
							role="group"
							aria-label="Choose a slide"
						>
							{slides.map((slide, index) => {
								const isCurrent = index === safeIndex;
								return (
									<button
										key={slide.id}
										type="button"
										className="sf-hero__dot"
										aria-label={`Go to slide ${index + 1}: ${slide.title}`}
										aria-current={
											isCurrent ? 'true' : undefined
										}
										onClick={() => setActiveIndex(index)}
									/>
								);
							})}
						</div>
					</div>
				) : null}
			</section>
		</Section>
	);
}
