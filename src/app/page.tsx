import Link from "next/link";
import ExperienceItem from "@/components/ExperienceItem";
import Reveal from "@/components/Reveal";
import ThemeToggle from "@/components/ThemeToggle";
import {
  about,
  certifications,
  education,
  experience,
  nav,
  projects,
  site,
  skills,
  stats,
} from "@/data/site";

function Section({
  id,
  index,
  title,
  children,
}: {
  id: string;
  index: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="relative before:pointer-events-none before:absolute before:inset-x-6 before:top-0 before:h-px before:bg-line sm:before:inset-x-0">
      <div className="mx-auto max-w-[60rem] px-6 sm:px-10">
        <div className="grid gap-8 py-16 sm:grid-cols-[8rem_1fr] sm:gap-12 sm:py-24">
          <div className="sm:sticky sm:top-28 sm:self-start">
            <span className="font-mono text-[0.6875rem] tracking-[0.16em] uppercase text-muted">
              {index} — {title}
            </span>
          </div>
          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <header className="sticky top-0 z-50 border-b border-line bg-bg/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[60rem] items-center justify-between px-6 sm:px-10">
          <a href="#top" className="group flex items-center gap-2.5">
            <span className="grid h-7 w-7 place-items-center rounded-full border border-line font-mono text-[0.625rem] tracking-tight transition-colors group-hover:border-accent group-hover:text-accent">
              {site.initials}
            </span>
            <span className="text-sm font-medium tracking-tight">
              {site.shortName}
            </span>
          </a>

          <div className="flex items-center gap-1 sm:gap-2">
            <nav className="hidden items-center gap-1 sm:flex">
              {nav.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="rounded-full px-3 py-1.5 text-[0.8125rem] text-muted transition-colors hover:bg-fg/5 hover:text-fg"
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <Link
              href="/cv"
              className="rounded-full border border-line px-3 py-1.5 font-mono text-[0.625rem] tracking-[0.12em] uppercase text-muted transition-colors hover:border-accent hover:text-accent"
            >
              CV
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main id="top">
        {/* hero */}
        <div className="mx-auto max-w-[60rem] px-6 sm:px-10">
          <section className="pt-20 pb-14 sm:pt-28 sm:pb-20">
            <div className="rise">
              <Reveal>
                <div className="flex items-center gap-2.5 font-mono text-[0.6875rem] tracking-[0.16em] uppercase text-muted">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
                  </span>
                  {site.availability} · {site.location}
                </div>
              </Reveal>

              <Reveal>
                <h1 className="mt-7 font-display text-[clamp(2.9rem,9.2vw,7.5rem)] leading-[0.88] tracking-[-0.015em]">
                  Akbar Maulana
                  <br />
                  <span className="italic text-muted">Alfatih</span>
                </h1>
              </Reveal>

              <Reveal>
                <p className="mt-8 font-mono text-[0.75rem] tracking-[0.14em] uppercase text-muted">
                  Flutter · React Native · Kotlin · Swift
                </p>
              </Reveal>

              <Reveal>
                <p className="mt-6 max-w-xl text-lg leading-relaxed text-fg/80 sm:text-xl">
                  {site.blurb}
                </p>
              </Reveal>

              <Reveal>
                <div className="mt-9 flex flex-wrap items-center gap-3">
                  <a
                    href={`mailto:${site.email}`}
                    className="rounded-full bg-fg px-5 py-2.5 text-sm font-medium text-bg transition-opacity hover:opacity-85"
                  >
                    Get in touch
                  </a>
                  <a
                    href={site.github}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full border border-line px-5 py-2.5 text-sm text-muted transition-colors hover:border-fg/30 hover:text-fg"
                  >
                    GitHub ↗
                  </a>
                  <a
                    href={site.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full border border-line px-5 py-2.5 text-sm text-muted transition-colors hover:border-fg/30 hover:text-fg"
                  >
                    LinkedIn ↗
                  </a>
                </div>
              </Reveal>
            </div>
          </section>
        </div>

        {/* stats */}
        <div className="relative before:pointer-events-none before:absolute before:inset-x-6 before:top-0 before:h-px before:bg-line sm:before:inset-x-0">
          <div className="mx-auto max-w-[60rem] px-6 sm:px-10">
            <div className="grid gap-8 py-10 sm:grid-cols-[8rem_1fr] sm:gap-12">
              <div className="hidden sm:block" />
              <dl className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4">
                {stats.map((stat) => (
                  <div key={stat.label} className="border-t border-line pt-4">
                    <Reveal>
                      <dt className="font-mono text-[0.625rem] tracking-[0.14em] uppercase text-muted">
                        {stat.label}
                      </dt>
                      <dd className="mt-2 font-display text-3xl tracking-tight">
                        {stat.value}
                      </dd>
                    </Reveal>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>

        <Section id="about" index="01" title="About">
          <div className="space-y-5 text-[1.0625rem] leading-[1.75] text-fg/85">
            {about.map((paragraph) => (
              <Reveal key={paragraph.slice(0, 24)}>
                <p>{paragraph}</p>
              </Reveal>
            ))}
          </div>
        </Section>

        <Section id="skills" index="02" title="Skills">
          <div className="divide-y divide-line">
            {skills.map((group) => (
              <Reveal
                key={group.label}
                className="grid gap-3 py-6 first:pt-0 sm:grid-cols-[11rem_1fr] sm:gap-8"
              >
                <h3 className="font-mono text-[0.6875rem] tracking-[0.14em] uppercase text-muted">
                  {group.label}
                </h3>
                <ul className="flex flex-wrap gap-x-2 gap-y-2">
                  {group.items.map((item) => (
                    <li
                      key={item}
                      className="rounded-full border border-line px-3 py-1 text-[0.8125rem] text-fg/80"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>
        </Section>

        <Section id="work" index="03" title="Experience">
          <div>
            {experience.map((role) => (
              <ExperienceItem key={role.company} role={role} />
            ))}
          </div>
        </Section>

        <Section id="projects" index="04" title="Projects">
          <div className="grid gap-px bg-line sm:grid-cols-2">
            {projects.map((project) => (
              <div
                key={project.name}
                className="group bg-bg py-7 transition-colors hover:bg-fg/[0.02] sm:p-8"
              >
                <Reveal>
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="text-lg font-medium tracking-tight">
                      {project.name}
                    </h3>
                    <span className="font-mono text-[0.625rem] tracking-[0.12em] uppercase text-muted">
                      {project.year}
                    </span>
                  </div>
                  <p className="mt-1 text-[0.8125rem] text-accent">
                    {project.role}
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-muted">
                    {project.description}
                  </p>
                  <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-1">
                    {project.tags.map((tag) => (
                      <li
                        key={tag}
                        className="font-mono text-[0.625rem] tracking-[0.12em] uppercase text-muted/70"
                      >
                        {tag}
                      </li>
                    ))}
                  </ul>
                </Reveal>
              </div>
            ))}
          </div>
        </Section>

        <Section id="education" index="05" title="Education">
          <div className="space-y-12">
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-x-6">
                <h3 className="text-[1.0625rem] font-medium tracking-tight">
                  {education.degree}
                </h3>
                <span className="font-mono text-[0.6875rem] tracking-[0.12em] uppercase text-muted">
                  {education.period}
                </span>
              </div>
              <p className="mt-1.5 text-sm text-accent">{education.school}</p>
              <p className="mt-3 text-sm text-muted">{education.gpa}</p>
              <p className="mt-6 font-mono text-[0.625rem] tracking-[0.14em] uppercase text-muted">
                Relevant coursework
              </p>
              <ul className="mt-3 flex flex-wrap gap-x-2 gap-y-2">
                {education.coursework.map((course) => (
                  <li
                    key={course}
                    className="rounded-full border border-line px-3 py-1 text-[0.8125rem] text-fg/80"
                  >
                    {course}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="font-mono text-[0.625rem] tracking-[0.14em] uppercase text-muted">
                Certifications & achievements
              </p>
              <ul className="mt-4 divide-y divide-line border-t border-line">
                {certifications.map((cert) => (
                  <li
                    key={cert.name}
                    className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3.5"
                  >
                    <span className="text-sm text-fg/85">{cert.name}</span>
                    <span className="font-mono text-[0.625rem] tracking-[0.12em] uppercase text-muted">
                      {cert.issuer}
                      {cert.year ? ` · ${cert.year}` : ""}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Section>

        <footer className="relative before:pointer-events-none before:absolute before:inset-x-6 before:top-0 before:h-px before:bg-line sm:before:inset-x-0">
          <div className="mx-auto flex max-w-[60rem] flex-wrap items-center justify-between gap-3 px-6 py-8 font-mono text-[0.625rem] tracking-[0.14em] uppercase text-muted sm:px-10">
            <span>© 2026 {site.name}</span>
            <Link href="/cv" className="hover:text-fg">
              Résumé
            </Link>
          </div>
        </footer>
      </main>
    </>
  );
}
