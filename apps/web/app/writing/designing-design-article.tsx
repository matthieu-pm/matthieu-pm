import Link from "next/link"
import type { ReactNode } from "react"
import styles from "./article.module.css"
import visuals from "./atoms-visuals.module.css"
import demos from "./design-demos.module.css"
import {
  AgentPreviewDemo,
  CommentThreadDemo,
  FigmaImportDemo,
  InspectorExportDemo,
  TokenFlowDemo,
} from "./design-demos"

function DesignFigure({ children }: { children: ReactNode }) {
  return <figure className={visuals.figure}>{children}</figure>
}

export function DesigningDesignArticle() {
  return (
    <>
      <section className={styles.prose} aria-labelledby="two-tools">
        <h2 id="two-tools">One screen, two tools</h2>
        <p>
          A designer draws a screen in a design tool. A coding agent builds it
          in the repository. Between the two there is usually a screenshot, and
          the agent has to guess the spacing, the colors and the type from it.
          When the agent changes the screen, the designer sees it only once it’s
          code.
        </p>
        <p>
          The guide Carbon gives agents for design work ends with one rule:
          never estimate values from a screenshot. The Design workspace is built
          so that an agent never has to. The design is a file in the project,
          next to the code. Agents read it and edit it through the same{" "}
          <code>carbon</code> command they use for everything else, and you
          watch the edits land on the canvas you have open.
        </p>
        <p>
          Below is Carbon’s real canvas editor, running on a made-up project
          with no agent behind it. Whatever you send in Canvas chat, a scripted
          reply plays the same build: it drafts the card Maya’s comment asks
          for, then saves it. You can edit the canvas, but the rail, the model
          picker and the rest of the app do nothing here, and everything resets
          when you reload the page.
        </p>
        <DesignFigure>
          <iframe
            className={`${visuals.workspaceFrame} ${demos.workspaceFrame}`}
            src="/writing/design-workspace/index.html"
            title="Carbon Design workspace"
          />
        </DesignFigure>
      </section>

      <section className={styles.prose} aria-labelledby="beside-the-chat">
        <h2 id="beside-the-chat">A canvas beside the chat</h2>
        <p>
          The Design workspace shipped in Carbon 0.31.1 on 20 November 2026,
          with frames, rectangles, text, a layer inspector and theme tokens. It
          has its own place on the rail, between Automations and Issues, and
          opens with ⌘⇧B. Each canvas belongs to a project, like the one you{" "}
          <Link href="/writing/designing-onboarding#setup">attach during setup</Link>.
          Its pages and layers
          sit in a sidebar on the left and the inspector on the right, the way
          they do in the design tools people already know.
        </p>
        <p>
          The conversation is what’s new. The composer floats over the canvas as
          a card, the same one task tabs use, with the canvas conversation
          picker in its header. Click the header to unfold the transcript. Drag
          the top or left edge to resize it, or minimise it to a chat button in
          the corner. The inspector can stay open next to it, so you don’t have
          to choose between talking and editing.
        </p>
        <p>
          While a canvas is open, the session’s regular composer stands down.
          It stays mounted but hidden. Without that, dropping a file onto the
          window would attach it to a composer nobody can see. A canvas you
          create from a conversation opens in that conversation’s Design tab,
          next to the chat, and the tab lights up while an agent is working in
          it.
        </p>
      </section>

      <section className={styles.prose} aria-labelledby="agent-preview">
        <h2 id="agent-preview">Watching an agent draw</h2>
        <p>
          When an agent edits a frame for you, it builds it in view first, on
          the open board, with <code>preview</code> commands.
          Each one adds a group of layers to a draft that sits beside the saved
          file. The board shows the agent’s name, cursor and selection. New
          layers shimmer until the cursor reaches them, and a new frame fills in
          once its last new child arrives.
        </p>
        <p>
          The agent finishes with <code>preview save</code>, which commits the
          whole draft at once, or <code>preview cancel</code>, which discards
          it. If you stop the turn, the draft goes too: a stopped or finished
          turn can’t save a preview it left open.
        </p>
        <DesignFigure>
          <AgentPreviewDemo />
        </DesignFigure>
        <p>
          You can pan, zoom and select while the agent works, but you can’t
          edit. The server refuses a draft when the file underneath it has
          changed, so one edit of yours would end the agent’s work. The
          inspector says so in plain words: the agent is editing, and the canvas
          unlocks when its edits are saved or dropped. Since 0.31.14, an
          agent’s save also never overwrites an edit you haven’t saved yet.
        </p>
        <p>
          The guide asks agents to work one visual group at a time, the header
          before the next section, and to screenshot each section and check
          spacing, type, contrast, alignment and clipping before moving on. The
          preview is what makes that pace pleasant to watch.
        </p>
      </section>

      <section className={styles.prose} aria-labelledby="layers-as-code">
        <h2 id="layers-as-code">Layers that read as code</h2>
        <p>
          Agents already write good HTML and JSX, so the canvas speaks both.{" "}
          <code>carbon canvas layer html</code> turns markup into editable
          layers. A div becomes a frame, with flex or grid layout. Text in a
          span or a paragraph becomes a text layer, and styled inner spans
          become styled runs. Inline SVG becomes vectors you can edit point by
          point. A background becomes fills, a box shadow or border becomes an
          effect, and <code>var(--leaf)</code> binds a property to the canvas
          token named leaf.
        </p>
        <p>
          Markup the canvas can’t represent fails the whole group instead of
          being approximated. A layer that looks right but quietly lost a
          declaration would be worse than an error the agent can fix.
        </p>
        <p>
          It works in the other direction too. <code>export-jsx</code> writes a
          layer as JSX, with each element carrying its layer’s ID. An agent can
          edit that JSX and write it back with <code>--replace</code>. Elements
          that keep their IDs keep their layers, their sizing and their effects,
          so the agent changes one card without touching the rest of the page.
          Try the inspector below and watch the export follow.
        </p>
        <DesignFigure>
          <InspectorExportDemo />
        </DesignFigure>
        <p>
          The round trip is tested the strict way. A check exports every
          top-level layer of a canvas, writes each one back over itself, and
          expects no difference. A canvas can also hold a React layer. Its TSX
          source and CSS live in files beside the canvas. In the current editor,
          the board shows a placeholder for it, and the server still renders it
          when it captures the canvas.
        </p>
      </section>

      <section className={styles.prose} aria-labelledby="handoff">
        <h2 id="handoff">Exact values, named once</h2>
        <p>
          When an agent builds code from a canvas, it reads the saved document:
          text, font properties, token links, paints, padding, gaps, alignment
          and sizing modes, straight from the layers. Auto layout and hug sizing
          carry over as layout, not as fixed numbers. When it needs a resolved
          size, it measures it. Screenshots are for checking the result, never
          for reading values.
        </p>
        <p>
          Tokens are how a value keeps its meaning on the way. The Theme tab
          holds the canvas tokens: colors, opacity, radius, spacing, type and
          breakpoints. It can import them from a project’s{" "}
          <code>DESIGN.md</code>, either from its front matter or from CSS
          custom properties. A layer bound to a token stores the reference, not
          the color. The export keeps it as a CSS variable, and two tokens with
          the same name get distinct aliases so they can’t collide.
        </p>
        <DesignFigure>
          <TokenFlowDemo />
        </DesignFigure>
        <p>
          The guide asks agents to read the tokens before choosing any value,
          to reuse a token wherever its role matches, and to create missing
          ones before starting a preview. Then the agent that implements the
          screen translates those values into the project’s own components and
          conventions. Nobody has to measure a screenshot.
        </p>
      </section>

      <section className={styles.prose} aria-labelledby="figma">
        <h2 id="figma">Bringing Figma frames in</h2>
        <p>
          Most teams already have their designs in Figma, so in 0.31.8 a frame
          became something you can bring over. Copy the frame’s link and an
          agent runs <code>carbon canvas import-figma</code> with it. The first
          time, <code>connect-figma</code> opens Carbon’s secret card, where you
          paste a Figma personal access token. The server keeps it for later
          imports, so the token never passes through the conversation.
        </p>
        <p>
          Frame layout, text, paths, solid, gradient and image fills, strokes,
          shadows and blur map to canvas properties. Bound variables become
          canvas tokens when your access token is allowed to read them.
          Components and instances become ordinary layers, and prototype
          interactions are left out. It’s an import, not a live sync: once the
          frame is on the canvas, it’s plain layers that you and any agent can
          edit like the rest.
        </p>
        <DesignFigure>
          <FigmaImportDemo />
        </DesignFigure>
        <p>
          What doesn’t carry over is reported, not hidden. Hug sizing stays
          editable, but fill-container sizing uses the measured dimensions, and
          the import says so. Each warning is a short sentence the agent can
          read back to you.
        </p>
      </section>

      <section className={styles.prose} aria-labelledby="comments">
        <h2 id="comments">Comments as a to-do list</h2>
        <p>
          Feedback on a canvas comes in two forms. Ask is for the conversation
          you’re having now. Press C, then pick a layer, drag over a region or
          capture the visible page, and add a note. Send adds the notes and
          their crops to the canvas chat. Ask took over from the canvas’s first
          comment tool about a week after launch, reusing the Ask that Carbon’s
          browser had just gained.
        </p>
        <p>
          Comments are for feedback that should outlast the conversation. A pin
          sits on the page and follows it as you pan and zoom. Its thread takes
          replies, and you can resolve and reopen it. Threads live in the canvas
          document, so undo covers them too.
        </p>
        <p>
          “Rename this button” belongs on the button itself. If you want
          every review to flag vague labels, you can make that part of{" "}
          <Link href="/writing/designing-atoms#standing-brief">an Atom’s standing brief</Link>.
        </p>
        <DesignFigure>
          <CommentThreadDemo />
        </DesignFigure>
        <p>
          Agents work through comments the way a person works through a review.
          They list the open threads, read one, fix it, reply with what changed
          and resolve it. A reply from an agent carries its session ID, so you
          can open the work behind it. Sending a pin to the chat takes the whole
          thread with a snapshot of the page, which gives the agent the same
          view you had when you wrote it.
        </p>
      </section>

      <section className={styles.prose} aria-labelledby="spaces">
        <h2 id="spaces">Decks and images in Spaces</h2>
        <p>
          Carbon 0.31.1, the release that introduced the Design workspace, also
          gave Spaces, Carbon’s document workspace, two neighbors for the
          canvas: slide decks and images. A deck is stored as
          OpenPresentation JSON in the same revisioned store as Pages. Agents
          write it with <code>carbon pages create-deck</code>, and people edit
          it in a slide editor, present it or export it to PowerPoint. Both save
          to the same deck.
        </p>
        <p>
          The research note behind it weighed Marp, which turns Markdown into
          slides. Marp is simpler if writing Markdown is the whole job, but
          moving a title on the slide itself would have meant building direct
          editing ourselves. OpenPresentation already has an editor that reads
          and writes the format agents produce.
        </p>
        <p>
          Images in Spaces collects generated images and Page attachments, and
          opens the Page or session an image came from. On a canvas, an
          installed agent can generate an image when you ask. Carbon tells you
          first that this starts a normal task with that agent’s usual tools,
          and the agent hands the finished PNG back to Carbon, which saves it
          into the project and places it on the canvas.
        </p>
      </section>

      <section className={styles.prose} aria-labelledby="implementation">
        <h2 id="implementation">Rebuilding the editor</h2>
        <p>
          A canvas is a JSON file under <code>canvases/</code> in the project,
          with its pages, layers and tokens. Every read returns a revision, and
          an edit that depends on a read passes it back. One session object owns
          the document and its history. The editor asks it for changes and for
          undo and keeps no history of its own. An agent’s edit and another
          window’s edit both arrive through that session, and a second history
          would drift from it.
        </p>
        <p>
          A few days after launch, the board gained a graphics-backed renderer
          to speed up large pages. Then, at the start of December, we moved the
          editor onto Vercel’s UI SDK, in eleven steps on one branch. Each step started from a working demo
          rather than porting the old editor file by file, and each one added
          to an interaction check that every later step, and every SDK update,
          has to pass. The new editor replaced the old one at the first step.
          Until enough features came back, the branch stayed off main, and I
          decided when it was ready. It merged on 2 December and shipped in
          0.31.14 the same day.
        </p>
        <p>
          The big trade-off was the renderer. Paper, another design tool, draws
          its canvas as real HTML and CSS, as Carbon does. Figma uses a GPU
          renderer. We kept the board as HTML and made it cheap instead: draw
          only the layers in view, share one resize observer, keep layers on
          their own compositing layer. The migration plan records these numbers from a test
          page on a production build. With 100,000 vectors, the page opened in
          1.3 seconds at 100%, and panning held 17 ms a frame. With 10,000
          layers, a later fix cut the script time of each zoom event from
          136–407 ms to 0.5–1.4 ms. The graphics renderer was deleted in the
          last step.
        </p>
        <p>
          Keeping the board as HTML is what lets the rest of this article work.
          The canvas is drawn with the same CSS an agent writes, exports and
          reads back, so what the agent writes is what you see on the board.
        </p>
      </section>
    </>
  )
}
