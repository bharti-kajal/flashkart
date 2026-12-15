import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { Order } from './order.entity.js';
import { Product } from '../../product/entities/product.entity.js';

@Entity('order_items')
@Index('UQ_order_items_order_product', ['order_id', 'product_id'], {
  unique: true,
})
@Index('IDX_order_items_product', ['product_id'])
@Check('CHK_order_items_quantity', '"quantity" > 0')
@Check(
  'CHK_order_items_unit_price',
  `"unit_price" > 0 AND "unit_price" <> 'NaN'::numeric`,
)
@Check('CHK_order_items_sku', 'length(btrim("sku")) > 0')
@Check('CHK_order_items_product_name', 'length(btrim("product_name")) > 0')
export class OrderItem {
  @PrimaryColumn({
    type: 'uuid',
    default: () => 'gen_random_uuid()',
    primaryKeyConstraintName: 'PK_order_items',
  })
  id: string;

  @Column({ type: 'uuid' })
  order_id: string;

  @ManyToOne(() => Order, (order) => order.items, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({
    name: 'order_id',
    foreignKeyConstraintName: 'FK_order_items_order',
  })
  order: Relation<Order>;

  @Column({ type: 'uuid' })
  product_id: string;

  @ManyToOne(() => Product, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({
    name: 'product_id',
    foreignKeyConstraintName: 'FK_order_items_product',
  })
  product: Relation<Product>;

  // Historical snapshots; do not refresh these from Product after checkout.
  @Column({ type: 'varchar', length: 64 })
  sku: string;

  @Column({ type: 'varchar', length: 200 })
  product_name: string;

  @Column({ type: 'integer' })
  quantity: number;

  @Column({ type: 'numeric', precision: 12, scale: 2 })
  unit_price: string;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updated_at: Date;
}
