import type { Metadata } from "next";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import ProjectShowcase from "@/components/ProjectShowcase";
import Reveal from "@/components/Reveal";
import ScrollToTopOnMount from "@/components/ScrollToTopOnMount";
import Section from "@/components/Section";
import { featuredProjects, projects, site } from "@/data/site";

export const metadata: Metadata = {
  title: "Project",
  description: `Web applications, interactive tools, and mobile builds by ${site.name}.`,
  alternates: { canonical: "/project" },
};

export default function ProjectPage() {
  const totalCount = featuredProjects.length + projects.length;

  return (
    <>
      <ScrollToTopOnMount route="/project" />
      <Header active="project" />

      <main id="top">
        <div className="mx-auto max-w-[60rem] px-6 sm:px-10">
          <section className="pt-16 pb-14 sm:pt-24 sm:pb-20">
            <div className="rise">
              <Reveal>
                <div className="flex items-center gap-2.5 font-mono text-[0.6875rem] tracking-[0.16em] uppercase text-muted">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                  Selected Works · {String(totalCount).padStart(2, "0")} Projects
                </div>
              </Reveal>

              <Reveal>
                <h1 className="mt-6 font-display text-[clamp(2.75rem,8vw,6rem)] leading-[0.9] tracking-[-0.015em]">
                  Project{" "}
                  <span className="italic text-muted">Archive</span>
                </h1>
              </Reveal>

              <Reveal>
                <p className="mt-6 max-w-xl text-base leading-relaxed text-fg/80 sm:text-lg">
                  Interactive web applications shipped on the web alongside
                  earlier mobile and frontend engineering builds — each with
                  overview, stack, and visual preview.
                </p>
              </Reveal>
            </div>
          </section>
        </div>

        <section
          id="featured"
          aria-label="Live web applications"
          className="project-section-divider relative z-20 before:pointer-events-none before:absolute before:inset-x-6 before:top-0 before:h-px before:bg-line sm:before:inset-x-0"
        >
          <div className="mx-auto max-w-[60rem] px-6 py-14 sm:px-10 sm:py-20">
            <ProjectShowcase items={featuredProjects} />
          </div>
        </section>

        <Section id="earlier" index="01" title="Earlier">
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

        <Footer />
      </main>
    </>
  );
}
