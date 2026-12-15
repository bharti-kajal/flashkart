import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { User } from '../../user/entities/user.entity.js';
import { Cart } from '../../cart/entities/cart.entity.js';
import { OrderItem } from './order-item.entity.js';

@Entity('orders')
@Unique('UQ_orders_cart', ['cart_id'])
@Index('UQ_orders_checkout_key', ['user_id', 'checkout_key'], { unique: true })
@Index('IDX_orders_user_created', ['user_id', 'created_at', 'id'])
@Index('IDX_orders_status_created', ['status', 'created_at'])
@Check(
  'CHK_orders_status',
  `"status" IN ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled', 'expired')`,
)
@Check(
  'CHK_orders_payment_status',
  `"payment_status" IN ('pending', 'paid', 'failed', 'refunded')`,
)
@Check('CHK_orders_total', `"total" > 0 AND "total" <> 'NaN'::numeric`)
@Check('CHK_orders_currency', `"currency" ~ '^[A-Z]{3}$'`)
@Check('CHK_orders_checkout_key', 'length(btrim("checkout_key")) > 0')
@Check(
  'CHK_orders_shipping_address',
  `jsonb_typeof("shipping_address") = 'object'`,
)
export class Order {
  @PrimaryColumn({
    type: 'uuid',
    default: () => 'gen_random_uuid()',
    primaryKeyConstraintName: 'PK_orders',
  })
  id: string;

  @Column({ type: 'uuid' })
  user_id: string;

  @ManyToOne(() => User, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'user_id', foreignKeyConstraintName: 'FK_orders_user' })
  user: Relation<User>;

  @Column({ type: 'uuid' })
  cart_id: string;

  // UQ_orders_cart enforces one order per cart without an extra implicit index.
  @ManyToOne(() => Cart, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'cart_id', foreignKeyConstraintName: 'FK_orders_cart' })
  cart: Relation<Cart>;

  // Repeated checkout requests reuse the same key for this user.
  @Column({ type: 'varchar', length: 128 })
  checkout_key: string;

  @OneToMany(() => OrderItem, (item) => item.order)
  items: Relation<OrderItem[]>;

  @Column({ type: 'varchar', length: 20, default: 'pending' })
  status:
    'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled' | 'expired';

  @Column({ type: 'varchar', length: 20, default: 'pending' })
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded';

  // Decimal strings prevent JavaScript floating-point rounding of money.
  @Column({ type: 'numeric', precision: 22, scale: 2 })
  total: string;

  @Column({ type: 'varchar', length: 3 })
  currency: string;

  @Column({ type: 'jsonb' })
  shipping_address: Record<string, string>;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updated_at: Date;
}
