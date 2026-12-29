import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Req,
  Res,
  UseGuards,
} from "@nestjs/common";
import { Request, Response } from "express";
import { AuthGuard } from "./auth.guard";
import { AuthService } from "./auth.service";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("login")
  @HttpCode(200)
  async login(
    @Body() body: { email: string; password: string },
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response
  ) {
    const result = await this.authService.login(
      body.email || "",
      body.password || "",
      req.headers["user-agent"],
      req.ip
    );

    const isSecure =
      process.env.COOKIE_SECURE === "true" ||
      req.secure ||
      req.headers["x-forwarded-proto"] === "https";
    const sameSite = isSecure ? ("none" as const) : ("lax" as const);
    const maxAge = 7 * 24 * 60 * 60 * 1000;

    res.cookie("rynetic_access_token", result.accessToken, {
      httpOnly: true,
      sameSite,
      secure: isSecure,
      path: "/",
      maxAge,
    });

    res.cookie("rynetic_session_token", result.sessionToken, {
      httpOnly: true,
      sameSite,
      secure: isSecure,
      path: "/",
      maxAge,
    });

    return {
      admin: result.admin,
      accessToken: result.accessToken,
      expiresAt: result.expiresAt,
    };
  }

  @Post("logout")
  @HttpCode(200)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const sessionToken = req.cookies?.rynetic_session_token;
    await this.authService.logout(sessionToken);

    const isSecure =
      process.env.COOKIE_SECURE === "true" ||
      req.secure ||
      req.headers["x-forwarded-proto"] === "https";
    const sameSite = isSecure ? ("none" as const) : ("lax" as const);

    res.clearCookie("rynetic_access_token", { path: "/", sameSite, secure: isSecure });
    res.clearCookie("rynetic_session_token", { path: "/", sameSite, secure: isSecure });

    return { ok: true };
  }

  @Get("me")
  @UseGuards(AuthGuard)
  me(@Req() req: Request & { admin?: any }) {
    return { admin: req.admin };
  }
}
