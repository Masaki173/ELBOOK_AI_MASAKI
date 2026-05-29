import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Redirect,
  Render,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { RoleGuard } from '../common/guards/role.guard';

@Controller('users')
@UseGuards(new RoleGuard('admin'))
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @Render('users/index')
  async findAll() {
    const users = await this.usersService.findAll();
    return { users };
  }

  @Get('new')
  @Render('users/new')
  showCreateForm() {
    return {};
  }

  @Post()
  @Redirect('/users')
  async create(@Body() createUserDto: CreateUserDto) {
    await this.usersService.create(createUserDto);
  }

  @Get(':id')
  @Render('users/show')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const user = await this.usersService.findOne(id);
    return { user };
  }

  @Get(':id/edit')
  @Render('users/edit')
  async showEditForm(@Param('id', ParseIntPipe) id: number) {
    const user = await this.usersService.findOne(id);
    return { user };
  }

  @Post(':id/update')
  @Redirect('/users')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    await this.usersService.update(id, updateUserDto);
  }

  @Post(':id/delete')
  @Redirect('/users')
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.usersService.remove(id);
  }
}