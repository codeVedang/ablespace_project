import { Type } from "class-transformer";
import {
  IsIn,
  IsISO8601,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength
} from "class-validator";
import { taskLabels, taskPriorities, taskStatuses } from "@nexa/contracts";
import type { TaskLabel, TaskPriority, TaskStatus } from "@nexa/contracts";

export class CreateTaskDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  @Type(() => String)
  title: string;

  @IsString()
  @IsOptional()
  @MaxLength(1200)
  description?: string;

  @IsIn(taskStatuses)
  status: TaskStatus;

  @IsIn(taskPriorities)
  priority: TaskPriority;

  @IsIn(taskLabels)
  label: TaskLabel;

  @IsOptional()
  @IsISO8601({ strict: true })
  dueDate?: string | null;
}
