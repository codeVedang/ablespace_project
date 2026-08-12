import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { taskLabels, taskPriorities, taskStatuses } from "@nexa/contracts";
import type { TaskLabel, TaskPriority, TaskStatus } from "@nexa/contracts";
import type { HydratedDocument } from "mongoose";

export type TaskDocument = HydratedDocument<TaskRecord>;

@Schema({ collection: "tasks", timestamps: true, versionKey: false })
export class TaskRecord {
  @Prop({ required: true, trim: true, maxlength: 120 })
  title: string;

  @Prop({ default: "", maxlength: 1200 })
  description: string;

  @Prop({ required: true, enum: taskStatuses, index: true })
  status: TaskStatus;

  @Prop({ required: true, enum: taskPriorities })
  priority: TaskPriority;

  @Prop({ required: true, enum: taskLabels })
  label: TaskLabel;

  @Prop({ type: String, default: null })
  dueDate: string | null;

  @Prop({ default: 0, min: 0 })
  position: number;

  @Prop({ required: true })
  createdBy: string;

  createdAt: Date;

  updatedAt: Date;
}

export const TaskSchema = SchemaFactory.createForClass(TaskRecord);

TaskSchema.index({ status: 1, position: 1 });
