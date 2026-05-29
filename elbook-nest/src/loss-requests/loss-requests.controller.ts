import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Redirect,
  Render,
  Session,
  UseGuards,
} from '@nestjs/common';
import { LossRequestsService } from './loss-requests.service';
import { RoleGuard } from '../common/guards/role.guard';
import { CreateLossRequestDto } from './dto/create-loss-request.dto';

@Controller('loss-requests')
export class LossRequestsController {
  constructor(private readonly lossRequestsService: LossRequestsService) {}

  @Post(':loanId')
  @UseGuards(new RoleGuard('user'))
  @Redirect('/loans')
  async create(
    @Param('loanId', ParseIntPipe) loanId: number,
    @Session() session: any,
    @Body() dto: CreateLossRequestDto,
  ) {
    await this.lossRequestsService.create(
      loanId,
      session.user.user_id,
      dto.reason,
    );
  }

  @Get()
  @UseGuards(new RoleGuard('user'))
  @Render('loss-requests/index')
  async myRequests(@Session() session: any) {
    const requests = await this.lossRequestsService.findByUser(
      session.user.user_id,
    );
    return { requests };
  }

  @Get('admin')
  @UseGuards(new RoleGuard('admin'))
  @Render('loss-requests/admin-index')
  async pendingList() {
    const requests = await this.lossRequestsService.findAllPending();
    return { requests };
  }

  @Post(':lossRequestId/approve')
  @UseGuards(new RoleGuard('admin'))
  @Redirect('/loss-requests/admin')
  async approve(
    @Param('lossRequestId', ParseIntPipe) lossRequestId: number,
    @Session() session: any,
  ) {
    await this.lossRequestsService.approve(
      lossRequestId,
      session.user.user_id,
    );
  }

  @Post(':lossRequestId/cancel')
@UseGuards(new RoleGuard('admin'))
@Redirect('/loss-requests/admin')
async cancel(
  @Param('lossRequestId', ParseIntPipe) lossRequestId: number,
) {
  await this.lossRequestsService.cancelLossRequest(lossRequestId);
}

}
