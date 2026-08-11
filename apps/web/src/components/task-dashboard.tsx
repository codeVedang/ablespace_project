"use client";

import {
  ArrowsClockwise,
  CaretDown,
  Check,
  CheckCircle,
  Funnel,
  Kanban,
  ListBullets,
  Plus,
  SlidersHorizontal,
  Sparkle,
  X
} from "@phosphor-icons/react";
import type {
  CreateTaskInput,
  GuestUser,
  Task,
  TaskPriority,
  TaskStatus,
  UpdateTaskInput
} from "@nexa/contracts";
import { useMemo, useState } from "react";
import { cn as clsx } from "@/lib/classnames";
import { BoardView } from "./board-view";
import { ListView } from "./list-view";
import { Sidebar } from "./sidebar";
import { TaskDetails } from "./task-details";
import { TaskForm } from "./task-form";
import { Topbar } from "./topbar";
import type { useTaskWorkspace } from "@/hooks/use-task-workspace";
import type { useTheme } from "@/hooks/use-theme";

interface TaskDashboardProps {
  workspace: ReturnType<typeof useTaskWorkspace> & { user: GuestUser };
  theme: ReturnType<typeof useTheme>;
}

type FormState =
  | { mode: "create"; status: TaskStatus }
  | { mode: "edit"; task: Task }
  | null;

