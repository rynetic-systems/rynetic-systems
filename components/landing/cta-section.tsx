"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, Mail, Phone, MapPin, Check } from "lucide-react";
import { AnimatedTetrahedron } from "./animated-tetrahedron";

export function CtaSection() {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [formState, setFormState] = useState({ name: "", email: "", message: "" });
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true);
      },
      { threshold: 0.2 }
    );

    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePosition({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name || !formState.email) return;
    setIsSubmitted(true);
    setTimeout(() => {
      setFormState({ name: "", email: "", message: "" });
    }, 3000);
  };

  return (
    <section id="contact" ref={sectionRef} className="relative py-24 lg:py-32 overflow-hidden border-t border-foreground/10">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
        <div
          className={`relative border border-foreground transition-all duration-1000 bg-background ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
          onMouseMove={handleMouseMove}
        >
          {/* Spotlight effect */}
          <div 
            className="absolute inset-0 opacity-10 pointer-events-none transition-opacity duration-300"
            style={{
              background: `radial-gradient(600px circle at ${mousePosition.x}% ${mousePosition.y}%, rgba(0,0,0,0.15), transparent 40%)`
            }}
          />
          
          <div className="relative z-10 px-8 lg:px-16 py-16 lg:py-24">
            <div className="flex flex-col lg:flex-row items-start justify-between gap-12">
              {/* Left content & Form */}
              <div className="flex-1 w-full space-y-8">
                <div>
                  <h2 className="text-4xl lg:text-6xl font-display tracking-tight mb-4 leading-[0.95]">
                    Start Your Project.
                  </h2>
                  <p className="text-lg text-muted-foreground leading-relaxed max-w-xl">
                    Partner with Rynetic Systems to build high-performance software and AI-native applications. Let&apos;s scale your operations.
                  </p>
                </div>

                {/* Contact details grid */}
                <div className="grid sm:grid-cols-3 gap-6 py-6 border-y border-foreground/10 text-sm">
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <Mail className="w-4 h-4 text-foreground" />
                    <span>arewealilcompany@gmail.com</span>
                  </div>
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <Phone className="w-4 h-4 text-foreground" />
                    <span>+91 7219399721</span>
                  </div>
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <MapPin className="w-4 h-4 text-foreground" />
                    <span>Nagpur, Maharashtra</span>
                  </div>
                </div>

                {/* Form */}
                {isSubmitted ? (
                  <div className="p-8 border border-foreground/20 bg-foreground/[0.01] flex items-start gap-4">
                    <Check className="w-6 h-6 text-green-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-lg font-medium">System status: Message logged</div>
                      <p className="text-sm text-muted-foreground mt-1">Our principal software architect will review your requirements and respond in under 24 hours.</p>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4 max-w-xl">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label htmlFor="form-name" className="text-xs font-mono text-muted-foreground uppercase">Your Name</label>
                        <input
                          id="form-name"
                          type="text"
                          required
                          value={formState.name}
                          onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                          placeholder="Enter your name"
                          className="w-full bg-transparent border border-foreground/10 px-4 py-3 text-sm focus:border-foreground outline-none transition-colors"
                        />
                      </div>
                      <div className="space-y-1">
                        <label htmlFor="form-email" className="text-xs font-mono text-muted-foreground uppercase">Email Address</label>
                        <input
                          id="form-email"
                          type="email"
                          required
                          value={formState.email}
                          onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                          placeholder="name@company.com"
                          className="w-full bg-transparent border border-foreground/10 px-4 py-3 text-sm focus:border-foreground outline-none transition-colors"
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="form-message" className="text-xs font-mono text-muted-foreground uppercase">Project Requirements / Scope</label>
                      <textarea
                        id="form-message"
                        rows={4}
                        required
                        value={formState.message}
                        onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                        placeholder="Detail your system metrics, timeline, and feature requirements..."
                        className="w-full bg-transparent border border-foreground/10 px-4 py-3 text-sm focus:border-foreground outline-none transition-colors resize-none"
                      />
                    </div>

                    <div className="flex flex-col sm:flex-row items-center gap-4 pt-2">
                      <Button
                        type="submit"
                        size="lg"
                        className="w-full sm:w-auto bg-foreground hover:bg-foreground/90 text-background px-8 h-14 text-base rounded-full group"
                      >
                        Book a Discovery Call
                        <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
                      </Button>
                      
                      {/* <div className="flex gap-4 text-xs font-mono text-muted-foreground">
                        <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="hover:text-foreground">LinkedIn</a>
                        <span>/</span>
                        <a href="https://github.com" target="_blank" rel="noreferrer" className="hover:text-foreground">GitHub</a>
                        <span>/</span>
                        <a href="https://instagram.com" target="_blank" rel="noreferrer" className="hover:text-foreground">Instagram</a>
                      </div> */}
                    </div>
                  </form>
                )}
              </div>

              {/* Right animation */}
              <div className="hidden lg:flex items-center justify-center w-[500px] h-[500px] -mr-16 shrink-0 sticky top-16">
                <AnimatedTetrahedron />
              </div>
            </div>
          </div>

          {/* Decorative corner */}
          <div className="absolute top-0 right-0 w-32 h-32 border-b border-l border-foreground/10" />
          <div className="absolute bottom-0 left-0 w-32 h-32 border-t border-r border-foreground/10" />
        </div>
      </div>
    </section>
  );
}
