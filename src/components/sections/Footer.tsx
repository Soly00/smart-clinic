import { Activity, Mail, MapPin, Phone, Facebook, Twitter, Instagram, Linkedin } from "lucide-react";

export const Footer = () => {
  return (
    <footer id="contact" className="relative pt-20 pb-10 mt-10">
      <div className="container">
        <div className="glass rounded-3xl p-8 lg:p-12 shadow-soft">
          <div className="grid lg:grid-cols-4 gap-10">
            <div className="lg:col-span-1">
              <a href="#home" className="flex items-center gap-2 font-display font-bold text-xl mb-4">
                <span className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-soft overflow-hidden">
                  <img src="/logo.png" alt="smart-clinic logo" className="h-full w-full object-cover" />
                </span>
                Smart<span className="text-gradient">-Clinic</span>
              </a>
              <p className="text-sm text-muted-foreground leading-relaxed mb-5">
                The future of healthcare — intelligent, instant, and deeply human.
              </p>
              <div className="flex gap-3">
                {[Facebook, Twitter, Instagram, Linkedin].map((Icon, i) => (
                  <a
                    key={i}
                    href="#"
                    aria-label="Social link"
                    className="h-9 w-9 rounded-lg glass flex items-center justify-center hover:shadow-glow hover:scale-110 transition-smooth"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-display font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-3 text-sm text-muted-foreground">
                <li><a href="#services" className="hover:text-primary transition-smooth">Services</a></li>
                <li><a href="#doctors" className="hover:text-primary transition-smooth">Doctors</a></li>
                <li><a href="#booking" className="hover:text-primary transition-smooth">Book Appointment</a></li>
                <li><a href="#ai" className="hover:text-primary transition-smooth">AI Assistant</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-display font-semibold mb-4">Get in touch</h4>
              <ul className="space-y-3 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 mt-0.5 text-primary shrink-0" />
                  <span>120 Innovation Drive,<br />San Francisco, CA 94105</span>
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-primary" /> +1 (555) 010-2025
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-primary" /> hello@nexahealth.ai
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-display font-semibold mb-4">Find us</h4>
              <div className="rounded-2xl overflow-hidden h-40 border border-border">
                <iframe
                  title="Clinic location"
                  src="https://www.openstreetmap.org/export/embed.html?bbox=-122.405%2C37.785%2C-122.385%2C37.795&layer=mapnik"
                  className="w-full h-full grayscale-[30%] hover:grayscale-0 transition-smooth"
                  loading="lazy"
                />
              </div>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
            <p>© {new Date().getFullYear()} smart-clinic. All rights reserved.</p>
            <div className="flex gap-5">
              <a href="#" className="hover:text-primary transition-smooth">Privacy</a>
              <a href="#" className="hover:text-primary transition-smooth">Terms</a>
              <a href="#" className="hover:text-primary transition-smooth">HIPAA</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
