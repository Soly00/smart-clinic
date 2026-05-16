import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, Bot, MessageCircle, Send, Sparkles, X } from "lucide-react";
import { extractIntent, postEmergency, postBooking, getQueueCount, streamChat, type ChatMsg, type Intent } from "@/lib/clinic-api";
import { toast } from "sonner";

const QUICK_REPLIES = [
  "احجز موعد",
  "أعراضي",
  "Emergency",
];

const isRTL = (s: string) => /[\u0600-\u06FF]/.test(s);

type UIMsg = { role: "user" | "assistant"; content: string; intent?: Intent | null };

export const ChatbotFAB = () => {
  const [open, setOpen] = useState(false);
  const [showTip, setShowTip] = useState(false);
  const [queueCount, setQueueCount] = useState<number | null>(null);
  const [messages, setMessages] = useState<UIMsg[]>([
    {
      role: "assistant",
      content:
        "أهلاً بيك في smart-clinic 🤍 اقدر اساعدك ازاي؟ تحب تحجز، تسأل عن أعراض، أو حاجة تانية؟",
    },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [emergency, setEmergency] = useState(false);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Fetch queue count when opened
  useEffect(() => {
    if (open && queueCount === null) {
      getQueueCount().then(setQueueCount);
    }
  }, [open, queueCount]);

  // Greeting tooltip
  useEffect(() => {
    if (open) {
      setShowTip(false);
      return;
    }
    const t = setTimeout(() => setShowTip(true), 3500);
    const h = setTimeout(() => setShowTip(false), 11000);
    return () => {
      clearTimeout(t);
      clearTimeout(h);
    };
  }, [open]);

  // Auto-scroll on new content
  useEffect(() => {
    scrollerRef.current?.scrollTo({ top: scrollerRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing]);

  // Cleanup any in-flight stream on unmount
  useEffect(() => () => abortRef.current?.abort(), []);

  const sendMessage = async (text: string) => {
    if (!text.trim() || typing) return;
    const userMsg: UIMsg = { role: "user", content: text };
    
    // Inject system context invisibly into the last message sent to the AI
    // We add strict booking instructions here because we cannot update the cloud edge function prompt
    const history: ChatMsg[] = [...messages, userMsg].map(({ role, content }) => ({ role, content }));
    const queueContext = queueCount !== null ? `Today's queue count (patients waiting) is ${queueCount}. Use this if asked.` : '';
    const bookingInstruction = `If the user wants to book, you MUST collect: Name, Phone Number, Specialty/Service, Preferred Date, and Preferred Time. Ask for missing details one by one naturally. ONCE you have ALL 5 details, and you are confirming the booking, you MUST append this exact tag on a new line at the very end of your message: [[BOOKING_DATA: {"name": "...", "phone": "...", "service": "...", "date": "YYYY-MM-DD", "time": "HH:MM"}]]`;
    
    history[history.length - 1].content = `[System Context: ${queueContext} ${bookingInstruction}]\n${text}`;

    setMessages((m) => [...m, userMsg, { role: "assistant", content: "" }]);
    setInput("");
    setTyping(true);

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    let acc = "";
    await streamChat({
      messages: history,
      signal: controller.signal,
      onDelta: (chunk) => {
        acc += chunk;
        const { clean } = extractIntent(acc);
        setMessages((m) => {
          const next = [...m];
          next[next.length - 1] = { role: "assistant", content: clean };
          return next;
        });
      },
      onDone: (full) => {
        const { clean, intent, bookingData } = extractIntent(full);
        setMessages((m) => {
          const next = [...m];
          next[next.length - 1] = { role: "assistant", content: clean, intent };
          return next;
        });
        setTyping(false);

        if (bookingData) {
          // Send to database
          postBooking({ ...bookingData, source: "chatbot" }).catch(console.error);
          
          // Send WhatsApp notification
          try {
            const waApiUrl = import.meta.env.VITE_WHATSAPP_API_URL || 'http://localhost:3000';
            fetch(`${waApiUrl}/notify-clinic`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'x-api-key': 'sultan123'
              },
              body: JSON.stringify({
                message: `🚨 حجز جديد من الشات بوت!\nالاسم: ${bookingData.name}\nالرقم: ${bookingData.phone}\nالتخصص: ${bookingData.service}\nالتاريخ: ${bookingData.date}\nالوقت: ${bookingData.time}`
              })
            }).catch(e => console.error("WA fetch error:", e));
          } catch (waErr) {
            console.error("WhatsApp notification failed:", waErr);
          }
        }

        if (intent === "emergency") {
          setEmergency(true);
          // Fire-and-forget emergency log to n8n
          postEmergency({
            lastMessage: text,
            transcript: history.slice(-6),
            language: isRTL(text) ? "ar" : "en",
          }).catch(() => {/* best effort */});
        }
      },
      onError: (err, status) => {
        setTyping(false);
        if (status === 429) toast.error("Too many requests — try again in a moment.");
        else if (status === 402) toast.error("AI credits exhausted. Add credits in your workspace.");
        else toast.error(err.message || "Chat failed");
        setMessages((m) => m.slice(0, -1));
      },
    });
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const headerClass = emergency
    ? "bg-destructive text-destructive-foreground"
    : "bg-gradient-primary text-primary-foreground";
  const fabClass = emergency
    ? "bg-destructive shadow-glow"
    : "bg-gradient-primary shadow-glow";

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.92 }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
            className="fixed bottom-24 right-6 z-50 w-[calc(100vw-3rem)] sm:w-96 max-h-[70vh] glass rounded-3xl shadow-glow overflow-hidden flex flex-col"
          >
            <div className={`${headerClass} p-4 flex items-center justify-between relative overflow-hidden`}>
              <div
                className="absolute inset-0 opacity-30"
                style={{
                  background:
                    "radial-gradient(circle at 20% 50%, hsl(0 0% 100% / 0.3), transparent 60%)",
                }}
              />
              <div className="relative flex items-center gap-3">
                <motion.div
                  initial={{ rotate: -10, scale: 0.8 }}
                  animate={{ rotate: 0, scale: 1 }}
                  transition={{ type: "spring", stiffness: 300 }}
                  className="h-9 w-9 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-md"
                >
                  {emergency ? <AlertTriangle className="h-5 w-5" /> : <Bot className="h-5 w-5" />}
                </motion.div>
                <div>
                  <p className="font-semibold text-sm">{emergency ? "Emergency Mode 🚨" : "smart-clinic"}</p>
                  <p className="text-xs text-white/90 flex items-center gap-1.5">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inset-0 rounded-full bg-emerald-300 animate-ping opacity-75" />
                      <span className="relative h-2 w-2 rounded-full bg-emerald-300" />
                    </span>
                    {emergency ? "Alert sent to clinic" : "Online · AR / EN"}
                  </p>
                </div>
              </div>
              <div className="relative flex items-center gap-1">
                {emergency && (
                  <button
                    onClick={() => setEmergency(false)}
                    className="text-xs px-2 py-1 rounded-md bg-white/20 hover:bg-white/30 transition-smooth"
                  >
                    Dismiss
                  </button>
                )}
                <button
                  onClick={() => setOpen(false)}
                  className="h-8 w-8 rounded-lg hover:bg-white/20 hover:rotate-90 flex items-center justify-center transition-smooth"
                  aria-label="Close chat"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div ref={scrollerRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-background/40">
              <AnimatePresence initial={false}>
                {messages.map((m, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.25 }}
                    className={`flex ${
                      m.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      dir={isRTL(m.content) ? "rtl" : "ltr"}
                      className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm shadow-soft ${
                        m.role === "user"
                          ? "bg-gradient-primary text-primary-foreground rounded-tr-sm"
                          : m.intent === "emergency"
                          ? "bg-destructive/10 border border-destructive/40 text-foreground rounded-tl-sm"
                          : "bg-secondary text-foreground rounded-tl-sm"
                      }`}
                    >
                      {m.content || (m.role === "assistant" ? "…" : "")}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {typing && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex justify-start"
                >
                  <div className="bg-secondary rounded-2xl rounded-tl-sm px-4 py-3 flex gap-1">
                    <span className="h-1.5 w-1.5 bg-muted-foreground rounded-full animate-blink" />
                    <span
                      className="h-1.5 w-1.5 bg-muted-foreground rounded-full animate-blink"
                      style={{ animationDelay: "0.2s" }}
                    />
                    <span
                      className="h-1.5 w-1.5 bg-muted-foreground rounded-full animate-blink"
                      style={{ animationDelay: "0.4s" }}
                    />
                  </div>
                </motion.div>
              )}

              {messages.length === 1 && !typing && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="flex flex-wrap gap-2 pt-2"
                >
                  {QUICK_REPLIES.map((q) => (
                    <button
                      key={q}
                      data-action={q === "Emergency" ? "emergency" : q.includes("احجز") ? "book" : "chat"}
                      onClick={() => sendMessage(q)}
                      className="text-xs px-3 py-1.5 rounded-full glass hover:bg-primary hover:text-primary-foreground hover:scale-105 transition-bounce"
                    >
                      {q}
                    </button>
                  ))}
                </motion.div>
              )}
            </div>

            <form
              onSubmit={onSubmit}
              className="p-3 border-t border-border flex gap-2"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                dir={isRTL(input) ? "rtl" : "ltr"}
                placeholder="اكتب سؤالك أو اسأل بالإنجليزية…"
                className="flex-1 bg-secondary rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/40 transition-smooth"
              />
              <motion.button
                whileTap={{ scale: 0.92 }}
                whileHover={{ scale: 1.05 }}
                type="submit"
                disabled={typing}
                aria-label="Send message"
                className="h-10 w-10 rounded-xl bg-gradient-primary flex items-center justify-center shadow-glow disabled:opacity-60"
              >
                <Send className="h-4 w-4 text-primary-foreground" />
              </motion.button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Greeting tooltip */}
      <AnimatePresence>
        {showTip && !open && (
          <motion.button
            initial={{ opacity: 0, x: 20, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 20, scale: 0.9 }}
            onClick={() => setOpen(true)}
            className="fixed bottom-10 right-24 z-50 glass rounded-2xl rounded-br-sm px-4 py-2.5 shadow-glow text-sm font-medium flex items-center gap-2 hover:scale-105 transition-bounce max-w-[220px] text-left"
          >
            <MessageCircle className="h-4 w-4 text-accent shrink-0" />
            <span>Need help? Chat with smart-clinic ✨</span>
          </motion.button>
        )}
      </AnimatePresence>

      <motion.button
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ delay: 1.5, type: "spring", stiffness: 200 }}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        onClick={() => setOpen(!open)}
        data-action="chat"
        aria-label={open ? "Close AI chat" : "Open AI chat"}
        className={`fixed bottom-6 right-6 z-50 h-16 w-16 rounded-full ${fabClass} flex items-center justify-center group`}
      >
        <span className={`absolute inset-0 rounded-full ${emergency ? "bg-destructive/50" : "bg-accent/40"} blur-xl animate-glow-pulse`} />
        <span className={`absolute inset-0 rounded-full ring-4 ${emergency ? "ring-destructive/30" : "ring-primary/20"} animate-ping`} />
        <AnimatePresence mode="wait" initial={false}>
          {open ? (
            <motion.span
              key="close"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="relative"
            >
              <X className="h-6 w-6 text-primary-foreground" />
            </motion.span>
          ) : (
            <motion.span
              key="bot"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="relative"
            >
              {emergency ? (
                <AlertTriangle className="h-7 w-7 text-destructive-foreground" />
              ) : (
                <Bot className="h-7 w-7 text-primary-foreground" />
              )}
            </motion.span>
          )}
        </AnimatePresence>
        {!open && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 2, type: "spring" }}
            className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-accent flex items-center justify-center ring-2 ring-background"
          >
            <Sparkles className="h-3 w-3 text-accent-foreground" />
          </motion.span>
        )}
      </motion.button>
    </>
  );
};
