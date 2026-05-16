import { useEffect, useState } from "react";
import { Activity, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";

const links = [
  { href: "#home", label: "Home" },
  { href: "#ai", label: "AI Assistant" },
  { href: "#services", label: "Services" },
  { href: "#doctors", label: "Doctors" },
  { href: "#booking", label: "Booking" },
  { href: "#contact", label: "Contact" },
];

export const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-smooth ${
        scrolled ? "py-3" : "py-5"
      }`}
    >
      <div className="container">
        <nav
          className={`flex items-center justify-between rounded-2xl px-5 py-3 transition-smooth ${
            scrolled ? "glass shadow-soft" : ""
          }`}
        >
          <a href="#home" className="flex items-center gap-2 font-display font-bold text-lg">
            <span className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-soft overflow-hidden">
              <img src="/logo.png" alt="smart-clinic logo" className="h-full w-full object-cover" />
              <span className="absolute inset-0 rounded-xl bg-accent/20 blur-xl animate-glow-pulse -z-10" />
            </span>
            Smart<span className="text-gradient">-Clinic</span>
          </a>

          <ul className="hidden lg:flex items-center gap-8">
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className="text-sm font-medium text-muted-foreground hover:text-primary transition-smooth relative group"
                >
                  {l.label}
                  <span className="absolute -bottom-1 left-0 h-0.5 w-0 bg-gradient-primary group-hover:w-full transition-smooth" />
                </a>
              </li>
            ))}
          </ul>

          <div className="hidden lg:flex items-center gap-3">
            <ThemeToggle />
            <Button variant="hero" size="sm" asChild>
              <a href="#booking">Book Now</a>
            </Button>
          </div>

          <div className="lg:hidden flex items-center gap-2">
            <ThemeToggle />
            <button
              className="p-2 rounded-lg glass hover:shadow-glow transition-smooth"
              onClick={() => setOpen(!open)}
              aria-label="Menu"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>

        {open && (
          <div className="lg:hidden mt-2 glass rounded-2xl p-6 animate-fade-in">
            <ul className="flex flex-col gap-4">
              {links.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="block py-2 text-base font-medium hover:text-primary"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
              <Button variant="hero" asChild className="mt-2">
                <a href="#booking" onClick={() => setOpen(false)}>Book Appointment</a>
              </Button>
            </ul>
          </div>
        )}
      </div>
    </header>
  );
};
