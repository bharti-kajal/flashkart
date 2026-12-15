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
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../../user/entities/user.entity.js';
import { CartItem } from './cart-item.entity.js';

@Entity('carts')
@Index('UQ_carts_active_user', ['user_id'], {
  unique: true,
  where: `"status" = 'active'`,
})
@Index('IDX_carts_user_created', ['user_id', 'created_at'])
@Check('CHK_carts_status', `"status" IN ('active', 'converted', 'abandoned')`)
export class Cart {
  @PrimaryColumn({
    type: 'uuid',
    default: () => 'gen_random_uuid()',
    primaryKeyConstraintName: 'PK_carts',
  })
  id: string;

  @Column({ type: 'uuid' })
  user_id: string;

  @ManyToOne(() => User, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({
    name: 'user_id',
    referencedColumnName: 'id',
    foreignKeyConstraintName: 'FK_carts_user',
  })
  user: User;

  @OneToMany(() => CartItem, (item) => item.cart)
  items: CartItem[];

  @Column({ type: 'varchar', length: 20, default: 'active' })
  status: 'active' | 'converted' | 'abandoned';

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updated_at: Date;
}
