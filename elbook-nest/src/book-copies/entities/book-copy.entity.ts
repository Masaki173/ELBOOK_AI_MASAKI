 import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
 
 @Entity('book_copies')
export class BookCopy {
  @PrimaryGeneratedColumn()
  copy_id!: number;

  @Column()
  summary_id!: number;

  @Column()
  internal_management_no!: string;

  @Column({ default: 'available' })
  status!: string;
}