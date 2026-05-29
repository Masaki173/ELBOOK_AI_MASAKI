import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificationsService } from './notifications.service';
import { Loan } from '../loans/entities/loan.entity';
import { User } from '../users/entities/user.entity';
import { Book } from '../books/entities/book.entity';
import { BookCopy } from '../book-copies/entities/book-copy.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Loan, User, Book, BookCopy]),
  ],
  providers: [NotificationsService],
  exports: [NotificationsService],
})
export class NotificationsModule {}