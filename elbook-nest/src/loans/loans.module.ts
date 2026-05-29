import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Loan } from './entities/loan.entity';
import { LoansService } from './loans.service';
import { LoansController } from './loans.controller';
import { BookCopiesModule } from '../book-copies/book-copies.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Loan]),
    BookCopiesModule, // ← 重要
  ],
  providers: [LoansService],
  controllers: [LoansController],
})
export class LoansModule {}