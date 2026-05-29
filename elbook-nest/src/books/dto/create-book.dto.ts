export class CreateBookDto {
  title!: string;
  author!: string;
  isbn?: string;
  first_publish_date?: string;
  stock_count!: number;
}