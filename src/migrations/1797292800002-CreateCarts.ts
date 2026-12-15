import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateCarts1797292800002 implements MigrationInterface {
  name = 'CreateCarts1797292800002';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "carts" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "user_id" uuid NOT NULL,
        "status" varchar(20) NOT NULL DEFAULT 'active',
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_carts" PRIMARY KEY ("id"),
        CONSTRAINT "FK_carts_user" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE RESTRICT,
        CONSTRAINT "CHK_carts_status" CHECK ("status" IN ('active', 'converted', 'abandoned'))
      )
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX "UQ_carts_active_user" ON "carts" ("user_id")
      WHERE "status" = 'active'
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_carts_user_created" ON "carts" ("user_id", "created_at")
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE "carts"');
  }
}
