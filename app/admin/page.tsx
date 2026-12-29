"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { LogOut, Plus, Search, ArrowLeft } from "lucide-react";
import { Brand } from "@/components/brand";
import { AdminLogin } from "@/components/admin/admin-login";
import { ClientDetail } from "@/components/admin/client-detail";
import { Button } from "@/components/ui/button";
import { apiFetch, formatINR, setAuthToken } from "@/lib/admin-api";

const PROJECT_TYPE_OPTIONS = ["WEB", "APP", "AI"] as const;
const STATUS_FILTERS = [
  "ALL",
  "SCHEDULED",
  "REQUIREMENTS",
  "QUOTED",
  "ACTIVE",
  "CLOSED",
  "MAINTENANCE",
];

export default function AdminPage() {
  const [admin, setAdmin] = useState<{ id: string; email: string; name: string } | null>(
    null
  );
  const [authChecked, setAuthChecked] = useState(false);

  const [summary, setSummary] = useState<any>(null);
  const [clients, setClients] = useState<any[]>([]);
  const [selectedClient, setSelectedClient] = useState<any>(null);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [showNewForm, setShowNewForm] = useState(false);
  const [creating, setCreating] = useState(false);

  const [newClient, setNewClient] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    location: "",
    project_types: ["WEB"] as string[],
    scheduled_at: "",
    notes: "",
  });

  const loadDashboard = useCallback(async () => {
    const [sumData, listData] = await Promise.all([
      apiFetch("/clients/summary"),
      apiFetch(
        `/clients?status=${encodeURIComponent(statusFilter)}&search=${encodeURIComponent(search)}`
      ),
    ]);
    setSummary(sumData);
    setClients(listData);
  }, [statusFilter, search]);

  const loadSelectedClient = useCallback(async (id: string) => {
    const detail = await apiFetch(`/clients/${id}`);
    setSelectedClient(detail);
  }, []);

  useEffect(() => {
    apiFetch<{ admin: { id: string; email: string; name: string } }>("/auth/me")
      .then((res) => setAdmin(res.admin))
      .catch(() => setAdmin(null))
      .finally(() => setAuthChecked(true));
  }, []);

  useEffect(() => {
    if (admin) {
      loadDashboard().catch(() => {});
    }
  }, [admin, loadDashboard]);

  const handleLogout = async () => {
    await apiFetch("/auth/logout", { method: "POST" }).catch(() => {});
    setAuthToken(null);
    setAdmin(null);
    setSelectedClient(null);
  };

  const toggleProjectType = (type: string) => {
    setNewClient((prev) => {
      const exists = prev.project_types.includes(type);
      const next = exists
        ? prev.project_types.filter((t) => t !== type)
        : [...prev.project_types, type];
      return { ...prev, project_types: next.length > 0 ? next : [type] };
    });
  };

  const handleCreateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClient.name.trim()) return;
    setCreating(true);
    try {
      const created = await apiFetch("/clients", {
        method: "POST",
        body: JSON.stringify(newClient),
      });
      setShowNewForm(false);
      setNewClient({
        name: "",
        company: "",
        email: "",
        phone: "",
        location: "",
        project_types: ["WEB"],
        scheduled_at: "",
        notes: "",
      });
      await loadDashboard();
      await loadSelectedClient(created.id);
    } finally {
      setCreating(false);
    }
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center font-mono text-xs uppercase tracking-widest text-muted-foreground">
        Verifying session...
      </div>
    );
  }

  if (!admin) {
    return <AdminLogin onSuccess={(a) => setAdmin(a)} />;
  }

  return (
    <div className="min-h-screen bg-background noise-overlay">
      {/* Top Bar */}
      <header className="border-b border-foreground/10 bg-background/90 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href="/" className="shrink-0">
              <Brand width={156} />
            </Link>
            <span className="hidden sm:inline-block text-xs font-mono uppercase tracking-widest px-2.5 py-1 border border-foreground/15 text-muted-foreground">
              Operations &amp; Billing
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden md:inline text-xs font-mono text-muted-foreground">
              {admin.email}
            </span>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleLogout}
              className="rounded-full text-xs border-foreground/20"
            >
              <LogOut className="w-3.5 h-3.5 mr-1.5" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-6 lg:px-12 py-10 space-y-10">
        {/* KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-px bg-foreground/10 border border-foreground/10">
          <div className="bg-background p-5">
            <div className="text-xs font-mono uppercase text-muted-foreground">Total Clients</div>
            <div className="font-display text-3xl mt-1">{summary?.clients?.total ?? 0}</div>
          </div>
          <div className="bg-background p-5">
            <div className="text-xs font-mono uppercase text-muted-foreground">Active Builds</div>
            <div className="font-display text-3xl mt-1">{summary?.clients?.active ?? 0}</div>
          </div>
          <div className="bg-background p-5">
            <div className="text-xs font-mono uppercase text-muted-foreground">In Maintenance</div>
            <div className="font-display text-3xl mt-1">{summary?.clients?.maintenance ?? 0}</div>
          </div>
          <div className="bg-background p-5">
            <div className="text-xs font-mono uppercase text-muted-foreground">Total Quoted</div>
            <div className="font-display text-3xl mt-1">
              {formatINR(summary?.financials?.totalQuoted)}
            </div>
          </div>
          <div className="bg-background p-5 col-span-2 lg:col-span-1">
            <div className="text-xs font-mono uppercase text-muted-foreground">Collected</div>
            <div className="font-display text-3xl mt-1">
              {formatINR(summary?.financials?.totalCollected)}
            </div>
          </div>
        </div>

        {/* Actions & Filters */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {STATUS_FILTERS.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 text-xs font-mono uppercase transition-colors border ${
                  statusFilter === st
                    ? "bg-foreground text-background border-foreground"
                    : "border-foreground/15 text-muted-foreground hover:text-foreground"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search client or code..."
                className="bg-transparent border border-foreground/15 pl-9 pr-4 py-2 text-sm outline-none focus:border-foreground"
              />
            </div>
            <Button
              type="button"
              onClick={() => setShowNewForm(!showNewForm)}
              className="rounded-full bg-foreground text-background hover:bg-foreground/90"
            >
              <Plus className="w-4 h-4 mr-1.5" />
              Register Scheduled Client
            </Button>
          </div>
        </div>

        {/* Register Scheduled Client Form */}
        {showNewForm && (
          <form
            onSubmit={handleCreateClient}
            className="border border-foreground bg-background p-6 lg:p-8 space-y-5"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl">Register Approached / Scheduled Client</h2>
              <button
                type="button"
                onClick={() => setShowNewForm(false)}
                className="text-xs font-mono uppercase text-muted-foreground hover:text-foreground"
              >
                Close
              </button>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <input
                type="text"
                required
                placeholder="Client Name *"
                value={newClient.name}
                onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                className="bg-transparent border border-foreground/15 px-3 py-2.5 text-sm outline-none focus:border-foreground"
              />
              <input
                type="text"
                placeholder="Company / Organization"
                value={newClient.company}
                onChange={(e) => setNewClient({ ...newClient, company: e.target.value })}
                className="bg-transparent border border-foreground/15 px-3 py-2.5 text-sm outline-none focus:border-foreground"
              />
              <input
                type="email"
                placeholder="Email"
                value={newClient.email}
                onChange={(e) => setNewClient({ ...newClient, email: e.target.value })}
                className="bg-transparent border border-foreground/15 px-3 py-2.5 text-sm outline-none focus:border-foreground"
              />
              <input
                type="text"
                placeholder="Phone"
                value={newClient.phone}
                onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })}
                className="bg-transparent border border-foreground/15 px-3 py-2.5 text-sm outline-none focus:border-foreground"
              />
              <input
                type="text"
                placeholder="Location"
                value={newClient.location}
                onChange={(e) => setNewClient({ ...newClient, location: e.target.value })}
                className="bg-transparent border border-foreground/15 px-3 py-2.5 text-sm outline-none focus:border-foreground"
              />
              <input
                type="datetime-local"
                value={newClient.scheduled_at}
                onChange={(e) => setNewClient({ ...newClient, scheduled_at: e.target.value })}
                className="bg-transparent border border-foreground/15 px-3 py-2.5 text-sm outline-none focus:border-foreground"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-mono uppercase text-muted-foreground">
                Project Type:
              </span>
              {PROJECT_TYPE_OPTIONS.map((type) => {
                const active = newClient.project_types.includes(type);
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => toggleProjectType(type)}
                    className={`px-3.5 py-1.5 text-xs font-mono border transition-colors ${
                      active
                        ? "bg-foreground text-background border-foreground"
                        : "border-foreground/20 text-muted-foreground"
                    }`}
                  >
                    {type}
                  </button>
                );
              })}
            </div>

            <textarea
              rows={2}
              placeholder="Initial discovery call notes / requirements summary..."
              value={newClient.notes}
              onChange={(e) => setNewClient({ ...newClient, notes: e.target.value })}
              className="w-full bg-transparent border border-foreground/15 px-3 py-2.5 text-sm outline-none focus:border-foreground resize-none"
            />

            <Button
              type="submit"
              disabled={creating}
              className="rounded-full bg-foreground text-background px-6"
            >
              {creating ? "Creating Record..." : "Create Client Record"}
            </Button>
          </form>
        )}

        {/* Selected Client Detail OR Client Pipeline List */}
        {selectedClient ? (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => setSelectedClient(null)}
              className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to All Clients
            </button>
            <ClientDetail
              client={selectedClient}
              onRefresh={async () => {
                await Promise.all([loadDashboard(), loadSelectedClient(selectedClient.id)]);
              }}
            />
          </div>
        ) : (
          <div className="border border-foreground/10 divide-y divide-foreground/10 bg-background">
            {clients.length === 0 ? (
              <div className="p-12 text-center text-sm text-muted-foreground font-mono">
                No client records found. Click &ldquo;Register Scheduled Client&rdquo; to create your first client workflow.
              </div>
            ) : (
              clients.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => loadSelectedClient(c.id)}
                  className="w-full text-left p-5 lg:p-6 hover:bg-foreground/[0.02] transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="font-mono text-xs px-2 py-0.5 bg-foreground text-background">
                        {c.client_code}
                      </span>
                      <span className="font-mono text-xs px-2 py-0.5 border border-foreground/20">
                        {c.status}
                      </span>
                      {(c.project_types || []).map((t: string) => (
                        <span
                          key={t}
                          className="font-mono text-xs px-2 py-0.5 border border-foreground/15 text-muted-foreground"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                    <div className="font-display text-2xl">
                      {c.name}
                      {c.company ? ` — ${c.company}` : ""}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-6 font-mono text-xs text-muted-foreground">
                    <span>Work: {c.work_progress}%</span>
                    <span>Quoted: {formatINR(c.total_quoted)}</span>
                    <span>Collected: {formatINR(c.total_collected)}</span>
                    <span className="text-foreground underline underline-offset-4">
                      Open Workflow →
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}
