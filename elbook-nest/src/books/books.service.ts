import { Injectable, NotFoundException, BadRequestException  } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Book } from './entities/book.entity';
import { BookCopy } from '../book-copies/entities/book-copy.entity';
import { BookGenre } from './entities/book-genre.entity';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { DiscardedCopy } from '../book-copies/entities/discarded-copy.entity';
import { Loan } from '../loans/entities/loan.entity';
import { Reservation } from '../reservations/entities/reservation.entity';

@Injectable()
export class BooksService {
  constructor(
    @InjectRepository(Book)
    private readonly booksRepository: Repository<Book>,

    @InjectRepository(BookCopy)
    private readonly bookCopiesRepository: Repository<BookCopy>,

    @InjectRepository(BookGenre)
    private readonly bookGenresRepository: Repository<BookGenre>,

    @InjectRepository(DiscardedCopy)
private readonly discardedCopiesRepository: Repository<DiscardedCopy>,

@InjectRepository(Loan)
private readonly loansRepository: Repository<Loan>,

@InjectRepository(Reservation)
private readonly reservationsRepository: Repository<Reservation>,
  ) {}

  async findAll() {
    return this.booksRepository.find({
      order: { summary_id: 'DESC' },
    });
  }

  async findAllForAdmin() {
    const books = await this.booksRepository
      .createQueryBuilder('book')
      .leftJoin('book_copies', 'copy', 'copy.summary_id = book.summary_id')
      .leftJoin(
        'loans',
        'loan',
        'loan.copy_id = copy.copy_id AND loan.loan_status = :loanStatus',
        { loanStatus: 'borrowed' },
      )
      .select([
        'book.summary_id AS summary_id',
        'book.title AS title',
        'book.author AS author',
        'book.isbn AS isbn',
        'COUNT(DISTINCT copy.copy_id) AS total_count',
        'COUNT(DISTINCT CASE WHEN copy.status = "borrowed" THEN copy.copy_id END) AS borrowed_count',
        'MIN(loan.loan_date) AS oldest_borrowed_loan_date',
      ])
      .groupBy('book.summary_id')
      .addGroupBy('book.title')
      .addGroupBy('book.author')
      .addGroupBy('book.isbn')
      .orderBy('book.summary_id', 'DESC')
      .getRawMany();

    return books.map((b) => ({
      ...b,
      total_count: Number(b.total_count),
      borrowed_count: Number(b.borrowed_count),
      oldest_borrowed_loan_date: b.oldest_borrowed_loan_date ?? '-',
    }));
  }

  async findAllForUser() {
    const books = await this.booksRepository
      .createQueryBuilder('book')
      .leftJoin(
        'book_copies',
        'copy',
        'copy.summary_id = book.summary_id AND copy.status = :status',
        { status: 'available' },
      )
      .select([
        'book.summary_id AS summary_id',
        'book.title AS title',
        'book.author AS author',
        'COUNT(copy.copy_id) AS available_count',
      ])
      .groupBy('book.summary_id')
      .addGroupBy('book.title')
      .addGroupBy('book.author')
      .orderBy('book.summary_id', 'DESC')
      .getRawMany();

    return books.map((book) => ({
      ...book,
      available_count: Number(book.available_count),
    }));
  }

  async findOne(id: number) {
    const book = await this.booksRepository.findOneBy({ summary_id: id });

    if (!book) {
      throw new NotFoundException('書籍が見つかりません');
    }

    return book;
  }

