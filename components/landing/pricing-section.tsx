"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, Check } from "lucide-react";

const plans = [
  {
    name: "MVP Development",
    description: "For startups looking to deploy a fully functional product validation build.",
    price: { fixed: 15000 },
    features: [
      "Technical architecture design",
      "Secure core product buildout",
      "CI/CD automated release",
      "Standard cloud integrations",
      "30 days post-launch support",
    ],
    cta: "Build Your MVP",
    popular: false,
  },
  {
    name: "Growth Package",
    description: "For scaling platforms requiring dedicated teams and multi-region infrastructure.",
    price: { fixed: 35000 },
    features: [
      "Everything in MVP",
      "Dedicated engineers & designer",
      "Custom LLM integrations",
      "Multi-region infrastructure",
      "Autoscaling configuration",
      "90 days active maintenance",
    ],
    cta: "Accelerate Product Growth",
    popular: true,
  },
  {
    name: "Enterprise Solutions",
    description: "For large organizations with strict compliance standards and custom integrations.",
    price: { fixed: null },
    features: [
      "Custom microservices builds",
      "HIPAA / SOC 2 compliance scoping",
      "Dedicated on-call engineering",
      "System telemetry dashboard integration",
      "SLA uptime guarantees",
      "Ongoing support retainers",
    ],
    cta: "Contact Sales",
    popular: false,
  },
];

export function PricingSection() {
  return (
    <section id="pricing" className="relative py-32 lg:py-40 border-t border-foreground/10">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        {/* Header */}
        <div className="max-w-3xl mb-20">
          <span className="font-mono text-xs tracking-widest text-muted-foreground uppercase block mb-6">
            Pricing & Scoping
          </span>
          <h2 className="font-display text-5xl md:text-6xl lg:text-7xl tracking-tight text-foreground mb-6">
            Transparent Project
            <br />
            <span className="text-stroke">Scoping Tiers</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-xl">
            From MVP builds to dedicated engineering squads and custom enterprise integrations. Select a package to start or book a Discovery Call.
          </p>
        </div>

        {/* Discovery Call Ribbon */}
        <div className="mb-16 p-6 border border-foreground/10 bg-foreground/[0.01] flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <div className="text-lg font-medium">Free Discovery Consultation</div>
            <p className="text-sm text-muted-foreground">Scoping your software requirements, tech stack analysis, and system architecture blueprints.</p>
          </div>
          <Button asChild size="sm" className="bg-foreground text-background hover:bg-foreground/90 rounded-full shrink-0">
            <a href="#contact">Book Free Discovery Call</a>
          </Button>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-px bg-foreground/10">
          {plans.map((plan, idx) => (
            <div
              key={plan.name}
              className={`relative p-8 lg:p-12 bg-background ${
                plan.popular ? "md:-my-4 md:py-12 lg:py-16 border-2 border-foreground z-10" : ""
              }`}
            >
              {plan.popular && (
                <span className="absolute -top-3 left-8 px-3 py-1 bg-foreground text-primary-foreground text-xs font-mono uppercase tracking-widest">
                  Most Popular
                </span>
              )}

              {/* Plan Header */}
              <div className="mb-8">
                <span className="font-mono text-xs text-muted-foreground">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <h3 className="font-display text-3xl text-foreground mt-2">{plan.name}</h3>
                <p className="text-sm text-muted-foreground mt-2">{plan.description}</p>
              </div>

              {/* Price */}
              <div className="mb-8 pb-8 border-b border-foreground/10">
                {plan.price.fixed !== null ? (
                  <div className="flex items-baseline gap-2">
                    <span className="font-display text-5xl lg:text-6xl text-foreground">
                      ₹{plan.price.fixed.toLocaleString("en-IN")}
                    </span>
                    <span className="text-muted-foreground">/fixed scope</span>
                  </div>
                ) : (
                  <span className="font-display text-4xl text-foreground">Custom Retainer</span>
                )}
              </div>

              {/* Features */}
              <ul className="space-y-4 mb-10">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    <Check className="w-4 h-4 text-foreground mt-0.5 shrink-0" />
                    <span className="text-sm text-muted-foreground">{feature}</span>
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <Button
                asChild
                className={`w-full py-4 flex items-center justify-center gap-2 text-sm font-medium transition-all group rounded-full ${
                  plan.popular
                    ? "bg-foreground text-background hover:bg-foreground/90"
                    : "border border-foreground/20 text-foreground hover:border-foreground hover:bg-foreground/5 bg-transparent"
                }`}
              >
                <a href="#contact">
                  {plan.cta}
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </a>
              </Button>
            </div>
          ))}
        </div>

        {/* Bottom Note */}
        <p className="mt-12 text-center text-sm text-muted-foreground">
          Looking for a Custom Quote? All project plans include secure repository setups and developer handover documentation.{" "}
          <a href="#contact" className="underline underline-offset-4 hover:text-foreground transition-colors">
            Get custom scope estimate
          </a>
        </p>
      </div>
    </section>
  );
}
