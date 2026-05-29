import {
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import { UsersService } from '../users/users.service';

import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
  ) {}

  async login(
    email: string,
    password: string,
  ) {

    const user =
      await this.usersService.findByEmail(email);

    if (!user) {
      throw new UnauthorizedException(
        'メールアドレスまたはパスワードが違います',
      );
    }

    if (!user.is_active) {
      throw new ForbiddenException(
        '初回ログイン設定が完了していません',
      );
    }

    const isPasswordValid =
      await bcrypt.compare(
        password,
        user.password_hash,
      );

    if (!isPasswordValid) {
      throw new UnauthorizedException(
        'メールアドレスまたはパスワードが違います',
      );
    }

    return user;
  }
}