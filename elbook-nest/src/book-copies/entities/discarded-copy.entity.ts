import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('discarded_copies')
export class DiscardedCopy {
  @PrimaryGeneratedColumn()
  discarded_id!: number;

@Column({
  type: 'int',
  nullable: true,
})
copy_id!: number | null;

  @Column()
  summary_id!: number;

  @Column({
  type: 'int',
  nullable: true,
})
loss_request_id!: number | null;

 @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  title!: string | null;

  @Column({
    type: 'varchar',
    length: 50,
    nullable: true,
  })
  isbn!: string | null;

  @Column({ nullable: true })
  reason!: string;

  @Column({ type: 'datetime' })
  discarded_at!: Date;
}