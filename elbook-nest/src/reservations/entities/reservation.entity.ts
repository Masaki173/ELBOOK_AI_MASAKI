import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('reservations')
export class Reservation {
  @PrimaryGeneratedColumn()
  reservation_id!: number;

  @Column()
  summary_id!: number;

  @Column()
  user_id!: number;

  @Column({ type: 'varchar', length: 20, default: 'waiting' })
  reservation_status!: string;

  @Column({ type: 'datetime' })
  requested_at!: string;

  @Column({ type: 'datetime', nullable: true })
  notified_at!: string | null;

  @Column({ type: 'timestamp' })
  created_at!: Date;

  @Column({ type: 'timestamp' })
  updated_at!: Date;
}