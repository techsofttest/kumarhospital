import { Stethoscope, Award, GraduationCap } from "lucide-react";
import { SectionLabel } from "@/components/ui/section-label";
import { ScrollReveal } from "@/components/ui/scroll-reveal";

export function DoctorsStandards({stat,spec}:{stat:any[],spec:any}) {
  return (
    <section className="bg-[#F4F5F7] py-14 sm:py-16 text-[#061627]">
      <div className="mx-auto max-w-[1440px] px-6 sm:px-12 lg:px-20 xl:px-24">
          <ScrollReveal
                direction="up"
                distance={20}
                duration={600}
                className="mb-10  sm:mb-14 lg:mb-16"
              >
                <SectionLabel>{spec?.title ?? ""}</SectionLabel>
                <h2 className="max-w-[720px] mb-5  font-[family-name:var(--font-heading)] text-2xl sm:text-4xl lg:text-5xl font-medium tracking-[-0.03em] text-[#061627]">
                 {spec?.sub ?? ""}
                </h2>
              </ScrollReveal>
        <div className="grid gap-8 sm:grid-cols-2">
          {stat.map((doc, idx) => (
          <div key={idx} className="flex items-start gap-4">
            <div  className="text-[#CD9E57] shrink-0 mt-0.5" dangerouslySetInnerHTML={{__html:doc.icon}} />
            <div>
              <h4 className="text-base font-semibold text-[#061627]">{doc.title}</h4>
              <div className="mt-1 text-xs sm:text-sm text-gray-600" dangerouslySetInnerHTML={{__html:doc.description}} />
            </div>
          </div>))}
        </div>
      </div>
    </section>
  );
}
