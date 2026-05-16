import { motion } from "framer-motion";
import { Stethoscope, Smile, Sparkles, Siren, Heart, Brain } from "lucide-react";

const services = [
  { icon: Stethoscope, title: "General Checkup", desc: "Comprehensive health assessments with AI-driven insights.", color: "from-blue-500 to-cyan-400" },
  { icon: Smile, title: "Dental Care", desc: "Modern dentistry from cleanings to advanced cosmetic work.", color: "from-cyan-500 to-teal-400" },
  { icon: Sparkles, title: "Skin Care", desc: "Dermatology powered by AI image diagnosis.", color: "from-indigo-500 to-blue-400" },
  { icon: Siren, title: "Emergency Care", desc: "24/7 rapid response with virtual triage.", color: "from-rose-500 to-orange-400" },
  { icon: Heart, title: "Cardiology", desc: "Advanced heart screening and continuous monitoring.", color: "from-pink-500 to-rose-400" },
  { icon: Brain, title: "Neurology", desc: "Expert care for migraines, sleep, and cognitive health.", color: "from-violet-500 to-purple-400" },
];

export const Services = () => {
  return (
    <section id="services" className="relative py-24 lg:py-32">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-2xl mx-auto mb-16"
        >
          <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-2 text-sm font-medium mb-6">
            Our Services
          </div>
          <h2 className="font-display text-4xl md:text-5xl font-bold mb-4">
            Care designed around <span className="text-gradient">you</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            From routine checkups to specialist consultations — premium care, every time.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((s, i) => (
            <motion.div
              key={s.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="group relative glass rounded-3xl p-8 hover:shadow-glow transition-smooth cursor-pointer overflow-hidden"
            >
              <div className={`absolute -top-12 -right-12 h-40 w-40 rounded-full bg-gradient-to-br ${s.color} opacity-0 group-hover:opacity-20 blur-3xl transition-smooth`} />

              <div className={`relative inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${s.color} shadow-soft mb-5 group-hover:scale-110 group-hover:rotate-3 transition-bounce`}>
                <s.icon className="h-7 w-7 text-white" strokeWidth={2} />
              </div>

              <h3 className="font-display text-xl font-semibold mb-2 group-hover:text-gradient transition-smooth">
                {s.title}
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{s.desc}</p>

              <div className="mt-5 flex items-center gap-1 text-sm font-medium text-primary opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-smooth">
                Learn more →
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
