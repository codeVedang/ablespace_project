import type { TaskLabel, TaskPriority, TaskStatus } from "@nexa/contracts";

export const statusConfig: Record<
  TaskStatus,
  { label: string; eyebrow: string; color: string; short: string }
> = {
  backlog: { label: "Backlog", eyebrow: "Ideas to shape", color: "violet", short: "BL" },
  in_progress: { label: "In progress", eyebrow: "Work in motion", color: "amber", short: "IP" },
  review: { label: "Review", eyebrow: "Ready for feedback", color: "blue", short: "RV" },
  completed: { label: "Completed", eyebrow: "Shipped this cycle", color: "green", short: "DN" }
};

export const priorityConfig: Record<TaskPriority, { label: string; color: string }> = {
  low: { label: "Low", color: "slate" },
  medium: { label: "Medium", color: "amber" },
  high: { label: "High", color: "red" }
};

export const labelConfig: Record<TaskLabel, { label: string; className: string }> = {
  design: { label: "Design", className: "label-design" },
  research: { label: "Research", className: "label-research" },
  development: { label: "Development", className: "label-development" },
  content: { label: "Content", className: "label-content" }
};

export const orderedStatuses = ["backlog", "in_progress", "review", "completed"] as const;

export function formatDate(date: string | null, long = false) {
  if (!date) return "No due date";
  return new Intl.DateTimeFormat("en-US", {
    month: long ? "long" : "short",
    day: "numeric",
    ...(long ? { year: "numeric" } : {})
  }).format(new Date(`${date}T12:00:00`));
}