  async create(createBookDto: any, file?: Express.Multer.File) {
    const stockCount = Number(createBookDto.stock_count) || 1;

    let book: Book | null = null;
const genres = createBookDto.genres
  ? Array.isArray(createBookDto.genres)
    ? createBookDto.genres
    : [createBookDto.genres]
  : [];

    if (genres.length === 0) {
  throw new BadRequestException(
    'ジャンルを1つ以上選択してください',
  );
}

if (genres.length > 10) {
  throw new BadRequestException('ジャンルは最大10個まで選択できます');
}
    if (createBookDto.isbn) {
      book = await this.booksRepository.findOneBy({
        isbn: createBookDto.isbn,
      });
    }

    if (!book) {
      book = await this.booksRepository.findOneBy({
        title: createBookDto.title,
      });
    }

    const coverImagePath = file ? `/uploads/covers/${file.filename}` : null;

    if (!book) {
      book = this.booksRepository.create({
        title: createBookDto.title,
        author: createBookDto.author,
        isbn: createBookDto.isbn ?? null,
        first_publish_date: createBookDto.first_publish_date ?? null,
        cover_image_path: coverImagePath,
        status: 'active',
      });

      book = await this.booksRepository.save(book);
    } else {
      if (coverImagePath) {
        book.cover_image_path = coverImagePath;
        await this.booksRepository.save(book);
      }
    }

      await this.bookGenresRepository.delete({ summary_id: book.summary_id });

      for (const genreId of genres) {
        await this.bookGenresRepository.save({
          summary_id: book.summary_id,
          genre_id: Number(genreId),
        });
      }
    

    const existingCount = await this.bookCopiesRepository.count({
      where: { summary_id: book.summary_id },
    });

    const copies: BookCopy[] = [];

    for (let i = 1; i <= stockCount; i++) {
      const sequence = existingCount + i;
      const internalNo = `B${String(book.summary_id).padStart(4, '0')}-${String(sequence).padStart(3, '0')}`;

      const copy = this.bookCopiesRepository.create({
        summary_id: book.summary_id,
        internal_management_no: internalNo,
        status: 'available',
      });

      copies.push(copy);
    }

    if (copies.length > 0) {
      await this.bookCopiesRepository.save(copies);
    }

    return book;
  }

  async update(id: number, updateBookDto: any, file?: Express.Multer.File) {
    const book = await this.findOne(id);

    const genres = updateBookDto.genres
  ? Array.isArray(updateBookDto.genres)
    ? updateBookDto.genres
    : [updateBookDto.genres]
  : [];

    if (genres.length === 0) {
  throw new BadRequestException(
    'ジャンルを1つ以上選択してください',
  );
}

if (genres.length > 10) {
  throw new BadRequestException('ジャンルは最大10個まで選択できます');
}

    if (updateBookDto.title !== undefined) {
      book.title = updateBookDto.title;
    }

    if (updateBookDto.author !== undefined) {
      book.author = updateBookDto.author;
    }

    if (updateBookDto.isbn !== undefined) {
      book.isbn = updateBookDto.isbn || null;
    }

    if (updateBookDto.first_publish_date !== undefined) {
      book.first_publish_date = updateBookDto.first_publish_date || null;
    }

    if (file) {
      book.cover_image_path = `/uploads/covers/${file.filename}`;
    }

    const savedBook = await this.booksRepository.save(book);

      await this.bookGenresRepository.delete({ summary_id: id });

      for (const genreId of genres) {
        await this.bookGenresRepository.save({
          summary_id: id,
          genre_id: Number(genreId),
        });
      }
    
    
    return savedBook;
  }

  async remove(id: number) {
  const book = await this.findOne(id);

  const copies = await this.bookCopiesRepository.find({
    where: { summary_id: id },
  });

  if (copies.length === 0) {
    await this.discardedCopiesRepository.save({
      copy_id: null,
      summary_id: book.summary_id,
      title: book.title,
      isbn: book.isbn,
      reason: '書籍削除による廃棄（在庫なし）',
      discarded_at: new Date(),
    });
  } else {
    for (const copy of copies) {
      await this.discardedCopiesRepository.save({
        copy_id: copy.copy_id,
        summary_id: book.summary_id,
        title: book.title,
        isbn: book.isbn,
        reason: '書籍削除による廃棄',
        discarded_at: new Date(),
      });
    }
  }

  return this.booksRepository.remove(book);
}

