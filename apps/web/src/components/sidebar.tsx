"use client";

import {
  CalendarBlank,
  CaretDown,
  ChartDonut,
  CirclesFour,
  ClockCounterClockwise,
  GearSix,
  Kanban,
  Question,
  SignOut,
  UsersThree,
  X
} from "@phosphor-icons/react";
import type { GuestUser } from "@nexa/contracts";
import { cn as clsx } from "@/lib/classnames";
import { Brand } from "./brand";

interface SidebarProps {
  user: GuestUser;
  open: boolean;
  onClose: () => void;
  onLogout: () => void;
}

const primaryItems = [
  { label: "Overview", icon: CirclesFour },
  { label: "My tasks", icon: Kanban, active: true, count: 9 },
  { label: "Calendar", icon: CalendarBlank },
  { label: "Analytics", icon: ChartDonut }
];

const workspaceItems = [
  { label: "Members", icon: UsersThree },
  { label: "Activity", icon: ClockCounterClockwise },
  { label: "Settings", icon: GearSix }
];

export function Sidebar({ user, open, onClose, onLogout }: SidebarProps) {
  return (
    <>
      {open && <button className="sidebar-scrim" type="button" aria-label="Close menu" onClick={onClose} />}
      <aside className={clsx("sidebar", open && "sidebar-open")}>
        <div className="sidebar-brand-row">
          <Brand />
          <button className="mobile-close" type="button" onClick={onClose} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>
        <div className="workspace-switcher">
          <span className="workspace-mark">NW</span>
          <div><b>Nexa workspace</b><span>Guest access</span></div>
          <CaretDown className="workspace-chevron" size={14} />
        </div>
        <nav className="sidebar-nav" aria-label="Main navigation">
          <p>Workspace</p>
          {primaryItems.map(({ label, icon: Icon, active, count }) => (
            <button key={label} type="button" className={clsx("nav-item", active && "active")}>
              <Icon size={19} weight={active ? "fill" : "regular"} />
              <span>{label}</span>
              {count && <small>{count}</small>}
            </button>
          ))}
          <p>Manage</p>
          {workspaceItems.map(({ label, icon: Icon }) => (
            <button key={label} type="button" className="nav-item">
              <Icon size={19} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <button className="help-card" type="button">
            <span><Question size={18} weight="bold" /></span>
            <div><b>Need a hand?</b><small>View the quick guide</small></div>
          </button>
          <div className="user-row">
            <span className="user-avatar">{user.initials}</span>
            <div><b>{user.name}</b><span>Guest collaborator</span></div>
            <button type="button" onClick={onLogout} aria-label="Sign out">
              <SignOut size={18} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
