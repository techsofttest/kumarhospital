"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { SectionLabel } from "../ui/section-label";
import { Button } from "@/components/ui/button";
import { BrainIcon, BackPainIcon } from "@/components/ui/category-icons";

export const primaryQuickServices = [
  {
    icon: BrainIcon,
    title: "Stroke & Neuro Rehabilitation",
    href: "/services",
  },
  {
    icon: BackPainIcon,
    title: "Back & Neck Pain",
    href: "/services",
  },
];

export const slides = [
  {
    eyebrow: "Kumar Centre For Stroke & Neuro Rehabilitation",
    title: "Helping patients move forward, one step at a time.",
    image: "/home-hero/Neural Pain in Atmospheric Blue.png",
  },
  {
    eyebrow: "Back & Neck Pain Care",
    title: "Advanced care for back and neck pain — without rushing to surgery.",
    image: "/home-hero/Glowing Spine in Smoky Blue X-Ray.png",
  },
];

export function Hero({ hero }: { hero: any[] }) {
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    if (!hero || hero.length === 0) return;

    const timer = setInterval(() => {
      setActiveSlide((current) => (current + 1) % hero.length);
    }, 6000);

    return () => clearInterval(timer);
  }, [hero?.length]);

  if (!hero || hero.length === 0) return null;

  const currentSlide = hero[activeSlide] ?? hero[0];

  return (
    <>
      {/* ================= MOBILE VIEW (< md): IMAGE ON TOP (PRESERVING ASPECT RATIO), CONTENT BELOW ================= */}
      <section className="bg-[#061627] pt-[74px] text-white md:hidden">
        {/* Banner Image on Top */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-black">
          {hero.map((slide, index) => (
            <div
              key={`mobile-img-${index}`}
              className={`absolute inset-0 transition-opacity duration-1000 ${
                index === activeSlide ? "opacity-100" : "pointer-events-none opacity-0"
              }`}
            >
              <Image
                src={slide.image}
                alt=""
                fill
                priority={index === 0}
                className="object-cover object-center"
              />
            </div>
          ))}

          {/* Slide Indicator Dots on bottom of image */}
          <div className="absolute bottom-3 left-6 z-10 flex gap-1.5">
            {hero.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setActiveSlide(i)}
                aria-label={`Go to slide ${i + 1}`}
                className={`h-1.5 rounded-full transition-all ${
                  i === activeSlide ? "w-6 bg-[#CD9E57]" : "w-2 bg-white/50"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Content Below Image */}
        <div className="px-6 py-8">
          <SectionLabel light>{currentSlide.title}</SectionLabel>

          <div
            className="mt-3 font-[family-name:var(--font-heading)] text-2xl leading-tight font-medium tracking-[-0.03em] text-white sm:text-3xl"
            dangerouslySetInnerHTML={{ __html: currentSlide.content ?? currentSlide.title ?? "" }}
          />

          <div className="mt-6 flex flex-wrap gap-3">
            <Button
              href="/book-appointment"
              variant="primary"
              size="normal"
              className="h-12 w-full justify-center"
            >
              Book an Appointment
            </Button>
          </div>

          {/* Quick links on mobile matching desktop circular icon style */}
          <div className="mt-7 flex flex-col gap-4 border-t border-white/10 pt-5">
            {primaryQuickServices.map((service, index) => {
              const Icon = service.icon;

              return (
                <a
                  key={`mobile-${index}`}
                  href={service.href}
                  className="flex items-center gap-3.5 text-white transition-opacity active:opacity-80"
                >
                  {/* Rotating dashed stroke around icon */}
                  <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
                    <svg
                      className="pointer-events-none absolute inset-0 h-full w-full animate-[spin_9s_linear_infinite]"
                      viewBox="0 0 100 100"
                    >
                      <circle
                        cx="50"
                        cy="50"
                        r="46"
                        fill="none"
                        stroke="rgba(255, 255, 255, 0.45)"
                        strokeWidth="1.5"
                        strokeDasharray="8 6 18 6"
                        strokeLinecap="round"
                      />
                    </svg>

                    <Icon className="h-7 w-7 text-white" color="#ffffff" />
                  </div>

                  <span className="text-[15px] font-medium leading-snug tracking-tight text-white">
                    {service.title}
                  </span>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= DESKTOP & TABLET VIEW (>= md): FULL-HEIGHT BANNER ================= */}
      <section className="relative hidden h-[100vh] min-h-[600px] overflow-hidden bg-[#061627] md:block">
        {hero.map((slide, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              index === activeSlide
                ? "opacity-100"
                : "pointer-events-none opacity-0"
            }`}
          >
            <Image
              src={slide.image}
              alt=""
              fill
              priority={index === 0}
              className="object-cover object-center"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#061627]/80 via-[#061627]/45 to-transparent" />

            <div className="relative mx-auto flex h-full max-w-[1440px] flex-col justify-end px-10 pb-0 sm:px-14 lg:flex-row lg:items-end lg:justify-between lg:gap-6 lg:px-16 xl:px-24">
              {/* Left text column — wider at 1024px so text doesn't squeeze into a narrow column */}
              <div className="max-w-[560px] pb-10 sm:pb-14 lg:max-w-[520px] xl:max-w-[640px] lg:pb-16">
                {slide.title && (
                  <SectionLabel light>{slide.title}</SectionLabel>
                )}

                <div
                  className="mt-2 [&_h2]:max-w-[520px] xl:[&_h2]:max-w-[620px] [&_h2]:font-[family-name:var(--font-heading)] [&_h2]:text-2xl sm:[&_h2]:text-3xl lg:[&_h2]:text-[34px] xl:[&_h2]:text-5xl [&_h2]:font-medium [&_h2]:leading-[1.15] [&_h2]:tracking-[-0.03em] [&_h2]:text-white [&_p]:mt-3 [&_p]:max-w-[480px] xl:[&_p]:max-w-[560px] [&_p]:text-xs sm:[&_p]:text-sm xl:[&_p]:text-base [&_p]:leading-relaxed [&_p]:text-white/90"
                  dangerouslySetInnerHTML={{ __html: slide.content ?? "" }}
                />

                <div className="mt-6 flex flex-wrap gap-3">
                  <Button
                    href="/book-appointment"
                    variant="primary"
                    size="normal"
                  >
                    Book an Appointment
                  </Button>
                </div>
              </div>

              {/* Bottom-right attached backdrop-blurred box — compact at 1024px */}
              <div className="hidden shrink-0 items-center gap-4 rounded-t-3xl bg-black/45 px-5 pt-5 pb-4 text-white shadow-2xl backdrop-blur-xl lg:flex xl:gap-7 xl:px-7 xl:pt-6 xl:pb-5">
                {primaryQuickServices.map((service) => {
                  const Icon = service.icon;

                  return (
                    <a
                      key={service.title}
                      href={service.href}
                      className="group flex items-center gap-3 text-white transition-all duration-200 hover:-translate-y-0.5 xl:gap-4"
                    >
                      {/* Rotating stroke around icon */}
                      <div className="relative flex h-12 w-12 shrink-0 items-center justify-center xl:h-16 xl:w-16">
                        <svg
                          className="pointer-events-none absolute inset-0 h-full w-full animate-[spin_9s_linear_infinite]"
                          viewBox="0 0 100 100"
                        >
                          <circle
                            cx="50"
                            cy="50"
                            r="46"
                            fill="none"
                            stroke="rgba(255, 255, 255, 0.45)"
                            strokeWidth="1.5"
                            strokeDasharray="8 6 18 6"
                            strokeLinecap="round"
                          />
                        </svg>

                        {/* Icon with hover scale */}
                        <div className="transition-transform duration-200 group-hover:scale-110">
                          <Icon className="h-6 w-6 text-white xl:h-8 xl:w-8" color="#ffffff" />
                        </div>
                      </div>

                      <span className="max-w-[130px] text-xs font-medium leading-snug tracking-tight text-white group-hover:underline group-hover:decoration-white/60 group-hover:underline-offset-4 xl:max-w-[195px] xl:text-base">
                        {service.title}
                      </span>
                    </a>
                  );
                })}
              </div>
            </div>
          </div>
        ))}
      </section>
    </>
  );
}