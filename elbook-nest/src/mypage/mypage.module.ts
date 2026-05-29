import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Loan } from '../loans/entities/loan.entity';
import { User } from '../users/entities/user.entity';
import { MypageService } from './mypage.service';
import { MypageController } from './mypage.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Loan,
      User,
    ]),
  ],
  controllers: [MypageController],
  providers: [MypageService],
})
export class MypageModule {}