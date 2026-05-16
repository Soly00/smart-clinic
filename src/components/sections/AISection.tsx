import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Bot, Sparkles, Clock, Brain, Send, User } from "lucide-react";
import aiBg from "@/assets/ai-bg.jpg";

const conversation = [
  { role: "user", text: "I've had a persistent headache for 3 days." },
  { role: "bot", text: "I'm sorry to hear that. Can you describe the pain — is it throbbing, sharp, or a dull pressure?" },
  { role: "user", text: "Throbbing, mostly behind my eyes." },
  { role: "bot", text: "That could indicate tension or migraine. I recommend booking with Dr. Chen (Neurology). Shall I schedule today at 4 PM?" },
];

export const AISection = () => {
  const [visible, setVisible] = useState(0);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    if (visible >= conversation.length) {
      const reset = setTimeout(() => setVisible(0), 4000);
      return () => clearTimeout(reset);
    }
    setTyping(true);
    const t = setTimeout(() => {
      setTyping(false);
      setVisible((v) => v + 1);
    }, 1400);
    return () => clearTimeout(t);
  }, [visible]);

  const features = [
    { icon: Clock, title: "Instant Replies", desc: "Sub-second responses, always." },
    { icon: Sparkles, title: "24/7 Support", desc: "Care that never sleeps." },
    { icon: Brain, title: "Smart Diagnosis", desc: "Trained on millions of cases." },
  ];

  return (
    <section id="ai" className="relative py-24 lg:py-32 overflow-hidden">
      <div
        className="absolute inset-0 opacity-[0.06] bg-cover bg-center pointer-events-none"
        style={{ backgroundImage: `url(${aiBg})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background pointer-events-none" />

      <div className="container relative">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left: copy + features */}
          <div className="space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-2 text-sm font-medium mb-6">
                <Bot className="h-4 w-4 text-accent" />
                AI Medical Assistant
              </div>
              <h2 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
                Meet your <span className="text-gradient">always-on</span> health companion
              </h2>
              <p className="mt-6 text-lg text-muted-foreground leading-relaxed">
                Trained on millions of medical cases, our AI listens, asks the right questions, and connects you with the right specialist — in seconds.
              </p>
            </motion.div>

            <div className="grid sm:grid-cols-3 gap-4">
              {features.map((f, i) => (
                <motion.div
                  key={f.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  className="glass rounded-2xl p-5 hover:shadow-glow transition-smooth group"
                >
                  <div className="h-10 w-10 rounded-xl bg-gradient-primary flex items-center justify-center mb-3 group-hover:scale-110 transition-bounce">
                    <f.icon className="h-5 w-5 text-primary-foreground" />
                  </div>
                  <h3 className="font-semibold text-sm">{f.title}</h3>
                  <p className="text-xs text-muted-foreground mt-1">{f.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Right: chatbot mockup */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="relative"
          >
            <div className="absolute -inset-4 bg-gradient-glow blur-2xl opacity-60" />
            <div className="relative glass rounded-3xl p-6 shadow-glow">
              <div className="flex items-center justify-between pb-4 border-b border-border">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="h-10 w-10 rounded-xl bg-gradient-primary flex items-center justify-center">
                      <Bot className="h-5 w-5 text-primary-foreground" />
                    </div>
                    <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 bg-emerald-400 rounded-full ring-2 ring-card animate-glow-pulse" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">smart-clinic</p>
                    <p className="text-xs text-muted-foreground">Online · Responds instantly</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <span className="h-2 w-2 rounded-full bg-destructive/40" />
                  <span className="h-2 w-2 rounded-full bg-yellow-400/40" />
                  <span className="h-2 w-2 rounded-full bg-emerald-400/40" />
                </div>
              </div>

              <div className="h-[340px] py-4 space-y-3 overflow-hidden">
                {conversation.slice(0, visible).map((msg, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    className={`flex gap-2 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    {msg.role === "bot" && (
                      <div className="h-8 w-8 shrink-0 rounded-lg bg-gradient-primary flex items-center justify-center">
                        <Bot className="h-4 w-4 text-primary-foreground" />
                      </div>
                    )}
                    <div
                      className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${
                        msg.role === "user"
                          ? "bg-gradient-primary text-primary-foreground rounded-tr-sm"
                          : "bg-secondary text-foreground rounded-tl-sm"
                      }`}
                    >
                      {msg.text}
                    </div>
                    {msg.role === "user" && (
                      <div className="h-8 w-8 shrink-0 rounded-lg bg-secondary flex items-center justify-center">
                        <User className="h-4 w-4" />
                      </div>
                    )}
                  </motion.div>
                ))}
                {typing && visible < conversation.length && (
                  <div className="flex gap-2">
                    <div className="h-8 w-8 shrink-0 rounded-lg bg-gradient-primary flex items-center justify-center">
                      <Bot className="h-4 w-4 text-primary-foreground" />
                    </div>
                    <div className="bg-secondary rounded-2xl rounded-tl-sm px-4 py-3 flex gap-1">
                      <span className="h-1.5 w-1.5 bg-muted-foreground rounded-full animate-blink" />
                      <span className="h-1.5 w-1.5 bg-muted-foreground rounded-full animate-blink" style={{ animationDelay: "0.2s" }} />
                      <span className="h-1.5 w-1.5 bg-muted-foreground rounded-full animate-blink" style={{ animationDelay: "0.4s" }} />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 glass rounded-xl p-2 border border-border">
                <input
                  className="flex-1 bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground"
                  placeholder="Describe your symptoms..."
                  disabled
                />
                <button className="h-9 w-9 rounded-lg bg-gradient-primary flex items-center justify-center shadow-glow">
                  <Send className="h-4 w-4 text-primary-foreground" />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