export function TaskDashboard({ workspace, theme }: TaskDashboardProps) {
  const [view, setView] = useState<"board" | "list">("board");
  const [query, setQuery] = useState("");
  const [priority, setPriority] = useState<TaskPriority | "all">("all");
  const [priorityOpen, setPriorityOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const selectedTask = workspace.tasks.find((task) => task.id === selectedId) ?? null;
  const visibleTasks = useMemo(() => {
    const search = query.trim().toLowerCase();
    return workspace.tasks.filter((task) => {
      const matchesSearch =
        !search ||
        task.title.toLowerCase().includes(search) ||
        task.description.toLowerCase().includes(search) ||
        task.label.toLowerCase().includes(search) ||
        task.status.toLowerCase().includes(search);
      const matchesPriority = priority === "all" || task.priority === priority;
      return matchesSearch && matchesPriority;
    });
  }, [priority, query, workspace.tasks]);

  const completedCount = workspace.tasks.filter((task) => task.status === "completed").length;
  const progress = workspace.tasks.length ? Math.round((completedCount / workspace.tasks.length) * 100) : 0;

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2800);
  };

  const saveCreate = async (input: CreateTaskInput) => {
    setSaving(true);
    try {
      await workspace.createTask(input);
      setForm(null);
      showToast("Task created and added to the board");
    } finally {
      setSaving(false);
    }
  };

  const saveEdit = async (task: Task, input: CreateTaskInput) => {
    setSaving(true);
    try {
      await workspace.updateTask(task.id, input as UpdateTaskInput);
      setForm(null);
      showToast("Task changes saved");
    } finally {
      setSaving(false);
    }
  };

  const moveTask = async (id: string, status: TaskStatus, position: number) => {
    try {
      await workspace.moveTask(id, { status, position });
      showToast(`Task moved to ${status.replace("_", " ")}`);
    } catch (requestError) {
      showToast(requestError instanceof Error ? requestError.message : "Unable to move task");
    }
  };

  return (
    <main className="dashboard-shell bg-app text-primary">
      <Sidebar
        user={workspace.user}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={workspace.logout}
      />
      <div className="dashboard-main">
        <Topbar
          user={workspace.user}
          query={query}
          onQueryChange={setQuery}
          onAdd={() => setForm({ mode: "create", status: "backlog" })}
          onMenu={() => setSidebarOpen(true)}
          theme={theme}
          themeOpen={themeOpen}
          onThemeToggle={() => setThemeOpen((open) => !open)}
          onThemeClose={() => setThemeOpen(false)}
          onNotify={() => showToast("You are all caught up")}
        />
        <section className="dashboard-content">
          <header className="page-heading">
            <div>
              <p><span>Workspace</span><CaretDown size={14} />My tasks</p>
              <h1>Good morning, {workspace.user.name.split(" ")[0]}.</h1>
              <span>Here&apos;s what is moving across your workspace today.</span>
            </div>
            <button type="button" className="heading-add-button" onClick={() => setForm({ mode: "create", status: "backlog" })}>
              <Plus size={18} weight="bold" />Create task
            </button>
          </header>

          <section className="progress-strip" aria-label="Weekly progress">
            <div className="progress-copy">
              <span className="progress-icon"><Sparkle size={18} weight="fill" /></span>
              <div><b>{progress}% of this board is complete</b><span>{completedCount} of {workspace.tasks.length} tasks shipped this cycle</span></div>
            </div>
            <div className="progress-track"><span style={{ width: `${progress}%` }} /></div>
            <button type="button" onClick={() => void workspace.reload()}><ArrowsClockwise size={17} />Sync now</button>
          </section>

          <div className="board-toolbar">
            <div className="view-switcher" role="group" aria-label="Change task view">
              <button className={view === "board" ? "active" : ""} type="button" onClick={() => setView("board")}><Kanban size={17} weight={view === "board" ? "fill" : "regular"} />Board</button>
              <button className={view === "list" ? "active" : ""} type="button" onClick={() => setView("list")}><ListBullets size={18} />List</button>
            </div>
            <div className="toolbar-actions">
              <div className="relative">
                <button className={priority !== "all" ? "filter-button active" : "filter-button"} type="button" onClick={() => setPriorityOpen((open) => !open)}><Funnel size={17} />Priority{priority !== "all" && <span>{priority}</span>}<CaretDown size={14} /></button>
                {priorityOpen && (
                  <div className="priority-menu">
                    {(["all", "high", "medium", "low"] as const).map((value) => (
                      <button key={value} type="button" onClick={() => { setPriority(value); setPriorityOpen(false); }}><span>{value === "all" ? "All priorities" : `${value[0]!.toUpperCase()}${value.slice(1)}`}</span>{priority === value && <Check size={14} weight="bold" />}</button>
                    ))}
                  </div>
                )}
              </div>
              <button className="filter-button" type="button" onClick={() => showToast("The board is sorted by priority and position")}><SlidersHorizontal size={17} />Sort</button>
            </div>
          </div>

          {workspace.error && (
            <div className="workspace-error"><span>{workspace.error}</span><button type="button" onClick={() => void workspace.reload()}>Try again</button></div>
          )}

          <div className={clsx("view-container", workspace.loading && "view-loading")}>
            {view === "board" ? (
              <BoardView
                tasks={visibleTasks}
                onOpenTask={(task) => setSelectedId(task.id)}
                onAddTask={(status) => setForm({ mode: "create", status })}
                onMoveTask={moveTask}
              />
            ) : (
              <ListView tasks={visibleTasks} onOpenTask={(task) => setSelectedId(task.id)} />
            )}
          </div>
        </section>
      </div>

      {selectedTask && (
        <TaskDetails
          task={selectedTask}
          onClose={() => setSelectedId(null)}
          onEdit={() => setForm({ mode: "edit", task: selectedTask })}
          onDelete={async () => {
            await workspace.deleteTask(selectedTask.id);
            setSelectedId(null);
            showToast("Task deleted");
          }}
          onComplete={async () => {
            await workspace.updateTask(selectedTask.id, { status: "completed" });
            showToast("Task marked complete");
          }}
        />
      )}

      {form?.mode === "create" && (
        <TaskForm
          mode="create"
          status={form.status}
          busy={saving}
          onClose={() => setForm(null)}
          onSubmit={saveCreate}
        />
      )}

      {form?.mode === "edit" && (
        <TaskForm
          mode="edit"
          task={form.task}
          busy={saving}
          onClose={() => setForm(null)}
          onSubmit={(input) => saveEdit(form.task, input)}
        />
      )}

      {toast && <div className="toast"><CheckCircle size={18} weight="fill" /><span>{toast}</span><button type="button" onClick={() => setToast(null)} aria-label="Dismiss message"><X size={16} /></button></div>}
    </main>
  );
}
