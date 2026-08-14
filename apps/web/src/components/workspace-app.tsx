"use client";

import { LoginScreen } from "./login-screen";
import { TaskDashboard } from "./task-dashboard";
import { useTaskWorkspace } from "@/hooks/use-task-workspace";
import { useTheme } from "@/hooks/use-theme";

export function WorkspaceApp() {
  const workspace = useTaskWorkspace();
  const theme = useTheme();

  if (!workspace.sessionReady || !theme.ready) {
    return (
      <main className="grid min-h-screen place-items-center bg-app text-primary">
        <div className="loading-mark" aria-label="Loading workspace">
          <span />
          <span />
          <span />
        </div>
      </main>
    );
  }

  if (!workspace.token || !workspace.user) {
    return (
      <LoginScreen
        loading={workspace.loading}
        error={workspace.error}
        serverStatus={workspace.serverStatus}
        onLogin={workspace.login}
        onRetryServer={workspace.wakeServer}
        theme={theme}
      />
    );
  }

  return <TaskDashboard workspace={{ ...workspace, user: workspace.user }} theme={theme} />;
}
