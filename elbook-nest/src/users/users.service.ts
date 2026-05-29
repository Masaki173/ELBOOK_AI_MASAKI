import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { randomBytes } from 'crypto';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { NotificationsService } from '../notifications/notifications.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
 constructor(
  @InjectRepository(User)
  private readonly usersRepository: Repository<User>,
  private readonly notificationsService: NotificationsService,
) {}

  async findAll() {
    return this.usersRepository.find({
      order: { user_id: 'DESC' },
    });
  }

  async findOne(id: number) {
    const user = await this.usersRepository.findOneBy({ user_id: id });

    if (!user) {
      throw new NotFoundException('ユーザーが見つかりません');
    }

    return user;
  }

  async findByEmail(email: string) {
    return this.usersRepository.findOneBy({ email });
  }
  async findByInitialLoginToken(token: string) {
    return this.usersRepository.findOneBy({ initial_login_token: token });
  }

  async findByResetPasswordToken(token: string) {
    return this.usersRepository.findOneBy({ reset_password_token: token });
  }

  async create(createUserDto: CreateUserDto) {
    const initialToken = randomBytes(32).toString('hex');
    const initialPassword = randomBytes(6).toString('hex');
    const passwordHash = await bcrypt.hash(initialPassword, 10);

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const user = this.usersRepository.create({
      user_name: createUserDto.user_name,
      email: createUserDto.email,
      role: createUserDto.role,
      password_hash: passwordHash,
      join_date: createUserDto.join_date ?? null,
      birth_date: createUserDto.birth_date ?? null,
      external_experience_years:
        createUserDto.external_experience_years !== undefined &&
        createUserDto.external_experience_years !== null &&
        createUserDto.external_experience_years !== ('' as any)
          ? Number(createUserDto.external_experience_years)
          : null,
      is_active: true,
      is_account_activated: false,
      initial_login_token: initialToken,
      initial_login_token_expires_at: expiresAt,
      reset_password_token: null,
      reset_password_token_expires_at: null,
    });

    const savedUser = await this.usersRepository.save(user);

await this.notificationsService.sendInitialLoginMail(
  savedUser.email,
  savedUser.initial_login_token!,
  initialPassword,
);

return savedUser;
  }

  async update(id: number, updateUserDto: UpdateUserDto) {
    const user = await this.findOne(id);

    if (updateUserDto.user_name !== undefined) {
      user.user_name = updateUserDto.user_name;
    }

    if (updateUserDto.email !== undefined) {
      user.email = updateUserDto.email;
    }

    if (updateUserDto.role !== undefined) {
      user.role = updateUserDto.role;
    }

    if (updateUserDto.join_date !== undefined) {
      user.join_date = updateUserDto.join_date || null;
    }

    if (updateUserDto.birth_date !== undefined) {
      user.birth_date = updateUserDto.birth_date || null;
    }

    if (updateUserDto.external_experience_years !== undefined) {
      user.external_experience_years =
        updateUserDto.external_experience_years !== null &&
        updateUserDto.external_experience_years !== ('' as any)
          ? Number(updateUserDto.external_experience_years)
          : null;
    }

   if (updateUserDto.password !== undefined && updateUserDto.password !== '') {
  user.password_hash = await bcrypt.hash(updateUserDto.password, 10);
}

    return this.usersRepository.save(user);
  }

 async activateInitialLogin(token: string, newPassword: string) {
    const user = await this.findByInitialLoginToken(token);

    if (!user) {
      throw new NotFoundException('無効な初回ログイントークンです');
    }

    if (!user.initial_login_token_expires_at || user.initial_login_token_expires_at < new Date()) {
      throw new NotFoundException('初回ログイントークンの有効期限が切れています');
    }


    user.password_hash = await bcrypt.hash(newPassword,10);
    user.is_active = true;
    user.is_account_activated = true;
    user.initial_login_token = null;
    user.initial_login_token_expires_at = null;

    return this.usersRepository.save(user);
  }

  async createResetPasswordToken(email: string) {
    const user = await this.findByEmail(email);
    if (!user) {
      return null;
    }

    const token = randomBytes(32).toString('hex');
    const temporaryPassword = randomBytes(6).toString('hex');
  const passwordHash = await bcrypt.hash(temporaryPassword, 10);

    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 1);
  

    user.password_hash = passwordHash;
    user.is_account_activated = false;
    user.reset_password_token = token;
    user.reset_password_token_expires_at = expiresAt;

    await this.usersRepository.save(user);

     await this.notificationsService.sendResetPasswordMail(
    user.email,
    token,
    temporaryPassword,
  );

    return user;
  }

  async resetPassword(token: string, newPassword: string) {
    const user = await this.findByResetPasswordToken(token);

    if (!user) {
      throw new NotFoundException('無効な再発行トークンです');
    }

    if (!user.reset_password_token_expires_at || user.reset_password_token_expires_at < new Date()) {
      throw new NotFoundException('再発行トークンの有効期限が切れています');
    }

    user.password_hash = await bcrypt.hash(newPassword,10);
    user.reset_password_token = null;
    user.reset_password_token_expires_at = null;
    user.is_active = true;
    user.is_account_activated = true;

    return this.usersRepository.save(user);
  }

  async remove(id: number) {
    const user = await this.findOne(id);
    return this.usersRepository.remove(user);
  }
}