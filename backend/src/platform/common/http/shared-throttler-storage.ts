import { createHash } from 'node:crypto';
import type { ExecutionContext, OnApplicationShutdown } from '@nestjs/common';
import {
  ThrottlerStorageService,
  type ThrottlerStorage,
} from '@nestjs/throttler';
import type { DataSource } from 'typeorm';

const SHARED = 'credential:';

// Spec 041 (RQ-41-01): key of the routes that receive a password. The address is
// kept only as a digest.
export function credentialKey(
  context: ExecutionContext,
  tracker: string,
  throttlerName: string,
): string {
  const route = `${context.getClass().name}.${context.getHandler().name}`;
  const digest = createHash('sha256').update(tracker).digest('base64url');
  return `${SHARED}${throttlerName}:${route}:${digest}`;
}

// Each instance counted its own sign-ins, so two instances allowed twice the
// limit. Those counts live in PostgreSQL; the ordinary ones stay in memory, so
// the other requests do not cost a write.
export class SharedThrottlerStorage
  implements ThrottlerStorage, OnApplicationShutdown
{
  private readonly local = new ThrottlerStorageService();

  constructor(private readonly dataSource: DataSource) {}

  async increment(
    key: string,
    ttl: number,
    limit: number,
    blockDuration: number,
    throttlerName: string,
  ) {
    if (!key.startsWith(SHARED))
      return this.local.increment(
        key,
        ttl,
        limit,
        blockDuration,
        throttlerName,
      );

    await this.dataSource.query(
      `DELETE FROM "rate_limit_windows" WHERE "expires_at" <= clock_timestamp()`,
    );
    // One statement: the row lock orders the attempts of every instance. The
    // attempt that passes the limit starts the block; later ones do not extend it.
    const [row] = await this.dataSource.query<
      { hits: number; seconds: number }[]
    >(
      `INSERT INTO "rate_limit_windows" AS w ("key", "hits", "expires_at")
       VALUES ($1, 1, clock_timestamp() + $2 * interval '1 millisecond')
       ON CONFLICT ("key") DO UPDATE SET
         "hits" = LEAST(w."hits" + 1, $3 + 1),
         "expires_at" = CASE WHEN w."hits" = $3
           THEN clock_timestamp() + $4 * interval '1 millisecond'
           ELSE w."expires_at" END
       RETURNING "hits", GREATEST(CEIL(EXTRACT(EPOCH FROM "expires_at" - clock_timestamp())), 0)::int AS "seconds"`,
      [key, ttl, limit, blockDuration],
    );
    const { hits, seconds } = row!;
    const isBlocked = hits > limit;
    return {
      totalHits: hits,
      timeToExpire: seconds,
      isBlocked,
      timeToBlockExpire: isBlocked ? seconds : 0,
    };
  }

  onApplicationShutdown() {
    this.local.onApplicationShutdown();
  }
}
