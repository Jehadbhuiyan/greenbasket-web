import { redirect } from "next/navigation";

import { getServerSession } from "@/lib/server/auth";

import FeaturedProducts from "@/components/home/featured-products";
import HeroSection from "@/components/home/hero-section";
import HowItWorks from "@/components/home/how-it-works";
import PopularCategories from "@/components/home/popular-categories";
import SpecialOffers from "@/components/home/special-offers";
import WhyChooseUs from "@/components/home/why-choose-us";

export default async function HomePage() {
  const session = await getServerSession();
  const role = session?.user?.role;

  if (role === "ADMIN") {
    redirect("/admin/dashboard");
  }

  if (role === "STORE_MANAGER") {
    redirect("/manager/dashboard");
  }

  return (
    <main className="min-h-screen bg-background">
      <HeroSection />
      <FeaturedProducts />
      <SpecialOffers />
      <WhyChooseUs />
      <PopularCategories />
      <HowItWorks />
    </main>
  );
}