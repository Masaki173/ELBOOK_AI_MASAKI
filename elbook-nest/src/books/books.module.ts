import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BooksService } from './books.service';
import { BooksController } from './books.controller';
import { Book } from './entities/book.entity';
import { BookCopy } from '../book-copies/entities/book-copy.entity';
import { BookGenre } from './entities/book-genre.entity';
import { GenresModule } from '../genres/genres.module';
import { Reservation } from '../reservations/entities/reservation.entity';
import { Loan } from '../loans/entities/loan.entity';
import { DiscardedCopy } from '../book-copies/entities/discarded-copy.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Book, BookCopy, BookGenre, Loan, Reservation, DiscardedCopy,]),
    GenresModule,
  ],
  controllers: [BooksController],
  providers: [BooksService],
})
export class BooksModule {}