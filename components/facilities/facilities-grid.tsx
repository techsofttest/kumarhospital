import Image from "next/image";
import { CheckCircle2, Building2 } from "lucide-react";
import { SectionLabel } from "@/components/ui/section-label";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { Button } from "@/components/ui/button";


export function FacilitiesGrid({facility,spec}:{facility:any[],spec:any}) {
  return (
    <section className="py-16 sm:py-20 lg:py-24 bg-white">
      <div className="mx-auto max-w-[1440px] px-6 sm:px-12 lg:px-20 xl:px-24">
        <ScrollReveal direction="up" distance={20} duration={600} className=" mb-14 sm:mb-20">
          <SectionLabel>{spec?.title}</SectionLabel>
          <div className="mt-2 text-xl sm:text-xl lg:text-2xl font-medium font-[family-name:var(--font-heading)] text-[#061627] tracking-[-0.03em]" dangerouslySetInnerHTML={{__html:spec?.content ?? ""}} />
        </ScrollReveal>

        <div className="space-y-16 lg:space-y-24">
          {facility.map((item, idx) => {
            const isReversed = idx % 2 === 1;

            return (
              <div
                key={idx}
                id={item.title}
                className={`grid gap-10 lg:grid-cols-2 lg:gap-16 items-center ${isReversed ? "lg:grid-flow-dense" : ""
                  }`}
              >
                {/* Image */}
                <ScrollReveal
                  direction={isReversed ? "right" : "left"}
                  distance={30}
                  duration={650}
                  className={isReversed ? "lg:col-start-2" : ""}
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[24px] bg-gray-100 border border-gray-200/90 shadow-xs">
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                </ScrollReveal>

                {/* Content */}
                <ScrollReveal
                  direction="up"
                  distance={20}
                  duration={600}
                  className={isReversed ? "lg:col-start-1" : ""}
                >

                  <h3 className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-medium font-[family-name:var(--font-heading)] text-[#061627] tracking-[-0.03em] leading-tight">
                    {item.title}
                  </h3>

                  <div className="[&_p]:mt-4 [&_p]:text-[15px] sm:[&_p]:text-[16px] [&_p]:leading-relaxed [&_p]:text-[#52606B] [&_ul]:mt-6 [&_ul]:space-y-2.5 [&_ul_li]:flex [&_li]:items-start [&_li]:gap-3 [&_li]:text-sm [&_li]:text-[#061627]
                  [&_li]:flex [&_li]:items-start [&_li]:gap-3 [&_li]:text-sm [&_li]:text-[#061627] [&_li]:before:content-['✓'] [&_li]:before:flex [&_li]:before:items-center [&_li]:before:justify-center [&_li]:before:mt-0.5 [&_li]:before:h-[18px] [&_li]:before:w-[18px] [&_li]:before:shrink-0 [&_li]:before:rounded-full [&_li]:before:bg-[#CD9E57]/15 [&_li]:before:text-[#CD9E57] [&_li]:before:text-[10px] [&_li]:before:font-bold" dangerouslySetInnerHTML={{__html:item.content ?? ""}} />

                  {/* <div className="mt-6 space-y-2.5">
                    {item.specs.map((spec) => (
                      <div key={spec} className="flex items-start gap-3 text-sm text-[#061627]">
                        <CheckCircle2 size={16} className="text-[#CD9E57] mt-0.5 shrink-0" />
                        <span>{spec}</span>
                      </div>
                    ))}
                  </div> */}

                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    <Button href="/book-appointment" variant="primary" size="normal">
                      Enquire for Inpatient Care
                    </Button>
                  </div>
                </ScrollReveal>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

