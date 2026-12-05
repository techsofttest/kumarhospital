"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { SectionLabel } from "@/components/ui/section-label";
import { ScrollReveal } from "@/components/ui/scroll-reveal";

interface ServiceItem {
  slug: string;
  title: string;
  category?: string | null;
  image: string;
  content?: string | null;
}

const categoryLabels: Record<string, string> = {
  neuro: "Stroke & Neuro Rehabilitation",
  "stroke & neuro rehab": "Stroke & Neuro Rehabilitation",
  "stroke & neuro rehabilitation": "Stroke & Neuro Rehabilitation",
  "spine-pain": "Back & Neck Pain Care",
  "back & neck pain care": "Back & Neck Pain Care",
};

function formatCategoryLabel(rawCategory: string): string {
  const normalized = rawCategory.trim().toLowerCase();
  if (categoryLabels[normalized]) {
    return categoryLabels[normalized];
  }
  return rawCategory
    .trim()
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function ServicesListing({ service ,spec }: { service: ServiceItem[],spec:any }) {
  const [activeCategory, setActiveCategory] = useState<string>("all");

  const categories = useMemo(() => {
    const counts = new Map<string, { label: string; count: number }>();

    for (const item of service) {
      const raw = (item.category ?? "").trim();
      if (!raw) continue;

      const label = formatCategoryLabel(raw);
      const key = label.toLowerCase();

      const existing = counts.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        counts.set(key, { label, count: 1 });
      }
    }

    return Array.from(counts.entries()).map(([value, meta]) => ({
      value,
      label: meta.label,
      count: meta.count,
    }));
  }, [service]);

  const filteredServices = useMemo(() => {
    if (activeCategory === "all") return service;
    return service.filter((item) => {
      const raw = (item.category ?? "").trim();
      if (!raw) return false;
      return formatCategoryLabel(raw).toLowerCase() === activeCategory;
    });
  }, [service, activeCategory]);

  return (
    <>{/* Category Filter Tabs */}
<section className="sticky top-[74px] z-30 border-b border-gray-200 bg-[#F4F5F7]/95 py-3.5 sm:py-5 backdrop-blur-md">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 md:px-12 lg:px-20 xl:px-24">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none py-1 -mx-4 px-4 sm:mx-0 sm:px-0">
            <button
              type="button"
              onClick={() => setActiveCategory("all")}
              className={`shrink-0 rounded-full px-4 sm:px-5 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                activeCategory === "all"
                  ? "bg-[#061627] text-white shadow-xs"
                  : "border border-gray-300 bg-white text-gray-700 hover:border-gray-400 active:bg-gray-100"
              }`}
            >
              All Services ({service.length})
            </button>

            {categories.map((cat) => {
              const isActive = activeCategory === cat.value;
              return (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setActiveCategory(cat.value)}
                  className={`shrink-0 rounded-full px-4 sm:px-5 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? "bg-[#061627] text-white shadow-xs"
                      : "border border-gray-300 bg-white text-gray-700 hover:border-gray-400 active:bg-gray-100"
                  }`}
                >
                  {cat.label} ({cat.count})
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Services Grid — 1 card per row on mobile, 4 per row on lg */}
      <section className="bg-white py-10 sm:py-16 md:py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 md:px-12 lg:px-20 xl:px-24">
               <ScrollReveal
                    direction="up"
                    distance={20}
                    duration={600}
                    className="mb-10 sm:mb-14 lg:mb-16"
                  >
                   {spec?.title &&( <SectionLabel>{spec?.title ?? ""}</SectionLabel>)}
                    <h2 className="mb-5 max-w-[720px] font-[family-name:var(--font-heading)] text-2xl font-medium tracking-[-0.03em] text-[#061627] sm:text-4xl lg:text-5xl">
                      {spec?.sub ?? ""}
                    </h2>
                    <div dangerouslySetInnerHTML={{ __html: spec?.content ?? "" }} />
                  </ScrollReveal>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 sm:gap-6 lg:gap-5">
            {filteredServices.map((item) => (
              <div
                key={item.slug}
                className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-gray-200 bg-[#F4F5F7] transition-all hover:border-gray-300 hover:shadow-md"
              >
                <div>
                  {/* Service Image */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-gray-200">
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 25vw"
                      className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                    {item.category && (
                      <div className="absolute top-2.5 left-2.5 sm:top-3.5 sm:left-3.5 max-w-[calc(100%-24px)] truncate rounded-full bg-[#061627]/85 px-2.5 py-1 text-[10px] sm:text-[11px] font-semibold text-white backdrop-blur-xs">
                        {formatCategoryLabel(item.category)}
                      </div>
                    )}
                  </div>

                  {/* Service Content */}
                  <div className="p-4 sm:p-5 md:p-6">
                    <h3 className="font-[family-name:var(--font-heading)] text-base sm:text-lg md:text-xl font-semibold leading-snug text-[#061627] transition-colors group-hover:text-[#CD9E57] line-clamp-2">
                      {item.title}
                    </h3>

                    <div
                      className="mt-2 sm:mt-2.5 md:mt-3 text-xs sm:text-sm leading-relaxed text-gray-600 line-clamp-3"
                      dangerouslySetInnerHTML={{ __html: item.content ?? "" }}
                    />
                  </div>
                </div>

                {/* Buttons: Contact Us & View Details */}
                <div className="p-4 pt-0 sm:p-5 sm:pt-0 md:p-6 md:pt-0">
                  <div className="grid grid-cols-2 gap-2 sm:gap-2.5 md:gap-3 pt-1 sm:pt-2">
                    <Link
                      href="/contact"
                      className="inline-flex items-center justify-center rounded-xl bg-[#CD9E57] px-2.5 py-2.5 text-xs sm:text-sm font-semibold text-[#061627] shadow-xs transition-all hover:bg-[#B88942] active:scale-[0.98] text-center whitespace-nowrap"
                    >
                      Contact Us
                    </Link>

                    <Link
                      href={`/services/${item.slug}`}
                      className="inline-flex items-center justify-center rounded-xl border border-gray-300 bg-white px-2.5 py-2.5 text-xs sm:text-sm font-semibold text-[#061627] transition-all hover:bg-gray-100 active:scale-[0.98] text-center whitespace-nowrap"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}