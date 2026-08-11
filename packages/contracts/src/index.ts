export const taskStatuses = ["backlog", "in_progress", "review", "completed"] as const;

export const taskPriorities = ["low", "medium", "high"] as const;

export const taskLabels = ["design", "research", "development", "content"] as const;

export type TaskStatus = (typeof taskStatuses)[number];
export type TaskPriority = (typeof taskPriorities)[number];
export type TaskLabel = (typeof taskLabels)[number];

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  label: TaskLabel;
  dueDate: string | null;
  position: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface GuestUser {
  id: string;
  name: string;
  initials: string;
}

export interface GuestSession {
  accessToken: string;
  user: GuestUser;
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  label: TaskLabel;
  dueDate?: string | null;
}

export type UpdateTaskInput = Partial<CreateTaskInput>;

export interface MoveTaskInput {
  status: TaskStatus;
  position: number;
}