  async searchBooks(
  query: any,
  userId: number,
  offset = 0,
  limit = 20,
) {
    const qb = this.booksRepository
      .createQueryBuilder('book')
      .leftJoin('book_copies', 'copy', 'copy.summary_id = book.summary_id')
      .leftJoin(
        'loans',
        'loan',
        'loan.copy_id = copy.copy_id AND loan.loan_status = "borrowed"',
      )
      .leftJoin('book_genres', 'bg', 'bg.summary_id = book.summary_id')
      .leftJoin('genres', 'genre', 'genre.genre_id = bg.genre_id')
      .leftJoin('book_genres', 'filter_bg', 'filter_bg.summary_id = book.summary_id');
    qb.select([
      'book.summary_id AS summary_id',
      'book.title AS title',
      'book.author AS author',
      'book.cover_image_path AS cover_image_path',
      'book.first_publish_date AS first_publish_date',
      'book.created_at AS created_at',
      'COUNT(DISTINCT copy.copy_id) AS total_count',
      'COUNT(DISTINCT CASE WHEN copy.status = "available" THEN copy.copy_id END) AS available_count',
      'COUNT(DISTINCT CASE WHEN copy.status = "borrowed" THEN copy.copy_id END) AS borrowed_count',
      'COUNT(DISTINCT CASE WHEN copy.status = "borrowed" AND loan.user_id = :userId THEN copy.copy_id END) AS my_borrow_count',
      'GROUP_CONCAT(DISTINCT genre.genre_name ORDER BY genre.display_order SEPARATOR ", ") AS genres',
      'MAX(CASE WHEN loan.user_id = :userId THEN loan.due_date END) AS my_due_date',
    ]);

    qb.setParameter('userId', userId);

    if (query.keyword) {
      qb.andWhere('book.title COLLATE utf8mb4_ja_0900_as_cs LIKE :keyword', {
        keyword: `%${query.keyword}%`,
      });
    }

    if (query.genres) {
      const genres = Array.isArray(query.genres)
        ? query.genres
        : [query.genres];

      if (genres.length > 0) {
        qb.andWhere('filter_bg.genre_id IN (:...genreIds)', {
          genreIds: genres.map((g) => Number(g)),
        });
      }
    }

    qb.groupBy('book.summary_id');
    qb.addGroupBy('book.title');
    qb.addGroupBy('book.author');
    qb.addGroupBy('book.cover_image_path');
    qb.addGroupBy('book.first_publish_date');
    qb.addGroupBy('book.created_at');

    if (query.availableOnly === 'true') {
      qb.having(
        'COUNT(DISTINCT CASE WHEN copy.status = "available" THEN copy.copy_id END) > 0',
      );
    }

    switch (query.sort) {
      case 'title':
        qb.orderBy('book.title', 'ASC');
        break;
      case 'publish':
        qb.orderBy('book.first_publish_date', 'DESC');
        break;
      case 'created':
        qb.orderBy('book.created_at', 'DESC');
        break;
      default:
        qb.orderBy('book.created_at', 'DESC');
        break;
    }

    qb.offset(offset);
    qb.limit(limit);

    const result = await qb.getRawMany();

    return result.map((b) => ({
      ...b,
      total_count: Number(b.total_count),
      available_count: Number(b.available_count),
      borrowed_count: Number(b.borrowed_count),
      my_borrow_count: Number(b.my_borrow_count),
      my_due_date: b.my_due_date ?? null,
      genres: b.genres ? String(b.genres).split(', ') : [],
    }));
  }

