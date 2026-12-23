import Link from "next/link"
import styles from "./article.module.css"
import {
  AliveDemo,
  Command,
  Prompt,
  PromptBuilder,
  StackMap,
  VocabularyPicker,
} from "./creating-with-ai-demos"
import local from "./creating-with-ai.module.css"

export function CreatingWithAiArticle() {
  return (
    <>
      <section className={styles.prose} aria-labelledby="why-carbon">
        <h2 id="why-carbon">Why I made Carbon</h2>
        <p>
          I was paying for several AI subscriptions, and each one lived in its
          own app or terminal window. I designed in one place and built in
          another. I tried the apps that promised to bring it all together, and
          none of them felt right to me.
        </p>
        <p>
          So I made <a href="https://carbonhq.sh">Carbon</a>, a desktop app
          where you can run Claude Code, Codex and other coding agents side by
          side, and design with them on a canvas. The first stable version came
          out on 13 December 2026.
        </p>
        <p>
          I’m a product manager and a design engineer. I’d already made apps and
          worked with databases, but Rust, the language behind much of Carbon,
          was a first. I leaned on agents for that. My part was deciding what to
          make, explaining it well, and noticing when it wasn’t good enough.
        </p>
        <p>
          This is how I work, with the prompts I really typed. I’ve fixed the
          typos. Bring an idea of your own and you can follow along.
        </p>
      </section>

      <section className={styles.prose} aria-labelledby="starting-point">
        <h2 id="starting-point">You don’t have to start from zero</h2>
        <p>
          Someone may have already built half of your idea and shared the code.
          Starting from an open-source project gives you something that runs on
          day one, so you can spend your time on the parts you want to be
          different.
        </p>
        <p>
          Look for a project that’s close to what you have in mind, and read its
          license before you write a line. Licenses like MIT and Apache 2.0 let
          you change the code and release your own version if you keep their
          license and notices. Others ask for more, and a project with no
          license hasn’t given you permission. Then say where you started.
        </p>
      </section>

      <section className={styles.prose} aria-labelledby="install">
        <h2 id="install">Install your agents</h2>
        <p>
          A coding agent is an AI that can read a folder on your computer, write
          files in it and run commands. The best-known ones come as a CLI, which
          is a program you use by typing in a terminal. On a Mac, open the
          Terminal app and paste these in one at a time.
        </p>
        <div className={local.commands}>
          <Command
            label="Install Claude Code"
            value="curl -fsSL https://claude.ai/install.sh | bash"
          />
          <Command label="Sign in to Claude" value="claude auth login" />
          <Command
            label="Install Codex"
            value="curl -fsSL https://chatgpt.com/codex/install.sh | sh"
          />
          <Command label="Sign in to ChatGPT" value="codex login" />
        </div>
        <p>
          Choose your subscription when you’re asked how to sign in. Your work
          then counts toward your plan’s limits. If you use an API key instead,
          you pay for every request. Claude Code needs a paid Claude plan, and
          for Codex, check what your ChatGPT plan includes. One agent is enough
          to begin with.
        </p>
        <p>
          On Windows, follow the guides for{" "}
          <a href="https://code.claude.com/docs/en/setup">Claude Code</a> and{" "}
          <a href="https://learn.chatgpt.com/docs/codex/cli">Codex</a>. You’ll
          also want <a href="https://nodejs.org/en/download">Node.js</a>, which
          runs most web projects, and a free{" "}
          <a href="https://github.com">GitHub</a> account to keep your code and
          its history.
        </p>
      </section>

      <section className={styles.prose} aria-labelledby="one-place">
        <h2 id="one-place">Bring them into one place</h2>
        <p>
          You can do everything in this article from the terminal. I find it
          much easier when I can see the conversation, the changes and the
          running app together, which is why I use Carbon. It’s free and works
          without an account.
        </p>
        <ol className={local.steps}>
          <li>
            <a href="https://carbonhq.sh/download">Download Carbon</a> and open
            it. It finds the agents you’ve installed and uses the sign-in they
            already have.
          </li>
          <li>
            Open Settings → Accounts to check that each subscription is
            connected.
          </li>
          <li>
            Start a new thread and attach a project. An empty folder is fine.
          </li>
          <li>Pick an agent and a model, then write what you want.</li>
        </ol>
        <p>
          When you’re ready to run two agents on the same project, turn on{" "}
          <strong>New worktree</strong>. Each one gets its own copy of the
          files, so they can’t overwrite each other. I like having a second
          agent for another reason too: it can review what the first one made.
        </p>
      </section>

      <section className={styles.prose} aria-labelledby="how-i-prompt">
        <h2 id="how-i-prompt">How I write a prompt</h2>
        <p>
          Most of my prompts are one or two sentences. They work because the
          agent can already see the project, and because I tell it something it
          couldn’t guess.
        </p>
        <h3 className={local.subheading}>Say who needs it and why</h3>
        <p>
          This is a user story, straight out of the product manager’s handbook.
          The reason at the end matters most. It lets the agent make good
          decisions about details I forgot.
        </p>
        <Prompt
          label="user story prompt"
          note="It added renaming to the card’s menu, the tab and the title in the editor."
        >
          As a user, I want to be able to rename the canvas files in order to
          recognize them easily.
        </Prompt>
        <h3 className={local.subheading}>Say what you don’t like</h3>
        <p>
          “Make it better” gives an agent nothing to work with. A strong opinion
          does, especially with a picture of something you love next to it.
        </p>
        <Prompt
          label="feedback prompt"
          note="I attached a reference image. The new set had 13 flat shapes, and no antennas."
        >
          Can you improve the Carbon crew members’ avatars? I’m not the biggest
          fan. I hate those with antennas. Improve them based on this reference.
        </Prompt>
        <h3 className={local.subheading}>Show the problem</h3>
        <p>
          I record my screen when something feels wrong. It’s quicker than
          describing it, and the agent can see what I see.
        </p>
        <Prompt
          label="performance prompt"
          note="In a test on one very long chat, opening it went from 15.5 seconds to about 0.3. Scrolling got about four times faster, so I didn’t get my 100 everywhere."
        >
          When in a long conversation, it’s lagging a LOT as you can see from
          the video. The recording was made in Atoms but it also happens in
          threads. Improve the performance by 100X at least.
        </Prompt>
        <h3 className={local.subheading}>Say what to leave alone</h3>
        <p>
          Agents like to be thorough. If something looks unfinished but is there
          on purpose, say so.
        </p>
        <Prompt
          label="cleanup prompt"
          note="About 2,700 lines went away. The unfinished features stayed."
        >
          Search for dead / stale code and clean it up. Don’t touch the features
          that are coming soon, like login, workspaces, cloud, etc.
        </Prompt>
      </section>

      <section className={styles.prose} aria-labelledby="vocabulary">
        <h2 id="vocabulary">Learn the words for what you’re making</h2>
        <p>
          Every field has its own words, and agents know them. If you’re making
          an app, learn the words people use for software. If you’re making a
          game, learn the ones game developers use. The right word can replace a
          whole paragraph, and it leaves less room for a wrong guess.
        </p>
        <p>
          Further down, I ask for “halftone shapes” with an animation for “each
          state”. Halftone means a picture made of dots in different sizes. A
          state is what something is doing right now, like working or done.
          Those two words carry most of that prompt.
        </p>
        <div className={local.demo}>
          <VocabularyPicker />
        </div>
        <p>
          You don’t have to learn these by heart. When you see something you
          like and can’t name it, take a screenshot and ask.
        </p>
        <Prompt label="vocabulary prompt">
          What is this called? Give me the words a designer and a developer
          would use for it, then use them to write the prompt I should have sent
          you.
        </Prompt>
      </section>

      <section className={styles.exercise} aria-labelledby="first-prompt">
        <div className={styles.exerciseHeading}>
          <h2 id="first-prompt">Write your first prompt</h2>
          <p>
            A first prompt needs more than my usual two sentences, because there
            is no project to look at yet. Fill in what you know. The rest of the
            text asks the agent to plan, show you options and check its work.
          </p>
        </div>
        <PromptBuilder />
      </section>

      <section className={styles.prose} aria-labelledby="see-it-first">
        <h2 id="see-it-first">See it before you build it</h2>
        <p>
          I rarely know what I want until I see it. So before a big change, I
          ask for a demo page: a real page with made-up data that isn’t
          connected to anything. It’s cheap to make and easy to throw away.
        </p>
        <Prompt label="variants prompt">
          Can you create 3 variants to improve the servers settings page design
          in a demo page?
        </Prompt>
        <p>
          I got three working layouts I could switch between. Eighteen minutes
          later I sent this.
        </p>
        <Prompt label="decision prompt">Let’s implement version C.</Prompt>
        <p>
          Ask for versions that differ in structure. Three sets of colors on the
          same layout don’t teach you much. And when a result falls short of
          your reference, ask why before you ask for a fix. I once wrote “How is
          the reference so much better?” and got a list of the differences,
          starting with where the labels sat. That’s a brief you can act on.
        </p>
      </section>

      <section className={styles.prose} aria-labelledby="alive">
        <h2 id="alive">Make it feel alive</h2>
        <p>
          An app can work perfectly and still feel dead. Usually it’s because
          nothing happens between your click and the result. Water a plant in
          both versions below.
        </p>
        <div className={local.demo}>
          <AliveDemo />
        </div>
        <p>
          In the second version, the button moves when you press it, the wait
          has a name, the change is animated and you can undo it. Ask for those
          four things on every action that matters. Then ask about the moments
          people forget: when a list is empty, when something is loading and
          when it fails.
        </p>
        <p>
          Movement should explain what changed. I used this one for the small
          pictures that stand for each agent in Carbon, so you can tell what an
          agent is doing without reading.
        </p>
        <Prompt
          label="animation prompt"
          note="Working shapes morph, finished ones settle, and a failed one turns into an X and shakes."
        >
          Can you replace the subagents’ avatars with coded halftone shapes that
          have different animations for each state?
        </Prompt>
        <p>
          It’s also easy to overdo. One afternoon I asked for “a smooth
          animation” when a project opens in the sidebar. By the evening I was
          back.
        </p>
        <Prompt
          label="simpler animation prompt"
          note="Every row had been moving on its own. Now the whole group folds as one, in 200 milliseconds."
        >
          The opening / closing of projects in the sidebar is clunky, make a
          simpler animation.
        </Prompt>
        <p>
          Use your app every day while you build it. That’s how you find these.
        </p>
      </section>

      <section className={styles.prose} aria-labelledby="teach">
        <h2 id="teach">Teach your agents once</h2>
        <p>
          If you’ve corrected an agent twice for the same thing, write it down
          where every agent will find it. There are three places for that.
        </p>
        <h3 className={local.subheading}>Project rules</h3>
        <p>
          A file called <code>AGENTS.md</code> or <code>CLAUDE.md</code> in your
          project is read at the start of a conversation. Carbon’s covers how to
          write, what the design looks like and what counts as done. One line
          says to test the work for real: “run it, not just compile it.” Start
          with five lines and add one each time you repeat yourself.
        </p>
        <h3 className={local.subheading}>Skills</h3>
        <p>
          A skill is a folder of instructions an agent opens when a task calls
          for it, like a recipe. The one I use most for interface details is{" "}
          <Link href="/skills/great-ui">Great UI</Link>, which I put together
          from skills by Jakub Krehel and Emil Kowalski. When a screen is nearly
          there, I type “And now improve it using /great-ui”.
        </p>
        <div className={local.commands}>
          <Command
            label="Install Great UI"
            value="npx skills add matthieu-pm/great-ui"
          />
        </div>
        <p>
          Read a skill before you install it. You’re giving its author a say in
          what your agent does.
        </p>
        <h3 className={local.subheading}>MCP servers</h3>
        <p>
          MCP is a standard way to connect an agent to other tools. With the
          right server, it can read a Figma file, look up an issue in Linear or
          check your database. In Carbon you add one in Settings → MCP and every
          agent can use it. Connect what you need for the work in front of you,
          and give it read-only access when you can.
        </p>
      </section>

      <section className={styles.prose} aria-labelledby="technologies">
        <h2 id="technologies">The technologies you’ll meet</h2>
        <p>
          You don’t need to be able to build these. You need to know what each
          one is for, so you can follow the agent’s plan and question it.
        </p>
        <p>
          The <strong>front end</strong> is what people see. The{" "}
          <strong>back end</strong> is code that runs on a server, where people
          can’t read or change it. The <strong>database</strong> remembers
          things. An <strong>API</strong> is how one program asks another for
          something: your front end asks your back end, and your back end asks a
          payment service. An <strong>API key</strong> is the password for that.{" "}
          <strong>Hosting</strong> puts it all online.
        </p>
        <p>
          An MCP server and an API sound alike. Your app uses APIs while people
          are using it. Your agent uses MCP while it’s helping you build.
        </p>
      </section>

      <section className={styles.exercise} aria-labelledby="pick-stack">
        <div className={styles.exerciseHeading}>
          <h2 id="pick-stack">Work out what your app needs</h2>
          <p>
            Choose what your first version has to do. Each piece comes with a
            few good options and a prompt to get started. Fewer pieces means
            less to break.
          </p>
        </div>
        <StackMap />
      </section>

      <section className={styles.prose} aria-labelledby="ship">
        <h2 id="ship">Check it, then ship it</h2>
        <p>
          Ask your agent to save each finished change in Git, which keeps every
          version of your project. On GitHub, a change waiting to be accepted is
          called a pull request, or PR. That’s where I bring in the second
          agent.
        </p>
        <Prompt
          label="review prompt"
          note="A review like this found eight problems on the servers page. One could have wiped out what you’d just typed."
        >
          Review the PR, fix any issues you find, then merge into main when
          tests pass and checks are all green.
        </Prompt>
        <p>
          Leave out the merging part until you trust your checks, and open the
          app yourself first. Do the main job from start to finish, on your
          phone too. Type something silly in every field. An agent telling you
          it works is a good sign, but you’re the one who knows what it was
          supposed to do.
        </p>
        <p>
          Slow down for three things, because mistakes there hurt other people.
        </p>
        <ul className={local.steps}>
          <li>
            <strong>Keys and passwords.</strong> Keep them out of your code and
            out of the chat. Ask the agent where to put them and paste them
            there yourself.
          </li>
          <li>
            <strong>Other people’s data.</strong> Sign in as two different
            people and check that neither can see the other’s things.
          </li>
          <li>
            <strong>Money and deletion.</strong> Stay in test mode until you’ve
            tried every path. If real customers depend on it, ask an experienced
            engineer to look too.
          </li>
        </ul>
        <p>
          When that’s done, put it online and send it to one person. Watch them
          use it without helping. You’ll have your next prompt within a minute.
        </p>
      </section>

      <section className={styles.takeaway} aria-labelledby="start-today">
        <h2 id="start-today">Start with one small thing</h2>
        <p>
          Install one agent, copy the prompt you wrote above and ask for the
          demo page. Choose a version. Tell the agent what you don’t like about
          it. That’s how Carbon got made, one short prompt after another.
        </p>
      </section>
    </>
  )
}
