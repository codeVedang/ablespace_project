"use client";

import {
  ArrowRight,
  CalendarBlank,
  CheckCircle,
  Clock,
  PencilSimple,
  Tag,
  Trash,
  UserCircle,
  X
} from "@phosphor-icons/react";
import type { Task } from "@nexa/contracts";
import { cn as clsx } from "@/lib/classnames";
import { formatDate, labelConfig, priorityConfig, statusConfig } from "@/lib/task-config";

interface TaskDetailsProps {
  task: Task;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => Promise<void>;
  onComplete: () => Promise<void>;
}

export function TaskDetails({ task, onClose, onEdit, onDelete, onComplete }: TaskDetailsProps) {
  return (
    <>
      <button className="details-scrim" type="button" aria-label="Close task details" onClick={onClose} />
      <aside className="details-panel" aria-label={`Task details for ${task.title}`}>
        <header className="details-header">
          <div>
            <span className={`column-dot dot-${statusConfig[task.status].color}`} />
            <span>{statusConfig[task.status].label}</span>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close task details"><X size={20} /></button>
        </header>
        <div className="details-content">
          <span className={clsx("task-label", labelConfig[task.label].className)}>{labelConfig[task.label].label}</span>
          <h2>{task.title}</h2>
          <p className="details-description">{task.description || "No description has been added yet."}</p>
          <div className="detail-property-list">
            <div><span><UserCircle size={18} />Assignee</span><b><i className="property-avatar">AN</i>Alex Morgan</b></div>
            <div><span><CalendarBlank size={18} />Due date</span><b>{formatDate(task.dueDate, true)}</b></div>
            <div><span><Tag size={18} />Priority</span><b className={clsx("priority-pill", `priority-${priorityConfig[task.priority].color}`)}>{priorityConfig[task.priority].label}</b></div>
            <div><span><Clock size={18} />Last updated</span><b>{new Intl.RelativeTimeFormat("en", { numeric: "auto" }).format(-1, "day")}</b></div>
          </div>
          <section className="activity-section">
            <header><h3>Activity</h3><span>3 updates</span></header>
            <div className="activity-item"><i>AN</i><p><b>Alex Morgan</b> moved this task to {statusConfig[task.status].label}.<span>Yesterday at 4:18 PM</span></p></div>
            <div className="activity-item"><i>SL</i><p><b>Sofia Lee</b> added the {labelConfig[task.label].label} label.<span>Monday at 11:42 AM</span></p></div>
          </section>
        </div>
        <footer className="details-footer">
          <div>
            <button type="button" className="danger-icon-button" onClick={() => void onDelete()} aria-label="Delete task"><Trash size={18} /></button>
            <button type="button" className="secondary-button" onClick={onEdit}><PencilSimple size={17} />Edit</button>
          </div>
          {task.status !== "completed" ? (
            <button type="button" className="primary-button" onClick={() => void onComplete()}><CheckCircle size={18} weight="bold" />Mark complete</button>
          ) : (
            <button type="button" className="completed-button" disabled><CheckCircle size={18} weight="fill" />Completed</button>
          )}
        </footer>
        <span className="details-next"><ArrowRight size={16} /> Open tasks stay synced across views</span>
      </aside>
    </>
  );
}
