import { Controller, Get, Redirect, Session } from '@nestjs/common';

@Controller()
export class AppController {
  @Get()
  @Redirect()
  root(@Session() session: any) {
    if (!session.user) {
      return { url: '/auth/login' };
    }

    if (session.user.role === 'admin') {
      return { url: '/admin' };
    }

    return { url: '/books/user' };
  }
}