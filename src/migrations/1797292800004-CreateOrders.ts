import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateOrders1797292800004 implements MigrationInterface {
  name = 'CreateOrders1797292800004';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "orders" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "user_id" uuid NOT NULL,
        "cart_id" uuid NOT NULL,
        "checkout_key" varchar(128) NOT NULL,
        "status" varchar(20) NOT NULL DEFAULT 'pending',
        "payment_status" varchar(20) NOT NULL DEFAULT 'pending',
        "total" numeric(22,2) NOT NULL,
        "currency" varchar(3) NOT NULL,
        "shipping_address" jsonb NOT NULL,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_orders" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_orders_cart" UNIQUE ("cart_id"),
        CONSTRAINT "FK_orders_user" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE RESTRICT,
        CONSTRAINT "FK_orders_cart" FOREIGN KEY ("cart_id") REFERENCES "carts" ("id") ON DELETE RESTRICT,
        CONSTRAINT "CHK_orders_status" CHECK ("status" IN ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled', 'expired')),
        CONSTRAINT "CHK_orders_payment_status" CHECK ("payment_status" IN ('pending', 'paid', 'failed', 'refunded')),
        CONSTRAINT "CHK_orders_total" CHECK ("total" > 0 AND "total" <> 'NaN'::numeric),
        CONSTRAINT "CHK_orders_currency" CHECK ("currency" ~ '^[A-Z]{3}$'),
        CONSTRAINT "CHK_orders_checkout_key" CHECK (length(btrim("checkout_key")) > 0),
        CONSTRAINT "CHK_orders_shipping_address" CHECK (jsonb_typeof("shipping_address") = 'object')
      )
    `);
    await queryRunner.query(
      'CREATE UNIQUE INDEX "UQ_orders_checkout_key" ON "orders" ("user_id", "checkout_key")',
    );
    await queryRunner.query(
      'CREATE INDEX "IDX_orders_user_created" ON "orders" ("user_id", "created_at", "id")',
    );
    await queryRunner.query(
      'CREATE INDEX "IDX_orders_status_created" ON "orders" ("status", "created_at")',
    );
    await queryRunner.query(`
      CREATE TABLE "order_items" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "order_id" uuid NOT NULL,
        "product_id" uuid NOT NULL,
        "sku" varchar(64) NOT NULL,
        "product_name" varchar(200) NOT NULL,
        "quantity" integer NOT NULL,
        "unit_price" numeric(12,2) NOT NULL,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_order_items" PRIMARY KEY ("id"),
        CONSTRAINT "FK_order_items_order" FOREIGN KEY ("order_id") REFERENCES "orders" ("id") ON DELETE RESTRICT,
        CONSTRAINT "FK_order_items_product" FOREIGN KEY ("product_id") REFERENCES "products" ("id") ON DELETE RESTRICT,
        CONSTRAINT "CHK_order_items_quantity" CHECK ("quantity" > 0),
        CONSTRAINT "CHK_order_items_unit_price" CHECK ("unit_price" > 0 AND "unit_price" <> 'NaN'::numeric),
        CONSTRAINT "CHK_order_items_sku" CHECK (length(btrim("sku")) > 0),
        CONSTRAINT "CHK_order_items_product_name" CHECK (length(btrim("product_name")) > 0)
      )
    `);
    await queryRunner.query(
      'CREATE UNIQUE INDEX "UQ_order_items_order_product" ON "order_items" ("order_id", "product_id")',
    );
    await queryRunner.query(
      'CREATE INDEX "IDX_order_items_product" ON "order_items" ("product_id")',
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE "order_items"');
    await queryRunner.query('DROP TABLE "orders"');
  }
}
