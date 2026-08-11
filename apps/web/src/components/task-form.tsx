"use client";

import { CalendarBlank, Check, X } from "@phosphor-icons/react";
import {
  taskLabels,
  taskPriorities,
  taskStatuses,
  type CreateTaskInput,
  type Task,
  type TaskLabel,
  type TaskPriority,
  type TaskStatus
} from "@nexa/contracts";
import { useEffect, useState } from "react";
import { labelConfig, priorityConfig, statusConfig } from "@/lib/task-config";

interface TaskFormProps {
  mode: "create" | "edit";
  status?: TaskStatus;
  task?: Task;
  busy?: boolean;
  onClose: () => void;
  onSubmit: (input: CreateTaskInput) => Promise<void>;
}

const defaultInput: CreateTaskInput = {
  title: "",
  description: "",
  status: "backlog",
  priority: "medium",
  label: "design",
  dueDate: null
};

export function TaskForm({ mode, status, task, busy, onClose, onSubmit }: TaskFormProps) {
  const [input, setInput] = useState<CreateTaskInput>(defaultInput);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setInput(
      task
        ? {
            title: task.title,
            description: task.description,
            status: task.status,
            priority: task.priority,
            label: task.label,
            dueDate: task.dueDate
          }
        : { ...defaultInput, status: status ?? "backlog" }
    );
  }, [status, task]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!input.title.trim()) {
      setError("Give this task a clear title");
      return;
    }
    try {
      setError(null);
      await onSubmit({ ...input, title: input.title.trim(), description: input.description?.trim() });
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to save task");
    }
  };

  return (
    <div className="modal-layer" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <form className="task-form" onSubmit={(event) => void submit(event)}>
        <header>
          <div><span>{mode === "create" ? "Create task" : "Edit task"}</span><h2>{mode === "create" ? "What needs to move forward?" : "Update the task details"}</h2></div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close task form"><X size={20} /></button>
        </header>
        <label className="field-label">
          <span>Task title</span>
          <input
            autoFocus
            maxLength={120}
            value={input.title}
            onChange={(event) => setInput((current) => ({ ...current, title: event.target.value }))}
            placeholder="e.g. Review the onboarding flow"
          />
        </label>
        <label className="field-label">
          <span>Description</span>
          <textarea
            maxLength={1200}
            value={input.description}
            onChange={(event) => setInput((current) => ({ ...current, description: event.target.value }))}
            placeholder="Add context, an outcome, or helpful notes"
          />
        </label>
        <div className="form-grid">
          <label className="field-label">
            <span>Status</span>
            <select value={input.status} onChange={(event) => setInput((current) => ({ ...current, status: event.target.value as TaskStatus }))}>
              {taskStatuses.map((value) => <option value={value} key={value}>{statusConfig[value].label}</option>)}
            </select>
          </label>
          <label className="field-label">
            <span>Due date</span>
            <div className="date-field"><CalendarBlank size={17} /><input type="date" value={input.dueDate ?? ""} onChange={(event) => setInput((current) => ({ ...current, dueDate: event.target.value || null }))} /></div>
          </label>
        </div>
        <fieldset className="choice-group">
          <legend>Priority</legend>
          <div>
            {taskPriorities.map((value) => (
              <button className={input.priority === value ? "choice-button active" : "choice-button"} type="button" key={value} onClick={() => setInput((current) => ({ ...current, priority: value as TaskPriority }))}>
                <i className={`priority-dot priority-${priorityConfig[value].color}`} />
                {priorityConfig[value].label}
                {input.priority === value && <Check size={13} weight="bold" />}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset className="choice-group">
          <legend>Category</legend>
          <div>
            {taskLabels.map((value) => (
              <button className={input.label === value ? `choice-button active ${labelConfig[value].className}` : `choice-button ${labelConfig[value].className}`} type="button" key={value} onClick={() => setInput((current) => ({ ...current, label: value as TaskLabel }))}>
                {labelConfig[value].label}
                {input.label === value && <Check size={13} weight="bold" />}
              </button>
            ))}
          </div>
        </fieldset>
        {error && <p className="form-error">{error}</p>}
        <footer>
          <button type="button" className="secondary-button" onClick={onClose}>Cancel</button>
          <button type="submit" className="primary-button" disabled={busy}><Check size={17} weight="bold" />{busy ? "Saving" : mode === "create" ? "Create task" : "Save changes"}</button>
        </footer>
      </form>
    </div>
  );
}
