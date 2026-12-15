import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('products')
@Index('UQ_products_sku', ['sku'], { unique: true })
@Index('IDX_products_catalog', ['status', 'created_at', 'id'], {
  where: '"is_deleted" = false',
})
@Check('CHK_products_stock', '"stock" >= 0')
@Check('CHK_products_price', `"price" > 0 AND "price" <> 'NaN'::numeric`)
@Check('CHK_products_currency', `"currency" ~ '^[A-Z]{3}$'`)
@Check('CHK_products_status', `"status" IN ('draft', 'active', 'inactive')`)
@Check('CHK_products_sku', `length(btrim("sku")) > 0`)
@Check('CHK_products_name', `length(btrim("name")) > 0`)
@Check(
  'CHK_products_sale_window',
  `("sale_starts_at" IS NULL AND "sale_ends_at" IS NULL) OR
   ("sale_starts_at" IS NOT NULL AND "sale_ends_at" IS NOT NULL
    AND "sale_ends_at" > "sale_starts_at")`,
)
export class Product {
  @PrimaryColumn({
    type: 'uuid',
    default: () => 'gen_random_uuid()',
    primaryKeyConstraintName: 'PK_products',
  })
  id: string;

  @Column({ type: 'varchar', length: 64 })
  sku: string;

  @Column({ type: 'varchar', length: 200 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  // PostgreSQL numeric values stay strings to preserve decimal precision.
  @Column({ type: 'numeric', precision: 12, scale: 2 })
  price: string;

  @Column({ type: 'varchar', length: 3, default: 'INR' })
  currency: string;

  // Available units. Checkout must decrement atomically with stock >= quantity.
  @Column({ type: 'integer', default: 0 })
  stock: number;

  @Column({ type: 'varchar', length: 20, default: 'draft' })
  status: 'draft' | 'active' | 'inactive';

  @Column({ type: 'timestamptz', nullable: true })
  sale_starts_at: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  sale_ends_at: Date | null;

  @Column({ type: 'boolean', default: false })
  is_deleted: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updated_at: Date;
}
