"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import { Banner } from "@/lib/types";
import { LuChevronLeft, LuChevronRight } from "react-icons/lu";

interface BannerCarouselProps {
  banners: Banner[];
}

export function BannerCarousel({ banners }: BannerCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  // Sort banners by display_order (ascending)
  const sortedBanners = useMemo(() => {
    if (!banners || banners.length === 0) return [];
    return [...banners].sort((a, b) => {
      const orderA = a.display_order ?? 0;
      const orderB = b.display_order ?? 0;
      return orderA - orderB;
    });
  }, [banners]);

  const nextSlide = useCallback(() => {
    if (sortedBanners.length === 0) return;
    setCurrentIndex((prev) => (prev + 1) % sortedBanners.length);
  }, [sortedBanners.length]);

  const prevSlide = useCallback(() => {
    if (sortedBanners.length === 0) return;
    setCurrentIndex(
      (prev) => (prev - 1 + sortedBanners.length) % sortedBanners.length,
    );
  }, [sortedBanners.length]);

  useEffect(() => {
    if (sortedBanners.length === 0 || isHovered) return;
    const interval = setInterval(nextSlide, 5000);
    return () => clearInterval(interval);
  }, [sortedBanners.length, isHovered, nextSlide]);

  if (!sortedBanners || sortedBanners.length === 0) return null;

  return (
    <section className="py-6">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          className="relative w-full h-[200px] sm:h-[280px] md:h-[340px] lg:h-[400px] overflow-hidden rounded-2xl border border-border shadow-lg"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {sortedBanners.map((banner, index) => {
            const isActive = index === currentIndex;
            const content = (
              <div className="relative size-full">
                <img
                  src={banner.image_url}
                  alt={banner.title}
                  className="size-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <div className="absolute bottom-6 left-6 right-6 text-white">
                  <h3 className="text-lg font-semibold sm:text-2xl drop-shadow-md">
                    {banner.title}
                  </h3>
                </div>
              </div>
            );

            return (
              <div
                key={banner.id || index}
                className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                  isActive
                    ? "opacity-100 pointer-events-auto"
                    : "opacity-0 pointer-events-none"
                }`}
              >
                {banner.link_url ? (
                  <Link href={banner.link_url} className="block size-full">
                    {content}
                  </Link>
                ) : (
                  content
                )}
              </div>
            );
          })}

          {/* Navigation Arrows */}
          {sortedBanners.length > 1 && (
            <>
              <button
                onClick={prevSlide}
                className="absolute left-3 top-1/2 -translate-y-1/2 flex size-9 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-md transition-all hover:bg-black/70 hover:scale-110 active:scale-95 cursor-pointer"
                aria-label="Previous Banner"
              >
                <LuChevronLeft className="size-5" />
              </button>
              <button
                onClick={nextSlide}
                className="absolute right-3 top-1/2 -translate-y-1/2 flex size-9 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-md transition-all hover:bg-black/70 hover:scale-110 active:scale-95 cursor-pointer"
                aria-label="Next Banner"
              >
                <LuChevronRight className="size-5" />
              </button>
            </>
          )}

          {/* Dots Indicator */}
          {sortedBanners.length > 1 && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
              {sortedBanners.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentIndex(index)}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    index === currentIndex
                      ? "w-6 bg-primary"
                      : "w-2 bg-white/60 hover:bg-white"
                  }`}
                  aria-label={`Go to banner ${index + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default BannerCarousel;
