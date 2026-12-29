import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { Request } from "express";
import { AuthService } from "./auth.service";

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request & { admin?: any }>();
    const cookieToken = req.cookies?.rynetic_access_token;
    const cookieSession = req.cookies?.rynetic_session_token;
    const authHeader = req.headers.authorization;
    const bearerToken =
      authHeader && authHeader.startsWith("Bearer ")
        ? authHeader.slice(7)
        : undefined;

    const token = cookieToken || bearerToken;
    if (!token) {
      throw new UnauthorizedException("Authentication required");
    }

    req.admin = await this.authService.verifyToken(token, cookieSession);
    return true;
  }
}
