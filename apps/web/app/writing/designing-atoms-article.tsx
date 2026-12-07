import type { ReactNode } from "react"
import styles from "./article.module.css"
import visuals from "./atoms-visuals.module.css"
import { AtomRoutineDemo } from "./atom-routine-demo"
import {
  AtomCanvas,
  AtomPicker,
  AtomPresenceGallery,
  AtomShapeGallery,
  ReviewQuestion,
} from "./atoms-demos"

function AtomFigure({ children }: { children: ReactNode }) {
  return <figure className={visuals.figure}>{children}</figure>
}

function AtomRoster() {
  return (
    <ul className={visuals.rosterList} aria-label="Example Atom roster">
      <li className={visuals.currentAtom}>
        <AtomCanvas look="carbon" color="#286dff" size={32} />
        <div>
          <strong>Reviewie</strong>
          <span>Pull request reviews</span>
        </div>
      </li>
      <li>
        <AtomCanvas look="tripod" size={32} />
        <div>
          <strong>Triage</strong>
          <span>Incoming issues</span>
        </div>
      </li>
      <li>
        <AtomCanvas look="halo" size={32} />
        <div>
          <strong>Briefing</strong>
          <span>Project updates</span>
        </div>
      </li>
    </ul>
  )
}

function RosterComparison() {
  return (
    <div className={`${visuals.board} ${visuals.rosterComparison}`}>
      <div>
        <strong>Chat history</strong>
        <ul className={visuals.chatHistory}>
          <li>Review the checkout changes</li>
          <li>Check the latest revision</li>
          <li>Sort the new issues</li>
          <li>Summarize yesterday’s work</li>
        </ul>
      </div>
      <div>
        <strong>Atom roster</strong>
        <AtomRoster />
      </div>
    </div>
  )
}

