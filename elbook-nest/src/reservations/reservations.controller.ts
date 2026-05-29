import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Redirect,
  Render,
  Session,
  UseGuards,
  Res,
  
} from '@nestjs/common';
import { ReservationsService } from './reservations.service';
import { RoleGuard } from '../common/guards/role.guard';

@Controller('reservations')
export class ReservationsController {
  constructor(private readonly reservationsService: ReservationsService) {}

  @Post(':summaryId')
  @UseGuards(new RoleGuard('user'))
  async create(
    @Param('summaryId', ParseIntPipe) summaryId: number,
    @Session() session: any,
    @Res() res: any,
  ) {
  try {
    await this.reservationsService.create(
      summaryId,
      session.user.user_id,
    );

    return res.redirect('/books/user?message=予約しました');
  } catch (error: any) {
  return res.redirect(
    '/books/user?error=' +
      encodeURIComponent(error.message ?? '予約できませんでした'),
  );}
}

  @Get()
  @UseGuards(new RoleGuard('user'))
  @Render('reservations/index')
  async index(@Session() session: any) {
    const reservations = await this.reservationsService.findByUser(
      session.user.user_id,
    );
    return { reservations };
  }

  @Post(':reservationId/cancel')
  @UseGuards(new RoleGuard('user'))
  @Redirect('/reservations')
  async cancel(
    @Param('reservationId', ParseIntPipe) reservationId: number,
    @Session() session: any,
  ) {
    await this.reservationsService.cancel(
      reservationId,
      session.user.user_id,
    );
  }

  @Get('admin')
  @UseGuards(new RoleGuard('admin'))
  @Render('reservations/admin-index')
  async adminIndex() {
    const reservations = await this.reservationsService.findAllWaiting();
    return { reservations };
  }
}
