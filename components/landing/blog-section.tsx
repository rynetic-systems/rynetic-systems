"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";

const posts = [
  {
    category: "AI & Machine Learning",
    readTime: "7 min read",
    date: "DEC 2026",
    title: "Production RAG Pipelines: Chunking, Hybrid Retrieval & Latency Budgets",
    excerpt:
      "How we structure vector indexes, reranking stages, and deterministic evaluation harnesses for enterprise LLM deployments.",
  },
  {
    category: "Product Architecture",
    readTime: "6 min read",
    date: "NOV 2026",
    title: "Designing High-Throughput Financial Ledgers with PostgreSQL & Rust",
    excerpt:
      "Idempotent transaction patterns, append-only audit logs, and connection pooling strategies for 15,000+ ops/sec workloads.",
  },
  {
    category: "Cloud Architecture",
    readTime: "5 min read",
    date: "OCT 2026",
    title: "Zero-Downtime Kubernetes Deployments with Infrastructure-as-Code",
    excerpt:
      "Blue-green rollouts, automated health probes, and repeatable Terraform modules for multi-region availability.",
  },
  {
    category: "Frontend Engineering",
    readTime: "4 min read",
    date: "SEP 2026",
    title: "Sub-Second Next.js Interfaces: Server Components & Edge Caching",
    excerpt:
      "Practical patterns for minimizing client bundle weight, eliminating layout shifts, and keeping complex dashboards responsive.",
  },
];

export function BlogSection() {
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
    <section id="blog" ref={sectionRef} className="relative py-24 lg:py-32 border-t border-foreground/10">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
        <div
          className={`flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-16 lg:mb-20 transition-all duration-700 ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-3 text-sm font-mono text-muted-foreground mb-6">
              <span className="w-8 h-px bg-foreground/30" />
              Engineering Blog
            </span>
            <h2 className="text-4xl lg:text-6xl font-display tracking-tight leading-[1.02]">
              Architecture notes
              <br />
              &amp; technical dispatches.
            </h2>
          </div>
          <p className="text-lg text-muted-foreground max-w-md leading-relaxed">
            Deep dives from our engineering team on AI systems, distributed backends, cloud reliability, and frontend craft.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-px bg-foreground/10 border border-foreground/10">
          {posts.map((post, idx) => (
            <article
              key={post.title}
              className={`bg-background p-8 lg:p-10 flex flex-col justify-between group transition-all duration-700 hover:bg-foreground/[0.015] ${
                isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
              }`}
              style={{ transitionDelay: `${idx * 70}ms` }}
            >
              <div>
                <div className="flex items-center justify-between gap-4 mb-6 text-xs font-mono text-muted-foreground">
                  <span className="uppercase tracking-wider text-foreground/80">{post.category}</span>
                  <span>
                    {post.date} &middot; {post.readTime}
                  </span>
                </div>

                <h3 className="text-2xl font-display tracking-tight mb-4 group-hover:opacity-80 transition-opacity">
                  {post.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed mb-8">
                  {post.excerpt}
                </p>
              </div>

              <div className="pt-4 border-t border-foreground/10 flex items-center justify-between">
                <a
                  href="#contact"
                  className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-foreground hover:opacity-70 transition-opacity"
                >
                  Request Whitepaper / Discuss
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
