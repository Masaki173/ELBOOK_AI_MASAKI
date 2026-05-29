import { Body, Controller, Get, Post, Query, Redirect, Render, Session } from '@nestjs/common';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { NotificationsService } from '../notifications/notifications.service';

@Controller('auth')
export class AuthController {
 constructor(
  private readonly authService: AuthService,
  private readonly usersService: UsersService,
  private readonly notificationsService: NotificationsService,
) {}

  @Get('login')
  @Render('auth/login')
  showLogin() {
    return {};
  }

  @Post('login')
  @Redirect('/')
  async login(
    @Body('email') email: string,
    @Body('password') password: string,
    @Session() session: any,
  ) {
    const user = await this.authService.login(email, password);

    session.user = {
      user_id: user.user_id,
      user_name: user.user_name,
      role: user.role,
      is_account_activated: user.is_account_activated,
    };

    return { url: '/' };
  }

  @Post('logout')
  @Redirect('/auth/login')
  logout(@Session() session: any) {
    session.destroy(() => {});
    return { url: '/auth/login' };
  }

  @Get('initial-login')
  @Render('auth/initial-login')
  showInitialLogin(@Query('token') token: string) {
    return { token };
  }

  @Post('initial-login')
  @Redirect('/auth/login')
  async initialLogin(
    @Body('token') token: string,
    @Body('password') password: string,
  ) {
    await this.usersService.activateInitialLogin(token, password);
    return { url: '/auth/login' };
  }

  @Get('forgot-password')
@Render('auth/forgot-password')
showForgotPassword() {
  return {};
}

 @Post('forgot-password')
@Render('auth/forgot-password-done')
async forgotPassword(@Body('email') email: string) {
await this.usersService.createResetPasswordToken(email);

 return {};
}

  @Get('reset-password')
  @Render('auth/reset-password')
  showResetPassword(@Query('token') token: string) {
    return { token };
  }

  @Post('reset-password')
  @Redirect('/auth/login')
  async resetPassword(
    @Body('token') token: string,
    @Body('password') password: string,
  ) {
    await this.usersService.resetPassword(token, password);
    return { url: '/auth/login' };
  }
}