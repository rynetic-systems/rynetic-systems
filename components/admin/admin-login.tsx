"use client";

import { useState } from "react";
import { ArrowRight, Lock } from "lucide-react";
import { Brand } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { apiFetch, setAuthToken } from "@/lib/admin-api";

interface AdminLoginProps {
  onSuccess: (admin: { id: string; email: string; name: string }) => void;
}

export function AdminLogin({ onSuccess }: AdminLoginProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const data = await apiFetch<{
        admin: { id: string; email: string; name: string };
        accessToken?: string;
      }>(
        "/auth/login",
        {
          method: "POST",
          body: JSON.stringify({ email, password }),
        }
      );
      if (data.accessToken) {
        setAuthToken(data.accessToken);
      }
      onSuccess(data.admin);
    } catch (err: any) {
      setError(err?.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background noise-overlay flex flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-md border border-foreground bg-background p-8 lg:p-10">
        <div className="mb-8 flex items-center justify-between">
          <Brand width={160} />
          <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-widest text-muted-foreground">
            <Lock className="w-3.5 h-3.5" />
            Admin
          </span>
        </div>

        <h1 className="font-display text-3xl lg:text-4xl tracking-tight mb-2">
          Operations Console
        </h1>
        <p className="text-sm text-muted-foreground mb-8">
          Sign in with your Rynetic Systems credentials to manage client pipelines, quotations, billing, and maintenance.
        </p>

        {error && (
          <div className="mb-6 p-3 border border-red-500/40 bg-red-500/5 text-xs font-mono text-red-600">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label
              htmlFor="admin-email"
              className="text-xs font-mono text-muted-foreground uppercase"
            >
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="arewealilcompany@gmail.com"
              className="w-full bg-transparent border border-foreground/15 px-4 py-3 text-sm focus:border-foreground outline-none transition-colors"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="admin-password"
              className="text-xs font-mono text-muted-foreground uppercase"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full bg-transparent border border-foreground/15 px-4 py-3 text-sm focus:border-foreground outline-none transition-colors"
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-foreground hover:bg-foreground/90 text-background rounded-full h-12 text-sm mt-2 group"
          >
            {loading ? "Authenticating..." : "Sign In to Console"}
            <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
          </Button>
        </form>
      </div>
    </div>
  );
}
