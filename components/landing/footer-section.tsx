"use client";

import { ArrowUpRight } from "lucide-react";
import { AnimatedWave } from "./animated-wave";
import { Brand } from "@/components/brand";
import { useTelemetrySocket } from "@/hooks/use-telemetry-socket";

const footerLinks = {
  Services: [
    { name: "Custom Software", href: "#features" },
    { name: "AI Solutions", href: "#features" },
    { name: "Web Development", href: "#features" },
    { name: "Mobile Apps", href: "#features" },
    { name: "Cloud & DevOps", href: "#features" },
    { name: "UI/UX Design", href: "#features" },
  ],
  Portfolio: [
    { name: "FinPilot AI", href: "#portfolio" },
    { name: "KrishiAI", href: "#portfolio" },
    { name: "ERP System", href: "#portfolio" },
    { name: "AI Recruitment", href: "#portfolio" },
  ],
  Company: [
    { name: "About Us", href: "#about" },
    { name: "Process", href: "#how-it-works" },
    { name: "Careers", href: "#", badge: "Hiring" },
    { name: "Contact", href: "#contact" },
  ],
  Legal: [
    { name: "Privacy Policy", href: "#" },
    { name: "Terms of Service", href: "#" },
    { name: "Security Compliance", href: "#security" },
  ],
};

const socialLinks = [
  { name: "Twitter", href: "#" },
  { name: "GitHub", href: "https://github.com" },
  { name: "LinkedIn", href: "https://linkedin.com" },
];

export function FooterSection() {
  const telemetry = useTelemetrySocket();
  return (
    <footer className="relative border-t border-foreground/10">
      {/* Animated wave background */}
      <div className="absolute inset-0 h-64 opacity-20 pointer-events-none overflow-hidden">
        <AnimatedWave />
      </div>
      
      <div className="relative z-10 max-w-[1400px] mx-auto px-6 lg:px-12">
        {/* Main Footer */}
        <div className="py-16 lg:py-24">
          <div className="grid grid-cols-2 md:grid-cols-6 gap-12 lg:gap-8">
            {/* Brand Column */}
            <div className="col-span-2">
              <a href="#" className="inline-flex items-center mb-6">
                <Brand width={212} />
              </a>

              <p className="text-muted-foreground leading-relaxed mb-8 max-w-xs">
                Rynetic Systems builds modern software, AI solutions, enterprise platforms, and cloud-native applications engineered for performance, security, and long-term scalability.
              </p>

              {/* Social Links */}
              <div className="flex gap-6">
                {socialLinks.map((link) => (
                  <a
                    key={link.name}
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1 group"
                  >
                    {link.name}
                    <ArrowUpRight className="w-3 h-3 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                  </a>
                ))}
              </div>
            </div>

            {/* Link Columns */}
            {Object.entries(footerLinks).map(([title, links]) => (
              <div key={title}>
                <h3 className="text-sm font-medium mb-6">{title}</h3>
                <ul className="space-y-4">
                  {links.map((link) => (
                    <li key={link.name}>
                      <a
                        href={link.href}
                        className="text-sm text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-2"
                      >
                        {link.name}
                        {"badge" in link && link.badge && (
                          <span className="text-xs px-2 py-0.5 bg-foreground text-background rounded-full">
                            {link.badge}
                          </span>
                        )}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="py-8 border-t border-foreground/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            &copy; 2026 Rynetic Systems. All rights reserved.
          </p>

          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${telemetry.connected ? "bg-green-500" : "bg-green-500/70"}`} />
              ALL SYSTEMS OPERATIONAL // UPTIME {telemetry.uptime} // {telemetry.latencyMs}ms
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
