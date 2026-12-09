import type { MigrationInterface, QueryRunner } from 'typeorm';

// Spec 037. Adds only:
// - the reason of a voided sale, so a retried void is compared with it; sales
//   already voided take it from their audit event, which is left untouched;
// - one cash movement of each category per origin, the last barrier against
//   paying or collecting the same record twice.
// Nothing is deleted. If a database already held a repeated movement the index
// fails and the whole migration is rolled back, to be reviewed by a person.
export class ConcurrencyControls1796688000033 implements MigrationInterface {
  name = 'ConcurrencyControls1796688000033';

  async up(runner: QueryRunner): Promise<void> {
    await runner.query(
      `ALTER TABLE "sales" ADD COLUMN "void_reason" varchar(240)`,
    );
    await runner.query(`
      UPDATE "sales" s SET "void_reason" = left(e."details"->>'reason', 240)
      FROM "audit_events" e
      WHERE s."state" = 'voided' AND e."action" = 'sale.voided'
        AND e."resource_id" = s."id" AND e."business_id" = s."business_id"
    `);
    await runner.query(
      `CREATE UNIQUE INDEX "uq_cash_movements_business_category_source" ON "cash_movements" ("business_id", "category", "source_id")`,
    );
  }

  async down(runner: QueryRunner): Promise<void> {
    await runner.query(
      `DROP INDEX "uq_cash_movements_business_category_source"`,
    );
    await runner.query(`ALTER TABLE "sales" DROP COLUMN "void_reason"`);
  }
}
