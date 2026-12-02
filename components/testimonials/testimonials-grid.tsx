"use client";

import { useState } from "react";
import Image from "next/image";
import { Star, Quote } from "lucide-react";
import { SectionLabel } from "@/components/ui/section-label";
import { ScrollReveal } from "@/components/ui/scroll-reveal";

const INITIAL_COUNT = 6;
const MAX_ITEMS = 10;

export function TestimonialsGrid({ testimony }: { testimony: any[] }) {
  const cappedTestimony = Array.isArray(testimony)
    ? testimony.slice(0, MAX_ITEMS)
    : [];
  const [visibleCount, setVisibleCount] = useState<number>(INITIAL_COUNT);

  const visibleItems = cappedTestimony.slice(0, visibleCount);
  const hasMore = visibleCount < cappedTestimony.length;

  const handleLoadMore = () => {
    setVisibleCount((prev) => Math.min(prev + INITIAL_COUNT, cappedTestimony.length));
  };

  return (
    <section className="bg-white py-14 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 md:px-12 lg:px-20 xl:px-24">
        <ScrollReveal
          direction="up"
          distance={20}
          duration={600}
          className="mb-10 max-w-[720px] sm:mb-14 lg:mb-16"
        >
          <SectionLabel>Recovery Experiences</SectionLabel>
          <h2 className="font-[family-name:var(--font-heading)] text-2xl sm:text-4xl lg:text-5xl font-medium tracking-[-0.03em] text-[#061627]">
            Stories told by our patients & their loved ones.
          </h2>
        </ScrollReveal>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {visibleItems.map((item, idx) => (
            <ScrollReveal
              key={item.id ?? item.slug ?? idx}
              direction="up"
              distance={20}
              delay={(idx % INITIAL_COUNT) * 70}
              duration={600}
              className="flex flex-col justify-between rounded-[24px] border border-gray-200/90 bg-[#F4F5F7] p-5 sm:p-6 lg:p-7 shadow-xs transition-all duration-300 hover:border-gray-300"
            >
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex gap-0.5 text-[#CD9E57]">
                    {Array.from(
                      { length: Number(item.rating) || 5 },
                      (_, i) => (
                        <Star
                          key={i}
                          size={15}
                          fill="#CD9E57"
                          strokeWidth={0}
                        />
                      )
                    )}
                  </div>
                  <Quote size={24} className="shrink-0 text-[#CD9E57]/30" />
                </div>

                <div
                  className="text-sm sm:text-[14.5px] font-medium leading-relaxed text-[#1F2937]"
                  dangerouslySetInnerHTML={{ __html: item.content ?? "" }}
                />
              </div>

              <div className="mt-6 flex items-center gap-3.5 border-t border-gray-200/80 pt-4">
                <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border border-gray-200 bg-gray-200 shadow-xs">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    sizes="44px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 overflow-hidden">
                  <h4 className="truncate text-[14.5px] font-semibold text-[#061627]">
                    {item.title}
                  </h4>
                  <p className="truncate text-xs font-medium text-gray-500">
                    {item.treatment}
                  </p>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>

        {hasMore && (
          <div className="mt-10 sm:mt-12 flex justify-center">
            <button
              type="button"
              onClick={handleLoadMore}
              className="inline-flex items-center justify-center rounded-xl bg-[#061627] px-6 py-3 text-sm font-semibold text-white shadow-xs transition-all hover:bg-[#0d2744] active:scale-[0.98] cursor-pointer"
            >
              Load More ({cappedTestimony.length - visibleCount} remaining)
            </button>
          </div>
        )}
      </div>
    </section>
  );
}