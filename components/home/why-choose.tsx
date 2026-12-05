import { Stethoscope, Activity, Zap, ShieldCheck } from "lucide-react";
import { SectionLabel } from "@/components/ui/section-label";
import { Button } from "@/components/ui/button";
import { ScrollReveal } from "@/components/ui/scroll-reveal";

interface Dataprops{

    title:string;
    sub:string;
    content:string;
    detail:{
      icon:string;
      title:string;
      description:string;
    }[];
}

export function WhyChoose({why}:{why?:Dataprops}) {
  return (
    <section className="relative overflow-hidden bg-[#F4F5F7] py-14 sm:py-16 lg:py-20">
      <div className="relative z-10 mx-auto max-w-[1440px] px-6 sm:px-12 lg:px-20 xl:px-24">
        <div className="grid gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16">
          <ScrollReveal direction="up" distance={20} duration={600}>
            <SectionLabel>{why?.title}</SectionLabel>

           { why?.sub &&( <h2 className="max-w-[500px] text-3xl font-medium font-[family-name:var(--font-heading)] leading-tight tracking-[-0.03em] sm:text-4xl text-[#061627]">
             {why?.sub}.
            </h2>)}

            <div className="mt-4 max-w-[480px] text-[15px] leading-relaxed text-[#52606B]" dangerouslySetInnerHTML={{__html:why?.content ?? ""}}/>

            <Button
              href="#appointment"
              variant="primary"
              size="normal"
              className="mt-6"
            >
              Talk to our team
            </Button>
          </ScrollReveal>

          <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
            {why?.detail.map((item, index) => {
              const Icon = item.icon;

              return (
                <ScrollReveal
                  key={item.title}
                  direction="up"
                  distance={25}
                  delay={index * 100}
                  className="pt-2"
                >
                  <div className="text-[#CD9E57] [&>svg]:h-10 [&>svg]:w-10 [&>svg]:[stroke-width:1.6]" dangerouslySetInnerHTML={{__html:item.icon}} />
                  <h3 className="mt-4 text-[17px] font-semibold text-[#061627]">
                    {item.title}
                  </h3>
                  <div className="mt-1.5 text-lg leading-6 text-black/90"dangerouslySetInnerHTML={{__html:item.description}} />
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
