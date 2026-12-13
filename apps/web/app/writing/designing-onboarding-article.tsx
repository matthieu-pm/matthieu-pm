import Link from "next/link"
import styles from "./article.module.css"
import visuals from "./atoms-visuals.module.css"
import { Opening } from "./onboarding/opening"
import { Setup } from "./onboarding/setup"
import { House, Tour } from "./onboarding/tour"

export function DesigningOnboardingArticle() {
  return (
    <>
      <section className={styles.prose} aria-labelledby="first-frame">
        <h2 id="first-frame">A logo you can take apart</h2>
        <p>
          Two seconds into my onboarding prototype for Carbon, the animation
          pauses. For a third of a second, you see the logo in one piece. Then
          the letters come apart again.
        </p>
        <p>
          Watch the C in Carbon as you drag the slider from 1.7 to 2 seconds.
          The dots along its edge seem to melt into one smooth curve.
        </p>
        <figure
          className={visuals.figure}
          aria-label="Scrub through the opening of Carbon’s first-launch prototype"
        >
          <Opening />
        </figure>
        <p>
          At that size, even a tiny gap between dots makes the lettering look
          fuzzy. So just as the dots settle, I fade in the original vector
          artwork over them. When the letters start to move again, I reverse the
          fade.
        </p>
      </section>

      <section className={styles.prose} aria-labelledby="drawing-type">
        <h2 id="drawing-type">Where the dots go</h2>
        <p>
          Carbon’s mark is a circle of dots with gaps in it. The rows are
          staggered, like bricks. That gave me a starting position for every
          dot, but I still needed two sets of destinations. The first was the
          lettering in the logo. The second was a line of type that changes size
          with the window.
        </p>
        <p>
          I drew the logo on a hidden canvas and read the pixels back, checking
          every seventh pixel across and down. Wherever the grid hit ink, I kept
          the coordinates. You can see the grid in the little gaps between dots
          in the curved part of the C.
        </p>
        <p>
          For “Welcome to Carbon” I waited for Carbon Sans to load, measured the
          actual heading and drew it at three times its size. That gave me
          enough detail to pick out the letters even in a small window. The dots
          can now land where the heading is about to appear. By the time you can
          click Get started, the text is ordinary type again.
        </p>
        <p>
          The interesting part was getting from one drawing to the next. If
          every dot leaves at once and takes the shortest path, the whole thing
          looks like it’s stretching. In the opening, the dots leave in nine
          groups. Each group takes a slightly different arc. Scrub back to
          Scatter and you can follow the strands as they come off the mark.
        </p>
      </section>

      <section className={styles.prose} aria-labelledby="tour">
        <h2 id="tour">A tour you can interrupt</h2>
        <p>
          After a short profile step, the prototype offers a tour of six places
          in Carbon. You can skip the tour or jump straight to the part you’re
          interested in. That freedom gave me a problem I didn’t have with the
          opening. I could never be sure which two shapes I’d have to animate
          between.
        </p>
        <p>
          Try going from Tasks to Spaces. While the roof is still forming, pick
          Design.
        </p>
        <figure
          className={visuals.figure}
          aria-label="Explore all six stops in the Carbon tour"
        >
          <Tour />
        </figure>
        <p>
          The house never has to finish. Each of the 2,880 points keeps its
          place in a list. A point on a ring in Tasks might become part of a
          window in Spaces and end up on a mountain in Design. When you
          interrupt a move, the next one starts from the last position drawn on
          screen, even if it’s halfway between the ring and the window.
        </p>
        <p>
          That works for the first five stops. For the sixth, I wanted you to
          meet an <Link href="/writing/designing-atoms">Atom</Link> as it looks
          in the app. The white dots give way to the blue avatar, drawn by the
          same renderer that gives an Atom its idle motion.
        </p>
      </section>

      <section className={styles.prose} aria-labelledby="house">
        <h2 id="house">The back of the house</h2>
        <p>
          There isn’t one. The house only turns a few degrees in each direction.
          I needed a front, one side and a roof. Pull the pieces apart below to
          see everything the tour draws.
        </p>
        <figure className={visuals.figure}>
          <House />
        </figure>
        <p>
          The hardest part to see at the size of the tour is the cross in the
          side window. I cut a square out of the wall by skipping the dots
          inside it, then kept one row and one column through the middle. That’s
          the whole window frame.
        </p>
        <p>
          The picture in{" "}
          <Link href="/writing/designing-design-workspace">Design</Link> uses a
          different trick. The mountains keep every other dot, the sun keeps
          every dot and the water gets a few broken horizontal lines. The
          different densities of the same white ink give the landscape its
          tones.
        </p>
      </section>

      <section className={styles.prose} aria-labelledby="setup">
        <h2 id="setup">How much setup does one task need?</h2>
        <p>
          Say you’ve just installed Carbon to work on a project called atlas.
          You already use Codex on your Mac. Why should you have to set up
          another agent or connect to a server before you can start?
        </p>
        <p>
          Carbon marks Claude Code and Codex as “Ready” in the prototype. If
          you use either one, click “Continue”. You only need “Set up” to
          add another agent.
        </p>
        <p>
          Try that path below. Keep Codex, attach atlas and choose “Skip for
          now” on the server screen. This walkthrough uses sample data. Nothing
          gets installed, connected or sent.
        </p>
        <figure
          className={visuals.figure}
          aria-label="From agent setup to a first task"
        >
          <Setup />
        </figure>
        <p>
          Why ask about agents twice? The first screen asks which ones you want
          available. The second asks which one should do this task. Those
          answers can be different. Go back and set up Mistral Vibe. It joins
          the list on the next screen, but Codex is still selected.
        </p>
      </section>

      <section className={styles.prose} aria-labelledby="project">
        <h2 id="project">Where will the agent work?</h2>
        <p>
          A project and a machine sound almost interchangeable when everything
          lives on one laptop. They’re two separate decisions as soon as you
          work across computers. The project tells the agent which files to work
          on. The machine is where it runs.
        </p>
        <p>
          I put the project first. You can point to a folder you already have or
          pick a repository from GitHub. By the time the server question comes
          up, you know exactly which project you’re deciding about.
        </p>
        <p>
          There’s a small flaw in “Skip for now”. It tells you what you can
          avoid, but leaves you to infer where the task will run. I’d try “Use
          this Mac” here. It names the result, and it matches the choice you’ll
          see under the message box a moment later.
        </p>
      </section>

      <section className={styles.prose} aria-labelledby="new-task">
        <h2 id="new-task">The first task is the confirmation</h2>
        <p>
          With atlas attached, Carbon asks “What should we build in atlas?” The
          project name does two jobs. It makes the question specific and gives
          you a chance to catch a mistake before an agent touches any files.
        </p>
        <p>
          Try typing a draft in the walkthrough, then click atlas underneath it
          and pick handbook instead. The question changes with the project. The
          draft stays put in this example. The agent and machine are editable
          there too.
        </p>
        <p>
          That’s where I wanted onboarding to end. You can check the choices you
          made in the same place you’ll make them on your second task.
        </p>
      </section>
    </>
  )
}
