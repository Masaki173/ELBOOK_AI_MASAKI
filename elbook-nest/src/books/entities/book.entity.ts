import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('book_summaries')
export class Book {
  @PrimaryGeneratedColumn()
  summary_id!: number;

  @Column({ type: 'varchar', length: 20, nullable: true })
  isbn!: string | null;

  @Column({ type: 'varchar', length: 255 })
  title!: string;

  @Column({ type: 'varchar', length: 255 })
  author!: string;

  @Column({ type: 'date', nullable: true })
  first_publish_date!: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  cover_image_path!: string | null;

  @Column({ type: 'varchar', length: 20, default: 'active' })
  status!: string;

  @Column({ type: 'timestamp' })
  created_at!: Date;

  @Column({ type: 'timestamp' })
  updated_at!: Date;
}