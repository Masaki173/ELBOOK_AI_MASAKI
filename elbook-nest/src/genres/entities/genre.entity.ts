import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('genres')
export class Genre {
  @PrimaryGeneratedColumn()
  genre_id!: number;

  @Column({ type: 'varchar', length: 50, unique: true })
  genre_name!: string;

  @Column({ type: 'int' })
  display_order!: number;
}