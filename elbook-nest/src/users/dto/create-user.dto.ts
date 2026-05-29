export class CreateUserDto {
  user_name!: string;
  email!: string;
  role!: string;
  join_date?: string;
  birth_date?: string;
  external_experience_years?: number;
}