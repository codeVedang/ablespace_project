"use client";

import { ArrowRight, Sparkle } from "@phosphor-icons/react";
import { Brand } from "./brand";
import type { ThemeId, useTheme } from "@/hooks/use-theme";

type ThemeState = ReturnType<typeof useTheme>;

interface LoginScreenProps {
  loading: boolean;
  error: string | null;
  onLogin: () => Promise<void>;
  theme: ThemeState;
}

export function LoginScreen({ loading, error, onLogin, theme }: LoginScreenProps) {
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
        <button className="guest-button" type="button" onClick={() => void onLogin()} disabled={loading}>
          <span>{loading ? "Preparing your workspace" : "Continue as guest"}</span>
          <ArrowRight size={19} weight="bold" />
        </button>
        {error && <p className="login-error">{error}. Make sure the API is running on port 4000.</p>}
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
