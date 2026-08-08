import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { AuthGuard, type AuthedRequest } from '../auth/auth.guard';

@Controller('workspaces')
@UseGuards(AuthGuard)
export class WorkspacesController {
  @Get()
  list(@Req() req: AuthedRequest) {
    return {
      current: req.auth!.workspace,
      items: req.auth!.workspaces,
    };
  }
}
