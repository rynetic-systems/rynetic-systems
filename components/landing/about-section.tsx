"use client";

import { useEffect, useRef, useState } from "react";

const coreValues = [
  {
    title: "Engineering First",
    description: "We write documented, typed, and fully tested code bases. No boilerplate solutions or quick hacks."
  },
  {
    title: "Performance First",
    description: "Zero layout shifts, sub-second page loads, and API responses under 50ms are standard across our systems."
  },
  {
    title: "Security First",
    description: "Zero-trust compliance setups protect databases, financial transactions, and patient records."
  },
  {
    title: "Scalability First",
    description: "Modular architectures built with distributed databases to handle scaling traffic spikes seamlessly."
  }
];

export function AboutSection() {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true);
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="about" ref={sectionRef} className="relative py-24 lg:py-32 border-t border-foreground/10">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-20 items-start">
          {/* Left Column: Heading */}
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-3 text-sm font-mono text-muted-foreground mb-6">
              <span className="w-8 h-px bg-foreground/30" />
              About Us
            </span>
            <h2
              className={`text-4xl lg:text-6xl font-display tracking-tight transition-all duration-700 ${
                isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              }`}
            >
              Engineering
              <br />
              the Future.
            </h2>
            <p className="text-xl text-muted-foreground leading-relaxed mt-6">
              Rynetic Systems was founded on a simple principle: software is digital infrastructure. We combine rigorous engineering methodologies with modern product design to build products that last.
            </p>
          </div>

          {/* Right Column: Mission / Vision & Core Values */}
          <div className="lg:col-span-7 space-y-12">
            <div className="grid md:grid-cols-2 gap-8">
              <div className="p-6 border border-foreground/10 bg-foreground/[0.01]">
                <h3 className="text-xs font-mono text-foreground/50 uppercase tracking-widest mb-3">Our Mission</h3>
                <p className="text-muted-foreground leading-relaxed">
                  To build custom software systems and AI integrations that are architecturally sound, secure, performant, and built to scale with zero downtime.
                </p>
              </div>
              <div className="p-6 border border-foreground/10 bg-foreground/[0.01]">
                <h3 className="text-xs font-mono text-foreground/50 uppercase tracking-widest mb-3">Our Vision</h3>
                <p className="text-muted-foreground leading-relaxed">
                  To be the engineering partner of choice for high-growth startups and enterprises building the next generation of digital products.
                </p>
              </div>
            </div>

            {/* Core Values List */}
            <div>
              <h3 className="text-xs font-mono text-foreground/50 uppercase tracking-widest mb-6">Core Values</h3>
              <div className="grid md:grid-cols-2 gap-x-8 gap-y-10">
                {coreValues.map((val) => (
                  <div key={val.title} className="group">
                    <h4 className="text-xl font-display mb-2 group-hover:translate-x-1 transition-transform duration-300">
                      {val.title}
                    </h4>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {val.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
