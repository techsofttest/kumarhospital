"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { Button } from "@/components/ui/button";
import {useLayoutData} from '@/context/LayoutContext';

export interface FaqItem {
  question: string;
  answer: string;
  category: string;
}

export function FaqSection({faq,info}:{faq:any[],info:any}) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [activeFilter, setActiveFilter] = useState<string>("All");

  const categories = ["All","Stroke Rehabilitation","Back & Neck Pain","General & Inpatient",];

  const filteredFaqs = faq.filter((f) => {
    if (activeFilter === "All") return true;
    return f.category === activeFilter;
  });  const { layoutData }= useLayoutData();
  const contact =layoutData?.contact ?? null;

  return (
    <>
      {/* Category Filter Pills */}
      <section className="bg-[#F4F5F7] py-6 border-b border-gray-200/80 z-30 backdrop-blur-md">
        <div className="mx-auto max-w-[1440px] px-6 sm:px-12 lg:px-20 xl:px-24">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none py-1">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveFilter(cat)}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${activeFilter === cat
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

      {/* FAQ Accordions Section */}
      <section className="py-16 sm:py-20 lg:py-24 bg-white">
        <div className="mx-auto max-w-[1200px] px-6 sm:px-12 lg:px-16">
          <div className="divide-y divide-[#DCD9D2]">
            {filteredFaqs.map((faq, index) => {
              const isOpen = openFaq === index;

              return (
                <ScrollReveal
                  key={faq.question}
                  direction="up"
                  distance={15}
                  delay={index * 50}
                  className="py-6 first:pt-0"
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    className="group flex w-full items-center justify-between gap-5 text-left cursor-pointer"
                  >
                    <span className="text-[16px] sm:text-[17px] font-semibold text-[#061627] leading-snug">
                      {faq.question}
                    </span>

                    {/* Boxed plus icon that rotates into a close icon */}
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gray-300 bg-gray-50 text-[#061627] transition-colors">
                      <Plus
                        size={17}
                        strokeWidth={2}
                        className={`transition-transform duration-300 ${isOpen ? "rotate-45" : "rotate-0"
                          }`}
                      />
                    </div>
                  </button>

                  <div
                    className={`grid transition-all duration-300 ease-out ${isOpen ? "grid-rows-[1fr] pt-4 pb-2" : "grid-rows-[0fr]"
                      }`}
                  >
                    <div className="overflow-hidden">
                      <div className="max-w-[900px] text-[14.5px] leading-relaxed text-[#52606B]" dangerouslySetInnerHTML={{__html:faq.answer?? ""}} />
                    </div>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>

          {/* Need More Assistance Box */}
          <div className="mt-16 rounded-[24px] bg-[#F4F5F7] border border-gray-200/90 p-8 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <h3 className="text-xl font-semibold font-[family-name:var(--font-heading)] text-[#061627] ">{info?.[0]?.title}</h3>
              <div className="[&_p]:mt-1 [&_p]:text-sm [&_p]:text-gray-600 [&_p]:max-w-[500px]" dangerouslySetInnerHTML={{__html:info?.[0]?.description}} />
            </div>

            <div className="flex flex-wrap gap-3 shrink-0">
              <Button href="/contact" variant="primary" size="normal">
                Contact Team
              </Button>
              <Button href={`tel:${contact?.phone}`} variant="secondary" size="normal">
                Call {contact?.phone}
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

