"use client";

import {
  Bell,
  ListMagnifyingGlass,
  MagnifyingGlass,
  Plus,
  SidebarSimple
} from "@phosphor-icons/react";
import type { GuestUser } from "@nexa/contracts";
import { ThemeMenu } from "./theme-menu";
import type { useTheme } from "@/hooks/use-theme";

interface TopbarProps {
  user: GuestUser;
  query: string;
  onQueryChange: (value: string) => void;
  onAdd: () => void;
  onMenu: () => void;
  theme: ReturnType<typeof useTheme>;
  themeOpen: boolean;
  onThemeToggle: () => void;
  onThemeClose: () => void;
  onNotify: () => void;
}

export function Topbar({
  user,
  query,
  onQueryChange,
  onAdd,
  onMenu,
  theme,
  themeOpen,
  onThemeToggle,
  onThemeClose,
  onNotify
}: TopbarProps) {
  return (
    <header className="topbar">
      <button className="icon-button menu-button" type="button" onClick={onMenu} aria-label="Open menu">
        <SidebarSimple size={21} />
      </button>
      <div className="global-search">
        <MagnifyingGlass size={18} />
        <input
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search tasks, labels, or status"
          aria-label="Search tasks"
        />
        <span className="search-shortcut"><ListMagnifyingGlass size={14} /> K</span>
      </div>
      <div className="topbar-actions">
        <button className="icon-button notification-button" type="button" onClick={onNotify} aria-label="Notifications">
          <Bell size={19} />
          <span />
        </button>
        <ThemeMenu
          theme={theme}
          open={themeOpen}
          onToggle={onThemeToggle}
          onClose={onThemeClose}
        />
        <button className="top-avatar" type="button" aria-label={`${user.name} profile`}>{user.initials}</button>
        <button className="top-add-button" type="button" onClick={onAdd}>
          <Plus size={17} weight="bold" />
          <span>New task</span>
        </button>
      </div>
    </header>
  );
}
