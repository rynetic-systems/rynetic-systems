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

    const isSecure = process.env.COOKIE_SECURE === "true";
    const maxAge = 7 * 24 * 60 * 60 * 1000;

    res.cookie("rynetic_access_token", result.accessToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: isSecure,
      path: "/",
      maxAge,
    });

    res.cookie("rynetic_session_token", result.sessionToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: isSecure,
      path: "/",
      maxAge,
    });

    return {
      admin: result.admin,
      expiresAt: result.expiresAt,
    };
  }

  @Post("logout")
  @HttpCode(200)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const sessionToken = req.cookies?.rynetic_session_token;
    await this.authService.logout(sessionToken);

    res.clearCookie("rynetic_access_token", { path: "/" });
    res.clearCookie("rynetic_session_token", { path: "/" });

    return { ok: true };
  }

  @Get("me")
  @UseGuards(AuthGuard)
  me(@Req() req: Request & { admin?: any }) {
    return { admin: req.admin };
  }
}
