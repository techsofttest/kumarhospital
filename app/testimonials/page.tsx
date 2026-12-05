import type { Metadata } from "next";
import { Header } from "@/components/global/header";
import { Footer } from "@/components/global/footer";
import { PageHero } from "@/components/global/page-hero";
import { AppointmentCta } from "@/components/home/appointment-cta";
import { TestimonialsRatings } from "@/components/testimonials/testimonials-ratings";
import { TestimonialsGrid } from "@/components/testimonials/testimonials-grid";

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
   testimony:{
    content:string;
    title:string;
    treatment:string;
    image:string;
    rating:string,
  }[];
}

async function getSeo():Promise<Dataprops>{
const baseurl=process.env.NEXT_PUBLIC_API_URL;
const res=await fetch(`${baseurl}/testimony`,{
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

export default async function TestimonialsPage() {
      let data: Dataprops | null = null;

  try {
    data = await getSeo();
  } catch (error) {
    console.error("Error fetching homepage data:", error);
  }
  const testimony = data?.testimony ?? [];

const totalReviews = testimony.length;

const averageRating =
  totalReviews > 0
    ? testimony.reduce(
        (sum, item) => sum + (Number(item.rating) || 5),
        0
      ) / totalReviews
    : 0;
  return (
    <main className="min-h-screen bg-white text-[#111827]">
      <Header />

      <PageHero
        label={data?.hero.title||""}
        title={data?.hero.sub||""}
        backgroundImage={data?.hero.image||"/page-hero/b1.png"}
      />

      <TestimonialsRatings    averageRating={averageRating} totalReviews={totalReviews}/>
      <TestimonialsGrid testimony={data?.testimony??[]}/>
      <AppointmentCta />
      <Footer />
    </main>
  );
}
