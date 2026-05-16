import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";

const stats = [
  { value: 250000, suffix: "+", label: "Patients served" },
  { value: 98, suffix: "%", label: "Successful treatments" },
  { value: 25, suffix: "+", label: "Years of experience" },
  { value: 120, suffix: "+", label: "Expert specialists" },
];

const Counter = ({ to, suffix }: { to: number; suffix: string }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const duration = 2000;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(to * eased));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [inView, to]);

  return <span ref={ref}>{val.toLocaleString()}{suffix}</span>;
};

export const Stats = () => {
  return (
    <section className="relative py-20 lg:py-28">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass rounded-3xl p-8 lg:p-12 shadow-soft relative overflow-hidden"
        >
          <div className="absolute -top-20 -right-20 h-60 w-60 rounded-full bg-gradient-glow blur-3xl pointer-events-none" />
          <div className="absolute -bottom-20 -left-20 h-60 w-60 rounded-full bg-accent/20 blur-3xl pointer-events-none" />

          <div className="relative grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <p className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-gradient mb-2">
                  <Counter to={s.value} suffix={s.suffix} />
                </p>
                <p className="text-sm md:text-base text-muted-foreground font-medium">{s.label}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};
