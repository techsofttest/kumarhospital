import Image from "next/image";
import { Clock3, Calendar, Award } from "lucide-react";
import { SectionLabel } from "@/components/ui/section-label";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { Button } from "@/components/ui/button";

function parseFocusItems(focus: string[] | string | null | undefined): string[] {
  if (!focus) return [];
  if (Array.isArray(focus)) {
    return focus.map((item) => String(item).trim()).filter(Boolean);
  }
  return String(focus)
    .replace(/&bull;/gi, "•")
    .split(/\s*[•·∙|,\r\n]+\s*/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function DoctorsGrid({ doctor, spec }: { doctor: any[]; spec: any }) {
  return (
    <section className="bg-white py-14 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 md:px-12 lg:px-20 xl:px-24">
        <ScrollReveal
          direction="up"
          distance={20}
          duration={600}
          className="mb-10 sm:mb-14 lg:mb-16"
        >
          <SectionLabel>{spec?.title ?? ""}</SectionLabel>
          <h2 className="mb-5 max-w-[720px] font-[family-name:var(--font-heading)] text-2xl font-medium tracking-[-0.03em] text-[#061627] sm:text-4xl lg:text-5xl">
            {spec?.sub ?? ""}
          </h2>
          <div dangerouslySetInnerHTML={{ __html: spec?.content ?? "" }} />
        </ScrollReveal>

        {/* ================= MOBILE & TABLET VIEW (< 1024px / < lg) ================= */}
        <div className="flex flex-col gap-5 lg:hidden">
          {doctor.map((doc, idx) => (
            <ScrollReveal
              key={`compact-${doc.name}`}
              direction="up"
              distance={20}
              delay={idx * 70}
              duration={550}
              className="overflow-hidden rounded-2xl border border-gray-200/90 bg-[#F4F5F7] shadow-xs"
            >
              {/* Doctor Photo */}
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-200">
                <Image
                  src={doc.image}
                  alt={doc.name}
                  fill
                  sizes="(max-width: 1023px) 100vw, 360px"
                  className="object-cover object-top"
                />
                {/* Floating Experience Badge */}
                <div className="absolute top-3 right-3 flex items-center gap-1.5 rounded-full bg-[#061627]/90 px-3 py-1 text-xs font-semibold text-white backdrop-blur-xs">
                  <Award size={13} className="shrink-0 text-[#CD9E57]" />
                  <span>{doc.experience}</span>
                </div>
              </div>

              {/* Doctor Details */}
              <div className="p-5 sm:p-6">
                <div>
                  <h3 className="font-[family-name:var(--font-heading)] text-lg font-semibold tracking-tight text-[#061627] sm:text-xl">
                    {doc.name}
                  </h3>

                  <p className="mt-0.5 text-xs font-semibold text-[#061627] sm:text-sm">
                    {doc.qualification}
                  </p>

                  <p className="mt-0.5 text-xs font-medium text-[#CD9E57] sm:text-[13px]">
                    {doc.role}
                  </p>

                  {parseFocusItems(doc.focus).length > 0 && (
                    <div className="mt-3">
                      <p className="text-xs font-bold uppercase tracking-wider text-black">
                        Areas of Treatment / Focus
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {parseFocusItems(doc.focus).map((item) => (
                          <span
                            key={item}
                            className="inline-flex items-center rounded-full border border-[#CD9E57]/40 bg-white px-3 py-1 text-xs font-bold text-black"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-3.5 border-t border-gray-200/80 pt-3.5">
                  <div
                    className="text-xs leading-relaxed text-[#2D3748] sm:text-sm"
                    dangerouslySetInnerHTML={{ __html: doc.content ?? "" }}
                  />
                </div>

                {/* Timings & Booking Button */}
                <div className="mt-4 flex flex-col gap-3 border-t border-gray-200/80 pt-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#061627] sm:justify-start sm:gap-4 sm:text-[13px]">
                    <div className="flex items-center gap-1.5">
                      <Clock3 size={13} className="shrink-0 text-[#CD9E57]" />
                      <span>{doc.time}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-gray-600">
                      <Calendar size={13} className="shrink-0 text-gray-500" />
                      <span>{doc.days}</span>
                    </div>
                  </div>

                  <Button
                    href="/book-appointment"
                    variant="primary"
                    size="small"
                    className="h-10 w-full justify-center sm:w-auto shrink-0"
                  >
                    Book Consultation
                  </Button>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>

        {/* ================= DESKTOP VIEW (>= 1024px / >= lg) ================= */}
        <div className="hidden gap-6 lg:grid lg:grid-cols-1 lg:gap-10">
          {doctor.map((doc, idx) => (
            <ScrollReveal
              key={doc.name}
              direction="up"
              distance={24}
              delay={idx * 100}
              duration={650}
              className="flex flex-row overflow-hidden rounded-[24px] border border-gray-200/90 bg-[#F4F5F7] shadow-xs transition-all duration-300 hover:border-gray-300"
            >
              {/* Doctor Photo */}
              <div className="relative w-72 shrink-0 overflow-hidden bg-gray-200 lg:w-[360px]">
                <Image
                  src={doc.image}
                  alt={doc.name}
                  fill
                  sizes="360px"
                  className="object-cover object-top"
                />
              </div>

              {/* Doctor Bio & Details */}
              <div className="relative flex flex-1 flex-col justify-between p-5 sm:p-6 lg:p-7">
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-2 sm:gap-4">
                    <h3 className="font-[family-name:var(--font-heading)] text-xl font-semibold tracking-tight text-[#061627] sm:text-2xl">
                      {doc.name}
                    </h3>

                    {/* Top-Right Experience */}
                    <div className="flex shrink-0 items-center gap-1.5 pt-0.5 text-xs font-semibold text-[#061627] sm:text-[13px]">
                      <Award size={15} className="shrink-0 text-[#CD9E57]" />
                      <span>{doc.experience}</span>
                    </div>
                  </div>

                  <p className="mt-1 text-xs font-semibold text-[#061627] sm:text-sm">
                    {doc.qualification}
                  </p>

                  <p className="mt-1 text-xs font-medium text-[#CD9E57] sm:text-[13px]">
                    {doc.role}
                  </p>

                  {parseFocusItems(doc.focus).length > 0 && (
                    <div className="mt-3.5">
                      <p className="text-xs sm:text-[13px] font-bold uppercase tracking-wider text-black">
                        Areas of Treatment / Focus
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {parseFocusItems(doc.focus).map((item) => (
                          <span
                            key={item}
                            className="inline-flex items-center rounded-full border border-[#CD9E57]/40 bg-white px-3.5 py-1.5 text-xs sm:text-[13px] font-bold text-black"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-4 border-t border-gray-200 pt-4">
                    <div
                      className="text-xs leading-relaxed text-[#2D3748] sm:text-sm"
                      dangerouslySetInnerHTML={{ __html: doc.content ?? "" }}
                    />
                  </div>
                </div>

                {/* Schedule & Consultation CTA */}
                <div className="mt-5 flex flex-col gap-3 border-t border-gray-200 pt-4 sm:mt-6 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1 text-xs sm:text-[13px]">
                    <div className="flex items-center gap-1.5 font-semibold text-[#061627]">
                      <Clock3 size={14} className="shrink-0" />
                      <span>{doc.time}</span>
                    </div>
                    <div className="flex items-center gap-1.5 font-semibold text-[#4A5568]">
                      <Calendar size={14} className="shrink-0 text-gray-500" />
                      <span>{doc.days}</span>
                    </div>
                  </div>

                  <Button
                    href="/book-appointment"
                    variant="primary"
                    size="small"
                    className="w-full shrink-0 justify-center sm:w-auto"
                  >
                    Book Consultation
                  </Button>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}