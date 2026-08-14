"use client";

import {
  ArrowClockwise,
  ArrowRight,
  CheckCircle,
  CloudArrowUp,
  Sparkle,
  WarningCircle
} from "@phosphor-icons/react";
import { Brand } from "./brand";
import type { ThemeId, useTheme } from "@/hooks/use-theme";
import type { ServerStatus } from "@/hooks/use-task-workspace";

type ThemeState = ReturnType<typeof useTheme>;

interface LoginScreenProps {
  loading: boolean;
  error: string | null;
  serverStatus: ServerStatus;
  onLogin: () => Promise<void>;
  onRetryServer: () => Promise<boolean>;
  theme: ThemeState;
}

const serverCopy: Record<ServerStatus, { title: string; detail: string }> = {
  checking: {
    title: "Connecting to the workspace server",
    detail: "Preparing secure guest access. This usually takes a few seconds."
  },
  slow: {
    title: "The workspace server is waking up",
    detail: "After being idle, the first connection can take up to a minute. Please keep this page open."
  },
  ready: {
    title: "Workspace server is ready",
    detail: "Guest access is available and your tasks are ready to load."
  },
  error: {
    title: "The server is taking longer than expected",
    detail: "Retry the connection to continue into the workspace."
  }
};

export function LoginScreen({
  loading,
  error,
  serverStatus,
  onLogin,
  onRetryServer,
  theme
}: LoginScreenProps) {
  const serverReady = serverStatus === "ready";
  const statusCopy = serverCopy[serverStatus];

  return (
    <main className="login-shell bg-app text-primary">
      <header className="login-header">
        <Brand />
        <div className="login-theme-picker" aria-label="Choose a theme">
          {theme.themes.map((item) => (
            <button
              key={item.id}
              type="button"
              className={theme.theme === item.id ? "theme-mini active" : "theme-mini"}
              onClick={() => theme.setTheme(item.id as ThemeId)}
              aria-label={`Use ${item.label} theme`}
              title={item.label}
            >
              <span style={{ background: item.colors[0] }} />
              <span style={{ background: item.colors[2] }} />
            </button>
          ))}
        </div>
      </header>

      <section className="login-content">
        <div className="login-kicker">
          <Sparkle size={14} weight="fill" />
          <span>Your workspace, ready in one click</span>
        </div>
        <h1>Make space for<br />meaningful work.</h1>
        <p className="login-lede">
          Plan clearly, move faster, and keep the work that matters in view.
        </p>
        <div className={`server-status server-status-${serverStatus}`} role="status" aria-live="polite">
          <span className="server-status-icon">
            {serverStatus === "ready" && <CheckCircle size={20} weight="fill" />}
            {(serverStatus === "checking" || serverStatus === "slow") && <CloudArrowUp size={20} />}
            {serverStatus === "error" && <WarningCircle size={20} weight="fill" />}
          </span>
          <div>
            <b>{statusCopy.title}</b>
            <span>{statusCopy.detail}</span>
          </div>
          {serverStatus === "error" && (
            <button type="button" onClick={() => void onRetryServer()} aria-label="Retry server connection">
              <ArrowClockwise size={17} weight="bold" />
            </button>
          )}
        </div>
        <button
          className="guest-button"
          type="button"
          onClick={() => void onLogin()}
          disabled={loading || !serverReady}
        >
          <span>
            {loading
              ? "Preparing your workspace"
              : serverReady
                ? "Continue as guest"
                : "Waiting for workspace server"}
          </span>
          {serverReady ? <ArrowRight size={19} weight="bold" /> : <CloudArrowUp size={19} />}
        </button>
        {error && <p className="login-error">{error}. Please retry when the workspace server is ready.</p>}
        <p className="guest-note">No account, email, or password required.</p>
      </section>

      <footer className="login-footer">
        <span>Thoughtful planning</span>
        <span>Fast collaboration</span>
        <span>Calm execution</span>
      </footer>
    </main>
  );
}
