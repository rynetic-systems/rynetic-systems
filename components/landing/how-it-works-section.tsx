"use client";

import { useEffect, useRef, useState } from "react";

const steps = [
  {
    number: "I",
    title: "Discovery",
    description: "We detail features, project goals, system models, and build scopes.",
    code: `import { rynetic } from '@rynetic/core'

rynetic.initializeProject({
  client: 'partner-organization',
  scope: ['AI_Inference', 'Cloud_Ledger'],
  budgetQualified: true
})`,
  },
  {
    number: "II",
    title: "Planning",
    description: "We draw milestones, compile documentation blueprints, and map development tasks.",
    code: `rynetic.createRoadmap({
  phases: ['Design', 'MVP', 'Scaling'],
  sprints: 4,
  telemetryAlerts: true
})`,
  },
  {
    number: "III",
    title: "Architecture",
    description: "We compile secure relational schemas, microservice maps, and system diagrams.",
    code: `rynetic.designArchitecture({
  database: 'PostgreSQL_Replica',
  gateways: ['gRPC', 'GraphQL'],
  auth: 'OAuth2_PKCE_ZeroTrust'
})`,
  },
  {
    number: "IV",
    title: "Development",
    description: "We write modular, type-safe code templates, executing regular code reviews.",
    code: `rynetic.startDevelopment({
  stack: ['Rust', 'TypeScript', 'PyTorch'],
  ciCdPipeline: 'automated',
  coverageTarget: '95%'
})`,
  },
  {
    number: "V",
    title: "Testing",
    description: "We test backends and interfaces using automated unit, integration, and security checks.",
    code: `rynetic.executeTests({
  unit: 'Jest_and_CargoTest',
  e2e: 'Playwright_MockData',
  securityScan: 'SAST_and_DAST'
})`,
  },
  {
    number: "VI",
    title: "Deployment",
    description: "We deploy applications to secure multi-region cloud servers with built-in scale controls.",
    code: `rynetic.deploy({
  target: 'AWS_Kubernetes',
  regions: ['us-west-2', 'eu-west-1'],
  autoscaling: { min: 2, max: 20 }
})`,
  },
  {
    number: "VII",
    title: "Maintenance",
    description: "We monitor system uptime, resolve bugs, and apply regular security updates.",
    code: `rynetic.monitorUptime({
  telemetry: 'Prometheus_Grafana',
  activeSLA: '99.99%',
  onCallSupport: true
})`,
  },
];

export function HowItWorksSection() {
  const [activeStep, setActiveStep] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);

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

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % steps.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      className="relative py-24 lg:py-32 bg-foreground text-background overflow-hidden"
    >
      {/* Diagonal lines pattern */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
        <div className="absolute inset-0" style={{
          backgroundImage: `repeating-linear-gradient(
            -45deg,
            transparent,
            transparent 40px,
            currentColor 40px,
            currentColor 41px
          )`
        }} />
      </div>

      <div className="relative z-10 max-w-[1400px] mx-auto px-6 lg:px-12">
        {/* Header */}
        <div className="mb-16 lg:mb-24">
          <span className="inline-flex items-center gap-3 text-sm font-mono text-background/50 mb-6">
            <span className="w-8 h-px bg-background/30" />
            Process
          </span>
          <h2
            className={`text-4xl lg:text-6xl font-display tracking-tight transition-all duration-700 ${
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
          >
            How We Work.
            <br />
            <span className="text-background/50">Rigorous engineering lifecycle.</span>
          </h2>
        </div>

        {/* Main content */}
        <div className="grid lg:grid-cols-2 gap-16 lg:gap-24">
          {/* Steps */}
          <div className="space-y-0 max-h-[600px] overflow-y-auto pr-4 scrollbar-thin">
            {steps.map((step, index) => (
              <button
                key={step.number}
                type="button"
                onClick={() => setActiveStep(index)}
                className={`w-full text-left py-6 border-b border-background/10 transition-all duration-500 group ${
                  activeStep === index ? "opacity-100" : "opacity-40 hover:opacity-70"
                }`}
              >
                <div className="flex items-start gap-6">
                  <span className="font-display text-2xl text-background/30">{step.number}</span>
                  <div className="flex-1">
                    <h3 className="text-xl lg:text-2xl font-display mb-2 group-hover:translate-x-2 transition-transform duration-300">
                      {step.title}
                    </h3>
                    <p className="text-sm text-background/60 leading-relaxed">
                      {step.description}
                    </p>
                    
                    {/* Progress indicator */}
                    {activeStep === index && (
                      <div className="mt-4 h-px bg-background/20 overflow-hidden">
                        <div 
                          className="h-full bg-background w-0"
                          style={{
                            animation: 'progress 5s linear forwards'
                          }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Code display */}
          <div className="lg:sticky lg:top-32 self-start">
            <div className="border border-background/10 overflow-hidden">
              {/* Window header */}
              <div className="px-6 py-4 border-b border-background/10 flex items-center justify-between">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-background/20" />
                  <div className="w-3 h-3 rounded-full bg-background/20" />
                  <div className="w-3 h-3 rounded-full bg-background/20" />
                </div>
                <span className="text-xs font-mono text-background/40">rynetic_workflow.ts</span>
              </div>

              {/* Code content */}
              <div className="p-8 font-mono text-sm min-h-[300px] overflow-x-auto">
                <pre className="text-background/70">
                  {steps[activeStep].code.split('\n').map((line, lineIndex) => (
                    <div 
                      key={`${activeStep}-${lineIndex}`} 
                      className="leading-loose code-line-reveal"
                      style={{ 
                        animationDelay: `${lineIndex * 80}ms`,
                      }}
                    >
                      <span className="text-background/20 select-none w-8 inline-block">{lineIndex + 1}</span>
                      <span className="inline-flex">
                        {line.split('').map((char, charIndex) => (
                          <span
                            key={`${activeStep}-${lineIndex}-${charIndex}`}
                            className="code-char-reveal"
                            style={{
                              animationDelay: `${lineIndex * 80 + charIndex * 15}ms`,
                            }}
                          >
                            {char === ' ' ? '\u00A0' : char}
                          </span>
                        ))}
                      </span>
                    </div>
                  ))}
                </pre>
              </div>

              {/* Status */}
              <div className="px-6 py-4 border-t border-background/10 flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                <span className="text-xs font-mono text-background/40">Active Phase Status: Running</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes progress {
          from { width: 0%; }
          to { width: 100%; }
        }
        
        .code-line-reveal {
          opacity: 0;
          transform: translateX(-8px);
          animation: lineReveal 0.4s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        
        @keyframes lineReveal {
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        
        .code-char-reveal {
          opacity: 0;
          filter: blur(8px);
          animation: charReveal 0.3s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        
        @keyframes charReveal {
          to {
            opacity: 1;
            filter: blur(0);
          }
        }
      `}</style>
    </section>
  );
}
