"use client";

import { useState } from "react";
import {
  Check,
  CheckCircle2,
  Download,
  FileText,
  Plus,
  Trash2,
  Upload,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiFetch, downloadAuthenticatedFile, formatINR } from "@/lib/admin-api";

interface ClientDetailProps {
  client: any;
  onRefresh: () => Promise<void>;
}

type TabKey = "requirements" | "quotations" | "installments" | "maintenance";

export function ClientDetail({ client, onRefresh }: ClientDetailProps) {
  const [activeTab, setActiveTab] = useState<TabKey>("requirements");
  const [workProgress, setWorkProgress] = useState<number>(client.work_progress || 0);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Requirement form
  const [reqForm, setReqForm] = useState({
    title: "",
    category: (client.project_types?.[0] as string) || "WEB",
    priority: "MEDIUM",
    description: "",
  });

  // Quotation form
  const [quoteForm, setQuoteForm] = useState({
    title: `${client.company || client.name} — Software Development Proposal`,
    to_whom_statement: `To Whomsoever It May Concern: This quotation and acceptance agreement confirms the proposed software engineering scope, development charges, and service charges for ${client.name}${client.company ? ` (${client.company})` : ""}.`,
    development_charges: "50000",
    service_charges: "10000",
    advance_amount: "20000",
    advance_paid: false,
    valid_until: "",
    itemLabel: "Core Platform & Architecture",
    itemAmount: "0",
  });

  // Signature state per quote
  const [signQuoteId, setSignQuoteId] = useState<string | null>(null);
  const [signerName, setSignerName] = useState(client.name || "");
  const [signedFile, setSignedFile] = useState<File | null>(null);

  // Installment form
  const [instForm, setInstForm] = useState({
    title: "",
    amount: "",
    work_percentage: String(client.work_progress || 25),
    due_date: "",
    status: "UNPAID",
    payment_method: "UPI / Bank Transfer",
    payment_reference: "",
  });

  // Maintenance form
  const [maintForm, setMaintForm] = useState({
    retainer_amount: String(client.maintenancePlan?.retainer_amount ?? "15000"),
    billing_cycle: client.maintenancePlan?.billing_cycle || "MONTHLY",
    sla_tier: client.maintenancePlan?.sla_tier || "STANDARD",
    start_date:
      client.maintenancePlan?.start_date?.slice(0, 10) ||
      new Date().toISOString().slice(0, 10),
    next_renewal_date: client.maintenancePlan?.next_renewal_date?.slice(0, 10) || "",
    support_scope:
      client.maintenancePlan?.support_scope ||
      "Ongoing monitoring, bug fixes, security patches, and uptime support.",
    notes: client.maintenancePlan?.notes || "",
  });

  const notify = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 3500);
  };

  const handleSaveProgress = async () => {
    setBusy(true);
    try {
      await apiFetch(`/clients/${client.id}`, {
        method: "PATCH",
        body: JSON.stringify({ work_progress: workProgress }),
      });
      await onRefresh();
      notify("Work progress updated");
    } finally {
      setBusy(false);
    }
  };

  const handleCloseClient = async () => {
    setBusy(true);
    try {
      await apiFetch(`/clients/${client.id}/close`, { method: "POST" });
      await onRefresh();
      notify("Client marked as Closed / Completed");
    } finally {
      setBusy(false);
    }
  };

  const handleContinueMaintenance = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setBusy(true);
    try {
      await apiFetch(`/clients/${client.id}/maintenance`, {
        method: "POST",
        body: JSON.stringify({
          ...maintForm,
          retainer_amount: Number(maintForm.retainer_amount || 0),
        }),
      });
      await onRefresh();
      setActiveTab("maintenance");
      notify("Client transitioned to Maintenance");
    } finally {
      setBusy(false);
    }
  };

  const handleAddRequirement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqForm.title.trim()) return;
    setBusy(true);
    try {
      await apiFetch(`/clients/${client.id}/requirements`, {
        method: "POST",
        body: JSON.stringify(reqForm),
      });
      setReqForm({ ...reqForm, title: "", description: "" });
      await onRefresh();
      notify("Requirement added");
    } finally {
      setBusy(false);
    }
  };

  const handleReqStatus = async (reqId: string, outreach_status: string) => {
    await apiFetch(`/clients/requirements/${reqId}`, {
      method: "PATCH",
      body: JSON.stringify({ outreach_status }),
    });
    await onRefresh();
  };

  const handleDeleteReq = async (reqId: string) => {
    await apiFetch(`/clients/requirements/${reqId}`, { method: "DELETE" });
    await onRefresh();
  };

  const handleCreateQuotation = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const lineItems =
        Number(quoteForm.itemAmount || 0) > 0
          ? [{ label: quoteForm.itemLabel, amount: Number(quoteForm.itemAmount) }]
          : [];
      await apiFetch(`/clients/${client.id}/quotations`, {
        method: "POST",
        body: JSON.stringify({
          title: quoteForm.title,
          to_whom_statement: quoteForm.to_whom_statement,
          line_items: lineItems,
          development_charges: Number(quoteForm.development_charges || 0),
          service_charges: Number(quoteForm.service_charges || 0),
          advance_amount: Number(quoteForm.advance_amount || 0),
          advance_paid: quoteForm.advance_paid,
          valid_until: quoteForm.valid_until || undefined,
        }),
      });
      await onRefresh();
      notify("Quotation & acceptance document created");
    } finally {
      setBusy(false);
    }
  };

  const handleToggleAdvancePaid = async (quote: any) => {
    await apiFetch(`/clients/quotations/${quote.id}`, {
      method: "PATCH",
      body: JSON.stringify({ advance_paid: !quote.advance_paid }),
    });
    await onRefresh();
  };

  const handleSignQuotation = async (e: React.FormEvent, quoteId: string) => {
    e.preventDefault();
    setBusy(true);
    try {
      const formData = new FormData();
      formData.append("signer_name", signerName || client.name);
      formData.append("signature_data", `SIGNED_BY:${signerName || client.name}`);
      if (signedFile) {
        formData.append("file", signedFile);
      }
      await apiFetch(`/clients/quotations/${quoteId}/sign`, {
        method: "POST",
        body: formData,
      });
      setSignQuoteId(null);
      setSignedFile(null);
      await onRefresh();
      notify("Signed acceptance document saved");
    } finally {
      setBusy(false);
    }
  };

  const handleAddInstallment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!instForm.title.trim() || !instForm.amount) return;
    setBusy(true);
    try {
      await apiFetch(`/clients/${client.id}/installments`, {
        method: "POST",
        body: JSON.stringify({
          ...instForm,
          amount: Number(instForm.amount),
          work_percentage: Number(instForm.work_percentage || 0),
          quotation_id: client.quotations?.[0]?.id || undefined,
        }),
      });
      setInstForm({ ...instForm, title: "", amount: "", payment_reference: "" });
      await onRefresh();
      notify("Installment recorded");
    } finally {
      setBusy(false);
    }
  };

  const handleToggleInstallmentPaid = async (inst: any) => {
    await apiFetch(`/clients/installments/${inst.id}`, {
      method: "PATCH",
      body: JSON.stringify({
        status: inst.status === "PAID" ? "UNPAID" : "PAID",
      }),
    });
    await onRefresh();
  };

  const totalQuoted = (client.quotations || []).reduce(
    (sum: number, q: any) => sum + Number(q.total_amount || 0),
    0
  );
  const advanceCollected = (client.quotations || []).reduce(
    (sum: number, q: any) => sum + (q.advance_paid ? Number(q.advance_amount || 0) : 0),
    0
  );
  const installmentsPaid = (client.installments || [])
    .filter((i: any) => i.status === "PAID")
    .reduce((sum: number, i: any) => sum + Number(i.amount || 0), 0);
  const totalCollected = advanceCollected + installmentsPaid;

  return (
    <div className="border border-foreground bg-background">
      {/* Client Header */}
      <div className="p-6 lg:p-8 border-b border-foreground/10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="font-mono text-xs px-2 py-0.5 bg-foreground text-background">
              {client.client_code}
            </span>
            <span className="font-mono text-xs px-2 py-0.5 border border-foreground/20 uppercase">
              {client.status}
            </span>
            {(client.project_types || []).map((t: string) => (
              <span
                key={t}
                className="font-mono text-xs px-2 py-0.5 border border-foreground/15 text-muted-foreground"
              >
                {t}
              </span>
            ))}
          </div>
          <h2 className="font-display text-3xl lg:text-4xl tracking-tight">
            {client.name}
            {client.company ? ` — ${client.company}` : ""}
          </h2>
          <p className="text-sm text-muted-foreground mt-1 font-mono">
            {[client.email, client.phone, client.location].filter(Boolean).join("  ·  ") ||
              "No contact metadata"}
          </p>
        </div>

        {/* Lifecycle Actions */}
        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant="outline"
            disabled={busy || client.status === "CLOSED"}
            onClick={handleCloseClient}
            className="rounded-full border-foreground/25 hover:border-foreground"
          >
            <CheckCircle2 className="w-4 h-4 mr-2" />
            {client.status === "CLOSED" ? "Client Closed" : "Finish & Close Client"}
          </Button>
          <Button
            type="button"
            disabled={busy}
            onClick={() => handleContinueMaintenance()}
            className="rounded-full bg-foreground text-background hover:bg-foreground/90"
          >
            <Wrench className="w-4 h-4 mr-2" />
            Continue to Maintenance
          </Button>
        </div>
      </div>

      {/* Work Progress & Financial Strip */}
      <div className="grid md:grid-cols-4 gap-px bg-foreground/10 border-b border-foreground/10">
        <div className="bg-background p-5 md:col-span-2">
          <div className="flex items-center justify-between text-xs font-mono uppercase text-muted-foreground mb-2">
            <span>Work Completed</span>
            <span className="text-foreground font-semibold">{workProgress}%</span>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={0}
              max={100}
              value={workProgress}
              onChange={(e) => setWorkProgress(Number(e.target.value))}
              className="w-full accent-foreground"
            />
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={busy}
              onClick={handleSaveProgress}
              className="rounded-full shrink-0 text-xs"
            >
              Save %
            </Button>
          </div>
        </div>
        <div className="bg-background p-5">
          <div className="text-xs font-mono uppercase text-muted-foreground mb-1">
            Total Quoted
          </div>
          <div className="font-display text-2xl">{formatINR(totalQuoted)}</div>
        </div>
        <div className="bg-background p-5">
          <div className="text-xs font-mono uppercase text-muted-foreground mb-1">
            Collected / Balance
          </div>
          <div className="font-display text-2xl">
            {formatINR(totalCollected)}{" "}
            <span className="text-sm text-muted-foreground font-mono">
              / {formatINR(Math.max(0, totalQuoted - totalCollected))}
            </span>
          </div>
        </div>
      </div>

      {feedback && (
        <div className="px-6 py-3 bg-foreground text-background text-xs font-mono flex items-center gap-2">
          <Check className="w-4 h-4" />
          {feedback}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap border-b border-foreground/10 px-6 gap-6">
        {(
          [
            ["requirements", `Requirements (${client.requirements?.length || 0})`],
            ["quotations", `Quotations & Acceptance (${client.quotations?.length || 0})`],
            ["installments", `Billing & Installments (${client.installments?.length || 0})`],
            ["maintenance", "Maintenance Details"],
          ] as [TabKey, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setActiveTab(key)}
            className={`py-4 text-xs font-mono uppercase tracking-wider border-b-2 transition-colors ${
              activeTab === key
                ? "border-foreground text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tab Body */}
      <div className="p-6 lg:p-8">
        {activeTab === "requirements" && (
          <div className="space-y-8">
            <form onSubmit={handleAddRequirement} className="grid md:grid-cols-4 gap-4 p-5 border border-foreground/10">
              <input
                type="text"
                required
                placeholder="Requirement / Deliverable title"
                value={reqForm.title}
                onChange={(e) => setReqForm({ ...reqForm, title: e.target.value })}
                className="md:col-span-2 bg-transparent border border-foreground/15 px-3 py-2 text-sm outline-none focus:border-foreground"
              />
              <select
                value={reqForm.category}
                onChange={(e) => setReqForm({ ...reqForm, category: e.target.value })}
                className="bg-background border border-foreground/15 px-3 py-2 text-sm outline-none"
              >
                <option value="WEB">WEB</option>
                <option value="APP">APP</option>
                <option value="AI">AI</option>
                <option value="GENERAL">GENERAL</option>
              </select>
              <Button type="submit" disabled={busy} className="rounded-full bg-foreground text-background">
                <Plus className="w-4 h-4 mr-1.5" /> Add Requirement
              </Button>
              <textarea
                rows={2}
                placeholder="Outreach notes / technical scope details..."
                value={reqForm.description}
                onChange={(e) => setReqForm({ ...reqForm, description: e.target.value })}
                className="md:col-span-4 bg-transparent border border-foreground/15 px-3 py-2 text-sm outline-none focus:border-foreground resize-none"
              />
            </form>

            <div className="space-y-3">
              {(client.requirements || []).length === 0 ? (
                <p className="text-sm text-muted-foreground font-mono">
                  No requirements logged yet. Add scope items above.
                </p>
              ) : (
                client.requirements.map((req: any) => (
                  <div
                    key={req.id}
                    className="p-4 border border-foreground/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-mono px-2 py-0.5 border border-foreground/15">
                          {req.category}
                        </span>
                        <span className="font-medium text-sm">{req.title}</span>
                      </div>
                      {req.description && (
                        <p className="text-xs text-muted-foreground">{req.description}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        value={req.outreach_status}
                        onChange={(e) => handleReqStatus(req.id, e.target.value)}
                        className="bg-background border border-foreground/15 px-2.5 py-1.5 text-xs font-mono"
                      >
                        <option value="DRAFT">DRAFT</option>
                        <option value="SENT">OUTREACH SENT</option>
                        <option value="APPROVED">APPROVED</option>
                        <option value="CHANGES_REQUESTED">CHANGES REQUESTED</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => handleDeleteReq(req.id)}
                        className="p-1.5 text-muted-foreground hover:text-red-600"
                        aria-label="Delete requirement"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === "quotations" && (
          <div className="space-y-8">
            <form onSubmit={handleCreateQuotation} className="p-5 border border-foreground/10 space-y-4">
              <div className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
                Plan / Create Quotation &amp; Acceptance Document
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  placeholder="Quotation title"
                  value={quoteForm.title}
                  onChange={(e) => setQuoteForm({ ...quoteForm, title: e.target.value })}
                  className="bg-transparent border border-foreground/15 px-3 py-2 text-sm outline-none focus:border-foreground"
                />
                <input
                  type="date"
                  value={quoteForm.valid_until}
                  onChange={(e) => setQuoteForm({ ...quoteForm, valid_until: e.target.value })}
                  className="bg-transparent border border-foreground/15 px-3 py-2 text-sm outline-none focus:border-foreground"
                />
              </div>
              <textarea
                rows={2}
                placeholder="To Whomsoever It May Concern statement..."
                value={quoteForm.to_whom_statement}
                onChange={(e) =>
                  setQuoteForm({ ...quoteForm, to_whom_statement: e.target.value })
                }
                className="w-full bg-transparent border border-foreground/15 px-3 py-2 text-sm outline-none focus:border-foreground resize-none"
              />
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-mono text-muted-foreground uppercase">
                    Development Charges (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={quoteForm.development_charges}
                    onChange={(e) =>
                      setQuoteForm({ ...quoteForm, development_charges: e.target.value })
                    }
                    className="w-full bg-transparent border border-foreground/15 px-3 py-2 text-sm outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-mono text-muted-foreground uppercase">
                    Service Charges (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={quoteForm.service_charges}
                    onChange={(e) =>
                      setQuoteForm({ ...quoteForm, service_charges: e.target.value })
                    }
                    className="w-full bg-transparent border border-foreground/15 px-3 py-2 text-sm outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-mono text-muted-foreground uppercase">
                    Advance Amount (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={quoteForm.advance_amount}
                    onChange={(e) =>
                      setQuoteForm({ ...quoteForm, advance_amount: e.target.value })
                    }
                    className="w-full bg-transparent border border-foreground/15 px-3 py-2 text-sm outline-none"
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <label className="inline-flex items-center gap-2 text-xs font-mono cursor-pointer">
                  <input
                    type="checkbox"
                    checked={quoteForm.advance_paid}
                    onChange={(e) =>
                      setQuoteForm({ ...quoteForm, advance_paid: e.target.checked })
                    }
                  />
                  Advance already received
                </label>
                <Button type="submit" disabled={busy} className="rounded-full bg-foreground text-background">
                  <FileText className="w-4 h-4 mr-2" />
                  Create Quotation
                </Button>
              </div>
            </form>

            {/* Existing Quotations */}
            <div className="space-y-4">
              {(client.quotations || []).map((q: any) => (
                <div key={q.id} className="p-5 border border-foreground/15 space-y-4">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-xs px-2 py-0.5 bg-foreground/10">
                          {q.quote_number}
                        </span>
                        <span className="font-mono text-xs uppercase px-2 py-0.5 border border-foreground/20">
                          {q.status}
                        </span>
                        {q.signed_at && (
                          <span className="font-mono text-xs text-green-700">
                            Signed by {q.signer_name}
                          </span>
                        )}
                      </div>
                      <h4 className="font-display text-xl">{q.title}</h4>
                      <p className="text-xs font-mono text-muted-foreground mt-1">
                        Dev: {formatINR(q.development_charges)} · Service:{" "}
                        {formatINR(q.service_charges)} · Total: {formatINR(q.total_amount)} ·
                        Advance: {formatINR(q.advance_amount)} ({q.advance_paid ? "PAID" : "PENDING"})
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          downloadAuthenticatedFile(
                            `/clients/quotations/${q.id}/pdf`,
                            `${q.quote_number}-acceptance.pdf`
                          )
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-mono px-3 py-2 border border-foreground/20 hover:border-foreground rounded-full"
                      >
                        <Download className="w-3.5 h-3.5" /> PDF
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          downloadAuthenticatedFile(
                            `/clients/quotations/${q.id}/docx`,
                            `${q.quote_number}-acceptance.docx`
                          )
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-mono px-3 py-2 border border-foreground/20 hover:border-foreground rounded-full"
                      >
                        <Download className="w-3.5 h-3.5" /> Word (.docx)
                      </button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => handleToggleAdvancePaid(q)}
                        className="rounded-full text-xs"
                      >
                        {q.advance_paid ? "Advance Paid" : "Mark Advance Paid"}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => setSignQuoteId(signQuoteId === q.id ? null : q.id)}
                        className="rounded-full bg-foreground text-background text-xs"
                      >
                        <Upload className="w-3.5 h-3.5 mr-1.5" />
                        {q.signed_at ? "Update Signature" : "Sign & Submit"}
                      </Button>
                    </div>
                  </div>

                  {signQuoteId === q.id && (
                    <form
                      onSubmit={(e) => handleSignQuotation(e, q.id)}
                      className="pt-4 border-t border-foreground/10 grid sm:grid-cols-3 gap-3 items-end"
                    >
                      <div className="space-y-1">
                        <label className="text-xs font-mono text-muted-foreground uppercase">
                          Client Signer Name
                        </label>
                        <input
                          type="text"
                          required
                          value={signerName}
                          onChange={(e) => setSignerName(e.target.value)}
                          className="w-full bg-transparent border border-foreground/15 px-3 py-2 text-sm outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-mono text-muted-foreground uppercase">
                          Signed PDF / Word / Image (Optional)
                        </label>
                        <input
                          type="file"
                          onChange={(e) => setSignedFile(e.target.files?.[0] || null)}
                          className="w-full text-xs font-mono"
                        />
                      </div>
                      <Button type="submit" disabled={busy} className="rounded-full bg-foreground text-background">
                        Save Signed Acceptance
                      </Button>
                    </form>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "installments" && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
                Installment Schedule &amp; Payment History
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    downloadAuthenticatedFile(
                      `/clients/${client.id}/installments/pdf`,
                      `${client.client_code}-installments.pdf`
                    )
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-mono px-3 py-2 border border-foreground/20 hover:border-foreground rounded-full"
                >
                  <Download className="w-3.5 h-3.5" /> History PDF
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadAuthenticatedFile(
                      `/clients/${client.id}/installments/docx`,
                      `${client.client_code}-installments.docx`
                    )
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-mono px-3 py-2 border border-foreground/20 hover:border-foreground rounded-full"
                >
                  <Download className="w-3.5 h-3.5" /> History Word (.docx)
                </button>
              </div>
            </div>

            <form onSubmit={handleAddInstallment} className="p-5 border border-foreground/10 grid sm:grid-cols-5 gap-3 items-end">
              <div className="sm:col-span-2 space-y-1">
                <label className="text-xs font-mono text-muted-foreground uppercase">
                  Milestone / Installment Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Phase 2 — API & Frontend"
                  value={instForm.title}
                  onChange={(e) => setInstForm({ ...instForm, title: e.target.value })}
                  className="w-full bg-transparent border border-foreground/15 px-3 py-2 text-sm outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-mono text-muted-foreground uppercase">
                  Amount (₹)
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  value={instForm.amount}
                  onChange={(e) => setInstForm({ ...instForm, amount: e.target.value })}
                  className="w-full bg-transparent border border-foreground/15 px-3 py-2 text-sm outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-mono text-muted-foreground uppercase">
                  Work Done (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={instForm.work_percentage}
                  onChange={(e) =>
                    setInstForm({ ...instForm, work_percentage: e.target.value })
                  }
                  className="w-full bg-transparent border border-foreground/15 px-3 py-2 text-sm outline-none"
                />
              </div>
              <Button type="submit" disabled={busy} className="rounded-full bg-foreground text-background">
                <Plus className="w-4 h-4 mr-1.5" /> Add
              </Button>
            </form>

            <div className="border border-foreground/10 divide-y divide-foreground/10">
              {(client.installments || []).length === 0 ? (
                <div className="p-6 text-sm text-muted-foreground font-mono">
                  No installments created yet.
                </div>
              ) : (
                client.installments.map((inst: any) => (
                  <div
                    key={inst.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-muted-foreground">
                          #{inst.installment_number}
                        </span>
                        <span className="font-medium text-sm">{inst.title}</span>
                        <span
                          className={`text-xs font-mono px-2 py-0.5 ${
                            inst.status === "PAID"
                              ? "bg-foreground text-background"
                              : "border border-foreground/20 text-muted-foreground"
                          }`}
                        >
                          {inst.status}
                        </span>
                      </div>
                      <div className="text-xs font-mono text-muted-foreground mt-1">
                        {formatINR(inst.amount)} · Work Milestone: {inst.work_percentage}%
                        {inst.paid_at
                          ? ` · Paid ${new Date(inst.paid_at).toLocaleDateString("en-IN")}`
                          : " · Payment Pending"}
                      </div>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => handleToggleInstallmentPaid(inst)}
                      className="rounded-full text-xs shrink-0"
                    >
                      {inst.status === "PAID" ? "Mark Unpaid" : "Mark Paid"}
                    </Button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === "maintenance" && (
          <form onSubmit={handleContinueMaintenance} className="space-y-4 max-w-2xl">
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-mono text-muted-foreground uppercase">
                  Retainer (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={maintForm.retainer_amount}
                  onChange={(e) =>
                    setMaintForm({ ...maintForm, retainer_amount: e.target.value })
                  }
                  className="w-full bg-transparent border border-foreground/15 px-3 py-2 text-sm outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-mono text-muted-foreground uppercase">
                  Billing Cycle
                </label>
                <select
                  value={maintForm.billing_cycle}
                  onChange={(e) =>
                    setMaintForm({ ...maintForm, billing_cycle: e.target.value })
                  }
                  className="w-full bg-background border border-foreground/15 px-3 py-2 text-sm outline-none"
                >
                  <option value="MONTHLY">MONTHLY</option>
                  <option value="QUARTERLY">QUARTERLY</option>
                  <option value="ANNUAL">ANNUAL</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-mono text-muted-foreground uppercase">
                  SLA Tier
                </label>
                <select
                  value={maintForm.sla_tier}
                  onChange={(e) => setMaintForm({ ...maintForm, sla_tier: e.target.value })}
                  className="w-full bg-background border border-foreground/15 px-3 py-2 text-sm outline-none"
                >
                  <option value="STANDARD">STANDARD</option>
                  <option value="PRIORITY">PRIORITY</option>
                  <option value="ENTERPRISE_24X7">ENTERPRISE 24x7</option>
                </select>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-mono text-muted-foreground uppercase">
                  Start Date
                </label>
                <input
                  type="date"
                  value={maintForm.start_date}
                  onChange={(e) => setMaintForm({ ...maintForm, start_date: e.target.value })}
                  className="w-full bg-transparent border border-foreground/15 px-3 py-2 text-sm outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-mono text-muted-foreground uppercase">
                  Next Renewal Date
                </label>
                <input
                  type="date"
                  value={maintForm.next_renewal_date}
                  onChange={(e) =>
                    setMaintForm({ ...maintForm, next_renewal_date: e.target.value })
                  }
                  className="w-full bg-transparent border border-foreground/15 px-3 py-2 text-sm outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-mono text-muted-foreground uppercase">
                Support &amp; Maintenance Scope
              </label>
              <textarea
                rows={3}
                value={maintForm.support_scope}
                onChange={(e) => setMaintForm({ ...maintForm, support_scope: e.target.value })}
                className="w-full bg-transparent border border-foreground/15 px-3 py-2 text-sm outline-none resize-none"
              />
            </div>

            <Button type="submit" disabled={busy} className="rounded-full bg-foreground text-background">
              <Wrench className="w-4 h-4 mr-2" />
              Save &amp; Activate Maintenance Plan
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
