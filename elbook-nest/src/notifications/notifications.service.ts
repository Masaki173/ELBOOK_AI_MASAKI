import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as nodemailer from 'nodemailer';
import { Loan } from '../loans/entities/loan.entity';
import { User } from '../users/entities/user.entity';
import { Book } from '../books/entities/book.entity';
import { BookCopy } from '../book-copies/entities/book-copy.entity';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    @InjectRepository(Loan)
    private readonly loansRepository: Repository<Loan>,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  private createTransporter() {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT ?? 587),
      secure: String(process.env.SMTP_SECURE ?? 'false') === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

async sendInitialLoginMail(
  email: string,
  token: string,
  initialPassword,
) {
  const transporter = this.createTransporter();

  const baseUrl =
    process.env.APP_BASE_URL ?? 'http://localhost:3000';

  const url = `${baseUrl}/auth/initial-login?token=${token}`;

  await transporter.sendMail({
    from: process.env.MAIL_FROM ?? process.env.SMTP_USER,
    to: email,
    subject: '【ELBOOK】初回ログイン設定のご案内',
    text: `ELBOOKへようこそ。

初回ログイン用の情報をお送りします。

初期パスワード：
${initialPassword}

以下のURLから初回ログイン設定を行ってください。

${url}

※初回設定完了まで、貸出・返却などの操作はできません。
※URLの有効期限は7日間です。
`,
  });
}

  async sendResetPasswordMail(email: string, token: string, temporaryPassword: string) {
    const transporter = this.createTransporter();

    const baseUrl = process.env.APP_BASE_URL ?? 'http://localhost:3000';
    const url = `${baseUrl}/auth/reset-password?token=${token}`;

    await transporter.sendMail({
      from: process.env.MAIL_FROM ?? process.env.SMTP_USER,
      to: email,
      subject: '【ELBOOK】パスワード再設定のご案内',
      text: `以下のURLからパスワード再設定を行ってください。\n\n${url}\n\n有効期限があります。`,
    });
  }

  async getOverdueGroupedByUser() {
    const today = new Date().toISOString().slice(0, 10);

    const rows = await this.loansRepository
      .createQueryBuilder('loan')
      .innerJoin(User, 'user', 'user.user_id = loan.user_id')
      .innerJoin(BookCopy, 'copy', 'copy.copy_id = loan.copy_id')
      .innerJoin(Book, 'book', 'book.summary_id = copy.summary_id')
      .select([
        'user.user_id AS user_id',
        'user.user_name AS user_name',
        'user.email AS email',
        'book.title AS title',
        'loan.loan_date AS loan_date',
        'loan.due_date AS due_date',
        'loan.loan_id AS loan_id',
      ])
      .where('loan.loan_status = :status', { status: 'borrowed' })
      .andWhere('loan.due_date < :today', { today })
      .orderBy('user.user_id', 'ASC')
      .addOrderBy('loan.due_date', 'ASC')
      .getRawMany();

    const grouped: Record<string, any> = {};

    for (const row of rows) {
      if (!grouped[row.user_id]) {
        grouped[row.user_id] = {
          user_id: row.user_id,
          user_name: row.user_name,
          email: row.email,
          items: [],
        };
      }

      grouped[row.user_id].items.push({
        loan_id: row.loan_id,
        title: row.title,
        loan_date: row.loan_date,
        due_date: row.due_date,
      });
    }

    return Object.values(grouped);
  }

  async sendOverdueMail(to: string, cc: string, userName: string, items: any[]) {
    const transporter = this.createTransporter();

    const format = (date: string | Date) => {
    const d = new Date(date);
    return d.toLocaleDateString('ja-JP');
  };

    const bodyLines = items.map(
      (item) => `・${item.title}（貸出日: ${format(item.loan_date)} / 返却期限: ${format(item.due_date)}）`,
    );

    const body = `${userName} 様

以下の書籍が延滞しています。

${bodyLines.join('\n')}

至急返却をお願いします。`;

    await transporter.sendMail({
      from: process.env.MAIL_FROM ?? process.env.SMTP_USER,
      to,
      cc,
      subject: '【ELBOOK】延滞通知',
      text: body,
    });
  }

  async sendDailyOverdueNotificationsNow() {
    const grouped = await this.getOverdueGroupedByUser();

    const admins = await this.usersRepository.find({
      where: { role: 'admin' },
    });

    const adminCc = admins
      .map((a) => a.email)
      .filter(Boolean)
      .join(',');

    for (const user of grouped) {
      if (!user.email) continue;

      try {
        await this.sendOverdueMail(
          user.email,
          adminCc,
          user.user_name,
          user.items,
        );
      } catch (error) {
        this.logger.error(
          `延滞通知送信失敗 user_id=${user.user_id}`,
          error instanceof Error ? error.stack : String(error),
        );
      }
    }
  }

  @Cron('00 8 * * *', {
    timeZone: 'Asia/Tokyo',
  })
  async handleDailyOverdueNotifications() {
    this.logger.log('延滞通知の定期送信を開始します');
    await this.sendDailyOverdueNotificationsNow();
  }
}