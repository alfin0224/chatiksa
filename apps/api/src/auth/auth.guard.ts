import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import { AuthService } from './auth.service';
import { SESSION_COOKIE } from './auth.constants';
import type { AuthSessionContext } from './auth.types';

export type AuthedRequest = Request & { auth?: AuthSessionContext };

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly auth: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<AuthedRequest>();
    const token = this.extractToken(req);
    const session = await this.auth.resolveSession(token);
    if (!session) {
      throw new UnauthorizedException('Not authenticated');
    }
    req.auth = session;
    return true;
  }

  private extractToken(req: Request): string | undefined {
    const cookieToken = (req as Request & { cookies?: Record<string, string> }).cookies?.[
      SESSION_COOKIE
    ];
    if (cookieToken) return cookieToken;

    const header = req.headers.authorization;
    if (header?.startsWith('Bearer ')) {
      return header.slice('Bearer '.length);
    }
    return undefined;
  }
}