export function DesigningAtomsArticle() {
  return (
    <>
      <section className={styles.prose} aria-labelledby="recurring-work">
        <h2 id="recurring-work">The second review</h2>
        <p>
          The first time you ask a coding agent to review a pull request, you
          tell it where to look, how to check its findings, and which decisions
          to leave with you. The second time, the pull request has changed. Most
          of the brief still applies. In a fresh chat, you have to put it
          together again.
        </p>
        <p>
          That second review is the kind of work we built Atoms for. An Atom is
          a named assistant in Carbon that keeps its role, standing
          instructions, and memory between requests. A task has a finish line.
          An Atom gives you a place to return the next time similar work comes
          up.
        </p>
        <p>
          Grok Bot’s design write-up helped frame the question. A roster gives
          people somewhere to return when they want the same assistant again. In
          Carbon, that idea had to fit a workflow where people still need to
          inspect diffs, review evidence, and approve decisions.{" "}
          <a href="https://grok.com/news/designing-grok-bot">
            Designing Grok Bot for a world of persistent agents
          </a>
        </p>
        <AtomFigure>
          <iframe
            className={visuals.workspaceFrame}
            src="/writing/atoms-workspace/index.html"
            title="Carbon Atoms workspace"
          />
        </AtomFigure>
      </section>

      <section className={styles.prose} aria-labelledby="first-atom">
        <h2 id="first-atom">A roster that starts empty</h2>
        <p>
          The first version created a general assistant called Atlas when you
          opened Atoms. It also offered templates for reviewers, triage, and
          briefings. You could start with a role already written for you. The
          tradeoff was that the roster started filling up before you had given
          anyone a job.
        </p>
        <AtomFigure>
          <RosterComparison />
        </AtomFigure>
        <p>
          Now you choose when to create an Atom. Give it a name, pick a shape
          and color, and select the agent it runs on. The first conversation is
          where you give it a job. You might ask a reviewer to check the latest
          revision, reproduce each finding it reports, and leave the merge
          decision with you. The Atom can write that brief into its own
          instructions and update it as you refine how you work together.
        </p>
        <AtomFigure>
          <div className={`${visuals.board} ${visuals.pickerBoard}`}>
            <AtomPicker />
          </div>
        </AtomFigure>
      </section>

      <section className={styles.prose} aria-labelledby="atom-shapes">
        <h2 id="atom-shapes">A shape you can find again</h2>
        <p>
          Carbon’s own molecule became the starting point for the roster. Each
          Atom is built from spheres and bonds drawn as halftone dots. The same
          treatment makes a pair, a ring, and a branching shape feel like they
          belong together. Their silhouettes give you something to recognize in
          the sidebar even when two Atoms use the same color.
        </p>
        <AtomFigure>
          <AtomShapeGallery />
        </AtomFigure>
        <p>
          Shape and color can be chosen independently. The same choice follows
          the Atom from the small roster row to the larger avatar in its details
          panel.
        </p>
      </section>

      <section className={styles.prose} aria-labelledby="presence">
        <h2 id="presence">When to look up</h2>
        <p>
          The roster has to make working, waiting, and blocked feel different.
          An Atom waiting for a delegated task can carry on when the result
          comes in. An Atom waiting for permission needs you. We gave Atoms
          halftone avatars whose shapes and colors identify them and whose
          motion reflects their state. The status has a text label, and the
          avatar respects reduced-motion settings.
        </p>
        <p>
          If a task needs you, the Atom can show as blocked even while another
          task is still running. When the review finishes, an unread mark is
          enough. You can pick up the findings when you come back.
        </p>
        <AtomFigure>
          <AtomPresenceGallery />
        </AtomFigure>
      </section>

      <section className={styles.prose} aria-labelledby="standing-brief">
        <h2 id="standing-brief">Where the brief lives</h2>
        <p>
          Each Atom has a local folder. Its name, role, and standing rules live
          in an <code>AGENTS.md</code> file, and it can save individual facts in
          its memory folder. You can inspect and edit those notes from the
          Atom’s Library.
        </p>
        <p>
          A rule like “Reproduce every finding you report” applies to the next
          review too. A note about a flaky checkout test is there when that test
          comes up again. Both can carry forward when you reset the conversation
          or switch the underlying agent.
        </p>
      </section>

      <section className={styles.prose} aria-labelledby="review-and-handoff">
        <h2 id="review-and-handoff">Where the review happens</h2>
        <p>
          Say you send a pull request to that reviewer. It can start a task in
          its own Git worktree, a separate checkout where the review can run
          without touching your working files. The task has its own transcript,
          files, and diff. Its result comes back to the Atom’s conversation.
        </p>
        <p>
          Keeping the task separate gave us a way to make the Atom’s
          conversation quieter. We took the tool calls and forwarded prompts out
          of the transcript so the updates and results are easier to find. Open
          the task from the conversation when you want to inspect how the review
          was done.
        </p>
      </section>

      <section className={styles.prose} aria-labelledby="review-decisions">
        <h2 id="review-decisions">Bring the decision back to the chat</h2>
        <p>
          A task can hit a product question halfway through a review. For
          example, should an expired checkout link start a fresh checkout or
          show a notice? The question appears in the Atom’s chat with the name
          of the task that asked it. You can answer there or open the task for
          more context. Permission requests follow the same path.
        </p>
        <AtomFigure>
          <div className={`${visuals.board} ${visuals.questionBoard}`}>
            <div className={visuals.questionStack}>
              <ReviewQuestion />
            </div>
          </div>
        </AtomFigure>
      </section>

      <section className={styles.prose} aria-labelledby="next-review">
        <h2 id="next-review">The review after that</h2>
        <p>
          A routine can bring the reviewer back on a schedule. It can also run a
          check and prompt the Atom when the output changes. In the review
          example, the check could return the pull request’s latest commit. When
          someone pushes a new revision, the same reviewer can pick it up with
          the instructions you already gave it.
        </p>
        <AtomFigure>
          <AtomRoutineDemo />
        </AtomFigure>
        <p>
          By the third revision, you can get back to the work with “Take another
          look.” The reviewer already has the brief.
        </p>
      </section>
    </>
  )
}
