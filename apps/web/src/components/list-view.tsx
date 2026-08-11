"use client";

import { CalendarBlank, CaretRight, CheckCircle, DotsThree } from "@phosphor-icons/react";
import type { Task } from "@nexa/contracts";
import { cn as clsx } from "@/lib/classnames";
import { formatDate, labelConfig, priorityConfig, statusConfig } from "@/lib/task-config";

interface ListViewProps {
  tasks: Task[];
  onOpenTask: (task: Task) => void;
}

export function ListView({ tasks, onOpenTask }: ListViewProps) {
  return (
    <div className="list-panel">
      <div className="task-table-head">
        <span>Task</span>
        <span>Status</span>
        <span>Priority</span>
        <span>Due date</span>
        <span>Owner</span>
        <span />
      </div>
      <div className="task-table-body">
        {tasks.map((task) => (
          <button className="task-table-row" type="button" key={task.id} onClick={() => onOpenTask(task)}>
            <span className="task-table-title">
              <i className={clsx("table-check", task.status === "completed" && "done")}>
                {task.status === "completed" && <CheckCircle size={20} weight="fill" />}
              </i>
              <span><b>{task.title}</b><small>{labelConfig[task.label].label}</small></span>
            </span>
            <span className="table-status">
              <i className={`column-dot dot-${statusConfig[task.status].color}`} />
              {statusConfig[task.status].label}
            </span>
            <span className={clsx("priority-pill", `priority-${priorityConfig[task.priority].color}`)}>
              {priorityConfig[task.priority].label}
            </span>
            <span className="table-date"><CalendarBlank size={15} />{formatDate(task.dueDate)}</span>
            <span className="table-owner"><i>{task.label === "design" ? "SL" : "AN"}</i><small>{task.label === "design" ? "Sofia" : "Alex"}</small></span>
            <span className="table-actions"><DotsThree size={20} /><CaretRight size={16} /></span>
          </button>
        ))}
      </div>
      {tasks.length === 0 && (
        <div className="empty-list">
          <p>No tasks match these filters.</p>
          <span>Try a broader search or reset the priority filter.</span>
        </div>
      )}
    </div>
  );
}
