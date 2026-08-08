import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { createDb, type Db } from '@chatiksa/db';

@Injectable()
export class DatabaseService implements OnModuleDestroy {
  readonly db: Db = createDb(process.env.DATABASE_URL);

  async onModuleDestroy() {
    // postgres-js client is closed by process exit; no-op for scaffold
  }
}
