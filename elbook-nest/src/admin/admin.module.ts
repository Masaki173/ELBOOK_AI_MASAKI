import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { Book } from '../books/entities/book.entity';
import { BookCopy } from '../book-copies/entities/book-copy.entity';
import { Loan } from '../loans/entities/loan.entity';
import { User } from '../users/entities/user.entity';
import { LossRequest } from '../loss-requests/entities/loss-request.entity';
import { Reservation } from '../reservations/entities/reservation.entity';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Book,
      BookCopy,
      Loan,
      User,
      LossRequest,
      Reservation,
    ]),
    NotificationsModule,
  ],
  
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}