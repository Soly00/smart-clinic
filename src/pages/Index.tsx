import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/sections/Hero";
import { AISection } from "@/components/sections/AISection";
import { Services } from "@/components/sections/Services";
import { Doctors } from "@/components/sections/Doctors";
import { Booking } from "@/components/sections/Booking";
import { Testimonials } from "@/components/sections/Testimonials";
import { Stats } from "@/components/sections/Stats";
import { Footer } from "@/components/sections/Footer";
import { ChatbotFAB } from "@/components/ChatbotFAB";
import { Loader } from "@/components/Loader";

const Index = () => {
  return (
    <>
      <Loader />
      <Navbar />
      <main>
        <h1 className="sr-only">smart-clinic — Smart Healthcare Powered by AI</h1>
        <Hero />
        <AISection />
        <Services />
        <Doctors />
        <Stats />
        <Booking />
        <Testimonials />
      </main>
      <Footer />
      <ChatbotFAB />
    </>
  );
};

export default Index;
