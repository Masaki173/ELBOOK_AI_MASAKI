import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('loans')
export class Loan {
  @PrimaryGeneratedColumn()
  loan_id!: number;

  @Column()
  copy_id!: number;

  @Column()
  user_id!: number;

  @Column({ type: 'date' })
  loan_date!: string;

  @Column({ type: 'date' })
  due_date!: string;

  @Column({ type: 'date', nullable: true })
  returned_date!: string | null;

  @Column({ type: 'varchar', length: 20, default: 'borrowed' })
  loan_status!: string;
}