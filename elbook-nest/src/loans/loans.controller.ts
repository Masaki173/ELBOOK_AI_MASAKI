import {
  Controller,
  Post,
  Param,
  Redirect,
  Session,
  ParseIntPipe,
  Get,
  Render,
  UseGuards,
  Body,
  Res,
} from '@nestjs/common';
import { LoansService } from './loans.service';
import { RoleGuard } from '../common/guards/role.guard';

@Controller('loans')
export class LoansController {
  constructor(private readonly loansService: LoansService) {}

  // 貸出
  @Post(':summaryId/borrow')
  @UseGuards(new RoleGuard('user'))
  async borrow(
    @Param('summaryId', ParseIntPipe) summaryId: number,
    @Session() session: any,
    @Body('due_date') dueDate: string,
     @Res() res: any,
  ) {
    try {
    await this.loansService.borrow(summaryId, session.user.user_id, dueDate);
     return res.redirect('/books/user?message=貸出しました');
      } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : '貸出処理に失敗しました';

    return res.redirect(
      `/books/user?error=${encodeURIComponent(message)}`,
    );
  }

  }

  // 返却
  @Post(':loanId/return')
   @UseGuards(new RoleGuard('user'))
  @Redirect('/mypage')
  async returnBook(@Param('loanId', ParseIntPipe) loanId: number) {
    await this.loansService.returnBook(loanId);
  }

  // マイページ（利用者）
  @Get()
   @UseGuards(new RoleGuard('user'))
  @Render('loans/index')
  async myLoans(@Session() session: any) {
    const loans = await this.loansService.findCurrentByUser(
      session.user.user_id,
    );
    return { loans };
  }

@Post(':summaryId/extend')
@UseGuards(new RoleGuard('user'))
@Redirect('/books/user')
async extend(
  @Param('summaryId', ParseIntPipe) summaryId: number,
  @Session() session: any,
  @Body('due_date') dueDate: string,
) {
  await this.loansService.extendLoan(
    summaryId,
    session.user.user_id,
    dueDate,
  );
}

@Get('history')
  @UseGuards(new RoleGuard('user'))
  @Render('loans/history')
  async myLoanHistory(@Session() session: any) {
    const loans = await this.loansService.findHistoryByUser(
      session.user.user_id,
    );
    return { loans };
  }

  @Get('admin')
  @UseGuards(new RoleGuard('admin'))
  @Render('loans/admin-history')
  async adminLoanHistory() {
    const loans = await this.loansService.findAllHistory();
    return { loans };
  }
}