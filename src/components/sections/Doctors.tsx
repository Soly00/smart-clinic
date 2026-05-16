import { motion } from "framer-motion";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import doc1 from "@/assets/doctor-1.jpg";
import doc2 from "@/assets/doctor-2.jpg";
import doc3 from "@/assets/doctor-3.jpg";
import doc4 from "@/assets/doctor-4.jpg";

const doctors = [
  { img: doc1, name: "Dr. Sarah Chen", specialty: "Neurology", rating: 4.9 },
  { img: doc2, name: "Dr. Marcus Reid", specialty: "Cardiology", rating: 4.9 },
  { img: doc3, name: "Dr. Elena Vasquez", specialty: "Dermatology", rating: 5.0 },
  { img: doc4, name: "Dr. James Okafor", specialty: "Dentistry", rating: 4.8 },
];

export const Doctors = () => {
  return (
    <section id="doctors" className="relative py-24 lg:py-32 overflow-hidden">
      <div className="absolute top-1/2 left-0 h-96 w-96 -translate-y-1/2 rounded-full bg-gradient-glow blur-3xl pointer-events-none" />

      <div className="container relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-2xl mx-auto mb-16"
        >
          <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-2 text-sm font-medium mb-6">
            Our Specialists
          </div>
          <h2 className="font-display text-4xl md:text-5xl font-bold mb-4">
            Meet our <span className="text-gradient">world-class</span> doctors
          </h2>
          <p className="text-lg text-muted-foreground">
            Board-certified specialists with decades of combined experience.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {doctors.map((d, i) => (
            <motion.div
              key={d.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="group glass rounded-3xl overflow-hidden hover:shadow-glow transition-smooth"
            >
              <div className="relative aspect-[4/5] overflow-hidden bg-gradient-to-br from-primary/10 to-accent/10">
                <img
                  src={d.img}
                  alt={`${d.name}, ${d.specialty} specialist`}
                  loading="lazy"
                  width={768}
                  height={896}
                  className="w-full h-full object-cover group-hover:scale-105 transition-smooth duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent" />
                <div className="absolute top-4 right-4 glass rounded-full px-3 py-1 flex items-center gap-1 text-xs font-semibold">
                  <Star className="h-3 w-3 fill-accent text-accent" />
                  {d.rating}
                </div>
              </div>

              <div className="p-6 -mt-2 relative">
                <h3 className="font-display text-lg font-semibold">{d.name}</h3>
                <p className="text-sm text-primary font-medium mb-4">{d.specialty}</p>
                <Button variant="hero" size="sm" className="w-full" asChild>
                  <a href="#booking">Book Appointment</a>
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
