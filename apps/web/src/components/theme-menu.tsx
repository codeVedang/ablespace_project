"use client";

import { Check, Palette } from "@phosphor-icons/react";
import type { ThemeId, useTheme } from "@/hooks/use-theme";

interface ThemeMenuProps {
  theme: ReturnType<typeof useTheme>;
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
}

export function ThemeMenu({ theme, open, onToggle, onClose }: ThemeMenuProps) {
  return (
    <div className="relative">
      <button
        className={open ? "icon-button active" : "icon-button"}
        type="button"
        onClick={onToggle}
        aria-label="Change theme"
        aria-expanded={open}
      >
        <Palette size={19} />
      </button>
      {open && (
        <>
          <button className="menu-scrim" type="button" aria-label="Close theme menu" onClick={onClose} />
          <div className="theme-popover">
            <div className="popover-heading">
              <span>Workspace theme</span>
              <small>Saved automatically</small>
            </div>
            <div className="theme-grid">
              {theme.themes.map((item) => (
                <button
                  key={item.id}
                  className={theme.theme === item.id ? "theme-option selected" : "theme-option"}
                  type="button"
                  onClick={() => {
                    theme.setTheme(item.id as ThemeId);
                    onClose();
                  }}
                >
                  <span className="theme-swatch" style={{ background: item.colors[0] }}>
                    <i style={{ background: item.colors[1] }} />
                    <i style={{ background: item.colors[2] }} />
                  </span>
                  <span>{item.label}</span>
                  {theme.theme === item.id && <Check size={14} weight="bold" />}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
