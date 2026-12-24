"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Cpu, Layers, Workflow, ShieldCheck } from "lucide-react";

const solutions = [
  {
    number: "01",
    tag: "AI & AUTOMATION",
    title: "Enterprise AI Systems",
    description:
      "Production LLM pipelines, retrieval-augmented generation (RAG), and autonomous workflow agents engineered with strict guardrails and low-latency inference.",
    deliverables: ["Custom RAG & Vector Search", "Multi-Agent Orchestration", "Fine-Tuned Domain Models"],
    icon: Cpu,
  },
  {
    number: "02",
    tag: "CORE PLATFORMS",
    title: "Scalable SaaS & ERPs",
    description:
      "Multi-tenant B2B platforms, internal operational ERPs, and high-throughput financial ledgers built for reliability under heavy concurrent load.",
    deliverables: ["Multi-Tenant Architecture", "Role-Based Access Control", "Real-Time Telemetry"],
    icon: Layers,
  },
  {
    number: "03",
    tag: "MODERNIZATION",
    title: "Legacy System Migration",
    description:
      "Incremental decoupling of monolithic codebases into clean, observable microservices and cloud-native APIs without disrupting live operations.",
    deliverables: ["Zero-Downtime Cutovers", "API Gateway & gRPC", "Automated Test Suites"],
    icon: Workflow,
  },
  {
    number: "04",
    tag: "INFRASTRUCTURE",
    title: "Zero-Trust Cloud & DevOps",
    description:
      "Hardened Kubernetes clusters, infrastructure-as-code, and CI/CD release pipelines designed for compliance, observability, and predictable scaling.",
    deliverables: ["Terraform & Kubernetes", "SOC 2 / HIPAA Readiness", "Automated Failover"],
    icon: ShieldCheck,
  },
];

export function SolutionsSection() {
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
    <section id="solutions" ref={sectionRef} className="relative py-24 lg:py-32 border-t border-foreground/10">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
        <div
          className={`flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-16 lg:mb-20 transition-all duration-700 ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-3 text-sm font-mono text-muted-foreground mb-6">
              <span className="w-8 h-px bg-foreground/30" />
              Solutions
            </span>
            <h2 className="text-4xl lg:text-6xl font-display tracking-tight leading-[1.02]">
              Engineered outcomes,
              <br />
              not generic templates.
            </h2>
          </div>
          <p className="text-lg text-muted-foreground max-w-md leading-relaxed">
            Purpose-built software architectures tailored to complex operational, AI, and compliance requirements.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-px bg-foreground/10 border border-foreground/10">
          {solutions.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={item.number}
                className={`bg-background p-8 lg:p-12 flex flex-col justify-between transition-all duration-700 hover:bg-foreground/[0.015] ${
                  isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
                }`}
                style={{ transitionDelay: `${idx * 80}ms` }}
              >
                <div>
                  <div className="flex items-center justify-between mb-8">
                    <span className="font-mono text-xs tracking-widest text-muted-foreground">
                      {item.number} // {item.tag}
                    </span>
                    <Icon className="w-5 h-5 text-foreground/70" />
                  </div>

                  <h3 className="text-2xl lg:text-3xl font-display tracking-tight mb-4">
                    {item.title}
                  </h3>
                  <p className="text-muted-foreground leading-relaxed mb-8">
                    {item.description}
                  </p>
                </div>

                <div className="pt-6 border-t border-foreground/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex flex-wrap gap-2">
                    {item.deliverables.map((del) => (
                      <span
                        key={del}
                        className="text-xs font-mono px-2.5 py-1 border border-foreground/15 text-muted-foreground"
                      >
                        {del}
                      </span>
                    ))}
                  </div>
                  <a
                    href="#contact"
                    className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-foreground hover:opacity-70 transition-opacity shrink-0"
                  >
                    Scope <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
