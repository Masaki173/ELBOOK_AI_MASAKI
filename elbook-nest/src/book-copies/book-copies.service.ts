import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BookCopy } from './entities/book-copy.entity';

@Injectable()
export class BookCopiesService {
  constructor(
    @InjectRepository(BookCopy)
    private readonly copyRepository: Repository<BookCopy>,
  ) {}

  // 在庫追加（管理者用）
  async create(summaryId: number, internalNo: string) {
    const copy = this.copyRepository.create({
      summary_id: summaryId,
      internal_management_no: internalNo,
      status: 'available',
    });

    return this.copyRepository.save(copy);
  }

  // 利用可能な本を1冊取得（貸出用）
  async findAvailable(summaryId: number) {
    return this.copyRepository.findOne({
      where: {
        summary_id: summaryId,
        status: 'available',
      },
    });
  }

  // copy取得
  async findOne(copyId: number) {
    return this.copyRepository.findOneBy({ copy_id: copyId });
  }

  // 状態更新
  async updateStatus(copyId: number, status: string) {
    const copy = await this.findOne(copyId);
    if (!copy) return null;

    copy.status = status;
    return this.copyRepository.save(copy);
  }

  // 在庫数取得（一覧用）
  async countAvailable(summaryId: number) {
    return this.copyRepository.count({
      where: {
        summary_id: summaryId,
        status: 'available',
      },
    });
  }
}
