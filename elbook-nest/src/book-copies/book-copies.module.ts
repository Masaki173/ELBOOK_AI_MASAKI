// src/book-copies/book-copies.module.ts

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BookCopy } from './entities/book-copy.entity';
import { BookCopiesService } from './book-copies.service';
import { BookCopiesController } from './book-copies.controller';


@Module({
  imports: [TypeOrmModule.forFeature([BookCopy])],
  providers: [BookCopiesService],
   controllers: [BookCopiesController],
  exports: [BookCopiesService],
})
export class BookCopiesModule {}
