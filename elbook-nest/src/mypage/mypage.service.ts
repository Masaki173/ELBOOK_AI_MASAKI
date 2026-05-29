import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Loan } from '../loans/entities/loan.entity';
import { User } from '../users/entities/user.entity';

@Injectable()
export class MypageService {
  constructor(
    @InjectRepository(Loan)
    private readonly loansRepository: Repository<Loan>,

    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async findUser(userId: number) {
    return this.usersRepository.findOneBy({
      user_id: userId,
    });
  }

  async findCurrentLoans(userId: number) {
    return this.loansRepository
      .createQueryBuilder('loan')
      .innerJoin(
        'book_copies',
        'copy',
        'copy.copy_id = loan.copy_id',
      )
      .innerJoin(
        'book_summaries',
        'book',
        'book.summary_id = copy.summary_id',
      )
      .select([
        'loan.loan_id AS loan_id',
        'loan.loan_date AS loan_date',
        'loan.due_date AS due_date',
        'book.title AS title',
        'book.isbn AS isbn',
        'copy.internal_management_no AS internal_management_no',
      ])
      .where('loan.user_id = :userId', { userId })
      .andWhere('loan.loan_status = :status', {
        status: 'borrowed',
      })
      .orderBy('loan.due_date', 'ASC')
      .getRawMany();
  }

  async findLoanHistory(userId: number) {
    return this.loansRepository
      .createQueryBuilder('loan')
      .innerJoin(
        'book_copies',
        'copy',
        'copy.copy_id = loan.copy_id',
      )
      .innerJoin(
        'book_summaries',
        'book',
        'book.summary_id = copy.summary_id',
      )
      .select([
        'loan.loan_id AS loan_id',
        'loan.loan_status AS loan_status',
        'loan.loan_date AS loan_date',
        'loan.due_date AS due_date',
        'loan.returned_date AS returned_date',
        'book.title AS title',
        'book.isbn AS isbn',
      ])
      .where('loan.user_id = :userId', { userId })
      .orderBy('loan.loan_date', 'DESC')
      .getRawMany();
  }

  async findReturnedLoans(userId: number) {
  return this.loansRepository
    .createQueryBuilder('loan')
    .innerJoin('book_copies', 'copy', 'copy.copy_id = loan.copy_id')
    .innerJoin('book_summaries', 'book', 'book.summary_id = copy.summary_id')
    .select([
      'loan.loan_id AS loan_id',
      'loan.loan_date AS loan_date',
      'loan.due_date AS due_date',
      'loan.returned_date AS returned_date',
      'loan.loan_status AS loan_status',
      'book.title AS title',
      'book.isbn AS isbn',
    ])
    .where('loan.user_id = :userId', { userId })
    .andWhere('loan.loan_status = :status', { status: 'returned' })
    .orderBy('loan.returned_date', 'DESC')
    .getRawMany();
}

async findLostLoans(userId: number) {
  return this.loansRepository
    .createQueryBuilder('loan')
    .innerJoin('book_copies', 'copy', 'copy.copy_id = loan.copy_id')
    .innerJoin('book_summaries', 'book', 'book.summary_id = copy.summary_id')
    .select([
      'loan.loan_id AS loan_id',
      'loan.loan_date AS loan_date',
      'loan.due_date AS due_date',
      'loan.loan_status AS loan_status',
      'book.title AS title',
      'book.isbn AS isbn',
    ])
    .where('loan.user_id = :userId', { userId })
    .andWhere('loan.loan_status IN (:...statuses)', {
      statuses: ['loss_pending', 'lost'],
    })
    .orderBy('loan.loan_date', 'DESC')
    .getRawMany();
}
}