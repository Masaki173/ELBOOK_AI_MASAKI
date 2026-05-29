import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'node:path';
import { existsSync, mkdirSync } from 'node:fs';
const session = require('express-session');
import * as hbs from 'hbs';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  const uploadsDir = join(process.cwd(), 'uploads');
  const publicDir = join(process.cwd(), 'public');

  if (!existsSync(uploadsDir)) {
    mkdirSync(uploadsDir, { recursive: true });
  }
  if (!existsSync(join(uploadsDir, 'covers'))) {
    mkdirSync(join(uploadsDir, 'covers'), { recursive: true });
  }
  if (!existsSync(publicDir)) {
    mkdirSync(publicDir, { recursive: true });
  }

  app.useStaticAssets(uploadsDir, {
    prefix: '/uploads',
  });

  app.useStaticAssets(publicDir, {
    prefix: '/public',
  });

  app.setBaseViewsDir(join(process.cwd(), 'views'));
  app.setViewEngine('hbs');

  hbs.registerHelper('eq', function (a: any, b: any) {
    return a === b;
  });
hbs.registerHelper('add', function (a, b) {
  return a + b;
});

hbs.registerHelper('genreJa', function (genreName: string) {
  const genreMap: Record<string, string> = {
    frontend: 'フロントエンド',
    backend: 'バックエンド',
    database: 'データベース',
    network: 'ネットワーク',
    it_exam: '基本・応用情報',
    excel: 'Excel',
    accounting: '簿記',
    business: 'ビジネス',
    self_development: '自己啓発',
    manga: 'マンガ',
    other: 'その他',
  };

  return genreMap[genreName] ?? genreName;
});

hbs.registerHelper('formatDate', function (date: string) {
  if (!date) return '';

  const d = new Date(date);

  return d.toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
});
hbs.registerHelper('statusJa', function (status: string) {
  switch (status) {
    case 'available':
      return '貸出可能';
    case 'borrowed':
      return '貸出中';

    case 'returned':
      return '返却済';

    case 'lost':
      return '紛失';

    case 'loss_pending':
     return '紛失申請中';

    case 'maintenance':
      return 'メンテナンス中';

    case 'unavailable':
      return '利用停止';

    case 'cancelled':
      return '取消済';

    case 'pending':
      return '承認待ち';

    case 'approved':
      return '承認済';

  case 'waiting':
    return '予約中';

  case 'completed':
    return '完了';

  case 'cancelled':
    return '取消';

    default:
      return status;
  }
});

hbs.registerHelper('addDays', function (date: string, days: number) {
  if (!date) return '';

  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return '';

  d.setDate(d.getDate() + Number(days));

  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');

  return `${y}-${m}-${day}`;
});

hbs.registerHelper('formatInputDate', function (date: string) {
  if (!date) return '';

  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return '';

  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');

  return `${y}-${m}-${day}`;
});

  app.use(
    session({
      secret: 'elbook-secret-key',
      resave: false,
      saveUninitialized: false,
    }),
  );

  await app.listen(3000, '0.0.0.0');
}
bootstrap();