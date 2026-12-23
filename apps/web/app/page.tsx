import Image from "next/image"
import Link from "next/link"
import { Suspense } from "react"
import { ThemeToggle } from "@/components/theme-toggle"
import { projects, technologies } from "@/lib/portfolio-projects"
import { articles as writing } from "@/lib/site-content"
import { ActivityBarSkeleton } from "./activity-bar"
import { BotAvatar } from "./bot-avatar"
import { CarbonLink } from "./carbon-link"
import { CodingActivity } from "./coding-activity"
import { EmailCopy } from "./email-copy"
import { HeroSky } from "./hero-sky"
import { InspirationsOrb } from "./inspirations/inspirations-orb"
import { ProjectVideoLink } from "./project-video-link"
import styles from "./page.module.css"

const capabilities = [
  {
    path: "/great-ui",
    description: "Build and polish interfaces where every detail compounds.",
    href: "/skills/great-ui",
  },
]

const articles = [
  {
    title: writing["creating-a-product-with-ai"].title,
    detail: writing["creating-a-product-with-ai"].description,
    href: "/writing/creating-a-product-with-ai",
    compactDetail: true,
  },
  {
    title: writing["designing-onboarding"].title,
    detail: writing["designing-onboarding"].description,
    href: "/writing/designing-onboarding",
    compactDetail: true,
  },
  {
    title: writing["designing-design-workspace"].title,
    detail: writing["designing-design-workspace"].description,
    href: "/writing/designing-design-workspace",
    compactDetail: true,
  },
  {
    title: writing["designing-atoms"].title,
    detail: writing["designing-atoms"].description,
    href: "/writing/designing-atoms",
    compactDetail: true,
  },
  {
    title: "Write the interface",
    detail:
      "A practical guide to writing clear, useful, and consistent interface copy.",
    href: "/writing/ux-writing",
  },
  {
    title: "From Prompt to Product",
    detail:
      "A hands-on introduction to prompting, building, and refining interfaces with AI.",
    href: "/writing/ai-design-engineer",
    hidden: true,
  },
  {
    title: "The AI-Augmented Product Manager",
    detail:
      "A practical guide for PMs using AI to sharpen discovery, decisions, and delivery.",
    href: "/writing/ai-product-manager",
    hidden: true,
  },
]

