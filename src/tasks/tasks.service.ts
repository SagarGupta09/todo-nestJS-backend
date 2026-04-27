import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task } from './entities/task.entity';
import { User } from '../users/entities/user.entity';
import { CreateTaskDto, UpdateTaskDto, UpdateTaskStatusDto, TaskQueryDto } from './dto/task.dto';
import { Role } from '../common/enums/role.enum';
import { ALLOWED_STATUS_TRANSITIONS } from '../common/enums/task-status.enum';
import { PaginatedResult } from '../users/users.service';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private readonly taskRepository: Repository<Task>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async create(dto: CreateTaskDto, adminUser: User): Promise<Task> {
    if (dto.assignedUserId) {
      const assignee = await this.userRepository.findOne({
        where: { id: dto.assignedUserId },
      });
      if (!assignee) {
        throw new NotFoundException(
          `Cannot assign task: user with ID "${dto.assignedUserId}" not found.`,
        );
      }
    }

    const task = this.taskRepository.create({
      title: dto.title,
      description: dto.description,
      assignedUserId: dto.assignedUserId,
      createdBy: adminUser.id,
    });

    return this.taskRepository.save(task);
  }

  async findAll(query: TaskQueryDto): Promise<PaginatedResult<Task>> {
    const { page = 1, limit = 10, status } = query;

    const qb = this.taskRepository
      .createQueryBuilder('task')
      .leftJoinAndSelect('task.assignedUser', 'assignedUser')
      .leftJoinAndSelect('task.creator', 'creator')
      .select([
        'task',
        'assignedUser.id',
        'assignedUser.name',
        'assignedUser.email',
        'creator.id',
        'creator.name',
        'creator.email',
      ]);

    if (status) {
      qb.andWhere('task.status = :status', { status });
    }

    qb.orderBy('task.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [data, total] = await qb.getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async update(id: number, dto: UpdateTaskDto): Promise<Task> {
    const task = await this.findTaskOrFail(id);

    if (dto.assignedUserId && dto.assignedUserId !== task.assignedUserId) {
      const assignee = await this.userRepository.findOne({
        where: { id: dto.assignedUserId },
      });
      if (!assignee) {
        throw new NotFoundException(
          `Cannot assign task: user with ID "${dto.assignedUserId}" not found.`,
        );
      }
    }

    Object.assign(task, dto);
    return this.taskRepository.save(task);
  }

  async remove(id: number): Promise<void> {
    const task = await this.findTaskOrFail(id);
    await this.taskRepository.remove(task);
  }

  async findMyTasks(userId: number, query: TaskQueryDto): Promise<PaginatedResult<Task>> {
    const { page = 1, limit = 10, status } = query;

    const qb = this.taskRepository
      .createQueryBuilder('task')
      .leftJoinAndSelect('task.creator', 'creator')
      .select(['task', 'creator.id', 'creator.name', 'creator.email'])
      .where('task.assignedUserId = :userId', { userId });

    if (status) {
      qb.andWhere('task.status = :status', { status });
    }

    qb.orderBy('task.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [data, total] = await qb.getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async updateStatus(taskId: number, dto: UpdateTaskStatusDto, currentUser: User): Promise<Task> {
    const task = await this.findTaskOrFail(taskId);

    if (currentUser.role !== Role.ADMIN) {
      if (task.assignedUserId !== currentUser.id) {
        throw new ForbiddenException('You can only update status of your own tasks.');
      }

      const allowedNext = ALLOWED_STATUS_TRANSITIONS[task.status];

      if (!allowedNext.includes(dto.status)) {
        throw new BadRequestException(
          `Invalid status transition. Current: "${task.status}". ` +
            `Allowed next: [${allowedNext.join(', ') || 'none (task is completed)'}].`,
        );
      }
    }

    task.status = dto.status;
    return this.taskRepository.save(task);
  }

  private async findTaskOrFail(id: number): Promise<Task> {
    const task = await this.taskRepository.findOne({ where: { id } });
    if (!task) {
      throw new NotFoundException(`Task with ID "${id}" not found.`);
    }
    return task;
  }
}