  async searchAdminBooks(
  query: any,
  offset = 0,
  limit = 20,
) {
    const qb = this.booksRepository
      .createQueryBuilder('book')
      .leftJoin('book_copies', 'copy', 'copy.summary_id = book.summary_id')
      .leftJoin(
        'loans',
        'loan',
        'loan.copy_id = copy.copy_id AND loan.loan_status = :loanStatus',
        { loanStatus: 'borrowed' },
      )
      .leftJoin('book_genres', 'bg', 'bg.summary_id = book.summary_id')
      .leftJoin('genres', 'genre', 'genre.genre_id = bg.genre_id')
      .leftJoin('book_genres', 'filter_bg', 'filter_bg.summary_id = book.summary_id')
      .leftJoin(
  'loss_requests',
  'lr',
  'lr.loan_id = loan.loan_id',
);
    qb.select([
      'book.summary_id AS summary_id',
      'book.title AS title',
      'book.author AS author',
      'book.isbn AS isbn',
      'book.cover_image_path AS cover_image_path',
      'book.first_publish_date AS first_publish_date',
      'book.created_at AS created_at',
      'COUNT(DISTINCT copy.copy_id) AS total_count',
      'COUNT(DISTINCT CASE WHEN copy.status = "available" THEN copy.copy_id END) AS available_count',
      'COUNT(DISTINCT CASE WHEN copy.status = "borrowed" THEN copy.copy_id END) AS borrowed_count',
      'MIN(loan.loan_date) AS oldest_borrowed_loan_date',
      'GROUP_CONCAT(DISTINCT genre.genre_name ORDER BY genre.display_order SEPARATOR ", ") AS genres',
      'MAX(lr.request_status) AS loss_request_status',
      'MAX(copy.status) AS copy_status',
    ]);

    if (query.keyword) {
      qb.andWhere('book.title COLLATE utf8mb4_ja_0900_as_cs LIKE :keyword', {
        keyword: `%${query.keyword}%`,
      });
    }

    if (query.genres) {
      const genres = Array.isArray(query.genres)
        ? query.genres
        : [query.genres];

      if (genres.length > 0) {
        qb.andWhere('filter_bg.genre_id IN (:...genreIds)', {
          genreIds: genres.map((g) => Number(g)),
        });
      }
    }

    qb.groupBy('book.summary_id');
    qb.addGroupBy('book.title');
    qb.addGroupBy('book.author');
    qb.addGroupBy('book.isbn');
    qb.addGroupBy('book.cover_image_path');
    qb.addGroupBy('book.first_publish_date');
    qb.addGroupBy('book.created_at');

    if (query.availableOnly === 'true') {
      qb.having(
        'COUNT(DISTINCT CASE WHEN copy.status = "available" THEN copy.copy_id END) > 0',
      );
    }

    if (query.borrowedOnly === 'true') {
      qb.having(
        'COUNT(DISTINCT CASE WHEN copy.status = "borrowed" THEN copy.copy_id END) > 0',
      );
    }

    switch (query.sort) {
      case 'title':
        qb.orderBy('book.title', 'ASC');
        break;
      case 'created':
        qb.orderBy('book.created_at', 'DESC');
        break;
      case 'publish':
        qb.orderBy('book.first_publish_date', 'DESC');
        break;
      default:
        qb.orderBy('book.created_at', 'DESC');
        break;
    }
    
  qb.offset(offset);
  qb.limit(limit);

    const result = await qb.getRawMany();

    const today = new Date().toISOString().slice(0, 10);

return result.map((b) => {
  const totalCount = Number(b.total_count);
  const availableCount = Number(b.available_count);
  const borrowedCount = Number(b.borrowed_count);

let display_status = 'available';

if (b.copy_status === 'maintenance') {
  display_status = 'maintenance';
} else if (b.copy_status === 'unavailable') {
  display_status = 'unavailable';
} else if (b.copy_status === 'discarded') {
  display_status = 'discarded';
} else if (b.loss_request_status === 'pending') {
  display_status = 'loss_pending';
} else if (
  b.loss_request_status === 'approved' ||
  b.copy_status === 'lost'
) {
  display_status = 'lost';
} else if (
  b.oldest_borrowed_loan_date &&
  String(b.oldest_borrowed_loan_date).slice(0, 10) < today
) {
  display_status = 'overdue';
} else if (borrowedCount > 0) {
  display_status = 'borrowed';
}

  return {
    ...b,
    total_count: totalCount,
    available_count: availableCount,
    borrowed_count: borrowedCount,
    oldest_borrowed_loan_date: b.oldest_borrowed_loan_date ?? null,
    genres: b.genres ? String(b.genres).split(', ') : [],
    copy_status: b.copy_status,
    loss_request_status: b.loss_request_status,
    display_status,
  };
});
  }

async findCopiesByBook(summaryId: number) {
  return this.bookCopiesRepository
    .createQueryBuilder('copy')
    .leftJoin(
      'loans',
      'loan',
      'loan.copy_id = copy.copy_id AND loan.loan_status = "borrowed"',
    )
    .leftJoin('users', 'user', 'user.user_id = loan.user_id')
    .select([
      'copy.copy_id AS copy_id',
      'copy.summary_id AS summary_id',
      'copy.internal_management_no AS internal_management_no',
      'copy.status AS status',
      'loan.loan_id AS loan_id',
      'loan.user_id AS user_id',
      'loan.due_date AS due_date',
    ])
    .where('copy.summary_id = :summaryId', { summaryId })
    .orderBy('copy.copy_id', 'ASC')
    .getRawMany();
}

async updateCopyStatus(copyId: number, status: string) {
  const copy = await this.bookCopiesRepository.findOneBy({ copy_id: copyId });

  if (!copy) {
    throw new NotFoundException('在庫が見つかりません');
  }

  if (['loss_pending', 'lost'].includes(copy.status)) {
    throw new BadRequestException(
      '貸出中・紛失申請中・紛失確定の在庫状態はここでは変更できません',
    );
  }
  
  copy.status = status;
  return this.bookCopiesRepository.save(copy);
}

async findReservationsByBook(summaryId: number) {
  return this.reservationsRepository
    .createQueryBuilder('reservation')
    .leftJoin('users', 'user', 'user.user_id = reservation.user_id')
    .select([
      'reservation.reservation_id AS reservation_id',
      'reservation.reservation_status AS reservation_status',
      'reservation.requested_at AS requested_at',
      'user.user_name AS user_name',
    ])
    .where('reservation.summary_id = :summaryId', { summaryId })
    .andWhere('reservation.reservation_status = :status', {
      status: 'waiting',
    })
    .orderBy('reservation.requested_at', 'ASC')
    .getRawMany();
}

