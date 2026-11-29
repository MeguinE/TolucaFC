import Hero from "@/components/hero";
import Header from "@/components/header";
import Footer from "@/components/footer";
import TrainingSection from "@/components/training-section.client";
import ValuesMarquee from "@/components/values-marquee";
import AboutSection from "@/components/about-section";
import PlayerRegistrationForm from "@/components/player-registration-form";
import WhatsAppButton from "@/components/whatsapp-button";
import { Suspense } from "react";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col">
      <Header />
      <Hero />
      <ValuesMarquee />
      <AboutSection />
      <Suspense
        fallback={
          <section id="training" className="w-full bg-ink py-20 text-white" aria-busy="true">
            <div className="mx-auto max-w-7xl px-6 md:px-10">
              <div className="rounded-[10px] border border-white/10 bg-ink-2 p-8">
                <div className="h-6 w-56 bg-white/10 rounded-md mb-4" />
                <div className="h-4 w-full bg-white/10 rounded-md mb-2" />
                <div className="h-4 w-2/3 bg-white/10 rounded-md" />
              </div>
            </div>
          </section>
        }
      >
        <TrainingSection />
      </Suspense>
      <PlayerRegistrationForm />
      <Footer />
      <WhatsAppButton />
    </main>
  );
}
