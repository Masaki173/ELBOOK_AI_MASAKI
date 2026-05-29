import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BooksModule } from './books/books.module';
import { BookCopiesModule } from './book-copies/book-copies.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { LoansModule } from './loans/loans.module';
import { AppController } from './app.controller';
import { AdminModule } from './admin/admin.module';
import { GenresModule } from './genres/genres.module';
import { ReservationsModule } from './reservations/reservations.module';
import { LossRequestsModule } from './loss-requests/loss-requests.module';
import { ScheduleModule } from '@nestjs/schedule';
import { NotificationsModule } from './notifications/notifications.module';
import { MypageModule } from './mypage/mypage.module';
import { ConfigModule } from '@nestjs/config';
@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: 'db',
      port: 3306,
      username: 'elbook',
      password: 'elbookpass',
      database: 'elbook',
      autoLoadEntities: true,
      synchronize: false,
    }),
    BooksModule,
    BookCopiesModule,
    UsersModule,
    AuthModule,
    LoansModule,
    AdminModule,
    GenresModule,
    ReservationsModule,
    LossRequestsModule,
    MypageModule,
    ScheduleModule.forRoot(),
    NotificationsModule,
    ConfigModule.forRoot({
    isGlobal: true,
  }),
  ],
   controllers: [AppController],
})
export class AppModule {}