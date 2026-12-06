import ExperienceItem from "@/components/ExperienceItem";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Reveal from "@/components/Reveal";
import Section from "@/components/Section";
import {
  about,
  certifications,
  education,
  experience,
  site,
  skills,
  stats,
} from "@/data/site";

export default function Home() {
  return (
    <>
      <Header active="home" />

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
            <dl className="grid grid-cols-2 gap-x-6 gap-y-8 py-10 lg:grid-cols-4">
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

        <Section id="education" index="04" title="Education">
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

        <Footer />
      </main>
    </>
  );
}
