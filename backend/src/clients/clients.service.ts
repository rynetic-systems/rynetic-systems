import { Injectable, NotFoundException } from "@nestjs/common";
import { DatabaseService } from "../database/database.service";

@Injectable()
export class ClientsService {
  constructor(private readonly db: DatabaseService) {}

  async getDashboardSummary() {
    const [clientsRes, quotesRes, instRes] = await Promise.all([
      this.db.query<{
        total: number;
        scheduled: number;
        active: number;
        closed: number;
        maintenance: number;
      }>(`
        SELECT
          COUNT(*)::int AS total,
          COUNT(*) FILTER (WHERE status IN ('SCHEDULED', 'REQUIREMENTS', 'QUOTED'))::int AS scheduled,
          COUNT(*) FILTER (WHERE status = 'ACTIVE')::int AS active,
          COUNT(*) FILTER (WHERE status = 'CLOSED')::int AS closed,
          COUNT(*) FILTER (WHERE status = 'MAINTENANCE')::int AS maintenance
        FROM clients
      `),
      this.db.query<{ total_quoted: string; advance_collected: string }>(`
        SELECT
          COALESCE(SUM(total_amount), 0)::text AS total_quoted,
          COALESCE(SUM(CASE WHEN advance_paid THEN advance_amount ELSE 0 END), 0)::text AS advance_collected
        FROM quotations
      `),
      this.db.query<{ installments_paid: string; installments_pending: string }>(`
        SELECT
          COALESCE(SUM(CASE WHEN status = 'PAID' THEN amount ELSE 0 END), 0)::text AS installments_paid,
          COALESCE(SUM(CASE WHEN status <> 'PAID' THEN amount ELSE 0 END), 0)::text AS installments_pending
        FROM installments
      `),
    ]);

    const totalQuoted = Number(quotesRes.rows[0]?.total_quoted || 0);
    const totalCollected =
      Number(quotesRes.rows[0]?.advance_collected || 0) +
      Number(instRes.rows[0]?.installments_paid || 0);

    return {
      clients: clientsRes.rows[0],
      financials: {
        totalQuoted,
        totalCollected,
        totalPending: Math.max(0, totalQuoted - totalCollected),
        installmentsPending: Number(instRes.rows[0]?.installments_pending || 0),
      },
    };
  }

