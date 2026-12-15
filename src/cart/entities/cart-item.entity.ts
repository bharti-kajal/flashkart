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
import { Cart } from './cart.entity.js';
import { Product } from '../../product/entities/product.entity.js';

@Entity('cart_items')
@Index('UQ_cart_items_cart_product', ['cart_id', 'product_id'], {
  unique: true,
})
@Index('IDX_cart_items_product', ['product_id'])
@Check('CHK_cart_items_quantity', '"quantity" > 0')
export class CartItem {
  @PrimaryColumn({
    type: 'uuid',
    default: () => 'gen_random_uuid()',
    primaryKeyConstraintName: 'PK_cart_items',
  })
  id: string;

  @Column({ type: 'uuid' })
  cart_id: string;

  @ManyToOne(() => Cart, (cart) => cart.items, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({
    name: 'cart_id',
    referencedColumnName: 'id',
    foreignKeyConstraintName: 'FK_cart_items_cart',
  })
  cart: Relation<Cart>;

  @Column({ type: 'uuid' })
  product_id: string;

  @ManyToOne(() => Product, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({
    name: 'product_id',
    referencedColumnName: 'id',
    foreignKeyConstraintName: 'FK_cart_items_product',
  })
  product: Relation<Product>;

  @Column({ type: 'integer' })
  quantity: number;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updated_at: Date;
}
