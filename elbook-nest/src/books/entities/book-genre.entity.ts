import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('book_genres')
export class BookGenre {
  @PrimaryGeneratedColumn()
  book_genre_id!: number;

  @Column()
  summary_id!: number;

  @Column()
  genre_id!: number;
}