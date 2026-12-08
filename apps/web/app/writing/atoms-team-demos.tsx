"use client"

import {
  Cancel01Icon,
  File01Icon,
  Folder01Icon,
  GitPullRequestIcon,
  Tick02Icon,
  UserIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react"
import { AtomCanvas } from "./atoms-demos"
import { ATOM_COLORS, type AtomLook } from "./atoms-renderer/looks"
import type { AtomPresence } from "./atoms-renderer/molecule"
import frame from "./atoms-visuals.module.css"
import styles from "./atoms-team-demos.module.css"

type MemberId =
  | "helpie"
  | "buildie"
  | "reviewie"
  | "designie"
  | "filmie"
  | "researchie"
  | "buggie"
  | "gardenie"

type Member = { name: string; role: string; look: AtomLook; color: string }

const team: Record<MemberId, Member> = {
  helpie: {
    name: "Helpie",
    role: "Takes requests and routes them",
    look: "halo",
    color: ATOM_COLORS.violet,
  },
  buildie: {
    name: "Buildie",
    role: "Implements code in Carbon sessions",
    look: "tripod",
    color: ATOM_COLORS.orange,
  },
  reviewie: {
    name: "Reviewie",
    role: "Reviews pull requests",
    look: "carbon",
    color: ATOM_COLORS.blue,
  },
  designie: {
    name: "Designie",
    role: "Explores interface designs",
    look: "compass",
    color: ATOM_COLORS.pink,
  },
  filmie: {
    name: "Filmie",
    role: "Makes product videos",
    look: "spindle",
    color: ATOM_COLORS.red,
  },
  researchie: {
    name: "Researchie",
    role: "Looks things up",
    look: "octa",
    color: ATOM_COLORS.teal,
  },
  buggie: {
    name: "Buggie",
    role: "Reproduces bug reports",
    look: "zigzag",
    color: ATOM_COLORS.yellow,
  },
  gardenie: {
    name: "Gardenie",
    role: "Keeps the repository tidy",
    look: "elbow",
    color: ATOM_COLORS.green,
  },
}

function Avatar({
  id,
  size,
  state = "idle",
  from,
  replay = 0,
}: {
  id: MemberId
  size: number
  state?: AtomPresence
  from?: AtomPresence
  replay?: number
}) {
  const member = team[id]
  return (
    <AtomCanvas
      look={member.look}
      color={member.color}
      size={size}
      state={state}
      from={from}
      replay={replay}
    />
  )
}

export function AtomTeamRoster() {
  return (
    <ul className={`${frame.board} ${styles.team}`} aria-label="Example team">
      {(Object.keys(team) as MemberId[]).map((id) => (
        <li key={id}>
          <Avatar id={id} size={40} />
          <div>
            <strong>{team[id].name}</strong>
            <span>{team[id].role}</span>
          </div>
        </li>
      ))}
    </ul>
  )
}

type Message = { id: string; from: "you" | "atom" | "note"; text: ReactNode }

function Chat({
  atom,
  agent,
  messages,
  children,
}: {
  atom: MemberId
  agent?: string
  messages: Message[]
  children?: ReactNode
}) {
  const log = useRef<HTMLOListElement>(null)
  const { name } = team[atom]

  useLayoutEffect(() => {
    const node = log.current
    if (node) node.scrollTop = node.scrollHeight
  })

  return (
    <div className={styles.chat}>
      <header className={styles.chatHeader}>
        <Avatar id={atom} size={24} />
        <strong>{name}</strong>
        {agent && <span className={styles.detail}>{agent}</span>}
      </header>
      <ol
        ref={log}
        className={styles.messages}
        tabIndex={0}
        aria-label={`Chat with ${name}`}
      >
        {messages.map((message) =>
          message.from === "note" ? (
            <li key={message.id} className={styles.note}>
              {message.text}
            </li>
          ) : (
            <li key={message.id} data-from={message.from}>
              <span className={frame.visuallyHidden}>
                {message.from === "you" ? "You: " : `${name}: `}
              </span>
              {message.text}
            </li>
          )
        )}
        {children}
      </ol>
    </div>
  )
}

export function StepControls({
  step,
  count,
  onStep,
  children,
}: {
  step: number
  count: number
  onStep: (step: number) => void
  children: ReactNode
}) {
  const last = step === count - 1
  return (
    <div className={styles.controls}>
      <p className={styles.caption} aria-live="polite">
        <span className={styles.count}>
          {step + 1} of {count}
        </span>{" "}
        {children}
      </p>
      <div className={styles.buttons}>
        <button
          type="button"
          className={styles.button}
          aria-disabled={step === 0 || undefined}
          onClick={() => step > 0 && onStep(step - 1)}
        >
          Back
        </button>
        <button
          type="button"
          className={`${styles.button} ${styles.primary}`}
          onClick={() => onStep(last ? 0 : step + 1)}
        >
          {last ? "Start over" : "Next"}
        </button>
      </div>
    </div>
  )
}

/** Returns what an avatar needs to animate only when its state changes. */
function presenceChange(
  states: AtomPresence[],
  previous: AtomPresence[] | undefined,
  index: number,
  replay: number
) {
  const state = states[index] ?? "idle"
  const from = previous?.[index] ?? state
  return from === state ? { state } : { state, from, replay }
}

type FlowNode = "you" | "helpie" | "buildie" | "pr" | "reviewie"

const flowNodes: { id: FlowNode; label: string }[] = [
  { id: "you", label: "You" },
  { id: "helpie", label: "Helpie" },
  { id: "buildie", label: "Buildie" },
  { id: "pr", label: "PR #128" },
  { id: "reviewie", label: "Reviewie" },
]

type HandoffEvent = { id: string; who: string; text: string }

type HandoffStep = {
  caption: string
  holder: FlowNode
  status: [string, string, string, string, string]
  presence: [AtomPresence, AtomPresence, AtomPresence]
  handoffs: number
  chat: Message[]
  events: HandoffEvent[]
}

const handoffSteps: HandoffStep[] = [
  {
    caption: "You ask Helpie for a feature.",
    holder: "helpie",
    status: ["Asked", "Thinking", "Idle", "Not open", "Idle"],
    presence: ["thinking", "idle", "idle"],
    handoffs: 0,
    chat: [
      {
        id: "ask",
        from: "you",
        text: "Can customers export their invoices as CSV?",
      },
    ],
    events: [],
  },
  {
    caption: "Helpie asks a few questions before it hands anything on.",
    holder: "helpie",
    status: ["Answered", "Asking", "Idle", "Not open", "Idle"],
    presence: ["idle", "idle", "idle"],
    handoffs: 0,
    chat: [
      {
        id: "questions",
        from: "atom",
        text: "Happy to. Two questions first: all invoices, or only paid ones? And which date format?",
      },
      { id: "answers", from: "you", text: "Paid ones only, with ISO dates." },
    ],
    events: [],
  },
  {
    caption: "Helpie hands the request to Buildie. That is its one handoff.",
    holder: "buildie",
    status: ["Free", "Handed on", "Planning", "Not open", "Idle"],
    presence: ["waiting", "thinking", "idle"],
    handoffs: 1,
    chat: [
      {
        id: "handed",
        from: "atom",
        text: "I’ve handed this to Buildie with your answers. I’ll tell you when it’s merged.",
      },
    ],
    events: [
      {
        id: "handoff",
        who: "Helpie → Buildie",
        text: "Request handed on: paid invoices only, ISO dates",
      },
    ],
  },
  {
    caption:
      "Buildie starts a task in its own worktree. The task opens a pull request.",
    holder: "pr",
    status: ["Free", "Waiting", "Working", "Open", "Idle"],
    presence: ["waiting", "working", "idle"],
    handoffs: 1,
    chat: [],
    events: [
      {
        id: "task",
        who: "Buildie",
        text: "Started task “Export paid invoices as CSV” in worktree csv-export",
      },
      { id: "opened", who: "Task", text: "Opened PR #128" },
    ],
  },
  {
    caption:
      "Reviewie reviews the pull request and sends two fixes to Buildie.",
    holder: "reviewie",
    status: ["Free", "Waiting", "Waiting", "In review", "Reviewing"],
    presence: ["waiting", "waiting", "working"],
    handoffs: 1,
    chat: [],
    events: [
      {
        id: "fixes",
        who: "Reviewie → Buildie",
        text: "2 fixes: amounts lose their cents when rounded, and the file has no currency column",
      },
    ],
  },
  {
    caption: "Buildie applies the fixes and verifies the change again.",
    holder: "buildie",
    status: ["Free", "Waiting", "Fixing", "Updated", "Waiting"],
    presence: ["waiting", "working", "waiting"],
    handoffs: 1,
    chat: [],
    events: [
      {
        id: "verified",
        who: "Buildie",
        text: "Pushed both fixes. Tests pass, 48 of 48",
      },
    ],
  },
  {
    caption:
      "Reviewie approves, the pull request merges, and Helpie tells you in the same chat.",
    holder: "you",
    status: ["Notified", "Done", "Done", "Merged", "Approved"],
    presence: ["done", "done", "done"],
    handoffs: 1,
    chat: [
      {
        id: "merged",
        from: "atom",
        text: "CSV export is merged in PR #128. It covers paid invoices, uses ISO dates, and keeps the cents.",
      },
    ],
    events: [
      { id: "approved", who: "Reviewie", text: "Approved PR #128" },
      { id: "merge", who: "PR #128", text: "Merged into main" },
    ],
  },
]

export function AtomHandoffDemo() {
  const [step, setStep] = useState(0)
  const current = handoffSteps[step] ?? handoffSteps[0]!
  const previous = handoffSteps[step - 1]
  const seen = handoffSteps.slice(0, step + 1)
  const holder = flowNodes.findIndex((node) => node.id === current.holder)
  const events = seen.flatMap((entry) => entry.events)
  const log = useRef<HTMLOListElement>(null)

  useLayoutEffect(() => {
    const node = log.current
    if (node) node.scrollTop = node.scrollHeight
  }, [step])

  return (
    <div
      className={`${frame.board} ${styles.stepBoard}`}
      role="group"
      aria-label="Example handoff between Atoms"
    >
      <div className={styles.flowWrap}>
        <ol className={styles.flow} aria-label="Who holds the request">
          {flowNodes.map((node, index) => {
            const active = index === holder
            const atomIndex = ["helpie", "buildie", "reviewie"].indexOf(node.id)
            return (
              <li
                key={node.id}
                data-active={active || undefined}
                aria-current={active ? "step" : undefined}
              >
                <span className={styles.node}>
                  {atomIndex >= 0 ? (
                    <Avatar
                      id={node.id as MemberId}
                      size={34}
                      {...presenceChange(
                        current.presence,
                        previous?.presence,
                        atomIndex,
                        step
                      )}
                    />
                  ) : (
                    <HugeiconsIcon
                      icon={node.id === "you" ? UserIcon : GitPullRequestIcon}
                      size={20}
                      aria-hidden="true"
                    />
                  )}
                </span>
                <strong>{node.label}</strong>
                <span className={styles.detail}>{current.status[index]}</span>
              </li>
            )
          })}
        </ol>
        <span
          className={styles.token}
          style={{ "--slot": holder } as CSSProperties}
          aria-hidden="true"
        />
        <p className={styles.handoffCount}>
          Handoffs used: <strong>{current.handoffs} of 1</strong>
        </p>
      </div>

      <div className={styles.panes}>
        <section className={styles.pane} aria-label="What you see">
          <h3 className={styles.paneTitle}>What you see</h3>
          <Chat atom="helpie" messages={seen.flatMap((entry) => entry.chat)} />
        </section>
        <section className={styles.pane} aria-label="Behind the chat">
          <h3 className={styles.paneTitle}>Behind the chat</h3>
          <ol
            ref={log}
            className={styles.events}
            tabIndex={0}
            aria-label="Events behind the chat"
          >
            {events.length === 0 && (
              <li className={styles.empty}>Nothing has been handed on yet.</li>
            )}
            {events.map((event) => (
              <li key={event.id}>
                <strong>{event.who}</strong>
                <span>{event.text}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <StepControls step={step} count={handoffSteps.length} onStep={setStep}>
        {current.caption}
      </StepControls>
    </div>
  )
}

type Decision = "allowed" | "denied"

const rosterRows: { id: MemberId; status: string }[] = [
  { id: "helpie", status: "Waiting on Buildie" },
  { id: "buildie", status: "" },
  { id: "reviewie", status: "Idle" },
]

export function AtomApprovalDemo() {
  const [decision, setDecision] = useState<Decision | null>(null)
  const [replay, setReplay] = useState(0)
  const reset = useRef<HTMLButtonElement>(null)
  const allow = useRef<HTMLButtonElement>(null)
  const interacted = useRef(false)

  useEffect(() => {
    if (!interacted.current) return
    if (decision) reset.current?.focus()
    else allow.current?.focus()
  }, [decision])

  const decide = (next: Decision | null) => {
    interacted.current = true
    setDecision(next)
    setReplay((count) => count + 1)
  }

  const buildieState: AtomPresence = decision ? "working" : "blocked"
  const messages: Message[] = [
    {
      id: "start",
      from: "atom",
      text: "Helpie handed me the CSV export. I’ve started a task for it.",
    },
  ]

  return (
    <div
      className={`${frame.board} ${styles.approvalBoard}`}
      role="group"
      aria-label="Example approval in an Atom chat"
    >
      <ul className={styles.sideRoster} aria-label="Atoms">
        {rosterRows.map((row) => (
          <li key={row.id} data-current={row.id === "buildie" || undefined}>
            {row.id === "buildie" ? (
              <Avatar
                id="buildie"
                size={30}
                state={buildieState}
                from={decision ? "blocked" : "working"}
                replay={replay}
              />
            ) : (
              <Avatar
                id={row.id}
                size={30}
                state={row.id === "helpie" ? "waiting" : "idle"}
              />
            )}
            <div>
              <strong>{team[row.id].name}</strong>
              <span
                data-blocked={(row.id === "buildie" && !decision) || undefined}
              >
                {row.id === "buildie"
                  ? decision
                    ? "Working"
                    : "Blocked: needs approval"
                  : row.status}
              </span>
            </div>
          </li>
        ))}
      </ul>

      <Chat atom="buildie" messages={messages}>
        <li className={styles.cardItem}>
          {decision ? (
            <p className={styles.resolved} data-decision={decision}>
              <HugeiconsIcon
                icon={decision === "allowed" ? Tick02Icon : Cancel01Icon}
                size={15}
                aria-hidden="true"
              />
              {decision === "allowed" ? "Allowed" : "Denied"}:{" "}
              <code>bun add csv-stringify</code>
            </p>
          ) : (
            <div className={styles.approval}>
              <p className={styles.detail}>
                From <strong>Export paid invoices as CSV</strong>
              </p>
              <p className={styles.approvalTitle}>Install a new dependency?</p>
              <code className={styles.command}>bun add csv-stringify</code>
              <div className={styles.approvalActions}>
                <button
                  type="button"
                  className={styles.button}
                  onClick={() => decide("denied")}
                >
                  Deny
                </button>
                <button
                  ref={allow}
                  type="button"
                  className={`${styles.button} ${styles.primary}`}
                  onClick={() => decide("allowed")}
                >
                  Allow
                </button>
              </div>
            </div>
          )}
        </li>
        {decision && (
          <li key={decision} data-from="atom">
            <span className={frame.visuallyHidden}>Buildie: </span>
            {decision === "allowed"
              ? "Installed. Back to the export."
              : "Okay. I’ll write the CSV encoding without a new package."}
          </li>
        )}
      </Chat>

      <div className={styles.approvalFooter}>
        <span role="status">
          {decision
            ? `You ${decision === "allowed" ? "allowed" : "denied"} the request in this demo. The task carries on.`
            : "Buildie’s task is waiting for your answer."}
        </span>
        {decision && (
          <button
            ref={reset}
            type="button"
            className={styles.button}
            onClick={() => decide(null)}
          >
            Start over
          </button>
        )}
      </div>
    </div>
  )
}

type FileMark = "new" | "updated" | "read" | "deleted"
type NoteFile = {
  path: string
  lines: string[]
  mark?: FileMark
  highlight?: number[]
}
type NotebookStep = {
  caption: string
  agent: string
  chat: Message[]
  files: NoteFile[]
  open: string
}

const markLabels = {
  new: "New",
  updated: "Updated",
  read: "Read",
  deleted: "Deleted",
} satisfies Record<FileMark, string>

const briefLines = [
  "# Reviewie",
  "Reviews pull requests for the checkout app.",
  "## Standing rules",
  "- Never merge. Leave merging to the user.",
]
const reproduceRule = "- Always reproduce a finding before reporting it."

const flakyNote = "memory/2026-11-18-checkout-test-flaky.md"
const olderNotes: NoteFile[] = [
  {
    path: "memory/2026-10-02-release-freeze.md",
    lines: ["No releases on the last Friday of the month."],
  },
  {
    path: "memory/2026-11-03-staging-url.md",
    lines: ["Staging runs at staging.checkout.example."],
  },
]
const memoryBrief: NoteFile = {
  path: "AGENTS.md",
  lines: [...briefLines, reproduceRule],
}

const notebookScenes = {
  rules: [
    {
      caption:
        "A new Atom starts with a name. Its first job is to learn its role.",
      agent: "Claude Code",
      open: "AGENTS.md",
      chat: [
        {
          id: "hello",
          from: "atom",
          text: "Hi, I’m Reviewie. I don’t have a role yet. What should I take care of?",
        },
      ],
      files: [
        {
          path: "AGENTS.md",
          lines: [
            "# Reviewie",
            "Role: not set yet",
            "## Standing rules",
            "None yet.",
          ],
          mark: "new",
        },
      ],
    },
    {
      caption: "The first answer becomes its one-line role and a first rule.",
      agent: "Claude Code",
      open: "AGENTS.md",
      chat: [
        {
          id: "role",
          from: "you",
          text: "Review pull requests for the checkout app. Never merge, leave that to me.",
        },
        {
          id: "role-ok",
          from: "atom",
          text: "Got it. I’ve written that down as my role and a standing rule.",
        },
      ],
      files: [
        {
          path: "AGENTS.md",
          lines: briefLines,
          mark: "updated",
          highlight: [1, 3],
        },
      ],
    },
    {
      caption: "An “always…” instruction is added as a standing rule.",
      agent: "Claude Code",
      open: "AGENTS.md",
      chat: [
        {
          id: "rule",
          from: "you",
          text: "Always reproduce a finding before you report it.",
        },
        { id: "rule-ok", from: "atom", text: "Added as a standing rule." },
      ],
      files: [
        {
          path: "AGENTS.md",
          lines: [...briefLines, reproduceRule],
          mark: "updated",
          highlight: [4],
        },
      ],
    },
    {
      caption:
        "The rules still apply after a reset and a switch to another agent.",
      agent: "Codex",
      open: "AGENTS.md",
      chat: [
        {
          id: "reset",
          from: "note",
          text: "Conversation reset · now on Codex",
        },
        { id: "pr57", from: "you", text: "Take a look at PR #57." },
        {
          id: "pr57-ok",
          from: "atom",
          text: "Two findings in PR #57, and I reproduced both. The merge is yours.",
        },
      ],
      files: [
        {
          path: "AGENTS.md",
          lines: [...briefLines, reproduceRule],
          mark: "read",
        },
      ],
    },
  ],
  memory: [
    {
      caption: "A new fact gets its own dated file in memory/.",
      agent: "Claude Code",
      open: flakyNote,
      chat: [
        {
          id: "flaky",
          from: "you",
          text: "Heads up: the checkout end-to-end test is flaky. One retry usually passes.",
        },
        {
          id: "flaky-ok",
          from: "atom",
          text: "Noted. I saved that to memory.",
        },
      ],
      files: [
        memoryBrief,
        ...olderNotes,
        {
          path: flakyNote,
          lines: [
            "The checkout end-to-end test is flaky.",
            "One retry usually passes.",
          ],
          mark: "new",
          highlight: [0, 1],
        },
      ],
    },
    {
      caption: "A detail about the same fact updates that file. No duplicate.",
      agent: "Claude Code",
      open: flakyNote,
      chat: [
        {
          id: "payment",
          from: "you",
          text: "It’s the payment step that times out.",
        },
        {
          id: "payment-ok",
          from: "atom",
          text: "I added that to the same note.",
        },
      ],
      files: [
        memoryBrief,
        ...olderNotes,
        {
          path: flakyNote,
          lines: [
            "The checkout end-to-end test is flaky.",
            "It times out at the payment step.",
            "One retry usually passes.",
          ],
          mark: "updated",
          highlight: [1],
        },
      ],
    },
    {
      caption:
        "Weeks later, after compaction, the note is read because it applies. The others stay closed.",
      agent: "Claude Code",
      open: flakyNote,
      chat: [
        {
          id: "compacted",
          from: "note",
          text: "Two weeks later · earlier messages compacted",
        },
        { id: "pr61", from: "you", text: "Take a look at PR #61." },
        {
          id: "pr61-ok",
          from: "atom",
          text: "The checkout test timed out at the payment step. That’s a known flake, so I retried once and it passed. No other findings.",
        },
      ],
      files: [
        memoryBrief,
        ...olderNotes,
        {
          path: flakyNote,
          lines: [
            "The checkout end-to-end test is flaky.",
            "It times out at the payment step.",
            "One retry usually passes.",
          ],
          mark: "read",
        },
      ],
    },
    {
      caption: "When a fact is no longer true, the Atom deletes it.",
      agent: "Claude Code",
      open: flakyNote,
      chat: [
        { id: "fixed", from: "you", text: "That flake was fixed yesterday." },
        {
          id: "fixed-ok",
          from: "atom",
          text: "Thanks. I deleted the note, so I won’t retry that test anymore.",
        },
      ],
      files: [
        memoryBrief,
        ...olderNotes,
        {
          path: flakyNote,
          lines: [
            "The checkout end-to-end test is flaky.",
            "It times out at the payment step.",
            "One retry usually passes.",
          ],
          mark: "deleted",
        },
      ],
    },
  ],
} satisfies Record<string, NotebookStep[]>

function fileName(path: string) {
  return path.split("/").pop() ?? path
}

export function AtomNotebookDemo({
  scene,
}: {
  scene: keyof typeof notebookScenes
}) {
  const steps: NotebookStep[] = notebookScenes[scene]
  const [step, setStep] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const current = steps[step] ?? steps[0]!
  const openPath = picked ?? current.open
  const open =
    current.files.find((file) => file.path === openPath) ?? current.files[0]!
  const rootFiles = current.files.filter((file) => !file.path.includes("/"))
  const memoryFiles = current.files.filter((file) => file.path.includes("/"))

  const fileRow = (file: NoteFile) => (
    <li key={file.path}>
      <button
        type="button"
        className={styles.fileRow}
        aria-pressed={file.path === open.path}
        data-mark={file.mark}
        onClick={() => setPicked(file.path)}
      >
        <HugeiconsIcon icon={File01Icon} size={14} aria-hidden="true" />
        <span className={styles.fileName}>{fileName(file.path)}</span>
        {file.mark && (
          <span className={styles.badge} data-mark={file.mark}>
            {markLabels[file.mark]}
          </span>
        )}
      </button>
    </li>
  )

  return (
    <div
      className={`${frame.board} ${styles.stepBoard}`}
      role="group"
      aria-label={
        scene === "rules"
          ? "Example of standing rules in AGENTS.md"
          : "Example of facts saved to memory"
      }
    >
      <div className={styles.notebook}>
        <Chat
          atom="reviewie"
          agent={current.agent}
          messages={steps.slice(0, step + 1).flatMap((entry) => entry.chat)}
        />
        <section className={styles.files} aria-label="Reviewie’s folder">
          <h3 className={styles.paneTitle}>Reviewie’s folder</h3>
          <ul className={styles.tree}>
            {rootFiles.map(fileRow)}
            <li>
              <span className={styles.folder}>
                <HugeiconsIcon
                  icon={Folder01Icon}
                  size={14}
                  aria-hidden="true"
                />
                memory/
              </span>
              <ul className={styles.tree}>
                {memoryFiles.length === 0 && (
                  <li className={styles.empty}>Empty</li>
                )}
                {memoryFiles.map(fileRow)}
              </ul>
            </li>
          </ul>
          <figure
            className={styles.preview}
            data-mark={open.mark}
            aria-label={`Contents of ${open.path}`}
          >
            <figcaption>
              <span className={styles.fileName}>{open.path}</span>
              {open.mark === "deleted" && <span>Deleted</span>}
            </figcaption>
            <pre>
              {open.lines.map((line, index) => (
                <span
                  key={`${step}-${index}`}
                  data-highlight={open.highlight?.includes(index) || undefined}
                >
                  {line}
                  {"\n"}
                </span>
              ))}
            </pre>
          </figure>
        </section>
      </div>

      <StepControls
        step={step}
        count={steps.length}
        onStep={(next) => {
          setPicked(null)
          setStep(next)
        }}
      >
        {current.caption}
      </StepControls>
    </div>
  )
}
