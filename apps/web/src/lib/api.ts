import type {
  CreateTaskInput,
  GuestSession,
  MoveTaskInput,
  Task,
  UpdateTaskInput
} from "@nexa/contracts";

interface HealthResponse {
  status: "ok";
  database: "connected";
}

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message);
  }
}

async function request<T>(
  path: string,
  options: { method?: string; token?: string; body?: unknown } = {}
): Promise<T> {
  const response = await fetch(`${apiUrl}${path}`, {
    method: options.method ?? "GET",
    headers: {
      ...(options.body === undefined ? {} : { "Content-Type": "application/json" }),
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {})
    },
    body: options.body === undefined ? undefined : JSON.stringify(options.body)
  });
  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as
      | { message?: string | string[] }
      | null;
    const message = Array.isArray(payload?.message)
      ? payload.message.join(". ")
      : payload?.message || "Something went wrong";
    throw new ApiError(message, response.status);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export const api = {
  health: () => request<HealthResponse>("/health"),
  guestLogin: () => request<GuestSession>("/auth/guest", { method: "POST" }),
  getTasks: (token: string) => request<Task[]>("/tasks", { token }),
  createTask: (token: string, input: CreateTaskInput) =>
    request<Task>("/tasks", { method: "POST", token, body: input }),
  updateTask: (token: string, id: string, input: UpdateTaskInput) =>
    request<Task>(`/tasks/${id}`, { method: "PATCH", token, body: input }),
  moveTask: (token: string, id: string, input: MoveTaskInput) =>
    request<Task>(`/tasks/${id}/move`, { method: "PATCH", token, body: input }),
  deleteTask: (token: string, id: string) =>
    request<void>(`/tasks/${id}`, { method: "DELETE", token })
};

export { ApiError };
