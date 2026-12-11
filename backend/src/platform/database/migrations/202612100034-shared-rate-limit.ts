import type { MigrationInterface, QueryRunner } from 'typeorm';

// Spec 041. Adds only the counters of sign-in attempts shared by the instances.
// They are temporary: expired rows are deleted by the API itself.
export class SharedRateLimit1796860800034 implements MigrationInterface {
  name = 'SharedRateLimit1796860800034';

  async up(runner: QueryRunner): Promise<void> {
    await runner.query(`
      CREATE TABLE "rate_limit_windows" (
        "key" varchar(250) PRIMARY KEY,
        "hits" integer NOT NULL,
        "expires_at" timestamptz NOT NULL
      )
    `);
  }

  async down(runner: QueryRunner): Promise<void> {
    await runner.query(`DROP TABLE "rate_limit_windows"`);
  }
}
