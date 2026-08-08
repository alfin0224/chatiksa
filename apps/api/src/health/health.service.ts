import { Injectable } from '@nestjs/common';
import type { HealthResponse } from '@chatiksa/shared';

@Injectable()
export class HealthService {
  getHealth(): HealthResponse {
    return {
      status: 'ok',
      service: '@chatiksa/api',
      timestamp: new Date().toISOString(),
    };
  }
}
