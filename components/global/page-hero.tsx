import React from "react";
import Image from "next/image";
import { SectionLabel } from "@/components/ui/section-label";
import { ScrollReveal } from "@/components/ui/scroll-reveal";

interface PageHeroProps {
  label: string;
  title: string;
  description?: string;
  backgroundImage?: string;
  breadcrumbs?: { label: string; href?: string }[];
}

export function PageHero({
  label,
  title,
  description,
  backgroundImage = "/baner/b3.png",
  breadcrumbs = [{ label: "Home", href: "/" }],
}: PageHeroProps) {
  return (
    <section className="relative flex min-h-[380px] flex-col justify-end overflow-hidden bg-[#061627] text-white sm:min-h-[420px] lg:min-h-[450px]">
      {/* Background Image & Gradient Overlays */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <Image
          src={backgroundImage}
          alt={title}
          fill
          priority
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#061627]/75 via-[#061627]/45 to-[#061627]/30" />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col gap-5 px-6 pt-32 pb-12 sm:px-12 sm:pt-36 sm:pb-16 lg:flex-row lg:items-end lg:justify-between lg:gap-10 lg:px-20 lg:pb-16 xl:px-24">
        <div>
          {label && (
            <ScrollReveal direction="up" distance={15} duration={500}>
              <SectionLabel light>{label}</SectionLabel>
            </ScrollReveal>
          )}
          {title && (
            <div className="max-w-[640px]">
              <ScrollReveal direction="up" distance={20} duration={650}>
                <div
                  className="font-[family-name:var(--font-heading)] text-3xl leading-tight font-medium tracking-[-0.03em] text-white sm:text-4xl lg:text-5xl"
                  dangerouslySetInnerHTML={{ __html: title }}
                />
              </ScrollReveal>
            </div>
          )}
        </div>

        {description && (
          <div className="max-w-[440px] lg:text-left">
            <ScrollReveal direction="up" distance={20} delay={100} duration={650}>
              <div
                className="text-sm leading-relaxed text-white sm:text-base"
                dangerouslySetInnerHTML={{ __html: description }}
              />
            </ScrollReveal>
          </div>
        )}
      </div>
    </section>
  );
}