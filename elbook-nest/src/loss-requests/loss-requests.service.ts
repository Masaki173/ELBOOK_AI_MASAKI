import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LossRequest } from './entities/loss-request.entity';
import { Loan } from '../loans/entities/loan.entity';
import { Book } from '../books/entities/book.entity';
import { BookCopy } from '../book-copies/entities/book-copy.entity';
import { BookCopiesService } from '../book-copies/book-copies.service';
import { DiscardedCopy } from '../book-copies/entities/discarded-copy.entity';

@Injectable()
export class LossRequestsService {
  constructor(
    @InjectRepository(Book)
    private readonly booksRepository: Repository<Book>,
    @InjectRepository(LossRequest)
    private readonly lossRequestsRepository: Repository<LossRequest>,
    @InjectRepository(Loan)
    private readonly loansRepository: Repository<Loan>,
    @InjectRepository(BookCopy)
    private readonly bookCopiesRepository: Repository<BookCopy>,
    private readonly bookCopiesService: BookCopiesService,
    @InjectRepository(DiscardedCopy)
private readonly discardedCopiesRepository: Repository<DiscardedCopy>,
  ) {}

  async create(loanId: number, userId: number, reason: string) {
    const loan = await this.loansRepository.findOneBy({ loan_id: loanId });

    if (!loan) {
      throw new NotFoundException('貸出情報が見つかりません');
    }

    if (loan.user_id !== userId) {
      throw new BadRequestException('自分の貸出情報のみ申請できます');
    }

    if (loan.loan_status !== 'borrowed') {
      throw new BadRequestException('貸出中の書籍のみ紛失申請できます');
    }

    const existing = await this.lossRequestsRepository.findOneBy({
      loan_id: loanId,
      request_status: 'pending',
    });

    if (existing) {
      throw new BadRequestException('すでに紛失申請中です');
    }

    const request = this.lossRequestsRepository.create({
      loan_id: loanId,
      user_id: userId,
      reason,
      request_status: 'pending',
      requested_at: new Date().toISOString().slice(0, 19).replace('T', ' '),
      approved_at: null,
      approved_by: null,
    });

    loan.loan_status = 'loss_pending';
    await this.loansRepository.save(loan);

    const copy = await this.bookCopiesRepository.findOneBy({
      copy_id: loan.copy_id,
    });

    if (copy) {
      copy.status = 'loss_pending';
      await this.bookCopiesRepository.save(copy);
    }

    return this.lossRequestsRepository.save(request);
  }

  async findByUser(userId: number) {
  return this.lossRequestsRepository
    .createQueryBuilder('lr')
    .innerJoin('loans', 'loan', 'loan.loan_id = lr.loan_id')
    .leftJoin('book_copies', 'copy', 'copy.copy_id = loan.copy_id')
    .leftJoin('book_summaries', 'book', 'book.summary_id = copy.summary_id')
    .leftJoin(
      'discarded_copies',
      'dc',
      'dc.loss_request_id = lr.loss_request_id',
    )
    .select([
      'lr.loss_request_id AS loss_request_id',
      'lr.loan_id AS loan_id',
      'lr.reason AS reason',
      'lr.request_status AS request_status',
      'lr.requested_at AS requested_at',
      'COALESCE(book.title, dc.title) AS title',
      'COALESCE(book.isbn, dc.isbn) AS isbn',
    ])
    .where('lr.user_id = :userId', { userId })
    .orderBy('lr.loss_request_id', 'DESC')
    .getRawMany();
}
 async findAllPending() {
    return this.lossRequestsRepository
      .createQueryBuilder('lr')
      .innerJoin('loans', 'loan', 'loan.loan_id = lr.loan_id')
      .innerJoin('users', 'u', 'u.user_id = lr.user_id')
      .leftJoin('book_copies', 'copy', 'copy.copy_id = loan.copy_id')
      .leftJoin('book_summaries', 'book', 'book.summary_id = copy.summary_id')
      .leftJoin(
      'discarded_copies',
      'dc',
      'dc.loss_request_id = lr.loss_request_id',
    )
      .select([
        'lr.loss_request_id AS loss_request_id',
        'lr.loan_id AS loan_id',
        'lr.user_id AS user_id',
        'u.user_name AS user_name',
        'lr.reason AS reason',
        'lr.request_status AS request_status',
        'lr.requested_at AS requested_at',
        'loan.copy_id AS copy_id',
        'COALESCE(book.title, dc.title) AS title',
        'COALESCE(book.isbn, dc.isbn) AS isbn',
      ])
      .where('lr.request_status = :status', { status: 'pending' })
      .orderBy('lr.requested_at', 'ASC')
      .getRawMany();
  }

  async approve(lossRequestId: number, adminUserId: number) {
    const request = await this.lossRequestsRepository.findOneBy({
      loss_request_id: lossRequestId,
    });

    if (!request) {
      throw new NotFoundException('紛失申請が見つかりません');
    }

    if (request.request_status !== 'pending') {
      throw new BadRequestException('未承認の申請のみ承認できます');
    }

    const loan = await this.loansRepository.findOneBy({ loan_id: request.loan_id });
    if (!loan) {
      throw new NotFoundException('貸出情報が見つかりません');
    }
  const copy = await this.bookCopiesRepository.findOneBy({
    copy_id: loan.copy_id,
  });

  if (!copy) {
    throw new NotFoundException('在庫が見つかりません');
  }

  const book = await this.booksRepository.findOneBy({
    summary_id: copy.summary_id,
  });

    request.request_status = 'approved';
    request.approved_by = adminUserId;
    request.approved_at = new Date().toISOString().slice(0, 19).replace('T', ' ');

    loan.loan_status = 'lost';
    await this.loansRepository.save(loan);

    await this.lossRequestsRepository.save(request);

  await this.discardedCopiesRepository.save({
    copy_id: copy.copy_id,
    summary_id: copy.summary_id,
    title: book?.title ?? null,
    isbn: book?.isbn ?? null,
    loss_request_id: request.loss_request_id,
    reason: request.reason ?? '紛失確定による物理削除',
    discarded_at: new Date(),
  });

  await this.bookCopiesRepository.remove(copy);

  return request;
    }
   
  async cancelLossRequest(lossRequestId: number) {
  const request = await this.lossRequestsRepository.findOneBy({
    loss_request_id: lossRequestId,
  });

  if (!request) {
    throw new NotFoundException('紛失申請が見つかりません');
  }
if (request.request_status !== 'pending') {
  throw new BadRequestException('未承認の申請のみ取消できます');
}

  const loan = await this.loansRepository.findOneBy({
    loan_id: request.loan_id,
  });

  if (!loan) {
    throw new NotFoundException('貸出情報が見つかりません');
  }

  loan.loan_status = 'returned';
  loan.returned_date = new Date().toISOString().slice(0, 10);

  await this.loansRepository.save(loan);

  await this.bookCopiesService.updateStatus(
    loan.copy_id,
    'available',
  );

  request.request_status = 'cancelled';
  request.approved_at = new Date().toISOString().slice(0, 19).replace('T', ' ');
  request.approved_by = null;

  await this.lossRequestsRepository.save(request);
}
}