export default function Page() {
  return (
    <main className={styles.page}>
      <HeroSky />
      <header className={styles.identity}>
        <BotAvatar />
        <div className={styles.identityCopy}>
          <h1>Matthieu Duchatellier</h1>
          <p>Product Manager · Design Engineer</p>
        </div>
        <ThemeToggle />
      </header>

      <section className={styles.intro} aria-label="Introduction">
        <p className={styles.opening}>
          I love building AI products. Making my own, like{" "}
          <span className={styles.products}>
            Forge and <CarbonLink />, has taught me
          </span>{" "}
          a lot about engineering, and it’s changed how I approach product and
          design. Currently, I&apos;m pursuing a Product Management & UX Design
          MSc at{" "}
          <span className={styles.educationSchools}>SKEMA & POLIMI.</span>
        </p>
        <Suspense fallback={<ActivityBarSkeleton />}>
          <CodingActivity />
        </Suspense>
        <p>
          Previously, I co-founded Wondertale, a design studio I ran for two and a
          half years, and worked on growth and product design at{" "}
          <a
            className={styles.socialLink}
            href="https://www.avico.com/en/"
            target="_blank"
            rel="noreferrer"
          >
            <strong>Avico</strong>
          </a>{" "}
          and{" "}
          <a
            className={styles.socialLink}
            href="https://www.xllence.fr/fr/"
            target="_blank"
            rel="noreferrer"
          >
            <strong>Xllence</strong>
          </a>
          . I’m open to a Product Manager or Design Engineer role starting June
          2027.
        </p>
        <p>
          You can reach me at{" "}
          <a
            className={styles.socialLink}
            href="https://x.com/matthieu_pm"
            target="_blank"
            rel="noreferrer"
          >
            <strong>@matthieu_pm</strong>
          </a>{" "}
          or via{" "}
          <strong>
            <EmailCopy />
          </strong>{" "}
          and explore my code on{" "}
          <a
            className={styles.socialLink}
            href="https://gitlab.com/wondertale-dev"
            target="_blank"
            rel="noreferrer"
          >
            <strong>GitLab</strong>
          </a>{" "}
          /{" "}
          <a
            className={styles.socialLink}
            href="https://github.com/matthieu-pm"
            target="_blank"
            rel="noreferrer"
          >
            <strong>GitHub</strong>
          </a>
          .
        </p>
      </section>

      <section
        className={`${styles.section} ${styles.projectsSection}`}
        aria-labelledby="work-title"
      >
        <h2 id="work-title">Tools and apps I built</h2>
        <ul className={styles.projectList}>
          {projects.map((project) => {
            const linkProps = {
              className: styles.projectRow,
              href: project.href,
              target: project.href.startsWith("/") ? undefined : "_blank",
              rel: project.href.startsWith("/") ? undefined : "noreferrer",
            }
            const content = (
              <>
                <span className={styles.projectMark} aria-hidden="true">
                  {project.logo ? (
                    <Image
                      className={styles.projectMarkImage}
                      src={project.logo}
                      alt=""
                      width={20}
                      height={20}
                    />
                  ) : (
                    <InspirationsOrb size={20} interactive={false} />
                  )}
                </span>
                <span className={styles.projectText}>
                  <strong>{project.name}</strong>
                  <span className={styles.projectDescription}>
                    ~ {project.description}
                  </span>
                </span>
                <span className={styles.projectMeta}>
                  <span className={styles.projectStack}>
                    {project.stack.map((technology) => (
                      <span
                        className={styles.technologyIcon}
                        key={technology}
                        role="img"
                        aria-label={technologies[technology]}
                        title={technologies[technology]}
                        style={{
                          maskImage: `url(/logos/technologies/${technology}.svg)`,
                        }}
                      />
                    ))}
                  </span>
                  <span
                    className={styles.projectDestination}
                    title={project.href}
                    aria-hidden="true"
                  >
                    <span>
                      {project.href.startsWith("/")
                        ? project.href
                        : new URL(project.href).hostname.replace(/^www\./, "")}
                    </span>
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                      <path
                        d="M4 12 12 4M4 4h8v8"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </span>
              </>
            )
            return (
              <li key={project.name}>
                {project.video ? (
                  <ProjectVideoLink
                    {...linkProps}
                    videoSrc={project.video}
                    projectName={project.name}
                  >
                    {content}
                  </ProjectVideoLink>
                ) : (
                  <Link {...linkProps}>{content}</Link>
                )}
              </li>
            )
          })}
        </ul>
      </section>

      <section className={styles.section} aria-labelledby="typeface-title">
        <h2 id="typeface-title">Typeface</h2>
        <div className={styles.rowList}>
          <a
            href="https://carbonhq.sh/font"
            className={`${styles.detailRow} ${styles.skillLink}`}
            target="_blank"
            rel="noreferrer"
          >
            <div>
              <h3>Carbon Sans</h3>
              <p>
                A typeface that follows the design principles of simplicity,
                minimalism, and speed.
              </p>
            </div>
          </a>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="capabilities-title">
        <h2 id="capabilities-title">Skills for agents</h2>
        <div className={styles.rowList}>
          {capabilities.map((capability) => (
            <Link
              href={capability.href}
              className={`${styles.detailRow} ${styles.skillLink}`}
              key={capability.path}
            >
              <div>
                <h3>{capability.path}</h3>
                <p>{capability.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className={styles.section} aria-labelledby="writing-title">
        <h2 id="writing-title">Writing</h2>
        <div className={styles.rowList}>
          {articles
            .filter((article) => !article.hidden)
            .map((article) => (
              <Link
                className={`${styles.detailRow} ${styles.skillLink}`}
                href={article.href}
                key={article.title}
              >
                <div>
                  <h3>{article.title}</h3>
                  <p
                    className={
                      article.compactDetail ? styles.compactWritingDetail : undefined
                    }
                  >
                    {article.detail}
                  </p>
                </div>
              </Link>
            ))}
        </div>
      </section>

      <section className={styles.section} aria-labelledby="archive-title">
        <h2 id="archive-title">Archive</h2>
        <div className={styles.rowList}>
          <Link
            href="/archive/homeview"
            className={`${styles.detailRow} ${styles.skillLink}`}
          >
            <div>
              <h3>HomeView</h3>
              <p>An interactive home display concept, and how it was built.</p>
            </div>
          </Link>
          <Link
            href="/archive/building-day-by-day"
            className={`${styles.detailRow} ${styles.skillLink}`}
          >
            <div>
              <h3>Building, day by day</h3>
              <p>A year of GitLab activity, drawn as an interactive skyline.</p>
            </div>
          </Link>
        </div>
      </section>

      <footer className={styles.footer}>
        <div className={styles.footerLinks}>
          <nav className={styles.footerSocials} aria-label="Footer links">
            <a
              href="https://x.com/matthieu_pm"
              target="_blank"
              rel="noreferrer"
            >
              X
            </a>
            <a
              href="https://www.producthunt.com/@mengde"
              target="_blank"
              rel="noreferrer"
            >
              ProductHunt
            </a>
            <a
              href="https://www.linkedin.com/in/matthieu-duchatellier/"
              target="_blank"
              rel="noreferrer"
            >
              LinkedIn
            </a>
            <a
              href="https://medium.com/@mengde-pm"
              target="_blank"
              rel="noreferrer"
            >
              Medium
            </a>
            <Link href="/resume">Résumé</Link>
            <Link href="/mcp">MCP</Link>
            <a href="/llms.txt">llms.txt</a>
          </nav>
        </div>
        <span className={styles.footerSignatureFrame}>
          <Image
            className={styles.footerSignatureImage}
            src="/images/signature-matthieu.webp"
            alt="Matthieu Duchatellier signature"
            width={220}
            height={213}
          />
        </span>
      </footer>
    </main>
  )
}
