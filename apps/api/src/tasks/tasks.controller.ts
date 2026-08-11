import type { Task } from "@nexa/contracts";
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Req,
  UseGuards
} from "@nestjs/common";
import { AuthGuard, type AuthenticatedRequest } from "../auth/auth.guard";
import { CreateTaskDto } from "./dto/create-task.dto";
import { MoveTaskDto } from "./dto/move-task.dto";
import { UpdateTaskDto } from "./dto/update-task.dto";
import { TasksService } from "./tasks.service";

@Controller("tasks")
@UseGuards(AuthGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get()
  findAll(): Promise<Task[]> {
    return this.tasksService.findAll();
  }

  @Post()
  create(
    @Body() input: CreateTaskDto,
    @Req() request: AuthenticatedRequest
  ): Promise<Task> {
    return this.tasksService.create(input, request.user.sub);
  }

  @Patch(":id/move")
  move(@Param("id") id: string, @Body() input: MoveTaskDto): Promise<Task> {
    return this.tasksService.move(id, input);
  }

  @Patch(":id")
  update(@Param("id") id: string, @Body() input: UpdateTaskDto): Promise<Task> {
    return this.tasksService.update(id, input);
  }

  @Delete(":id")
  @HttpCode(204)
  async remove(@Param("id") id: string): Promise<void> {
    await this.tasksService.remove(id);
  }
}
