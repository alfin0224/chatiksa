import { BadRequestException } from '@nestjs/common';
import type { ZodTypeAny, z } from 'zod';

export function parseBody<T extends ZodTypeAny>(schema: T, body: unknown): z.infer<T> {
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    throw new BadRequestException({
      message: 'Validation failed',
      issues: parsed.error.flatten(),
    });
  }
  return parsed.data;
}
