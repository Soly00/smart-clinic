import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, Quote, ChevronLeft, ChevronRight } from "lucide-react";

const testimonials = [
  {
    name: "Amanda Wright",
    role: "Patient",
    text: "The AI assistant caught a symptom I'd ignored for months. Within 24 hours I was seeing a specialist. Truly next-level care.",
    avatar: "https://i.pravatar.cc/150?img=47",
  },
  {
    name: "David Kim",
    role: "Patient",
    text: "Booking was effortless. The clinic feels like the future of medicine — clean, calm, and incredibly efficient.",
    avatar: "https://i.pravatar.cc/150?img=12",
  },
  {
    name: "Priya Patel",
    role: "Patient",
    text: "I love being able to chat with the AI at 2 AM when I'm worried. It's reassuring and routes me to the right care.",
    avatar: "https://i.pravatar.cc/150?img=44",
  },
  {
    name: "Marcus Johnson",
    role: "Patient",
    text: "Dr. Reid is phenomenal. The whole experience — from booking to follow-up — feels premium without being cold.",
    avatar: "https://i.pravatar.cc/150?img=15",
  },
];

export const Testimonials = () => {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setIdx((i) => (i + 1) % testimonials.length), 5000);
    return () => clearInterval(t);
  }, []);

  const prev = () => setIdx((i) => (i - 1 + testimonials.length) % testimonials.length);
  const next = () => setIdx((i) => (i + 1) % testimonials.length);
  const t = testimonials[idx];

  return (
    <section className="relative py-24 lg:py-32 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-glow opacity-50 pointer-events-none" />
      <div className="container relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center max-w-2xl mx-auto mb-12"
        >
          <h2 className="font-display text-4xl md:text-5xl font-bold mb-4">
            Loved by <span className="text-gradient">thousands</span>
          </h2>
          <p className="text-lg text-muted-foreground">Real stories from real patients.</p>
        </motion.div>

        <div className="max-w-3xl mx-auto relative">
          <div className="glass rounded-3xl p-8 lg:p-12 shadow-soft min-h-[280px] relative overflow-hidden">
            <Quote className="absolute top-6 right-6 h-16 w-16 text-primary/10" />
            <AnimatePresence mode="wait">
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
              >
                <div className="flex gap-1 mb-5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-5 w-5 fill-accent text-accent" />
                  ))}
                </div>
                <p className="text-lg lg:text-xl leading-relaxed mb-8 font-medium">
                  "{t.text}"
                </p>
                <div className="flex items-center gap-4">
                  <img
                    src={t.avatar}
                    alt={t.name}
                    loading="lazy"
                    width={56}
                    height={56}
                    className="h-14 w-14 rounded-full object-cover ring-2 ring-primary/20"
                  />
                  <div>
                    <p className="font-semibold">{t.name}</p>
                    <p className="text-sm text-muted-foreground">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="flex items-center justify-center gap-4 mt-8">
            <button onClick={prev} className="h-11 w-11 rounded-full glass hover:shadow-glow transition-smooth flex items-center justify-center">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <div className="flex gap-2">
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setIdx(i)}
                  className={`h-2 rounded-full transition-smooth ${
                    i === idx ? "w-8 bg-gradient-primary" : "w-2 bg-muted-foreground/30"
                  }`}
                />
              ))}
            </div>
            <button onClick={next} className="h-11 w-11 rounded-full glass hover:shadow-glow transition-smooth flex items-center justify-center">
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
