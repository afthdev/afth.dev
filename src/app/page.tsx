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
    <section id={id} className="border-t border-line">
      <div className="mx-auto max-w-[78rem] px-6 sm:px-10">
        <div className="grid gap-10 py-16 sm:grid-cols-[9rem_1fr] sm:gap-14 sm:py-24">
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
        <div className="mx-auto flex h-16 max-w-[78rem] items-center justify-between px-6 sm:px-10">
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
            <a
              href={site.cvUrl}
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-line px-3 py-1.5 font-mono text-[0.625rem] tracking-[0.12em] uppercase text-muted transition-colors hover:border-accent hover:text-accent"
            >
              CV
            </a>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main id="top">
        {/* hero */}
        <div className="mx-auto max-w-[78rem] px-6 sm:px-10">
          <section className="pt-20 pb-16 sm:pt-28 sm:pb-24">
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
        <div className="border-t border-line">
          <div className="mx-auto max-w-[78rem] px-6 sm:px-10">
            <dl className="grid grid-cols-2 gap-px bg-line sm:grid-cols-4">
              {stats.map((stat) => (
                <div key={stat.label} className="bg-bg px-1 py-8 sm:px-4">
                  <Reveal>
                    <dt className="font-mono text-[0.625rem] tracking-[0.14em] uppercase text-muted">
                      {stat.label}
                    </dt>
                    <dd className="mt-2 font-display text-3xl tracking-tight sm:text-4xl">
                      {stat.value}
                    </dd>
                  </Reveal>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <Section id="about" index="01" title="About">
          <div className="max-w-2xl space-y-5 text-[1.0625rem] leading-[1.75] text-fg/85">
            {about.map((paragraph) => (
              <Reveal key={paragraph.slice(0, 24)}>
                <p>{paragraph}</p>
              </Reveal>
            ))}
          </div>
        </Section>

        <Section id="skills" index="02" title="Skills">
          <div className="max-w-3xl divide-y divide-line">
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
                className="group bg-bg p-7 transition-colors hover:bg-fg/[0.02] sm:p-8"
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
          <div className="grid gap-14 lg:grid-cols-2 lg:gap-16">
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
              <ul className="mt-4 divide-y divide-line">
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

        <Section id="contact" index="06" title="Contact">
          <Reveal>
            <h2 className="max-w-2xl font-display text-[clamp(2rem,5vw,3.5rem)] leading-[1.05] tracking-[-0.01em]">
              Let&apos;s build something{" "}
              <span className="italic text-muted">worth shipping.</span>
            </h2>
            <p className="mt-5 max-w-lg text-[0.9375rem] leading-relaxed text-muted">
              Currently open to mobile roles and freelance work. The fastest way
              to reach me is email.
            </p>
            <a
              href={`mailto:${site.email}`}
              className="group mt-8 inline-block font-display text-[clamp(1.35rem,4vw,2.25rem)] tracking-tight decoration-accent/40 underline-offset-[0.4rem] transition-colors hover:text-accent hover:underline"
            >
              {site.email}
            </a>

            <ul className="mt-12 divide-y divide-line border-t border-line sm:max-w-xl">
              {[
                { label: "GitHub", value: site.githubLabel, href: site.github },
                {
                  label: "LinkedIn",
                  value: site.linkedinLabel,
                  href: site.linkedin,
                },
                {
                  label: "Email",
                  value: site.email,
                  href: `mailto:${site.email}`,
                },
              ].map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    target={
                      link.href.startsWith("mailto:") ? undefined : "_blank"
                    }
                    rel="noreferrer"
                    className="group flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4"
                  >
                    <span className="font-mono text-[0.625rem] tracking-[0.14em] uppercase text-muted">
                      {link.label}
                    </span>
                    <span className="text-sm text-fg/85 decoration-accent/40 underline-offset-4 group-hover:text-accent group-hover:underline">
                      {link.value}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>
        </Section>

        <footer className="border-t border-line">
          <div className="mx-auto flex max-w-[78rem] flex-wrap items-center justify-between gap-3 px-6 py-8 font-mono text-[0.625rem] tracking-[0.14em] uppercase text-muted sm:px-10">
            <span>© 2026 {site.name}</span>
            <span className="flex items-center gap-4">
              <a
                href={site.cvUrl}
                target="_blank"
                rel="noreferrer"
                className="hover:text-fg"
              >
                Résumé
              </a>
              <span>Built with Next.js</span>
            </span>
          </div>
        </footer>
      </main>
    </>
  );
}
