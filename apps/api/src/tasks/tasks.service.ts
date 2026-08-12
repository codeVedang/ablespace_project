import { Injectable, NotFoundException, OnApplicationBootstrap } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import type { Task, TaskStatus } from "@nexa/contracts";
import { Types, type Model } from "mongoose";
import { CreateTaskDto } from "./dto/create-task.dto";
import { MoveTaskDto } from "./dto/move-task.dto";
import { UpdateTaskDto } from "./dto/update-task.dto";
import { TaskRecord, type TaskDocument } from "./task.schema";

const starterTasks: Array<Omit<Task, "id" | "createdAt" | "updatedAt">> = [
  {
    title: "Clarify onboarding goals",
    description: "Synthesize the discovery notes and align the team on the first-session outcome.",
    status: "backlog",
    priority: "high",
    label: "research",
    dueDate: "2026-08-14",
    position: 0,
    createdBy: "workspace"
  },
  {
    title: "Map empty dashboard states",
    description: "Cover first project, no results, and permission-limited states.",
    status: "backlog",
    priority: "medium",
    label: "design",
    dueDate: "2026-08-18",
    position: 1,
    createdBy: "workspace"
  },
  {
    title: "Draft release announcement",
    description: "Create a concise launch note for customers and internal teams.",
    status: "backlog",
    priority: "low",
    label: "content",
    dueDate: "2026-08-22",
    position: 2,
    createdBy: "workspace"
  },
  {
    title: "Build task details panel",
    description: "Add editable metadata, keyboard focus management, and optimistic updates.",
    status: "in_progress",
    priority: "high",
    label: "development",
    dueDate: "2026-08-13",
    position: 0,
    createdBy: "workspace"
  },
  {
    title: "Refine responsive board",
    description: "Tune column snapping and mobile navigation at common breakpoints.",
    status: "in_progress",
    priority: "medium",
    label: "design",
    dueDate: "2026-08-16",
    position: 1,
    createdBy: "workspace"
  },
  {
    title: "Validate task API contracts",
    description: "Exercise validation, not-found behavior, and status transitions.",
    status: "review",
    priority: "high",
    label: "development",
    dueDate: "2026-08-12",
    position: 0,
    createdBy: "workspace"
  },
  {
    title: "Review accessibility pass",
    description: "Check contrast, focus order, reduced motion, and screen reader labels.",
    status: "review",
    priority: "medium",
    label: "research",
    dueDate: "2026-08-15",
    position: 1,
    createdBy: "workspace"
  },
  {
    title: "Set up workspace themes",
    description: "Persist theme choice and verify all semantic color tokens.",
    status: "completed",
    priority: "medium",
    label: "development",
    dueDate: "2026-08-09",
    position: 0,
    createdBy: "workspace"
  },
  {
    title: "Approve dashboard hierarchy",
    description: "Sign off the page rhythm, card density, and key action placement.",
    status: "completed",
    priority: "low",
    label: "design",
    dueDate: "2026-08-08",
    position: 1,
    createdBy: "workspace"
  }
];

@Injectable()
export class TasksService implements OnApplicationBootstrap {
  constructor(
    @InjectModel(TaskRecord.name)
    private readonly taskModel: Model<TaskRecord>
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    if ((await this.taskModel.countDocuments().exec()) === 0) {
      await this.taskModel.insertMany(starterTasks);
    }
  }

  async findAll(): Promise<Task[]> {
    const tasks = await this.taskModel.find().sort({ status: 1, position: 1 }).exec();
    return tasks.map((task) => this.serialize(task));
  }

  async create(input: CreateTaskDto, createdBy: string): Promise<Task> {
    const position = await this.taskModel.countDocuments({ status: input.status }).exec();
    const task = new this.taskModel({
      ...input,
      title: input.title.trim(),
      description: input.description?.trim() ?? "",
      dueDate: input.dueDate ?? null,
      position,
      createdBy
    });
    return this.serialize(await task.save());
  }

  async update(id: string, input: UpdateTaskDto): Promise<Task> {
    const task = await this.getEntity(id);
    const previousStatus = task.status;
    Object.assign(task, {
      ...input,
      title: input.title?.trim() ?? task.title,
      description: input.description?.trim() ?? task.description,
      dueDate: input.dueDate === undefined ? task.dueDate : input.dueDate
    });
    if (input.status && input.status !== previousStatus) {
      task.position = await this.taskModel.countDocuments({ status: input.status }).exec();
    }
    return this.serialize(await task.save());
  }

  async move(id: string, input: MoveTaskDto): Promise<Task> {
    const task = await this.getEntity(id);
    task.status = input.status;
    task.position = input.position;
    const saved = await task.save();
    await this.normalizePositions(input.status);
    return this.serialize(saved);
  }

  async remove(id: string): Promise<void> {
    const task = await this.getEntity(id);
    await task.deleteOne();
    await this.normalizePositions(task.status);
  }

  private async getEntity(id: string): Promise<TaskDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException(`Task ${id} was not found`);
    }
    const task = await this.taskModel.findById(id).exec();
    if (!task) {
      throw new NotFoundException(`Task ${id} was not found`);
    }
    return task;
  }

  private async normalizePositions(status: TaskStatus): Promise<void> {
    const tasks = await this.taskModel.find({ status }).sort({ position: 1 }).exec();
    const changed = tasks.filter((task, position) => {
      if (task.position === position) return false;
      task.position = position;
      return true;
    });
    if (changed.length) await Promise.all(changed.map((task) => task.save()));
  }

  private serialize(task: TaskDocument): Task {
    return {
      id: task._id.toString(),
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      label: task.label,
      dueDate: task.dueDate,
      position: task.position,
      createdBy: task.createdBy,
      createdAt: task.createdAt.toISOString(),
      updatedAt: task.updatedAt.toISOString()
    };
  }
}
