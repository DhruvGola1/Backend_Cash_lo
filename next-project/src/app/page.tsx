"use client";

import Hero from "@/components/hero/hero";
import Header from "../components/header/header";
import { useRef } from "react";
import TrustSection from "@/components/trustSection/trustSection";
import Footer from "@/components/footer/footer";
import SellFlow from "@/components/sellFlow/sellFlow";

export default function Home() {
  const sellFlowRef = useRef(null);

  const scrollToSellFlow = () => {
    sellFlowRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div>
      <Header />
      <Hero onStartSelling={scrollToSellFlow} />
      <div ref={sellFlowRef}>
        <SellFlow />
      </div>
      <TrustSection />
      <Footer />
    </div>
  );
}
