"use client";

import { Plus } from "@phosphor-icons/react";
import type { Task, TaskStatus } from "@nexa/contracts";
import { useState } from "react";
import { TaskCard } from "./task-card";
import { orderedStatuses, statusConfig } from "@/lib/task-config";

interface BoardViewProps {
  tasks: Task[];
  onOpenTask: (task: Task) => void;
  onAddTask: (status: TaskStatus) => void;
  onMoveTask: (id: string, status: TaskStatus, position: number) => Promise<void>;
}

export function BoardView({ tasks, onOpenTask, onAddTask, onMoveTask }: BoardViewProps) {
  const [draggedTask, setDraggedTask] = useState<Task | null>(null);
  const [dropStatus, setDropStatus] = useState<TaskStatus | null>(null);

  return (
    <div className="board-view" aria-label="Task board">
      {orderedStatuses.map((status) => {
        const config = statusConfig[status];
        const columnTasks = tasks
          .filter((task) => task.status === status)
          .sort((a, b) => a.position - b.position);
        return (
          <section
            className={dropStatus === status ? "board-column drop-active" : "board-column"}
            key={status}
            onDragOver={(event) => {
              event.preventDefault();
              setDropStatus(status);
            }}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDropStatus(null);
            }}
            onDrop={(event) => {
              event.preventDefault();
              if (draggedTask && draggedTask.status !== status) {
                void onMoveTask(draggedTask.id, status, columnTasks.length);
              }
              setDraggedTask(null);
              setDropStatus(null);
            }}
          >
            <header className="column-header">
              <div>
                <span className={`column-dot dot-${config.color}`} />
                <h2>{config.label}</h2>
                <small>{columnTasks.length}</small>
              </div>
              <button type="button" onClick={() => onAddTask(status)} aria-label={`Add to ${config.label}`}>
                <Plus size={18} />
              </button>
            </header>
            <p className="column-eyebrow">{config.eyebrow}</p>
            <div className="column-tasks">
              {columnTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onOpen={() => onOpenTask(task)}
                  onDragStart={setDraggedTask}
                />
              ))}
              {columnTasks.length === 0 && (
                <button className="empty-column" type="button" onClick={() => onAddTask(status)}>
                  <Plus size={18} />
                  <span>Add the first task</span>
                </button>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
