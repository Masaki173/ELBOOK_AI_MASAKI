import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Redirect,
  Render,
  Query,
  UseGuards,
  Session,
  UploadedFile,
  UseInterceptors,
  Res,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'node:path';
import { BooksService } from './books.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { RoleGuard } from '../common/guards/role.guard';
import { GenresService } from '../genres/genres.service';

function coverStorage() {
  return diskStorage({
    destination: './uploads/covers',
    filename: (req, file, callback) => {
      const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      callback(null, `cover-${unique}${extname(file.originalname)}`);
    },
  });
}

@Controller('books')
export class BooksController {
  constructor(
    private readonly booksService: BooksService,
    private readonly genresService: GenresService,
  ) {}

  @Get()
  @UseGuards(new RoleGuard('admin'))
  @Render('books/index')
  async findAll(@Query() query: any) {
    const books = await this.booksService.searchAdminBooks(query, 0, 20);
    const genres = await this.genresService.findAll();

    return {
      role: 'admin',
      books,
      genres,
      query,
    };
  }

  @Get('user')
  @UseGuards(new RoleGuard('user'))
  @Render('books/index')
  async userBooks(@Query() query: any, @Session() session: any) {
  const books = await this.booksService.searchBooks(
    query,
    session.user.user_id,
    0,
    20,
  );
    const genres = await this.genresService.findAll();

    const today = new Date();
    const due = new Date();
    due.setDate(today.getDate() + 14);

    const defaultDueDate = due.toISOString().slice(0, 10);
    const todayStr = today.toISOString().slice(0, 10);

    return {
      role: 'user',
      books,
      genres,
      query,
      defaultDueDate,
      today: todayStr,
    };
  }

  @Get('new')
  @UseGuards(new RoleGuard('admin'))
  @Render('books/new')
  async showCreateForm() {
    const genres = await this.genresService.findAll();
    return { genres };
  }

  @Post()
  @UseGuards(new RoleGuard('admin'))
  @UseInterceptors(FileInterceptor('cover_image', { storage: coverStorage() }))
  @Redirect('/books')
  async create(
    @Body() createBookDto: CreateBookDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    await this.booksService.create(createBookDto, file);
  }

@Get('unavailable')
@UseGuards(new RoleGuard('admin'))
@Render('books/unavailable')
async unavailableBooks() {
  const books = await this.booksService.findUnavailableBooks();
  return { books };
}

  @Get('user/:id')
@UseGuards(new RoleGuard('user'))
@Render('books/show')
async userShow(
  @Param('id', ParseIntPipe) id: number,
  @Session() session: any,
) {
  const book = await this.booksService.findOne(id);
  const copies = await this.booksService.findCopiesByBook(id);
  const totalCount = copies.length;

const availableCount = copies.filter(
  (copy) => copy.status === 'available',
).length;

const borrowedUsers = copies
  .filter((copy) => copy.status === 'borrowed' && copy.user_name)
  .map((copy) => copy.user_name);
  const reservations = await this.booksService.findReservationsByBook(id);
const borrowedCount = copies.filter(
  (copy) => copy.status === 'borrowed',
).length;

const canReserve =
  availableCount === 0 && borrowedCount > 0;
  const today = new Date();
  const due = new Date();
  due.setDate(today.getDate() + 14);

  return {
    role: 'user',
    book,
    copies,
    reservations,
    defaultDueDate: due.toISOString().slice(0, 10),
    userId: session.user.user_id,
    totalCount,
    availableCount,
    borrowedUsers,
    borrowedCount,
    canReserve,
  };
}

  @Get(':id')
  @Render('books/show')
  async show(@Param('id', ParseIntPipe) id: number) {
    const book = await this.booksService.findOne(id);
  const copies = await this.booksService.findCopiesByBook(id);
  const totalCount = copies.length;

const availableCount = copies.filter(
  (copy) => copy.status === 'available',
).length;

const borrowedUsers = copies
  .filter((copy) => copy.status === 'borrowed' && copy.user_name)
  .map((copy) => copy.user_name);
  const reservations = await this.booksService.findReservationsByBook(id);

  const borrowedCount = copies.filter(
  (copy) => copy.status === 'borrowed',
).length;

const canReserve =
  availableCount === 0 && borrowedCount > 0;
    return {role: 'admin', book, copies, reservations, totalCount, availableCount, borrowedUsers,borrowedCount, canReserve,}; 
  }


  @Post('copies/:copyId/status')
@UseGuards(new RoleGuard('admin'))
async updateCopyStatus(
  @Param('copyId', ParseIntPipe) copyId: number,
  @Body('status') status: string,
  @Res() res: any,
) {
  const copy = await this.booksService.updateCopyStatus(copyId, status);
  return { url: `/books/${copy.summary_id}` };
}

  @Get(':id/edit')
  @UseGuards(new RoleGuard('admin'))
  @Render('books/edit')
  async showEditForm(@Param('id', ParseIntPipe) id: number) {
    const book = await this.booksService.findOne(id);
    const genres = await this.genresService.findAll();
    return { book, genres };
  }

  @Post(':id/update')
  @UseGuards(new RoleGuard('admin'))
  @UseInterceptors(FileInterceptor('cover_image', { storage: coverStorage() }))
  @Redirect('/books')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateBookDto: UpdateBookDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    await this.booksService.update(id, updateBookDto, file);
  }

  @Post(':id/delete')
  @UseGuards(new RoleGuard('admin'))
  @Redirect('/books')
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.booksService.remove(id);
  }

  @Get('user/load')
@UseGuards(new RoleGuard('user'))
async loadMoreUserBooks(@Query() query: any, @Session() session: any) {
  const offset = Number(query.offset ?? 0);
  const limit = Number(query.limit ?? 20);

  const books = await this.booksService.searchBooks(
    query,
    session.user.user_id,
    offset,
    limit,
  );

  return { books };
}

@Get('admin/load')
@UseGuards(new RoleGuard('admin'))
async loadMoreAdminBooks(@Query() query: any) {
  const offset = Number(query.offset ?? 0);
  const limit = Number(query.limit ?? 20);

  const books = await this.booksService.searchAdminBooks(query, offset, limit);

  return { books };
}

@Post('copies/:copyId/return')
@UseGuards(new RoleGuard('admin'))
async returnCopy(
  @Param('copyId', ParseIntPipe) copyId: number,
  @Res() res: any,
) {
  const copy = await this.booksService.returnCopyByAdmin(copyId);
  return res.redirect(`/books/${copy.summary_id}`);
}

}