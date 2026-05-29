import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LossRequestsController } from './loss-requests.controller';
import { LossRequestsService } from './loss-requests.service';
import { LossRequest } from './entities/loss-request.entity';
import { Loan } from '../loans/entities/loan.entity';
import { Book } from '../books/entities/book.entity';
import { BookCopy } from '../book-copies/entities/book-copy.entity';
import { BookCopiesModule } from '../book-copies/book-copies.module';
import { DiscardedCopy } from '../book-copies/entities/discarded-copy.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Book, LossRequest, Loan, BookCopy,  DiscardedCopy,]),
 BookCopiesModule,
],
  controllers: [LossRequestsController],
  providers: [LossRequestsService],
  exports: [LossRequestsService],
})
export class LossRequestsModule {}