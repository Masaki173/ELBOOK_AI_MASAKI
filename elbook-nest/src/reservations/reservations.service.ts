import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Reservation } from './entities/reservation.entity';
import { BookCopy } from '../book-copies/entities/book-copy.entity';
import { Book } from '../books/entities/book.entity';
import { User } from '../users/entities/user.entity';
import { Loan } from '../loans/entities/loan.entity';

@Injectable()
export class ReservationsService {
  constructor(
    @InjectRepository(Reservation)
    private readonly reservationsRepository: Repository<Reservation>,
    @InjectRepository(BookCopy)
    private readonly bookCopiesRepository: Repository<BookCopy>,
    @InjectRepository(Book)
    private readonly booksRepository: Repository<Book>,
    @InjectRepository(Loan)
    private readonly loansRepository: Repository<Loan>,
  ) {}

  async create(summaryId: number, userId: number) {
    const book = await this.booksRepository.findOneBy({ summary_id: summaryId });

    if (!book) {
      throw new NotFoundException('書籍が見つかりません');
    }

    const borrowedCount = await this.bookCopiesRepository.count({
      where: {
        summary_id: summaryId,
        status: 'borrowed',
      },
    });

    if (borrowedCount === 0) {
      throw new BadRequestException('貸出中の書籍がないため予約できません');
    }

    const availableCount = await this.bookCopiesRepository.count({
      where: {
        summary_id: summaryId,
        status: 'available',
      },
    });

    if (availableCount > 0) {
      throw new BadRequestException('貸出可能な在庫があるため予約は不要です');
    }

    const existing = await this.reservationsRepository.findOneBy({
      summary_id: summaryId,
      user_id: userId,
      reservation_status: 'waiting',
    });

    if (existing) {
      throw new BadRequestException('同じ書籍はすでに予約済みです');
    }
const totalCopies = await this.bookCopiesRepository.count({
  where: {
    summary_id: summaryId,
  },
});
const waitingReservations = await this.reservationsRepository.count({
  where: {
    summary_id: summaryId,
    reservation_status: 'waiting',
  },
});
if (waitingReservations >= totalCopies) {
  throw new BadRequestException(
    'この書籍は予約上限に達しているため予約できません',
  );
}

const today = new Date().toISOString().slice(0, 10);

const overdueLoan = await this.loansRepository
  .createQueryBuilder('loan')
  .where('loan.user_id = :userId', { userId })
  .andWhere('loan.loan_status = :status', {
    status: 'borrowed',
  })
  .andWhere('loan.due_date < :today', { today })
  .getOne();

if (overdueLoan) {
  throw new BadRequestException(
    '延滞中のため利用できません',
  );
}

    const reservation = this.reservationsRepository.create({
      summary_id: summaryId,
      user_id: userId,
      reservation_status: 'waiting',
      requested_at: new Date().toISOString().slice(0, 19).replace('T', ' '),
      notified_at: null,
    });

    return this.reservationsRepository.save(reservation);
  }

async findByUser(userId: number) {
  return this.reservationsRepository
    .createQueryBuilder('reservation')
    .innerJoin(Book, 'book', 'book.summary_id = reservation.summary_id')
    .select([
      'reservation.reservation_id AS reservation_id',
      'reservation.summary_id AS summary_id',
      'reservation.user_id AS user_id',
      'reservation.reservation_status AS reservation_status',
      'reservation.requested_at AS requested_at',
      'book.title AS title',
      'book.author AS author',
    ])
    .where('reservation.user_id = :userId', { userId })
    .andWhere('reservation.reservation_status != :status', {
      status: 'cancelled',
    })
    .orderBy('reservation.reservation_id', 'DESC')
    .getRawMany();
}

  async findAllWaiting() {
    return this.reservationsRepository
      .createQueryBuilder('reservation')
      .innerJoin(Book, 'book', 'book.summary_id = reservation.summary_id')
      .innerJoin(User, 'user', 'user.user_id = reservation.user_id')
      .select([
        'reservation.reservation_id AS reservation_id',
        'reservation.summary_id AS summary_id',
        'reservation.user_id AS user_id',
        'reservation.reservation_status AS reservation_status',
        'reservation.requested_at AS requested_at',
        'book.title AS title',
        'book.author AS author',
        'user.user_name AS user_name',
        'user.email AS email',
      ])
      .where('reservation.reservation_status = :status', {
        status: 'waiting',
      })
      .orderBy('reservation.requested_at', 'ASC')
      .getRawMany();
  }

  async countWaiting() {
    return this.reservationsRepository.count({
      where: { reservation_status: 'waiting' },
    });
  }
  async cancel(reservationId: number, userId: number) {
  const reservation = await this.reservationsRepository.findOneBy({
    reservation_id: reservationId,
    user_id: userId,
  });

  if (!reservation) {
    throw new NotFoundException('予約が見つかりません');
  }

  if (reservation.reservation_status !== 'waiting') {
    throw new BadRequestException('待機中の予約のみ取消できます');
  }

  reservation.reservation_status = 'cancelled';
  return this.reservationsRepository.save(reservation);
}
}
