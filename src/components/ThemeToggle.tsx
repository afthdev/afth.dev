"use client";

import type { MouseEvent } from "react";

interface ViewTransitionLike {
  ready: Promise<void>;
  finished: Promise<void>;
}

type DocumentWithTransition = Document & {
  startViewTransition?: (updateCallback: () => void) => ViewTransitionLike;
};

export default function ThemeToggle() {
  function applyTheme(nextDark: boolean) {
    document.documentElement.classList.toggle("dark", nextDark);
    try {
      localStorage.setItem("theme", nextDark ? "dark" : "light");
    } catch {}
  }

  function toggle(event: MouseEvent<HTMLButtonElement>) {
    const nextDark = !document.documentElement.classList.contains("dark");
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReducedMotion) {
      applyTheme(nextDark);
      return;
    }

    const doc = document as DocumentWithTransition;
    const rect = event.currentTarget.getBoundingClientRect();
    const x =
      event.clientX > 0 ? event.clientX : rect.left + rect.width / 2;
    const y =
      event.clientY > 0 ? event.clientY : rect.top + rect.height / 2;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    if (typeof doc.startViewTransition === "function") {
      document.documentElement.style.setProperty("--theme-x", `${x}px`);
      document.documentElement.style.setProperty("--theme-y", `${y}px`);
      document.documentElement.style.setProperty(
        "--theme-r",
        `${Math.ceil(endRadius)}px`,
      );
      document.documentElement.classList.add("theme-view-transition");

      const transition = doc.startViewTransition(() => {
        applyTheme(nextDark);
      });

      transition.finished.finally(() => {
        document.documentElement.classList.remove("theme-view-transition");
      });
      return;
    }

    // Smooth CSS color crossfade fallback for browsers without View Transitions
    document.documentElement.classList.add("theme-transitioning");
    applyTheme(nextDark);
    window.setTimeout(() => {
      document.documentElement.classList.remove("theme-transitioning");
    }, 380);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle dark mode"
      title="Toggle theme"
      className="relative grid h-10 w-10 cursor-pointer place-items-center overflow-hidden rounded-full border border-line text-muted transition-colors duration-300 hover:border-fg/30 hover:text-fg sm:h-9 sm:w-9"
    >
      {/* Moon icon (light mode) */}
      <svg
        aria-hidden="true"
        className="absolute transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none rotate-0 scale-100 opacity-100 dark:-rotate-90 dark:scale-50 dark:opacity-0"
        width="15"
        height="15"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
      </svg>

      {/* Sun icon (dark mode) */}
      <svg
        aria-hidden="true"
        className="absolute transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none rotate-90 scale-50 opacity-0 dark:rotate-0 dark:scale-100 dark:opacity-100"
        width="15"
        height="15"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" />
      </svg>
    </button>
  );
}
