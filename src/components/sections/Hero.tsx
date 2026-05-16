import { motion } from "framer-motion";
import { ArrowRight, MessageSquareText, Sparkles, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import heroImg from "@/assets/hero-clinic.jpg";

export const Hero = () => {
  return (
    <section id="home" className="relative pt-32 pb-20 lg:pt-40 lg:pb-28 overflow-hidden">
      {/* Decorative blobs */}
      <div className="absolute -top-20 -right-20 h-96 w-96 rounded-full bg-gradient-glow blur-3xl pointer-events-none" />
      <div className="absolute top-40 -left-20 h-80 w-80 rounded-full bg-accent/20 blur-3xl pointer-events-none animate-float" />

      <div className="container relative">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-8"
          >
            <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-2 text-sm font-medium">
              <Sparkles className="h-4 w-4 text-accent" />
              <span>AI-Powered Healthcare Platform</span>
            </div>

            <h1 className="font-display text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.05]">
              Smart Healthcare<br />
              <span className="text-gradient">Powered by AI</span>
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground max-w-xl leading-relaxed">
              Book appointments, chat with our intelligent assistant, and get instant care from world-class doctors — anytime, anywhere.
            </p>

            <div className="flex flex-wrap gap-4">
              <Button variant="hero" size="xl" asChild>
                <a href="#booking">
                  Book Appointment
                  <ArrowRight className="ml-1 h-5 w-5" />
                </a>
              </Button>
              <Button variant="glass" size="xl" asChild>
                <a href="#ai">
                  <MessageSquareText className="mr-1 h-5 w-5" />
                  Chat with AI
                </a>
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-8 pt-4">
              <div className="flex items-center gap-2 text-sm">
                <ShieldCheck className="h-5 w-5 text-primary" />
                <span className="text-muted-foreground">HIPAA Compliant</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Sparkles className="h-5 w-5 text-accent" />
                <span className="text-muted-foreground">24/7 AI Support</span>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="relative"
          >
            <div className="relative rounded-3xl overflow-hidden shadow-glow">
              <img
                src={heroImg}
                alt="Futuristic AI medical clinic with holographic interface"
                width={1920}
                height={1080}
                className="w-full h-auto object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 via-transparent to-accent/20" />
            </div>

            {/* Floating cards */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.8 }}
              className="absolute -left-4 lg:-left-10 top-10 glass rounded-2xl p-4 shadow-soft hidden md:block animate-float"
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-gradient-primary flex items-center justify-center">
                  <Sparkles className="h-5 w-5 text-primary-foreground" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">AI Diagnosis</p>
                  <p className="text-sm font-semibold">99.2% Accurate</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 1 }}
              className="absolute -right-4 lg:-right-6 bottom-10 glass rounded-2xl p-4 shadow-soft hidden md:block animate-float"
              style={{ animationDelay: "1.5s" }}
            >
              <div className="flex items-center gap-3">
                <div className="relative h-10 w-10 rounded-xl bg-accent/20 flex items-center justify-center">
                  <span className="absolute h-2.5 w-2.5 bg-accent rounded-full animate-glow-pulse" />
                  <span className="absolute h-2.5 w-2.5 bg-accent rounded-full animate-ping" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Live now</p>
                  <p className="text-sm font-semibold">12 doctors online</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
