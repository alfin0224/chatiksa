import { sql } from 'drizzle-orm';
import type { ExtractTablesWithRelations } from 'drizzle-orm';
import type { PgTransaction } from 'drizzle-orm/pg-core';
import type { PostgresJsQueryResultHKT } from 'drizzle-orm/postgres-js';
import type { createDb } from './client';
import * as schema from './schema';

export type Db = ReturnType<typeof createDb>;
export type DbTransaction = PgTransaction<
  PostgresJsQueryResultHKT,
  typeof schema,
  ExtractTablesWithRelations<typeof schema>
>;

export type TenantContext = {
  tenantId: string;
  userId: string;
  workspaceId?: string | null;
};

/**
 * Run work inside a transaction with RLS bypass (auth bootstrap / login).
 */
export async function withRlsBypass<T>(
  db: Db,
  fn: (tx: DbTransaction) => Promise<T>,
): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select set_config('app.rls_bypass', 'on', true)`);
    return fn(tx);
  });
}

/**
 * Run work inside a transaction with tenant/user RLS context set.
 */
export async function withTenantContext<T>(
  db: Db,
  ctx: TenantContext,
  fn: (tx: DbTransaction) => Promise<T>,
): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select set_config('app.rls_bypass', 'off', true)`);
    await tx.execute(sql`select set_config('app.tenant_id', ${ctx.tenantId}, true)`);
    await tx.execute(sql`select set_config('app.user_id', ${ctx.userId}, true)`);
    if (ctx.workspaceId) {
      await tx.execute(sql`select set_config('app.workspace_id', ${ctx.workspaceId}, true)`);
    } else {
      await tx.execute(sql`select set_config('app.workspace_id', '', true)`);
    }
    return fn(tx);
  });
}
