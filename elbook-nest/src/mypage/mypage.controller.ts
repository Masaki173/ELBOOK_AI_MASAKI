import {
  Controller,
  Get,
  Render,
  Session,
  UseGuards,
} from '@nestjs/common';

import { RoleGuard } from '../common/guards/role.guard';
import { MypageService } from './mypage.service';

@Controller('mypage')
export class MypageController {
  constructor(
    private readonly mypageService: MypageService,
  ) {}

  @Get()
  @UseGuards(new RoleGuard('user'))
  @Render('mypage/index')
  async index(@Session() session: any) {
    const userId = session.user.user_id;

    const currentLoans =
      await this.mypageService.findCurrentLoans(userId);

    const returnedLoans = await this.mypageService.findReturnedLoans(userId);
    const lostLoans = await this.mypageService.findLostLoans(userId);

    
    const loanHistory =
      await this.mypageService.findLoanHistory(userId);

    const user =
      await this.mypageService.findUser(userId);

    return {
      user,
      currentLoans,
      loanHistory,
      returnedLoans,
      lostLoans,
    };
  }
}