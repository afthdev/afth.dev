"use client";

import { useState } from "react";
import type { Role } from "@/data/site";

const PREVIEW = 3;

export default function ExperienceItem({ role }: { role: Role }) {
  const [open, setOpen] = useState(false);
  const hidden = role.bullets.length - PREVIEW;
  const [lead, ...rest] = role.bullets;
  const visible = open ? rest : rest.slice(0, PREVIEW - 1);

  return (
    <article
      id={role.id}
      tabIndex={-1}
      className="group scroll-mt-24 border-t border-line py-9 outline-none first:scroll-mt-28 first:border-t-0 first:pt-0"
    >
      <div className="experience-card relative rounded-xl">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h3 className="text-[1.0625rem] font-medium tracking-tight">
            {role.company}
          </h3>
          <span className="font-mono text-[0.6875rem] tracking-[0.12em] text-muted uppercase">
            {role.period}
          </span>
        </div>

        <p className="mt-1.5 flex items-center gap-2 text-sm text-accent">
          {role.title}
          {role.current && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line px-2 py-0.5 font-mono text-[0.625rem] tracking-[0.1em] uppercase text-muted">
              <span className="h-1 w-1 rounded-full bg-accent" />
              now
            </span>
          )}
        </p>

        <p className="mt-4 text-sm leading-relaxed text-muted">{lead}</p>

        {visible.length > 0 && (
          <ul className="mt-3 space-y-2">
            {visible.map((bullet) => (
              <li
                key={bullet}
                className="flex gap-3 text-sm leading-relaxed text-muted"
              >
                <span className="mt-[0.55rem] h-px w-3 shrink-0 bg-line" />
                {bullet}
              </li>
            ))}
          </ul>
        )}

        {hidden > 0 && (
          <button
            type="button"
            onClick={() => setOpen(!open)}
            className="mt-4 cursor-pointer py-1 font-mono text-[0.6875rem] tracking-[0.12em] text-muted uppercase transition-colors hover:text-accent"
          >
            {open ? "− Show less" : `+ Show ${hidden} more`}
          </button>
        )}
      </div>
    </article>
  );
}
