import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import {
  loginRequestSchema,
  registerRequestSchema,
  selectWorkspaceRequestSchema,
} from '@chatiksa/shared';
import { parseBody } from '../common/parse-body';
import { AuthService } from './auth.service';
import { AuthGuard, type AuthedRequest } from './auth.guard';
import { SESSION_COOKIE, SESSION_TTL_DAYS } from './auth.constants';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  private setSessionCookie(res: Response, token: string) {
    res.cookie(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: SESSION_TTL_DAYS * 24 * 60 * 60 * 1000,
    });
  }

  private clearSessionCookie(res: Response) {
    res.clearCookie(SESSION_COOKIE, { path: '/' });
  }

  private readToken(req: AuthedRequest): string | undefined {
    return (
      req.cookies?.[SESSION_COOKIE] ??
      (req.headers.authorization?.startsWith('Bearer ')
        ? req.headers.authorization.slice('Bearer '.length)
        : undefined)
    );
  }

  @Post('register')
  async register(
    @Body() body: unknown,
    @Req() req: AuthedRequest,
    @Res({ passthrough: true }) res: Response,
  ) {
    const input = parseBody(registerRequestSchema, body);
    const { token, me } = await this.auth.register(input, {
      userAgent: req.headers['user-agent'],
      ipAddress: req.ip,
    });
    this.setSessionCookie(res, token);
    return me;
  }

  @Post('login')
  async login(
    @Body() body: unknown,
    @Req() req: AuthedRequest,
    @Res({ passthrough: true }) res: Response,
  ) {
    const input = parseBody(loginRequestSchema, body);
    const { token, me } = await this.auth.login(input, {
      userAgent: req.headers['user-agent'],
      ipAddress: req.ip,
    });
    this.setSessionCookie(res, token);
    return me;
  }

  @Post('logout')
  async logout(@Req() req: AuthedRequest, @Res({ passthrough: true }) res: Response) {
    await this.auth.logout(this.readToken(req));
    this.clearSessionCookie(res);
    return { ok: true };
  }

  @Get('me')
  @UseGuards(AuthGuard)
  me(@Req() req: AuthedRequest) {
    return {
      user: req.auth!.user,
      workspace: req.auth!.workspace,
      workspaces: req.auth!.workspaces,
    };
  }

  @Post('workspace/select')
  @UseGuards(AuthGuard)
  async selectWorkspace(@Body() body: unknown, @Req() req: AuthedRequest) {
    const input = parseBody(selectWorkspaceRequestSchema, body);
    const token = this.readToken(req);
    if (!token) throw new UnauthorizedException('Not authenticated');
    return this.auth.selectWorkspace(token, input.workspaceId);
  }
}
