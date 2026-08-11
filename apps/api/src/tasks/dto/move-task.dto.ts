import { IsIn, IsInt, Min } from "class-validator";
import { taskStatuses } from "@nexa/contracts";
import type { TaskStatus } from "@nexa/contracts";

export class MoveTaskDto {
  @IsIn(taskStatuses)
  status: TaskStatus;

  @IsInt()
  @Min(0)
  position: number;
}
