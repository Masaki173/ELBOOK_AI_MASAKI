import { CanActivate, ExecutionContext, Injectable, ForbiddenException } from '@nestjs/common';

@Injectable()
export class RoleGuard implements CanActivate {
  constructor(private readonly role: string) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.session.user;

    if (!user) {
      throw new ForbiddenException('ログインしてください');
    }

    if (user.role !== this.role) {
      throw new ForbiddenException('権限がありません');
    }
    
  if (
      !user.is_account_activated &&
      request.method !== 'GET' &&
      !request.path.startsWith('/auth/initial-login') &&
      !request.path.startsWith('/auth/reset-password') &&
      !request.path.startsWith('/auth/logout')
    ) {
      throw new ForbiddenException(
        '初回ログイン設定完了まで操作できません',
      );
    }

    return true;
  }

}