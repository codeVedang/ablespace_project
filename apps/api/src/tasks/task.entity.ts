import type { TaskLabel, TaskPriority, TaskStatus } from "@nexa/contracts";
import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn
} from "typeorm";

@Entity({ name: "tasks" })
export class TaskEntity {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ length: 120 })
  title: string;

  @Column({ type: "text", default: "" })
  description: string;

  @Column({ type: "text" })
  status: TaskStatus;

  @Column({ type: "text" })
  priority: TaskPriority;

  @Column({ type: "text" })
  label: TaskLabel;

  @Column({ type: "text", nullable: true })
  dueDate: string | null;

  @Column({ type: "integer", default: 0 })
  position: number;

  @Column({ type: "text" })
  createdBy: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
