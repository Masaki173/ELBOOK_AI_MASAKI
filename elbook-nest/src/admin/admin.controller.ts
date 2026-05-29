import { Controller, Get, Render, Session, UseGuards } from '@nestjs/common';
import { AdminService } from './admin.service';
import { RoleGuard } from '../common/guards/role.guard';
import { Post, Redirect } from '@nestjs/common';
import { NotificationsService } from '../notifications/notifications.service';

@Controller('admin')
@UseGuards(new RoleGuard('admin'))
export class AdminController {
 constructor(
  private readonly adminService: AdminService,
  private readonly notificationsService: NotificationsService,
) {}

  @Get()
  @Render('admin/index')
  async dashboard(@Session() session: any) {
    const dashboard = await this.adminService.getDashboardData();

    return {
      user: session.user,
      kpi: dashboard.kpi,
      overdueUsers: dashboard.overdueUsers,
      dueSoonLoans: dashboard.dueSoonLoans,
      popularBooks: dashboard.popularBooks,
    };
  }

  @Post('send-overdue-mails')
@Redirect('/admin')
async sendOverdueMailsNow() {
  await this.notificationsService.sendDailyOverdueNotificationsNow();
  return { url: '/admin' };
}
}