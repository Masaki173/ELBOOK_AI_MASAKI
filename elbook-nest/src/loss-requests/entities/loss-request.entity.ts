import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('loss_requests')
export class LossRequest {
  @PrimaryGeneratedColumn()
  loss_request_id!: number;

  @Column()
  loan_id!: number;

  @Column()
  user_id!: number;

  @Column({ type: 'text' })
  reason!: string;

  @Column({ type: 'varchar', length: 20, default: 'pending' })
  request_status!: string;

  @Column({ type: 'datetime' })
  requested_at!: string;

  @Column({ type: 'datetime', nullable: true })
  approved_at!: string | null;

 @Column({ type: 'int', nullable: true })
 approved_by!: number | null;

  @Column({ type: 'timestamp' })
  created_at!: Date;
 
  @Column({ type: 'timestamp' })
  updated_at!: Date;

}