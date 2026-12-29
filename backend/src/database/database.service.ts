import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { Pool, QueryResult, QueryResultRow } from "pg";
import * as path from "node:path";
import * as bcrypt from "bcryptjs";
import runner from "node-pg-migrate";

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(DatabaseService.name);
  public readonly pool: Pool;

  constructor() {
    const connectionString =
      process.env.DATABASE_URL ||
      "postgresql://postgres:postgres@localhost:5432/rynetic";

    const isSupabase =
      connectionString.includes("supabase.com") ||
      connectionString.includes("supabase.co");
    const useSsl = process.env.DATABASE_SSL === "true" || isSupabase;

    this.pool = new Pool({
      connectionString,
      ssl: useSsl ? { rejectUnauthorized: false } : undefined,
      max: 10,
    });
  }

  async onModuleInit() {
    await this.pool.query("SELECT 1");
    this.logger.log("Connected to PostgreSQL database");

    if (process.env.AUTO_MIGRATE !== "false") {
      await this.runMigrations();
    }

    await this.seedDefaultAdmin();
  }

  async onModuleDestroy() {
    await this.pool.end();
  }

  async runMigrations() {
    const migrationsDir = path.resolve(process.cwd(), "migrations");
    const connectionString =
      process.env.DATABASE_URL ||
      "postgresql://postgres:postgres@localhost:5432/rynetic";
    const isSupabase =
      connectionString.includes("supabase.com") ||
      connectionString.includes("supabase.co");
    const useSsl = process.env.DATABASE_SSL === "true" || isSupabase;

    this.logger.log(`Running Flyway-style PostgreSQL migrations from ${migrationsDir}`);
    await runner({
      databaseUrl: useSsl
        ? { connectionString, ssl: { rejectUnauthorized: false } }
        : connectionString,
      dir: migrationsDir,
      direction: "up",
      migrationsTable: "pgmigrations",
      count: Infinity,
      log: (msg) => this.logger.log(msg),
    });
  }

  async seedDefaultAdmin() {
    const existing = await this.pool.query("SELECT COUNT(*)::int AS count FROM admins");
    if (existing.rows[0]?.count > 0) return;

    const email = process.env.ADMIN_EMAIL || "arewealilcompany@gmail.com";
    const password = process.env.ADMIN_PASSWORD || "Rynetic@2026";
    const name = process.env.ADMIN_NAME || "Rynetic Admin";
    const passwordHash = await bcrypt.hash(password, 12);

    await this.pool.query(
      "INSERT INTO admins (email, name, password_hash) VALUES ($1, $2, $3) ON CONFLICT (email) DO NOTHING",
      [email.toLowerCase(), name, passwordHash]
    );
    this.logger.log(`Seeded default admin account: ${email}`);
  }

  async query<T extends QueryResultRow = any>(
    text: string,
    params?: any[]
  ): Promise<QueryResult<T>> {
    return this.pool.query<T>(text, params);
  }
}
