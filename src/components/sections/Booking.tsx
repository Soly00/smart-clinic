import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar as CalendarIcon, Check, ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { postBooking } from "@/lib/clinic-api";
import { toast } from "sonner";

const TIMES = ["09:00", "10:00", "11:00", "13:00", "14:30", "16:00", "17:30"];
const SPECIALTIES = ["General", "Cardiology", "Dermatology", "Neurology", "Dentistry"];

const buildMonth = (year: number, month: number) => {
  const first = new Date(year, month, 1);
  const startDay = first.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [];
  for (let i = 0; i < startDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  return cells;
};

export const Booking = () => {
  const today = new Date();
  const [view, setView] = useState({ year: today.getFullYear(), month: today.getMonth() });
  const [selectedDay, setSelectedDay] = useState<number | null>(today.getDate());
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [specialty, setSpecialty] = useState(SPECIALTIES[0]);
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const cells = buildMonth(view.year, view.month);
  const monthName = new Date(view.year, view.month).toLocaleString("en-US", { month: "long", year: "numeric" });

  const changeMonth = (delta: number) => {
    const d = new Date(view.year, view.month + delta);
    setView({ year: d.getFullYear(), month: d.getMonth() });
    setSelectedDay(null);
  };

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDay || !selectedTime) return;
    setSubmitting(true);
    try {
      const dateStr = new Date(view.year, view.month, selectedDay).toISOString().slice(0, 10);
      await postBooking({
        name,
        email,
        phone,
        service: specialty,
        date: dateStr,
        time: selectedTime,
        source: "web-form",
      });
      
      // Send WhatsApp notification
      try {
        const waApiUrl = import.meta.env.VITE_WHATSAPP_API_URL || 'http://localhost:3000';
        await fetch(`${waApiUrl}/notify-clinic`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': 'sultan123'
          },
          body: JSON.stringify({
            message: `🚨 حجز جديد من الموقع!\nالاسم: ${name}\nالرقم: ${phone}\nالتخصص: ${specialty}\nالتاريخ: ${dateStr}\nالوقت: ${selectedTime}`
          })
        });
      } catch (waErr) {
        console.error("WhatsApp notification failed:", waErr);
      }

      setConfirmed(true);
      toast.success("Appointment confirmed ✨");
      setTimeout(() => setConfirmed(false), 5000);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Booking failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="booking" className="relative py-24 lg:py-32">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-2xl mx-auto mb-16"
        >
          <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-2 text-sm font-medium mb-6">
            <CalendarIcon className="h-4 w-4 text-primary" />
            Smart Booking
          </div>
          <h2 className="font-display text-4xl md:text-5xl font-bold mb-4">
            Book your visit in <span className="text-gradient">60 seconds</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            Choose a time that works for you. Confirmation is instant.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-6 max-w-5xl mx-auto">
          {/* Calendar */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="glass rounded-3xl p-6 lg:p-8 shadow-soft"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-display font-semibold text-lg">{monthName}</h3>
              <div className="flex gap-1">
                <button onClick={() => changeMonth(-1)} className="h-9 w-9 rounded-lg hover:bg-secondary flex items-center justify-center transition-smooth">
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button onClick={() => changeMonth(1)} className="h-9 w-9 rounded-lg hover:bg-secondary flex items-center justify-center transition-smooth">
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 mb-2">
              {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
                <div key={i} className="text-center text-xs font-medium text-muted-foreground py-2">{d}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {cells.map((day, i) => {
                const isPast = day !== null && new Date(view.year, view.month, day) < new Date(today.getFullYear(), today.getMonth(), today.getDate());
                const isSelected = day === selectedDay;
                return (
                  <button
                    key={i}
                    disabled={day === null || isPast}
                    onClick={() => day && setSelectedDay(day)}
                    className={`aspect-square rounded-lg text-sm font-medium transition-smooth ${
                      day === null
                        ? "invisible"
                        : isPast
                        ? "text-muted-foreground/30 cursor-not-allowed"
                        : isSelected
                        ? "bg-gradient-primary text-primary-foreground shadow-glow scale-105"
                        : "hover:bg-secondary text-foreground"
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>

            <div className="mt-6 pt-6 border-t border-border">
              <div className="flex items-center gap-2 mb-3">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <p className="text-sm font-medium">Available time slots</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {TIMES.map((t) => (
                  <button
                    key={t}
                    onClick={() => setSelectedTime(t)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-smooth ${
                      selectedTime === t
                        ? "bg-gradient-primary text-primary-foreground shadow-glow"
                        : "glass hover:border-primary/40"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Form */}
          <motion.form
            onSubmit={handleConfirm}
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="glass rounded-3xl p-6 lg:p-8 shadow-soft space-y-5"
          >
            <h3 className="font-display font-semibold text-lg">Your details</h3>

            <div className="space-y-2">
              <label className="text-sm font-medium">Full name</label>
              <Input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Jane Doe" className="h-12 rounded-xl" />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Email</label>
                <Input required value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="jane@example.com" className="h-12 rounded-xl" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Phone</label>
                <Input required value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" placeholder="+20 1XX XXX XXXX" className="h-12 rounded-xl" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Specialty</label>
              <div className="flex flex-wrap gap-2">
                {SPECIALTIES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSpecialty(s)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-smooth ${
                      specialty === s
                        ? "bg-gradient-primary text-primary-foreground shadow-glow"
                        : "glass hover:border-primary/40"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-secondary/60 p-4">
              <p className="text-xs text-muted-foreground mb-1">Appointment summary</p>
              <p className="text-sm font-medium">
                {selectedDay ? `${monthName.split(" ")[0]} ${selectedDay}` : "Select a date"} ·{" "}
                {selectedTime || "Select time"} · {specialty}
              </p>
            </div>

            <Button data-action="book" type="submit" variant="hero" size="lg" className="w-full" disabled={!selectedDay || !selectedTime || submitting}>
              {submitting ? "Sending…" : "Confirm Appointment"}
            </Button>

            <AnimatePresence>
              {confirmed && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="flex items-center gap-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 p-4"
                >
                  <div className="h-10 w-10 rounded-full bg-emerald-500 flex items-center justify-center shrink-0">
                    <Check className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="font-semibold text-emerald-900 dark:text-emerald-100 text-sm">Appointment confirmed!</p>
                    <p className="text-xs text-emerald-700 dark:text-emerald-300">Check your email for details.</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.form>
        </div>
      </div>
    </section>
  );
};