  async listClients(status?: string, search?: string) {
    const conditions: string[] = [];
    const params: any[] = [];

    if (status && status !== "ALL") {
      params.push(status);
      conditions.push(`c.status = $${params.length}`);
    }

    if (search && search.trim()) {
      params.push(`%${search.trim()}%`);
      conditions.push(
        `(c.name ILIKE $${params.length} OR c.company ILIKE $${params.length} OR c.client_code ILIKE $${params.length} OR c.email ILIKE $${params.length})`
      );
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const res = await this.db.query(
      `SELECT
        c.*,
        COALESCE((SELECT SUM(q.total_amount) FROM quotations q WHERE q.client_id = c.id), 0)::float AS total_quoted,
        (
          COALESCE((SELECT SUM(CASE WHEN q.advance_paid THEN q.advance_amount ELSE 0 END) FROM quotations q WHERE q.client_id = c.id), 0) +
          COALESCE((SELECT SUM(CASE WHEN i.status = 'PAID' THEN i.amount ELSE 0 END) FROM installments i WHERE i.client_id = c.id), 0)
        )::float AS total_collected
      FROM clients c
      ${where}
      ORDER BY c.created_at DESC`,
      params
    );

    return res.rows;
  }

  async getClientDetail(id: string) {
    const clientRes = await this.db.query("SELECT * FROM clients WHERE id = $1", [id]);
    const client = clientRes.rows[0];
    if (!client) throw new NotFoundException("Client not found");

    const [requirementsRes, quotationsRes, installmentsRes, maintenanceRes] = await Promise.all([
      this.db.query(
        "SELECT * FROM requirements WHERE client_id = $1 ORDER BY created_at ASC",
        [id]
      ),
      this.db.query(
        "SELECT * FROM quotations WHERE client_id = $1 ORDER BY created_at DESC",
        [id]
      ),
      this.db.query(
        "SELECT * FROM installments WHERE client_id = $1 ORDER BY installment_number ASC, created_at ASC",
        [id]
      ),
      this.db.query("SELECT * FROM maintenance_plans WHERE client_id = $1", [id]),
    ]);

    return {
      ...client,
      requirements: requirementsRes.rows,
      quotations: quotationsRes.rows,
      installments: installmentsRes.rows,
      maintenancePlan: maintenanceRes.rows[0] || null,
    };
  }

  async createClient(dto: {
    name: string;
    company?: string;
    email?: string;
    phone?: string;
    location?: string;
    project_types?: string[];
    scheduled_at?: string;
    notes?: string;
  }) {
    const countRes = await this.db.query<{ count: number }>(
      "SELECT COUNT(*)::int AS count FROM clients"
    );
    const nextNum = (countRes.rows[0]?.count || 0) + 1;
    const clientCode = `RYN-${String(nextNum).padStart(3, "0")}`;

    const res = await this.db.query(
      `INSERT INTO clients (client_code, name, company, email, phone, location, project_types, status, scheduled_at, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'SCHEDULED', $8, $9)
       RETURNING *`,
      [
        clientCode,
        dto.name,
        dto.company || null,
        dto.email || null,
        dto.phone || null,
        dto.location || null,
        dto.project_types && dto.project_types.length > 0 ? dto.project_types : ["WEB"],
        dto.scheduled_at || new Date().toISOString(),
        dto.notes || null,
      ]
    );
    return res.rows[0];
  }

  async updateClient(id: string, dto: Record<string, any>) {
    const existing = await this.db.query("SELECT * FROM clients WHERE id = $1", [id]);
    if (!existing.rows[0]) throw new NotFoundException("Client not found");

    const cur = existing.rows[0];
    const res = await this.db.query(
      `UPDATE clients
       SET name = $2,
           company = $3,
           email = $4,
           phone = $5,
           location = $6,
           project_types = $7,
           status = $8,
           work_progress = $9,
           notes = $10,
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [
        id,
        dto.name ?? cur.name,
        dto.company ?? cur.company,
        dto.email ?? cur.email,
        dto.phone ?? cur.phone,
        dto.location ?? cur.location,
        dto.project_types ?? cur.project_types,
        dto.status ?? cur.status,
        dto.work_progress !== undefined ? Math.max(0, Math.min(100, Number(dto.work_progress))) : cur.work_progress,
        dto.notes ?? cur.notes,
      ]
    );
    return res.rows[0];
  }

  async closeClient(id: string) {
    const res = await this.db.query(
      `UPDATE clients
       SET status = 'CLOSED',
           work_progress = 100,
           closed_at = NOW(),
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [id]
    );
    if (!res.rows[0]) throw new NotFoundException("Client not found");
    return res.rows[0];
  }

  async continueToMaintenance(
    id: string,
    dto: {
      retainer_amount?: number;
      billing_cycle?: string;
      sla_tier?: string;
      start_date?: string;
      next_renewal_date?: string;
      support_scope?: string;
      notes?: string;
    }
  ) {
    const clientRes = await this.db.query(
      `UPDATE clients
       SET status = 'MAINTENANCE',
           work_progress = 100,
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [id]
    );
    if (!clientRes.rows[0]) throw new NotFoundException("Client not found");

    const planRes = await this.db.query(
      `INSERT INTO maintenance_plans (client_id, retainer_amount, billing_cycle, sla_tier, start_date, next_renewal_date, support_scope, is_active, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, TRUE, $8)
       ON CONFLICT (client_id) DO UPDATE SET
         retainer_amount = EXCLUDED.retainer_amount,
         billing_cycle = EXCLUDED.billing_cycle,
         sla_tier = EXCLUDED.sla_tier,
         start_date = EXCLUDED.start_date,
         next_renewal_date = EXCLUDED.next_renewal_date,
         support_scope = EXCLUDED.support_scope,
         is_active = TRUE,
         notes = EXCLUDED.notes,
         updated_at = NOW()
       RETURNING *`,
      [
        id,
        Number(dto.retainer_amount || 0),
        dto.billing_cycle || "MONTHLY",
        dto.sla_tier || "STANDARD",
        dto.start_date || new Date().toISOString().slice(0, 10),
        dto.next_renewal_date || null,
        dto.support_scope || "Ongoing monitoring, bug fixes, security patches, and uptime support.",
        dto.notes || null,
      ]
    );

    return { client: clientRes.rows[0], maintenancePlan: planRes.rows[0] };
  }

  // Requirements Outreach
  async addRequirement(clientId: string, dto: { title: string; description?: string; category?: string; outreach_status?: string; priority?: string }) {
    const res = await this.db.query(
      `INSERT INTO requirements (client_id, title, description, category, outreach_status, priority)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        clientId,
        dto.title,
        dto.description || null,
        dto.category || "WEB",
        dto.outreach_status || "DRAFT",
        dto.priority || "MEDIUM",
      ]
    );
    await this.db.query(
      `UPDATE clients SET status = CASE WHEN status = 'SCHEDULED' THEN 'REQUIREMENTS' ELSE status END, updated_at = NOW() WHERE id = $1`,
      [clientId]
    );
    return res.rows[0];
  }

