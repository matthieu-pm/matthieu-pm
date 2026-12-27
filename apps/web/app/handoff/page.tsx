import type { Metadata } from "next"
import localFont from "next/font/local"
import Link from "next/link"

import { ArrowLeftOutline18 } from "@/components/icons/ArrowLeftOutline18"
import { ArrowUpRightOutline18 } from "@/components/icons/ArrowUpRightOutline18"

import { Benchmarks, Setup, Transfer } from "./examples"
import styles from "./page.module.css"

const mono = localFont({
  src: [
    { path: "./fonts/openmono-kinky-400.woff2", weight: "400" },
    { path: "./fonts/openmono-brand-700.woff2", weight: "700" },
  ],
  fallback: ["Menlo", "monospace"],
})
const condensed = localFont({
  src: "./fonts/openmono-cond-500.woff2",
  variable: "--condensed",
})
const display = localFont({ src: "./fonts/anton.woff2" })

const repo = "https://github.com/matthieu-pm/handoffSDK"
const title = "handoffSDK"
const description =
  "Move an unfinished coding task between agents or machines. Keep local commits, staged changes, working files and the conversation together."

const roundTrips = [
  ["Astra 6.3", "Opus 5.6", 397],
  ["Opus 5.6", "Sol 6.2", 402],
  ["Astra 6.3", "Sonnet 5.6", 272],
  ["Sol 6.2", "Sonnet 5.6", 216],
  ["Opus 5.6", "Sonnet 5.6", 380],
  ["Astra 6.3", "Sol 6.2", 289],
  ["Astra 6.3", "Astra 6.3", 290],
  ["Opus 5.6", "Opus 5.6", 342],
  ["Sonnet 5.6", "Sonnet 5.6", 163],
  ["Sol 6.2", "Sol 6.2", 334],
] as const
const longestTrip = Math.max(...roundTrips.map(([, , seconds]) => seconds))

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/handoff" },
  openGraph: { title, description, url: "/handoff", type: "website" },
  twitter: { title, description, card: "summary" },
}

function PortfolioLink() {
  return (
    <Link href="/" className={styles.arrowLink}>
      <ArrowLeftOutline18 aria-hidden="true" />
      matthieu.pm
    </Link>
  )
}

function ExternalLink({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} className={styles.arrowLink}>
      {children}
      <ArrowUpRightOutline18 aria-hidden="true" />
    </a>
  )
}

export default function HandoffPage() {
  return (
    <main className={`${styles.page} ${mono.className} ${condensed.variable}`}>
      <nav className={styles.nav} aria-label="Portfolio">
        <PortfolioLink />
      </nav>
      <div className={styles.sheet}>
        <header className={styles.hero}>
          <h1 className={display.className}>handoffSDK</h1>
          <p className={styles.intro}>
            move an unfinished task between{" "}
            <a href="#transfer">coding agents</a> or machines.
            <br />
            keep <a href="#state">local commits</a>,{" "}
            <a href="#state">staged changes</a> and working files.
            <br />
            bring the <a href="#transfer">conversation</a> with you. no hosted
            account.
          </p>
          <p className={styles.note}>
            <strong>experimental v0.1.3.</strong> archives are plaintext unless
            you seal them. review the files and conversation before sharing.
          </p>
          <Setup repo={repo} />
          <div className={styles.links}>
            <a className={styles.github} href={repo}>
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  fill="currentColor"
                  d="m12 0 3 8 9 1-7 6 2 9-7-5-7 5 2-9-7-6 9-1Z"
                />
                <path
                  fill="#810b20"
                  d="m12 12 3-4-3-8Zm0 0 5 3 7-6Zm0 0v7l7 5Zm0 0-5 3-2 9Zm0 0L9 8 0 9Z"
                />
              </svg>
              Star on GitHub
            </a>
            <ExternalLink href={`${repo}#readme`}>Docs</ExternalLink>
            <ExternalLink href={`${repo}#typescript`}>TypeScript</ExternalLink>
          </div>
        </header>

        <section className={styles.section} id="benchmarks">
          <div>
            <h2>benchmarks</h2>
            <p>
              <mark>21/21</mark> local transfers preserved all five parts of an
              unfinished HTTP retry fix. the largest took a median 0.37 seconds.
            </p>
            <ExternalLink href={`${repo}/tree/main/benchmark`}>
              full results
            </ExternalLink>
          </div>
          <Benchmarks />
        </section>

        <section className={styles.section} id="transfer">
          <div>
            <h2>move a task</h2>
            <p>
              you staged three retries, then tried four. send both versions and
              the conversation to a new Codex or Claude Code session, then bring
              the result back.
            </p>
            <ExternalLink href={`${repo}#move-a-task`}>CLI guide</ExternalLink>
          </div>
          <Transfer />
        </section>

        <section className={styles.section} id="state">
          <div>
            <h2>what arrives</h2>
            <p>
              the same 21 trials compared handoffSDK with a single binary Git
              diff applied to a fresh clone.
            </p>
            <ExternalLink href={`${repo}/blob/main/FORMAT.md`}>
              archive format
            </ExternalLink>
          </div>
          <div>
            <table className={styles.results}>
              <thead>
                <tr>
                  <th scope="col">restored state</th>
                  <th scope="col">handoffSDK</th>
                  <th scope="col">Git patch</th>
                </tr>
              </thead>
              <tbody>
                {[
                  "tracked edits",
                  "local commit ID",
                  "separate staged tree",
                  "selected untracked test",
                  "goal, messages and next step",
                ].map((item, index) => (
                  <tr key={item}>
                    <th scope="row">{item}</th>
                    <td>21/21</td>
                    <td>{index === 0 ? "21/21" : "0/21"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className={styles.caption}>
              the patch used <code>git diff --binary origin/main</code>. both
              methods left the unselected <code>.env</code> behind.
            </p>
          </div>
        </section>

        <section className={styles.section} id="round-trips">
          <div>
            <h2>switch models</h2>
            <p>
              <mark>30/30</mark> transfers verified. two models took turns on a
              worker reuse fix, from a Mac to Linux and back. all ten results
              passed eight independent checks.
            </p>
            <ExternalLink
              href={`${repo}/blob/main/benchmark/roundtrip/README.md`}
            >
              round trips
            </ExternalLink>
          </div>
          <div>
            <table className={styles.chart}>
              <thead>
                <tr>
                  <th scope="col">first</th>
                  <th scope="col">second</th>
                  <th scope="col">four turns</th>
                  <th scope="col">total</th>
                </tr>
              </thead>
              <tbody>
                {roundTrips.map(([first, second, seconds]) => (
                  <tr key={`${first} ${second}`}>
                    <th scope="row">{first}</th>
                    <td>{second}</td>
                    <td>
                      <div className={styles.track}>
                        <div
                          style={{ width: `${(100 * seconds) / longestTrip}%` }}
                        />
                      </div>
                    </td>
                    <td>
                      {Math.floor(seconds / 60)}m{" "}
                      {String(seconds % 60).padStart(2, "0")}s
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className={styles.caption}>
              one run per pair at high effort, interrupted three times. times
              exclude transfers and cannot rank the models.
            </p>
          </div>
        </section>

        <footer className={styles.footer}>
          <PortfolioLink />
          <ExternalLink href="https://blood-lang.org/">
            engine in Blood
          </ExternalLink>
          <ExternalLink href={`${repo}/blob/main/LICENSE`}>MIT</ExternalLink>
        </footer>
      </div>
    </main>
  )
}
