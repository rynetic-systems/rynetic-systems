"use client";

import { useEffect, useRef, useState } from "react";
import { Building2, HeartPulse, Truck, ShoppingBag, Factory, Rocket } from "lucide-react";

const industries = [
  {
    code: "FIN",
    name: "Finance & Fintech",
    description:
      "Scalable transaction ledgers, automated reconciliation engines, and secure trading data pipelines with sub-50ms execution.",
    focus: "High-Throughput Ledgers",
    icon: Building2,
  },
  {
    code: "HLT",
    name: "Healthcare & Healthtech",
    description:
      "HIPAA-compliant clinical dashboards, diagnostic AI model integrations, and encrypted patient data workflows.",
    focus: "Compliant Clinical AI",
    icon: HeartPulse,
  },
  {
    code: "LOG",
    name: "Logistics & Supply Chain",
    description:
      "Live fleet and shipment telemetry trackers, route optimization engines, and automated warehouse scheduling tools.",
    focus: "Real-Time Telemetry",
    icon: Truck,
  },
  {
    code: "RET",
    name: "Retail & E-Commerce",
    description:
      "High-performance storefronts, headless commerce platforms, and custom UPI/payment gateway API integrations.",
    focus: "Omnichannel Commerce",
    icon: ShoppingBag,
  },
  {
    code: "MFG",
    name: "Manufacturing & ERP",
    description:
      "Custom enterprise resource planning (ERP) systems, plant floor IoT telemetry, and predictive maintenance dashboards.",
    focus: "Industrial Operations",
    icon: Factory,
  },
  {
    code: "STR",
    name: "Venture-Backed Startups",
    description:
      "Rapid product validation builds, clean modular codebases, and scalable MVPs engineered to pass technical due diligence.",
    focus: "0-to-1 Product Builds",
    icon: Rocket,
  },
];

export function IndustriesSection() {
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
    <section id="industries" ref={sectionRef} className="relative py-24 lg:py-32 border-t border-foreground/10">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
        <div
          className={`max-w-3xl mb-16 lg:mb-20 transition-all duration-700 ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <span className="inline-flex items-center gap-3 text-sm font-mono text-muted-foreground mb-6">
            <span className="w-8 h-px bg-foreground/30" />
            Industries
          </span>
          <h2 className="text-4xl lg:text-6xl font-display tracking-tight mb-6 leading-[1.02]">
            Domain-specific systems
            <br />
            across critical sectors.
          </h2>
          <p className="text-xl text-muted-foreground leading-relaxed">
            We build custom digital products and AI infrastructure tailored to the regulatory and performance demands of each industry.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-px bg-foreground/10 border border-foreground/10">
          {industries.map((industry, idx) => {
            const Icon = industry.icon;
            return (
              <div
                key={industry.code}
                className={`bg-background p-8 lg:p-10 flex flex-col justify-between transition-all duration-700 hover:bg-foreground/[0.015] ${
                  isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
                }`}
                style={{ transitionDelay: `${idx * 60}ms` }}
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="font-mono text-xs tracking-widest text-muted-foreground">
                      SECTOR // {industry.code}
                    </span>
                    <Icon className="w-5 h-5 text-foreground/70" />
                  </div>
                  <h3 className="text-2xl font-display tracking-tight mb-3">
                    {industry.name}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-8">
                    {industry.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-foreground/10 flex items-center justify-between text-xs font-mono text-muted-foreground">
                  <span>{industry.focus}</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-foreground/40" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