  async updateRequirement(reqId: string, dto: Record<string, any>) {
    const existing = await this.db.query("SELECT * FROM requirements WHERE id = $1", [reqId]);
    if (!existing.rows[0]) throw new NotFoundException("Requirement not found");
    const cur = existing.rows[0];
    const res = await this.db.query(
      `UPDATE requirements
       SET title = $2, description = $3, category = $4, outreach_status = $5, priority = $6, updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [
        reqId,
        dto.title ?? cur.title,
        dto.description ?? cur.description,
        dto.category ?? cur.category,
        dto.outreach_status ?? cur.outreach_status,
        dto.priority ?? cur.priority,
      ]
    );
    return res.rows[0];
  }

  async deleteRequirement(reqId: string) {
    await this.db.query("DELETE FROM requirements WHERE id = $1", [reqId]);
    return { ok: true };
  }

  // Quotations & Acceptance Documents
  async createQuotation(
    clientId: string,
    dto: {
      title: string;
      to_whom_statement?: string;
      line_items?: Array<{ label: string; description?: string; amount: number }>;
      development_charges?: number;
      service_charges?: number;
      advance_amount?: number;
      advance_paid?: boolean;
      valid_until?: string;
      terms?: string;
    }
  ) {
    const clientRes = await this.db.query("SELECT * FROM clients WHERE id = $1", [clientId]);
    const client = clientRes.rows[0];
    if (!client) throw new NotFoundException("Client not found");

    const countRes = await this.db.query<{ count: number }>(
      "SELECT COUNT(*)::int AS count FROM quotations"
    );
    const quoteNumber = `QT-${new Date().getFullYear()}-${String((countRes.rows[0]?.count || 0) + 1).padStart(3, "0")}`;

    const items = Array.isArray(dto.line_items) ? dto.line_items : [];
    const itemsSum = items.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const devCharges = Number(dto.development_charges || 0);
    const svcCharges = Number(dto.service_charges || 0);
    const totalAmount = itemsSum + devCharges + svcCharges;

    const defaultStatement = `To Whomsoever It May Concern: This official quotation and service acceptance agreement outlines the development charges, service charges, and project milestones agreed between Rynetic Systems and ${client.name}${client.company ? ` (${client.company})` : ""}.`;

    const res = await this.db.query(
      `INSERT INTO quotations (
        client_id, quote_number, title, to_whom_statement, line_items,
        development_charges, service_charges, total_amount,
        advance_amount, advance_paid, advance_paid_at, status, valid_until, terms
      )
      VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7, $8, $9, $10, $11, 'SENT', $12, $13)
      RETURNING *`,
      [
        clientId,
        quoteNumber,
        dto.title,
        dto.to_whom_statement || defaultStatement,
        JSON.stringify(items),
        devCharges,
        svcCharges,
        totalAmount,
        Number(dto.advance_amount || 0),
        Boolean(dto.advance_paid),
        dto.advance_paid ? new Date().toISOString() : null,
        dto.valid_until || null,
        dto.terms ||
          "1. Work commences upon receipt of the agreed advance payment.\n2. Subsequent installments are tied to milestone completion.\n3. Source code and deployment credentials are handed over upon final settlement.",
      ]
    );

    await this.db.query(
      `UPDATE clients SET status = CASE WHEN status IN ('SCHEDULED', 'REQUIREMENTS') THEN 'QUOTED' ELSE status END, updated_at = NOW() WHERE id = $1`,
      [clientId]
    );

    return res.rows[0];
  }

  async updateQuotation(quoteId: string, dto: Record<string, any>) {
    const existing = await this.db.query("SELECT * FROM quotations WHERE id = $1", [quoteId]);
    if (!existing.rows[0]) throw new NotFoundException("Quotation not found");
    const cur = existing.rows[0];

    const advancePaid = dto.advance_paid !== undefined ? Boolean(dto.advance_paid) : cur.advance_paid;
    const res = await this.db.query(
      `UPDATE quotations
       SET status = $2,
           advance_paid = $3,
           advance_paid_at = CASE WHEN $3 = TRUE AND advance_paid_at IS NULL THEN NOW() ELSE advance_paid_at END,
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [quoteId, dto.status ?? cur.status, advancePaid]
    );
    return res.rows[0];
  }

  async signQuotation(
    quoteId: string,
    dto: {
      signer_name?: string;
      signature_data?: string;
      signed_document_path?: string;
      signed_document_name?: string;
    }
  ) {
    const res = await this.db.query(
      `UPDATE quotations
       SET signer_name = COALESCE($2, signer_name),
           signature_data = COALESCE($3, signature_data),
           signed_document_path = COALESCE($4, signed_document_path),
           signed_document_name = COALESCE($5, signed_document_name),
           signed_at = NOW(),
           status = 'SIGNED',
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [
        quoteId,
        dto.signer_name || null,
        dto.signature_data || null,
        dto.signed_document_path || null,
        dto.signed_document_name || null,
      ]
    );
    const quote = res.rows[0];
    if (!quote) throw new NotFoundException("Quotation not found");

    await this.db.query(
      `UPDATE clients SET status = CASE WHEN status IN ('SCHEDULED', 'REQUIREMENTS', 'QUOTED') THEN 'ACTIVE' ELSE status END, updated_at = NOW() WHERE id = $1`,
      [quote.client_id]
    );

    return quote;
  }

  async getQuotationWithClient(quoteId: string) {
    const quoteRes = await this.db.query("SELECT * FROM quotations WHERE id = $1", [quoteId]);
    const quotation = quoteRes.rows[0];
    if (!quotation) throw new NotFoundException("Quotation not found");

    const clientRes = await this.db.query("SELECT * FROM clients WHERE id = $1", [
      quotation.client_id,
    ]);
    return { quotation, client: clientRes.rows[0] };
  }

  // Installments & Billing
  async createInstallment(
    clientId: string,
    dto: {
      quotation_id?: string;
      title: string;
      amount: number;
      work_percentage?: number;
      due_date?: string;
      status?: string;
      payment_method?: string;
      payment_reference?: string;
      notes?: string;
    }
  ) {
    const countRes = await this.db.query<{ max_num: number }>(
      "SELECT COALESCE(MAX(installment_number), 0)::int AS max_num FROM installments WHERE client_id = $1",
      [clientId]
    );
    const nextNum = (countRes.rows[0]?.max_num || 0) + 1;
    const status = dto.status === "PAID" ? "PAID" : "UNPAID";

    const res = await this.db.query(
      `INSERT INTO installments (
        client_id, quotation_id, installment_number, title, amount, work_percentage,
        due_date, status, paid_at, payment_method, payment_reference, notes
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *`,
      [
        clientId,
        dto.quotation_id || null,
        nextNum,
        dto.title,
        Number(dto.amount || 0),
        Math.max(0, Math.min(100, Number(dto.work_percentage || 0))),
        dto.due_date || null,
        status,
        status === "PAID" ? new Date().toISOString() : null,
        dto.payment_method || null,
        dto.payment_reference || null,
        dto.notes || null,
      ]
    );
    return res.rows[0];
  }

  async updateInstallment(instId: string, dto: Record<string, any>) {
    const existing = await this.db.query("SELECT * FROM installments WHERE id = $1", [instId]);
    if (!existing.rows[0]) throw new NotFoundException("Installment not found");
    const cur = existing.rows[0];

    const newStatus = dto.status ?? cur.status;
    const paidAt =
      newStatus === "PAID" ? cur.paid_at || new Date().toISOString() : null;

    const res = await this.db.query(
      `UPDATE installments
       SET title = $2,
           amount = $3,
           work_percentage = $4,
           due_date = $5,
           status = $6,
           paid_at = $7,
           payment_method = $8,
           payment_reference = $9,
           notes = $10,
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [
        instId,
        dto.title ?? cur.title,
        dto.amount !== undefined ? Number(dto.amount) : cur.amount,
        dto.work_percentage !== undefined ? Number(dto.work_percentage) : cur.work_percentage,
        dto.due_date ?? cur.due_date,
        newStatus,
        paidAt,
        dto.payment_method ?? cur.payment_method,
        dto.payment_reference ?? cur.payment_reference,
        dto.notes ?? cur.notes,
      ]
    );
    return res.rows[0];
  }
}
