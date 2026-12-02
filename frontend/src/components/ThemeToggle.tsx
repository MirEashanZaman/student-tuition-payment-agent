'use client';

import React, { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

const STORAGE_KEY = 'fintech_theme';

function applyTheme(dark: boolean) {
  const root = document.documentElement;
  root.classList.toggle('dark', dark);
  root.dataset.theme = dark ? 'dark' : 'light';
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', dark ? '#0B1120' : '#F5F7FA');
  }
}

export function ThemeToggle() {
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialDark = stored ? stored === 'dark' : prefersDark;
    setIsDark(initialDark);
    applyTheme(initialDark);
    setMounted(true);

    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY && event.newValue) {
        const nextDark = event.newValue === 'dark';
        setIsDark(nextDark);
        applyTheme(nextDark);
      }
    };

    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const handleToggle = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    window.localStorage.setItem(STORAGE_KEY, nextDark ? 'dark' : 'light');
    applyTheme(nextDark);
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={mounted && isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-pressed={mounted ? isDark : false}
      title={mounted && isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      id="theme-toggle-trigger"
      className="h-9 w-9 rounded-lg bg-[#ECEFF4] hover:bg-[#E2E8F0] border border-[#111827]/[0.08] text-[#111827] flex items-center justify-center transition-colors duration-150 shrink-0"
    >
      {mounted && isDark ? (
        <Sun className="w-4 h-4 text-[#FBBF24]" strokeWidth={1.5} />
      ) : (
        <Moon className="w-4 h-4 text-[#4B5565]" strokeWidth={1.5} />
      )}
    </button>
  );
}
