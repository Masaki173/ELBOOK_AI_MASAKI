import { Injectable, NotFoundException, BadRequestException} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Loan } from './entities/loan.entity';
import { BookCopiesService } from '../book-copies/book-copies.service';
import { IsNull } from 'typeorm';

@Injectable()
export class LoansService {
  constructor(
    @InjectRepository(Loan)
    private readonly loansRepository: Repository<Loan>,
    private readonly bookCopiesService: BookCopiesService,
  ) {}

  // 貸出
  async borrow(summaryId: number, userId: number, dueDate: string) {

    const todayStr = new Date().toISOString().slice(0, 10);
    
    const overdueLoan = await this.loansRepository
  .createQueryBuilder('loan')
  .where('loan.user_id = :userId', { userId })
  .andWhere('loan.loan_status = :status', {
    status: 'borrowed',
  })
  .andWhere('loan.due_date < :today', { today: todayStr })
  .getOne();

if (overdueLoan) {
  throw new BadRequestException(
    '延滞中のため利用できません',
  );
}

  const copy = await this.bookCopiesService.findAvailable(summaryId);

  if (!copy) {
    throw new NotFoundException('在庫がありません');
  }

  await this.bookCopiesService.updateStatus(copy.copy_id, 'borrowed');

  const today = new Date();
  let finalDueDate = dueDate;

  if (!finalDueDate) {
    const due = new Date();
    due.setDate(today.getDate() + 14);
    finalDueDate = due.toISOString().slice(0, 10);
  }


  const loan = this.loansRepository.create({
    copy_id: copy.copy_id,
    user_id: userId,
    loan_date: today.toISOString().slice(0, 10),
    due_date: finalDueDate,
    returned_date: null,
    loan_status: 'borrowed',
  });

  return this.loansRepository.save(loan);
}

  // 返却
  async returnBook(loanId: number) {
    const loan = await this.loansRepository.findOneBy({ loan_id: loanId });

    if (!loan) {
      throw new NotFoundException('貸出情報が見つかりません');
    }

    // copyを戻す
    await this.bookCopiesService.updateStatus(loan.copy_id, 'available');

    loan.returned_date = new Date().toISOString().slice(0, 10);
    loan.loan_status = 'returned';

    return this.loansRepository.save(loan);
  }

  // 自分の貸出一覧
  async findByUser(userId: number) {
    return this.loansRepository.find({
      where: { 
        user_id: userId,
        returned_date:  IsNull(), 
      },
      order: { loan_id: 'DESC' },
    });
  }

  async extendLoan(summaryId: number, userId: number, dueDate?: string) {
  const loan = await this.loansRepository
    .createQueryBuilder('loan')
    .innerJoin('book_copies', 'copy', 'copy.copy_id = loan.copy_id')
    .where('copy.summary_id = :summaryId', { summaryId })
    .andWhere('loan.user_id = :userId', { userId })
    .andWhere('loan.loan_status = :status', { status: 'borrowed' })
    .getOne();

  if (!loan) {
    throw new NotFoundException('貸出中の書籍が見つかりません');
  }

    if (dueDate) {
    loan.due_date = dueDate;
  } else {
    const currentDue = new Date(loan.due_date);
    currentDue.setDate(currentDue.getDate() + 14);
    loan.due_date = currentDue.toISOString().slice(0, 10);
  }

  return this.loansRepository.save(loan);
}

async findCurrentByUser(userId: number) {
  return this.loansRepository
    .createQueryBuilder('loan')
    .innerJoin('book_copies', 'copy', 'copy.copy_id = loan.copy_id')
    .innerJoin('book_summaries', 'book', 'book.summary_id = copy.summary_id')
    .select([
      'loan.loan_id AS loan_id',
      'loan.copy_id AS copy_id',
      'loan.user_id AS user_id',
      'loan.loan_date AS loan_date',
      'loan.due_date AS due_date',
      'loan.returned_date AS returned_date',
      'loan.loan_status AS loan_status',
      'book.summary_id AS summary_id',
      'book.title AS title',
      'book.author AS author',
      'book.cover_image_path AS cover_image_path',
    ])
    .where('loan.user_id = :userId', { userId })
    .andWhere('loan.loan_status = :status', { status: 'borrowed' })
    .orderBy('loan.loan_id', 'DESC')
    .getRawMany();
}

async findHistoryByUser(userId: number) {
  return this.loansRepository
    .createQueryBuilder('loan')
    .innerJoin('book_copies', 'copy', 'copy.copy_id = loan.copy_id')
    .innerJoin('book_summaries', 'book', 'book.summary_id = copy.summary_id')
    .select([
      'loan.loan_id AS loan_id',
      'loan.copy_id AS copy_id',
      'loan.user_id AS user_id',
      'loan.loan_date AS loan_date',
      'loan.due_date AS due_date',
      'loan.returned_date AS returned_date',
      'loan.loan_status AS loan_status',
      'book.summary_id AS summary_id',
      'book.title AS title',
      'book.author AS author',
      'book.cover_image_path AS cover_image_path',
    ])
    .where('loan.user_id = :userId', { userId })
    .orderBy('loan.loan_id', 'DESC')
    .getRawMany();
}

async findAllHistory() {
  return this.loansRepository
    .createQueryBuilder('loan')
    .innerJoin('book_copies', 'copy', 'copy.copy_id = loan.copy_id')
    .innerJoin('book_summaries', 'book', 'book.summary_id = copy.summary_id')
    .leftJoin('users', 'user', 'user.user_id = loan.user_id')
    .select([
      'loan.loan_id AS loan_id',
      'loan.copy_id AS copy_id',
      'loan.user_id AS user_id',
      'loan.loan_date AS loan_date',
      'loan.due_date AS due_date',
      'loan.returned_date AS returned_date',
      'loan.loan_status AS loan_status',
      'book.summary_id AS summary_id',
      'book.title AS title',
      'book.author AS author',
      'book.cover_image_path AS cover_image_path',
     `COALESCE(
        user.user_name,
        '削除済みユーザー'
      ) AS user_name`,

      `COALESCE(
        user.email,
        '-'
      ) AS email`,
    ])
    .orderBy('loan.loan_id', 'DESC')
    .getRawMany();
}

}