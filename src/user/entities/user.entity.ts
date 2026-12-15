import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Exclude } from 'class-transformer';

@Entity('users')
@Index('UQ_users_email_lower', { synchronize: false })
@Check('CHK_users_status', `"status" IN ('active', 'blocked', 'pending')`)
export class User {
  @PrimaryColumn({ type: 'uuid', default: () => 'gen_random_uuid()' })
  id: string;

  @Column({ type: 'varchar', length: 150 })
  name: string;

  @Column({ type: 'varchar', length: 254 })
  email: string;

  @Column({ type: 'varchar', length: 16, nullable: true })
  phone: string | null;

  // Store only a password hash; authentication must hash before writing.
  @Exclude()
  @Column({ type: 'text', select: false })
  pwd: string;

  @Column({ type: 'varchar', length: 20, default: 'pending' })
  status: 'active' | 'blocked' | 'pending';

  // Boolean soft deletion requires queries to filter is_deleted: false.
  @Column({ type: 'boolean', default: false })
  is_deleted: boolean;

  @Column({ type: 'timestamptz', nullable: true })
  email_verified_at: Date | null;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updated_at: Date;
}
