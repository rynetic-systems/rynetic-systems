"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, Check } from "lucide-react";

const projects = [
  {
    title: "FinPilot AI",
    category: "AI Finance Copilot",
    description: "Automated wealth management dashboard extracting data from multiple accounts, running custom analytics models, and providing personalized financial insights.",
    challenge: "Aggregating inconsistent data formats from banking feeds while maintaining millisecond processing speeds.",
    solution: "Implemented gRPC services and Kafka queues in Python, with FastAPI endpoints caching metrics to Redis.",
    results: "Processes 10,000+ data points per second with under 15ms latency.",
    tech: ["React Native", "FastAPI", "Python", "MongoDB", "OpenAI"]
  },
  {
    title: "KrishiAI",
    category: "Plant Disease Detection",
    description: "Offline computer vision utility scanning crops, diagnosing diseases, and prescribing local treatments.",
    challenge: "Developing high-fidelity object detection that works offline on low-end mobile devices.",
    solution: "Designed a compressed TensorFlow Lite model loaded locally inside a custom mobile container.",
    results: "99.4% detection accuracy achieved with offline processing under 200ms.",
    tech: ["React Native", "TensorFlow", "Firebase"]
  },
  {
    title: "ERP System",
    category: "Enterprise Resource Planning Platform",
    description: "Internal platform tracking inventory schedules, human resources registries, and payroll ledgers.",
    challenge: "Replacing an outdated server setup without interrupting daily operations.",
    solution: "Designed a microservices architecture in Go, running on Kubernetes with zero-downtime replication.",
    results: "99.99% system uptime maintained with a 40% reduction in database locks.",
    tech: ["React", "Express", "PostgreSQL", "AWS"]
  },
  {
    title: "AI Recruitment Platform",
    category: "Talent Sourcing Engine",
    description: "Automated resume parsing and applicant scoring portal identifying optimal talent matches.",
    challenge: "Reducing bias and scoring errors across unstructured PDF documents.",
    solution: "Built retrieval-augmented pipelines with custom vector search and prompt validation.",
    results: "Saves recruitment teams 30 hours per month with zero pipeline drops.",
    tech: ["React", "Python", "FastAPI", "LangChain", "MongoDB"]
  },
  {
    title: "Work Management System",
    category: "Team Collaboration Portal",
    description: "Live project kanban boards and file sharing workspaces.",
    challenge: "Synchronizing state updates across thousands of concurrent active connections.",
    solution: "Implemented WebSocket connections with Redis Pub/Sub channels to sync client updates.",
    results: "Under 50ms state updates verified across 5,000 concurrent sessions.",
    tech: ["Next.js", "TypeScript", "PostgreSQL", "Docker"]
  },
  {
    title: "Prompt Engineering Platform",
    category: "Developer Tools",
    description: "Workspace to test, version control, and monitor prompts for AI integrations.",
    challenge: "Tracking API costs and model latency patterns.",
    solution: "Built custom telemetry dashboards logging model output schemas and request timing.",
    results: "Helped clients reduce model costs by 30%.",
    tech: ["Next.js", "OpenAI API", "Redis", "Tailwind"]
  }
];

export function PortfolioSection() {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const [activeProject, setActiveProject] = useState(0);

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
    <section id="portfolio" ref={sectionRef} className="relative py-24 lg:py-32 border-t border-foreground/10">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
        {/* Header */}
        <div className="mb-16 lg:mb-24 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div>
            <span className="inline-flex items-center gap-3 text-sm font-mono text-muted-foreground mb-6">
              <span className="w-8 h-px bg-foreground/30" />
              Portfolio
            </span>
            <h2
              className={`text-4xl lg:text-6xl font-display tracking-tight transition-all duration-700 ${
                isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              }`}
            >
              Case Studies.
              <br />
              <span className="text-muted-foreground">Digital products in action.</span>
            </h2>
          </div>
          <span className="text-sm font-mono text-muted-foreground">
            {String(activeProject + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}
          </span>
        </div>

        {/* Project Selector Layout */}
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-20 items-start">
          {/* List navigation */}
          <div className="lg:col-span-4 space-y-2">
            {projects.map((project, idx) => (
              <button
                key={project.title}
                type="button"
                onClick={() => setActiveProject(idx)}
                className={`w-full text-left p-6 border transition-all duration-300 ${
                  activeProject === idx
                    ? "bg-foreground/[0.02] border-foreground text-foreground"
                    : "border-foreground/10 text-muted-foreground hover:text-foreground hover:border-foreground/30"
                }`}
              >
                <div className="text-xs font-mono mb-2 text-foreground/40">{project.category}</div>
                <div className="text-xl font-display">{project.title}</div>
              </button>
            ))}
          </div>

          {/* Active project details */}
          <div className="lg:col-span-8 border border-foreground/10 p-8 lg:p-12 space-y-8 bg-background">
            <div>
              <span className="text-xs font-mono bg-foreground/5 text-muted-foreground px-3 py-1 border border-foreground/10 rounded-full">
                {projects[activeProject].category}
              </span>
              <h3 className="text-3xl lg:text-4xl font-display mt-4 mb-4">
                {projects[activeProject].title}
              </h3>
              <p className="text-lg text-muted-foreground leading-relaxed">
                {projects[activeProject].description}
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-8 py-6 border-y border-foreground/5">
              <div>
                <h4 className="text-xs font-mono text-foreground/50 uppercase tracking-widest mb-2">The Challenge</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">{projects[activeProject].challenge}</p>
              </div>
              <div>
                <h4 className="text-xs font-mono text-foreground/50 uppercase tracking-widest mb-2">Our Solution</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">{projects[activeProject].solution}</p>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-mono text-foreground/50 uppercase tracking-widest mb-4">Outcome & Metrics</h4>
              <div className="p-6 border border-foreground/10 bg-foreground/[0.01] flex items-start gap-4">
                <Check className="w-5 h-5 text-foreground shrink-0 mt-0.5" />
                <p className="text-lg font-medium text-foreground">{projects[activeProject].results}</p>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-mono text-foreground/50 uppercase tracking-widest mb-3">Technologies Used</h4>
              <div className="flex flex-wrap gap-2">
                {projects[activeProject].tech.map((t) => (
                  <span key={t} className="text-xs font-mono bg-foreground/5 text-foreground px-3 py-1 border border-foreground/5 rounded-md">
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <Button asChild className="bg-foreground hover:bg-foreground/90 text-background rounded-full group mt-4">
              <a href="#contact">
                Discuss a Similar Project
                <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
              </a>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
