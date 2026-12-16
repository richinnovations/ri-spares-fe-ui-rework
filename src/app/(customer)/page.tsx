"use client";

import CategorySection from "@/features/home/components/CategorySection";
import BrandSection from "@/features/home/components/BrandSection";
import ActionBanners from "@/features/search/components/ActionBanners";
import BulkReviewModal from "@/features/search/components/BulkReviewModal";
import VehicleSearch from "@/features/home/components/VehicleSearch";
import { Hero } from "@/features/home/components/Hero";
import { ChatWidget } from "@/features/chatbot/components/ChatWidget";
import { ScrollReveal } from "@/features/shared/components/ScrollReveal";
import { Container } from "@mantine/core";
import { Suspense, useState, useEffect } from "react";

export default function Home() {
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);

  useEffect(() => {
    const handleBulkStart = (event: Event) => {
      const file = (event as CustomEvent<File>).detail;
      if (file) {
        setUploadFile(file);
        setIsReviewOpen(true);
      }
    };

    window.addEventListener("bulk-upload-start", handleBulkStart);
    return () => window.removeEventListener("bulk-upload-start", handleBulkStart);
  }, []);

  return (
    <>
      <Hero />

      <Container size={1400}>
        <ScrollReveal delay={100}>
          <CategorySection />
        </ScrollReveal>

        <ScrollReveal delay={100}>
          {/* Suspense: VehicleSearch reads useSearchParams (?vehicle= deep link). */}
          <Suspense>
            <div id="vehicle-search"><VehicleSearch /></div>
          </Suspense>
        </ScrollReveal>

        <ScrollReveal delay={200}>
          <BrandSection />
        </ScrollReveal>
      </Container>

      <BulkReviewModal
        isOpen={isReviewOpen}
        file={uploadFile}
        onClose={() => setIsReviewOpen(false)}
      />

      <ScrollReveal delay={300}>
        <ActionBanners />
      </ScrollReveal>

      <ChatWidget />
    </>
  );
}
