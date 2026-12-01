"use client";

import { useState } from "react";
import Image from "next/image";
import { Calendar } from "lucide-react";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { GalleryLightbox } from "@/components/gallery/gallery-lightbox";

export interface GalleryItem {
  image: string;
  name: string;
  date: string;
  category: string;
}

export const galleryImages: GalleryItem[] = [
  {
    image: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1000&q=80",
    name: "Physiotherapy & Gait Training Arena",
    date: "12 Oct 2025",
    category: "Rehabilitation",
  },
  {
    image: "https://images.unsplash.com/photo-1581594693702-fbdc51b2763b?auto=format&fit=crop&w=1000&q=80",
    name: "Robotic Gait Exoskeleton System",
    date: "28 Sep 2025",
    category: "Technology",
  }
];

const categories = ["All", "Rehabilitation", "Technology", "Inpatient Rooms", "Clinical Care"];

export function GalleryGrid({gallery}:{gallery:any[]}) {
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const filtered = gallery.filter((img) => {
    if (activeCategory === "All") return true;
    return img.category === activeCategory;
  });

  return (
    <>
      {/* Category Filter Tabs */}
      <section className="bg-[#F4F5F7] py-6 border-b border-gray-200/80 z-30 backdrop-blur-md">
        <div className="mx-auto max-w-[1440px] px-6 sm:px-12 lg:px-20 xl:px-24">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none py-1">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setActiveCategory(cat);
                  setSelectedIndex(null);
                }}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${activeCategory === cat
                  ? "bg-[#061627] text-white shadow-xs"
                  : "bg-white text-gray-700 border border-gray-200/90 hover:border-gray-400"
                  }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery Cards Grid */}
      <section className="py-16 sm:py-20 lg:py-24 bg-white">
        <div className="mx-auto max-w-[1440px] px-6 sm:px-12 lg:px-20 xl:px-24">
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item, idx) => (
              <ScrollReveal
                key={item.name}
                direction="up"
                distance={20}
                delay={idx * 60}
                duration={600}
                className="group cursor-pointer transition-all duration-300"
              >
                <div
                  onClick={() => setSelectedIndex(idx)}
                  className="relative aspect-[4/3] w-full overflow-hidden bg-gray-100 rounded-lg"
                >
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </div>

                {/* Below Image: Title & Date Only */}
                <div
                  onClick={() => setSelectedIndex(idx)}
                  className="pt-5 flex flex-col justify-between"
                >
                  <h3 className="text-[16px] font-semibold text-[#061627] tracking-tight leading-snug line-clamp-1 group-hover:text-[#CD9E57] transition-colors">
                    {item.name}
                  </h3>

                  <div className="mt-2.5 flex items-center gap-1.5 text-xs text-gray-500 font-medium">
                    <Calendar size={13} className="text-gray-400 shrink-0" />
                    <span>{item.date}</span>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Lightbox Carousel Modal */}
      <GalleryLightbox
        images={filtered}
        currentIndex={selectedIndex}
        onClose={() => setSelectedIndex(null)}
        onNavigate={(idx) => setSelectedIndex(idx)}
      />
    </>
  );
}
