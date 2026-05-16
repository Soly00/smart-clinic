import { useEffect, useState } from "react";
import { Activity } from "lucide-react";

export const Loader = () => {
  const [show, setShow] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setShow(false), 800);
    return () => clearTimeout(t);
  }, []);
  if (!show) return null;
  return (
    <div className={`fixed inset-0 z-[100] bg-background flex items-center justify-center transition-opacity duration-500 ${show ? "opacity-100" : "opacity-0 pointer-events-none"}`}>
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-glow blur-3xl scale-150" />
        <div className="relative h-16 w-16 rounded-2xl bg-gradient-primary shadow-glow flex items-center justify-center animate-glow-pulse">
          <Activity className="h-8 w-8 text-primary-foreground" strokeWidth={2.5} />
        </div>
      </div>
    </div>
  );
};
