import type { Metadata } from "next";
import { Suspense } from "react";
import { Header } from "@/components/global/header";
import { Footer } from "@/components/global/footer";
import { PageHero } from "@/components/global/page-hero";
import { AppointmentBookingForm } from "@/components/appointment/appointment-booking-form";
interface Dataprops{
  seo:{
    meta_title:string;
    meta_key:string;
    meta_desc:string;
  }
  hero:{
    title:string;
    sub:string;
    content:string;
    image:string;
  };  
    
}
async function getSeo():Promise<Dataprops | null>{
const baseurl=process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/,"");
if(!baseurl){
  return null;
}
const res=await fetch(`${baseurl}/book`,{
  cache:"no-store",
});
if(!res.ok){
  throw new Error("failed to fetch seo");
}
return res.json();
}
export async function generateMetadata(): Promise<Metadata> {
  try {
    const data = await getSeo();

    return {
      title: data?.seo?.meta_title ?? "Home",
      description: data?.seo?.meta_desc ?? "",
      keywords: data?.seo?.meta_key ?? "",
    };
  } catch (error) {
    return {
      title: "Home",
    };
  }
}
export default async  function  BookAppointmentPage() {
    let data: Dataprops | null = null;

  try {
    data = await getSeo();
  } catch (error) {
    console.error("Error fetching homepage data:", error);
  }

  return (
    <main className="min-h-screen bg-white text-[#111827]">
      <Header />

      <PageHero
        label={data?.hero.title||""}
        title={data?.hero.sub||""}
        backgroundImage={data?.hero.image||"/page-hero/b1.png"}
      />

      <Suspense
        fallback={
          <div className="mx-auto max-w-[1200px] px-5 py-16 text-sm text-gray-500">
            Loading booking form...
          </div>
        }
      >
        <AppointmentBookingForm content={data?.hero.content || ""} />
      </Suspense>

      <Footer />
    </main>
  );
}

