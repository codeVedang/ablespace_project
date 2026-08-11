"use client";

import {
  ArrowUpRight,
  CalendarBlank,
  ChatCircleDots,
  CheckCircle,
  DotsThree
} from "@phosphor-icons/react";
import type { Task } from "@nexa/contracts";
import { cn as clsx } from "@/lib/classnames";
import { formatDate, labelConfig, priorityConfig } from "@/lib/task-config";

interface TaskCardProps {
  task: Task;
  onOpen: () => void;
  onDragStart: (task: Task) => void;
}

function hashCount(id: string, modulus: number) {
  return id.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0) % modulus;
}

export function TaskCard({ task, onOpen, onDragStart }: TaskCardProps) {
  const comments = hashCount(task.id, 6);
  const completed = task.status === "completed";

  return (
    <article
      className={clsx("task-card", completed && "task-card-completed")}
      draggable
      onDragStart={(event) => {
        event.dataTransfer.effectAllowed = "move";
        onDragStart(task);
      }}
      onClick={onOpen}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") onOpen();
      }}
      role="button"
      tabIndex={0}
      aria-label={`Open ${task.title}`}
    >
      <div className="task-card-heading">
        <span className={clsx("task-label", labelConfig[task.label].className)}>
          {labelConfig[task.label].label}
        </span>
        <span aria-hidden="true">
          <DotsThree size={20} weight="bold" />
        </span>
      </div>
      <h3>{task.title}</h3>
      <p>{task.description}</p>
      <div className="task-card-meta">
        <span className={clsx("priority-pill", `priority-${priorityConfig[task.priority].color}`)}>
          {priorityConfig[task.priority].label}
        </span>
        <span className="task-date">
          {completed ? <CheckCircle size={15} weight="fill" /> : <CalendarBlank size={15} />}
          {formatDate(task.dueDate)}
        </span>
      </div>
      <div className="task-card-footer">
        <div className="avatar-stack">
          <span>{hashCount(task.id, 2) ? "AN" : "MK"}</span>
          {task.priority === "high" && <span>{task.label === "design" ? "SL" : "JC"}</span>}
        </div>
        <div>
          <span className="comment-count"><ChatCircleDots size={16} />{comments}</span>
          <span className="open-task"><ArrowUpRight size={16} /></span>
        </div>
      </div>
    </article>
  );
}