  async findUnavailableBooks() {
  const unavailableCopies = await this.bookCopiesRepository
    .createQueryBuilder('copy')
    .innerJoin(Book, 'book', 'book.summary_id = copy.summary_id')
    .leftJoin(
      'loans',
      'loan',
      'loan.copy_id = copy.copy_id',
    )
    .leftJoin(
      'loss_requests',
      'lr',
      'lr.loan_id = loan.loan_id',
    )
    .select([
      'book.summary_id AS summary_id',
      'book.title AS title',
      'book.isbn AS isbn',
      'copy.copy_id AS copy_id',
      'copy.internal_management_no AS internal_management_no',
      'copy.status AS copy_status',
      'lr.loss_request_id AS loss_request_id',
      'lr.request_status AS request_status',
      'lr.reason AS reason',
      'copy.updated_at AS updated_at',
    ])
    .where('copy.status IN (:...statuses)', {
      statuses: ['loss_pending', 'lost', 'unavailable', 'maintenance'],
    })
    .orWhere('lr.request_status IN (:...requestStatuses)', {
      requestStatuses: ['pending', 'approved'],
    })
    .orderBy('copy.updated_at', 'DESC')
    .getRawMany();

const discardedCopies = await this.discardedCopiesRepository
  .createQueryBuilder('dc')
  .select([
    'dc.discarded_id AS discarded_id',
    'dc.summary_id AS summary_id',
    'dc.title AS title',
    'dc.isbn AS isbn',
    'dc.copy_id AS copy_id',
    'dc.loss_request_id AS loss_request_id',
    'dc.reason AS reason',
    'dc.discarded_at AS updated_at',
  ])
  .addSelect('NULL', 'internal_management_no')
  .addSelect("'discarded'", 'copy_status')
  .addSelect('NULL', 'request_status')
  .orderBy('dc.discarded_id', 'DESC')
  .getRawMany();

console.log('discardedCopies:', discardedCopies);

  const books = [...unavailableCopies, ...discardedCopies].map((b) => {
    let display_status = '利用不可';

    if (b.copy_status === 'loss_pending' || b.request_status === 'pending') {
      display_status = '紛失申請中';
    } else if (b.copy_status === 'lost' || b.request_status === 'approved') {
      display_status = '紛失確定';
    } else if (b.copy_status === 'discarded') {
       if (Number(b.loss_request_id) > 0) {
    display_status = '紛失確定';
  } else {
    display_status = '廃棄';
  }
    } else if (b.copy_status === 'unavailable') {
      display_status = '利用停止';
    } else if (b.copy_status === 'maintenance') {
      display_status = 'メンテナンス中';
    }

    return {
      ...b,
      display_status,
    };
  });

  return books.sort((a, b) => {
  return (
    new Date(b.updated_at).getTime() -
    new Date(a.updated_at).getTime()
  );
});

}

async returnCopyByAdmin(copyId: number) {
  const copy = await this.bookCopiesRepository.findOneBy({ copy_id: copyId });

  if (!copy) {
    throw new NotFoundException('在庫が見つかりません');
  }

  const loan = await this.loansRepository.findOne({
    where: {
      copy_id: copyId,
      loan_status: 'borrowed',
    },
  });

  if (!loan) {
    throw new NotFoundException('貸出中の情報が見つかりません');
  }

  loan.loan_status = 'returned';
  loan.returned_date = new Date().toISOString().slice(0, 10);
  await this.loansRepository.save(loan);

  copy.status = 'available';
  return this.bookCopiesRepository.save(copy);
}
}