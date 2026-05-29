import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Book } from '../books/entities/book.entity';
import { BookCopy } from '../book-copies/entities/book-copy.entity';
import { Loan } from '../loans/entities/loan.entity';
import { User } from '../users/entities/user.entity';
import { LossRequest } from '../loss-requests/entities/loss-request.entity';
import { Reservation } from '../reservations/entities/reservation.entity';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(Book)
    private readonly booksRepository: Repository<Book>,
    @InjectRepository(BookCopy)
    private readonly bookCopiesRepository: Repository<BookCopy>,
    @InjectRepository(Loan)
    private readonly loansRepository: Repository<Loan>,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(LossRequest)
    private readonly lossRequestsRepository: Repository<LossRequest>,
    @InjectRepository(Reservation)
    private readonly reservationsRepository: Repository<Reservation>,
  ) {}

  async getKpi() {
    const totalBooks = await this.booksRepository.count();

    const totalCopies = await this.bookCopiesRepository.count();

    const borrowedCopies = await this.bookCopiesRepository.count({
      where: { status: 'borrowed' },
    });

    const availableCopies = await this.bookCopiesRepository.count({
      where: { status: 'available' },
    });

    const totalUsers = await this.usersRepository.count({
      where: { role: 'user' },
    });

    const today = new Date().toISOString().slice(0, 10);

    const overdueCount = await this.loansRepository
      .createQueryBuilder('loan')
      .where('loan.loan_status = :status', { status: 'borrowed' })
      .andWhere('loan.due_date < :today', { today })
      .getCount();

    const pendingLossCount = await this.lossRequestsRepository.count({
      where: { request_status: 'pending' },
    });

    const confirmedLossCount = await this.lossRequestsRepository.count({
      where: { request_status: 'approved' },
    });

    const waitingReservationCount = await this.reservationsRepository.count({
      where: { reservation_status: 'waiting' },
    });

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const thirtyDaysAgoStr = thirtyDaysAgo.toISOString().slice(0, 10);

    const recent30DaysLoanCount = await this.loansRepository
      .createQueryBuilder('loan')
      .where('loan.loan_date >= :fromDate', { fromDate: thirtyDaysAgoStr })
      .getCount();

    return {
      totalBooks,
      totalCopies,
      borrowedCopies,
      availableCopies,
      totalUsers,
      overdueCount,
      pendingLossCount,
      confirmedLossCount,
      waitingReservationCount,
      recent30DaysLoanCount,
    };
  }

  async getOverdueUsers() {
    const today = new Date().toISOString().slice(0, 10);

    return this.loansRepository
      .createQueryBuilder('loan')
      .innerJoin(User, 'user', 'user.user_id = loan.user_id')
      .innerJoin(BookCopy, 'copy', 'copy.copy_id = loan.copy_id')
      .innerJoin(Book, 'book', 'book.summary_id = copy.summary_id')
      .select([
        'loan.loan_id AS loan_id',
        'user.user_id AS user_id',
        'user.user_name AS user_name',
        'user.email AS email',
        'book.title AS title',
        'loan.due_date AS due_date',
      ])
      .where('loan.loan_status = :status', { status: 'borrowed' })
      .andWhere('loan.due_date < :today', { today })
      .orderBy('loan.due_date', 'ASC')
      .getRawMany();
  }

  async getDueSoonLoans() {
    const today = new Date();
    const limit = new Date();
    limit.setDate(today.getDate() + 3);

    const todayStr = today.toISOString().slice(0, 10);
    const limitStr = limit.toISOString().slice(0, 10);

    return this.loansRepository
      .createQueryBuilder('loan')
      .innerJoin(User, 'user', 'user.user_id = loan.user_id')
      .innerJoin(BookCopy, 'copy', 'copy.copy_id = loan.copy_id')
      .innerJoin(Book, 'book', 'book.summary_id = copy.summary_id')
      .select([
        'loan.loan_id AS loan_id',
        'user.user_name AS user_name',
        'book.title AS title',
        'loan.due_date AS due_date',
      ])
      .where('loan.loan_status = :status', { status: 'borrowed' })
      .andWhere('loan.due_date >= :today', { today: todayStr })
      .andWhere('loan.due_date <= :limit', { limit: limitStr })
      .orderBy('loan.due_date', 'ASC')
      .getRawMany();
  }

  async getPopularBooks() {
    return this.loansRepository
      .createQueryBuilder('loan')
      .innerJoin(BookCopy, 'copy', 'copy.copy_id = loan.copy_id')
      .innerJoin(Book, 'book', 'book.summary_id = copy.summary_id')
      .select([
        'book.summary_id AS summary_id',
        'book.title AS title',
        'COUNT(loan.loan_id) AS loan_count',
      ])
      .groupBy('book.summary_id')
      .addGroupBy('book.title')
      .orderBy('loan_count', 'DESC')
      .limit(5)
      .getRawMany();
  }

  async getDashboardData() {
    const kpi = await this.getKpi();
    const overdueUsers = await this.getOverdueUsers();
    const dueSoonLoans = await this.getDueSoonLoans();
    const popularBooks = await this.getPopularBooks();

    return {
      kpi,
      overdueUsers,
      dueSoonLoans,
      popularBooks,
    };
  }
}