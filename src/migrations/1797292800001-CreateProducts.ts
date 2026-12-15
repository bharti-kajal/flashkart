import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateProducts1797292800001 implements MigrationInterface {
  name = 'CreateProducts1797292800001';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "products" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "sku" varchar(64) NOT NULL,
        "name" varchar(200) NOT NULL,
        "description" text,
        "price" numeric(12,2) NOT NULL,
        "currency" varchar(3) NOT NULL DEFAULT 'INR',
        "stock" integer NOT NULL DEFAULT 0,
        "status" varchar(20) NOT NULL DEFAULT 'draft',
        "sale_starts_at" timestamptz,
        "sale_ends_at" timestamptz,
        "is_deleted" boolean NOT NULL DEFAULT false,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_products" PRIMARY KEY ("id"),
        CONSTRAINT "CHK_products_stock" CHECK ("stock" >= 0),
        CONSTRAINT "CHK_products_price" CHECK ("price" > 0 AND "price" <> 'NaN'::numeric),
        CONSTRAINT "CHK_products_currency" CHECK ("currency" ~ '^[A-Z]{3}$'),
        CONSTRAINT "CHK_products_status" CHECK ("status" IN ('draft', 'active', 'inactive')),
        CONSTRAINT "CHK_products_sku" CHECK (length(btrim("sku")) > 0),
        CONSTRAINT "CHK_products_name" CHECK (length(btrim("name")) > 0),
        CONSTRAINT "CHK_products_sale_window" CHECK (
          ("sale_starts_at" IS NULL AND "sale_ends_at" IS NULL) OR
          ("sale_starts_at" IS NOT NULL AND "sale_ends_at" IS NOT NULL
           AND "sale_ends_at" > "sale_starts_at")
        )
      )
    `);
    await queryRunner.query(
      'CREATE UNIQUE INDEX "UQ_products_sku" ON "products" ("sku")',
    );
    await queryRunner.query(`
      CREATE INDEX "IDX_products_catalog" ON "products" ("status", "created_at", "id")
      WHERE "is_deleted" = false
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE "products"');
  }
}
