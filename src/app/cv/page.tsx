import type { Metadata } from "next";
import Link from "next/link";
import PrintButton from "@/components/PrintButton";
import {
  certifications,
  education,
  experience,
  projects,
  site,
  skills,
} from "@/data/site";

export const metadata: Metadata = {
  title: "Résumé",
  description: `Résumé of ${site.name}, ${site.role}.`,
};

const rule = "h-px w-full bg-line";

export default function CvPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12 sm:px-8 sm:py-16">
      <div className="no-print mb-10 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="font-mono text-[0.6875rem] tracking-[0.14em] uppercase text-muted transition-colors hover:text-fg"
        >
          ← Back to site
        </Link>
        <PrintButton />
      </div>

      <header>
        <h1 className="font-display text-4xl tracking-tight sm:text-5xl">
          {site.name}
        </h1>
        <p className="mt-2 text-sm text-accent">{site.title}</p>
        <p className="mt-3 font-mono text-[0.6875rem] tracking-[0.1em] uppercase text-muted">
          {site.email} · {site.githubLabel} · {site.linkedinLabel} ·{" "}
          {site.location}
        </p>
      </header>

      <div className={`my-8 ${rule}`} />

      <section>
        <h2 className="font-mono text-[0.6875rem] tracking-[0.16em] uppercase text-muted">
          Professional summary
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-fg/85">
          Mobile Developer with 4 years of experience delivering production-grade
          iOS and Android applications across Banking, FinTech, and Government
          sectors. Proficient in Flutter, React Native, Kotlin, and Swift with
          hands-on expertise in Stacked, BLoC/Cubit, GetX, and Redux state
          management. Proven track record of improving development efficiency,
          growing active user bases, and collaborating with cross-functional
          teams in agile environments.
        </p>
      </section>

      <div className={`my-8 ${rule}`} />

      <section>
        <h2 className="font-mono text-[0.6875rem] tracking-[0.16em] uppercase text-muted">
          Technical skills
        </h2>
        <dl className="mt-3 space-y-1.5">
          {skills.map((group) => (
            <div key={group.label} className="sm:flex sm:gap-3">
              <dt className="shrink-0 text-sm font-medium sm:w-52">
                {group.label}:
              </dt>
              <dd className="text-sm text-muted">{group.items.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className={`my-8 ${rule}`} />

      <section>
        <h2 className="font-mono text-[0.6875rem] tracking-[0.16em] uppercase text-muted">
          Work experience
        </h2>
        <div className="mt-4 space-y-6">
          {experience.map((role) => (
            <article key={role.company} className="break-inside-avoid">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <h3 className="text-sm font-medium">{role.title}</h3>
                <span className="font-mono text-[0.625rem] tracking-[0.1em] uppercase text-muted">
                  {role.period}
                </span>
              </div>
              <p className="mt-0.5 text-sm text-accent">{role.company}</p>
              <ul className="mt-2 space-y-1">
                {role.bullets.map((bullet) => (
                  <li
                    key={bullet}
                    className="flex gap-2 text-[0.8125rem] leading-relaxed text-muted"
                  >
                    <span className="mt-[0.5rem] h-px w-2.5 shrink-0 bg-line" />
                    {bullet}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <div className={`my-8 ${rule}`} />

      <section className="break-inside-avoid">
        <h2 className="font-mono text-[0.6875rem] tracking-[0.16em] uppercase text-muted">
          Education
        </h2>
        <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4">
          <h3 className="text-sm font-medium">{education.degree}</h3>
          <span className="font-mono text-[0.625rem] tracking-[0.1em] uppercase text-muted">
            {education.period}
          </span>
        </div>
        <p className="mt-0.5 text-sm text-accent">{education.school}</p>
        <p className="mt-1 text-[0.8125rem] text-muted">
          {education.gpa} · Relevant coursework:{" "}
          {education.coursework.join(", ")}
        </p>
      </section>

      <div className={`my-8 ${rule}`} />

      <section className="break-inside-avoid">
        <h2 className="font-mono text-[0.6875rem] tracking-[0.16em] uppercase text-muted">
          Certifications & achievements
        </h2>
        <ul className="mt-3 space-y-1">
          {certifications.map((cert) => (
            <li
              key={cert.name}
              className="flex flex-wrap justify-between gap-x-4 text-[0.8125rem] text-muted"
            >
              <span>{cert.name}</span>
              <span className="font-mono text-[0.625rem] tracking-[0.1em] uppercase">
                {cert.issuer}
                {cert.year ? ` · ${cert.year}` : ""}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <div className={`my-8 ${rule}`} />

      <section className="break-inside-avoid">
        <h2 className="font-mono text-[0.6875rem] tracking-[0.16em] uppercase text-muted">
          Notable projects
        </h2>
        <ul className="mt-3 space-y-2">
          {projects.map((project) => (
            <li key={project.name} className="text-[0.8125rem] text-muted">
              <span className="font-medium text-fg">{project.name}</span> —{" "}
              {project.description}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
