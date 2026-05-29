import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  user_id!: number;

  @Column({ type: 'varchar', length: 100 })
  user_name!: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  email!: string;

  @Column({ type: 'varchar', length: 255 })
  password_hash!: string;

  @Column({ type: 'varchar', length: 20, default: 'user' })
  role!: string;

  @Column({ type: 'date', nullable: true })
  join_date!: string | null;

  @Column({ type: 'date', nullable: true })
  birth_date!: string | null;

  @Column({ type: 'int', nullable: true })
  external_experience_years!: number | null;

  @Column({ type: 'boolean', default: false })
  is_active!: boolean;

  @Column({ type: 'boolean', default: false })
  is_account_activated!: boolean;

  @Column({ type: 'varchar', length: 255, nullable: true })
  initial_login_token!: string | null;

  @Column({ type: 'datetime', nullable: true })
  initial_login_token_expires_at!: Date | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  reset_password_token!: string | null;

  @Column({ type: 'datetime', nullable: true })
  reset_password_token_expires_at!: Date | null;

  @Column({ type: 'timestamp' })
  created_at!: Date;

  @Column({ type: 'timestamp' })
  updated_at!: Date;
}