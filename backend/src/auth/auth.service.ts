import { Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcryptjs";
import * as crypto from "node:crypto";
import { DatabaseService } from "../database/database.service";

export interface AuthenticatedAdmin {
  id: string;
  email: string;
  name: string;
  sessionToken: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly db: DatabaseService,
    private readonly jwtService: JwtService
  ) {}

  async login(
    email: string,
    password: string,
    userAgent?: string,
    ipAddress?: string
  ) {
    const res = await this.db.query<{
      id: string;
      email: string;
      name: string;
      password_hash: string;
    }>(
      "SELECT id, email, name, password_hash FROM admins WHERE email = $1",
      [email.trim().toLowerCase()]
    );

    const admin = res.rows[0];
    if (!admin) {
      throw new UnauthorizedException("Invalid credentials");
    }

    const valid = await bcrypt.compare(password, admin.password_hash);
    if (!valid) {
      throw new UnauthorizedException("Invalid credentials");
    }

    const sessionToken = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await this.db.query(
      `INSERT INTO admin_sessions (admin_id, session_token, user_agent, ip_address, expires_at)
       VALUES ($1, $2, $3, $4, $5)`,
      [admin.id, sessionToken, userAgent || null, ipAddress || null, expiresAt]
    );

    const payload = {
      sub: admin.id,
      email: admin.email,
      name: admin.name,
      sid: sessionToken,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    return {
      admin: { id: admin.id, email: admin.email, name: admin.name },
      accessToken,
      sessionToken,
      expiresAt,
    };
  }

  async verifyToken(token: string, cookieSessionToken?: string): Promise<AuthenticatedAdmin> {
    try {
      const payload = await this.jwtService.verifyAsync<{
        sub: string;
        email: string;
        name: string;
        sid: string;
      }>(token);

      const sessionToken = cookieSessionToken || payload.sid;
      if (!sessionToken || sessionToken !== payload.sid) {
        throw new UnauthorizedException("Session mismatch");
      }

      const sessionRes = await this.db.query<{ id: string; expires_at: Date; revoked_at: Date | null }>(
        `SELECT id, expires_at, revoked_at
         FROM admin_sessions
         WHERE session_token = $1 AND admin_id = $2`,
        [sessionToken, payload.sub]
      );

      const session = sessionRes.rows[0];
      if (!session || session.revoked_at || new Date(session.expires_at) < new Date()) {
        throw new UnauthorizedException("Session expired or revoked");
      }

      return {
        id: payload.sub,
        email: payload.email,
        name: payload.name,
        sessionToken,
      };
    } catch {
      throw new UnauthorizedException("Authentication required");
    }
  }

  async logout(sessionToken?: string) {
    if (!sessionToken) return;
    await this.db.query(
      "UPDATE admin_sessions SET revoked_at = NOW() WHERE session_token = $1",
      [sessionToken]
    );
  }
}
