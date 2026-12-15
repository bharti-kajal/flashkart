import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUsers1797292800000 implements MigrationInterface {
  name = 'CreateUsers1797292800000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "users" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "name" varchar(150) NOT NULL,
        "email" varchar(254) NOT NULL,
        "phone" varchar(16),
        "pwd" text NOT NULL,
        "status" varchar(20) NOT NULL DEFAULT 'pending',
        "is_deleted" boolean NOT NULL DEFAULT false,
        "email_verified_at" timestamptz,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_users" PRIMARY KEY ("id"),
        CONSTRAINT "CHK_users_status" CHECK ("status" IN ('active', 'blocked', 'pending'))
      )
    `);
    // Deleted accounts retain their email to prevent accidental identity reuse.
    await queryRunner.query(
      `CREATE UNIQUE INDEX "UQ_users_email_lower" ON "users" (lower("email"))`,
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE "users"');
  }
}
