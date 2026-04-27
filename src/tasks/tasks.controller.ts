import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  ParseUUIDPipe,
  ParseIntPipe ,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import { TasksService } from './tasks.service';
import { CreateTaskDto, UpdateTaskDto, UpdateTaskStatusDto, TaskQueryDto } from './dto/task.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Role } from '../common/enums/role.enum';
import { User } from '../users/entities/user.entity';

@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateTaskDto, @CurrentUser() currentUser: User) {
    const task = await this.tasksService.create(dto, currentUser);
    return {
      statusCode: HttpStatus.CREATED,
      message: 'Task created successfully.',
      data: task,
    };
  }

  @Get()
  @Roles(Role.ADMIN)
  async findAll(@Query() query: TaskQueryDto) {
    const result = await this.tasksService.findAll(query);
    return {
      statusCode: HttpStatus.OK,
      message: 'Tasks retrieved successfully.',
      ...result,
    };
  }

  @Patch(':id')
  @Roles(Role.ADMIN)
  async update(@Param('id', new ParseIntPipe()) id: number, @Body() dto: UpdateTaskDto) {
    const task = await this.tasksService.update(id, dto);
    return {
      statusCode: HttpStatus.OK,
      message: 'Task updated successfully.',
      data: task,
    };
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  async remove(@Param('id', new ParseIntPipe()) id: number) {
    await this.tasksService.remove(id);
    return {
      statusCode: HttpStatus.OK,
      message: 'Task deleted successfully.',
    };
  }

  @Get('my-tasks')
  @Roles(Role.USER)
  async getMyTasks(@CurrentUser() currentUser: User, @Query() query: TaskQueryDto) {
    const result = await this.tasksService.findMyTasks(currentUser.id, query);
    return {
      statusCode: HttpStatus.OK,
      message: 'Your tasks retrieved successfully.',
      ...result,
    };
  }

  @Patch(':id/status')
  async updateStatus(
    @Param('id', new ParseIntPipe()) id: number,
    @Body() dto: UpdateTaskStatusDto,
    @CurrentUser() currentUser: User,
  ) {
    const task = await this.tasksService.updateStatus(id, dto, currentUser);
    return {
      statusCode: HttpStatus.OK,
      message: 'Task status updated successfully.',
      data: task,
    };
  }
}
