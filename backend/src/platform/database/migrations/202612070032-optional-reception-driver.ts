import type { MigrationInterface, QueryRunner } from 'typeorm';

// Spec 031 (CL-31-19): a purchase may be recorded without a driver. Relaxes
// "receptions"."driver_name" to accept NULL and keeps refusing a blank name.
// No data changes, and the previous API still works: it always sends a driver.
export class OptionalReceptionDriver1796601600032 implements MigrationInterface {
  name = 'OptionalReceptionDriver1796601600032';

  async up(runner: QueryRunner): Promise<void> {
    await runner.query(
      `ALTER TABLE "receptions" ALTER COLUMN "driver_name" DROP NOT NULL`,
    );
    await runner.query(
      `ALTER TABLE "receptions" DROP CONSTRAINT IF EXISTS "ck_receptions_driver_name_nonblank"`,
    );
    await runner.query(
      `ALTER TABLE "receptions" ADD CONSTRAINT "ck_receptions_driver_name_nonblank" CHECK ("driver_name" IS NULL OR btrim("driver_name") <> '')`,
    );
  }

  // Receptions saved without a driver keep a visible mark instead of being lost.
  async down(runner: QueryRunner): Promise<void> {
    await runner.query(
      `UPDATE "receptions" SET "driver_name" = 'Sin conductor' WHERE "driver_name" IS NULL`,
    );
    await runner.query(
      `ALTER TABLE "receptions" DROP CONSTRAINT IF EXISTS "ck_receptions_driver_name_nonblank"`,
    );
    await runner.query(
      `ALTER TABLE "receptions" ADD CONSTRAINT "ck_receptions_driver_name_nonblank" CHECK (btrim("driver_name") <> '')`,
    );
    await runner.query(
      `ALTER TABLE "receptions" ALTER COLUMN "driver_name" SET NOT NULL`,
    );
  }
}
