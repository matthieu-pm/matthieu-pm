import { useState, useSyncExternalStore } from "react"
import { createPortal } from "react-dom"
import { createRoot } from "react-dom/client"

import Chat from "@/components/Chat"
import ChatInput from "@/components/ChatInput"
import AppShell from "@/components/layout/AppShell"
import Rail from "@/components/layout/Rail"
import { PanelToggle } from "@/components/RightPanel"
import { SidebarToggle } from "@/components/Sidebar"
import AtomPanel from "@/components/atoms/AtomPanel"
import AtomTabs from "@/components/atoms/AtomTabs"
import AtomsPage from "@/components/atoms/AtomsPage"
import AtomAvatar from "@/components/atoms/AtomAvatar"
import TerminalPane from "@/components/terminal/TerminalPane"
import { TooltipProvider } from "@/components/ui/tooltip"
import { setMode, setTheme } from "@/hooks/useTheme"
import {
  activeAtomTab,
  activateAtomTab,
  closeAtomTab,
  EMPTY_ATOM_TABS,
  openAtomTab,
  openTaskTab,
} from "@/lib/atomTabs"

import "@/App.css"

const noop = () => {}
const home = "/demo/atoms"
const agents = ["claude_code", "codex"]
const time = "2026-12-07T10:41:00Z"
const reviewTask = {
  sessionId: "review-task",
  title: "Review PR #42",
  status: "in_progress",
  branch: "worktree-blue-fern",
  cwd: "/demo/website",
  projectPath: "/demo/website",
}
const initialAtoms = [
  {
    id: "reviewie",
    sessionId: "atom-reviewie",
    name: "Reviewie",
    role: "Reviews pull requests and reproduces findings.",
    look: "carbon-blue",
    harness: "claude_code",
    folder: `${home}/reviewie`,
    created: time,
    routines: [
      {
        id: "review-check",
        name: "Check for new revisions",
        enabled: true,
        nextRun: "2026-12-07T11:00:00Z",
        check: "gh pr view 42 --json headRefOid --jq .headRefOid",
        prompt: "Review the latest revision and reproduce any findings.",
        schedule: {
          frequency: "interval",
          time: "09:00:00",
          timezone: "Europe/Paris",
          every: 30,
          date: null,
          weekday: null,
        },
        last: { at: time, outcome: "unchanged", detail: null },
      },
    ],
  },
  {
    id: "triage",
    sessionId: "atom-triage",
    name: "Triage",
    role: "Sorts incoming issues.",
    look: "tripod",
    harness: "claude_code",
    folder: `${home}/triage`,
    created: time,
    routines: [],
  },
  {
    id: "briefing",
    sessionId: "atom-briefing",
    name: "Briefing",
    role: "Summarizes project updates.",
    look: "halo",
    harness: "codex",
    folder: `${home}/briefing`,
    created: time,
    routines: [],
  },
]

const reviewAsk = {
  sessionId: reviewTask.sessionId,
  title: reviewTask.title,
  ask: {
    type: "questions_asked",
    requestId: "review-question",
    toolUseId: "ask",
    questions: [
      {
        question:
          "Which behavior should the reviewer verify for expired checkout links?",
        header: "Checkout links",
        multiSelect: false,
        freeText: false,
        options: [
          { label: "Open a fresh checkout", description: null, preview: null },
          { label: "Show an expiry notice", description: null, preview: null },
        ],
      },
    ],
  },
}

Object.assign(window, {
  __TAURI_EVENT_PLUGIN_INTERNALS__: { unregisterListener: noop },
  __TAURI_INTERNALS__: {
    transformCallback: () => 1,
    invoke: async (outer, args) => {
      const command = outer === "server_invoke" ? args?.cmd : outer
      if (command?.startsWith("plugin:event|")) return 1
      if (command === "agent_availability" || command === "atom_memory")
        return []
      return null
    },
  },
})

if (window.parent !== window) {
  const parentRoot = window.parent.document.documentElement
  const font = getComputedStyle(parentRoot)
    .getPropertyValue("--font-sans")
    .trim()
  if (font) {
    for (const face of window.parent.document.fonts) document.fonts.add(face)
    document.documentElement.style.setProperty("--app-font", font)
  }
  const syncTheme = () =>
    setMode(parentRoot.classList.contains("dark") ? "dark" : "light")
  setTheme("default")
  syncTheme()
  new MutationObserver(syncTheme).observe(parentRoot, {
    attributeFilter: ["class"],
  })
}

function event(atom, sequence, payload) {
  return {
    id: `${atom.sessionId}-${sequence}`,
    sessionId: atom.sessionId,
    seq: sequence,
    ts: time,
    turnId: null,
    subagent: null,
    harness: atom.harness,
    payload,
  }
}

function prompt(text) {
  return {
    type: "user_message",
    text,
    images: [],
    issues: [],
    mcpServers: [],
    queued: false,
  }
}

const say = (text) => ({ type: "assistant_text", text })
const subscribeToWidth = (onChange) => {
  window.addEventListener("resize", onChange)
  return () => window.removeEventListener("resize", onChange)
}
const narrowWidth = () => window.innerWidth < 610

function Workspace() {
  const narrow = useSyncExternalStore(subscribeToWidth, narrowWidth)
  const [atoms, setAtoms] = useState(initialAtoms)
  const [tabs, setTabs] = useState(() =>
    openAtomTab(EMPTY_ATOM_TABS, "reviewie")
  )
  const [sidebar, setSidebar] = useState(null)
  const [detailsOpen, setDetails] = useState(false)
  const [rail, setRail] = useState(null)
  const [panelHost, setPanelHost] = useState(null)
  const [favorites, setFavorites] = useState([])
  const [answered, setAnswered] = useState(false)
  const [messages, setMessages] = useState({})
  const active = activeAtomTab(tabs)
  const showTask = active?.kind === "task"
  const selected = active?.kind === "atom" ? active.atomId : "reviewie"
  const sidebarOpen = sidebar ?? !narrow
  const atom = atoms.find((item) => item.id === selected)
  const tasks = ({ id }) =>
    id === "reviewie"
      ? [{ item: reviewTask, waiting: !answered, running: false, pr: "open" }]
      : []
  const select = (id) => {
    setTabs((previous) => openAtomTab(previous, id))
    if (narrow) setSidebar(false)
  }
  const openTask = () => {
    setTabs((previous) => openTaskTab(previous, reviewTask.sessionId))
    if (narrow) setDetails(false)
  }
  const toggleSidebar = () => {
    setSidebar(!sidebarOpen)
    if (narrow && !sidebarOpen) setDetails(false)
  }
  const toggleDetails = () => {
    setDetails(!detailsOpen)
    if (narrow && !detailsOpen) setSidebar(false)
  }
  const favorite = (id) =>
    setFavorites((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    )
  const act = async (command, args) => {
    if (command === "atom_create") {
      const id = crypto.randomUUID()
      setAtoms((previous) => [
        ...previous,
        {
          id,
          sessionId: `atom-${id}`,
          name: args.name,
          role: "",
          look: args.look,
          harness: args.harness,
          folder: `${home}/${id}`,
          created: time,
          routines: [],
        },
      ])
      return id
    }
    const change = {
      atom_set_look: { look: args.look },
      atom_rename: { name: args.name },
    }[command]
    if (change)
      setAtoms((previous) =>
        previous.map((item) =>
          item.id === args.id ? { ...item, ...change } : item
        )
      )
    if (command === "atom_enable_routine") {
      setAtoms((previous) =>
        previous.map((item) => ({
          ...item,
          routines: item.routines.map((routine) =>
            routine.id === args.id
              ? { ...routine, enabled: args.enabled }
              : routine
          ),
        }))
      )
    }
    return null
  }
  const chat = (current) => {
    const isReview = current.id === "reviewie"
    const log = isReview
      ? [
          prompt(
            "Take another look at PR #42. Check the latest revision and reproduce any findings."
          ),
          say(
            "I opened a separate review task for the new revision. It traced the checkout change and has a question before moving on."
          ),
          ...(answered ? [say("The review task has your answer.")] : []),
        ]
      : [say(`What would you like me to work on?`)]
    const taskLog = [
      prompt("Review PR #42. Verify the behavior for expired checkout links."),
      say(
        "The change reaches the checkout expiry branch. Which behavior should I verify?"
      ),
    ]
    const currentMessages = showTask
      ? taskLog
      : [...log, ...(messages[current.id] ?? [])]
    const sessionId = showTask ? reviewTask.sessionId : current.sessionId
    return (
      <Chat
        session={{
          sessionId,
          harness: current.harness,
          cwd: showTask ? reviewTask.cwd : current.folder,
          title: showTask ? reviewTask.title : current.name,
          status: "idle",
          olderBefore: null,
          events: currentMessages.map((payload, i) =>
            event({ ...current, sessionId }, i + 1, payload)
          ),
        }}
        busy={false}
        view={showTask ? "work" : "messages"}
        rail={false}
        crowded={detailsOpen}
        childAsks={isReview && !answered ? [reviewAsk] : []}
        onOpenSubagent={noop}
        onOpenSubagentPanel={noop}
        onOpenSession={openTask}
        onOpenPlan={noop}
        onRespondPermission={noop}
        onAnswerQuestions={() => setAnswered(true)}
      />
    )
  }
  const composer = (current) => (
    <ChatInput
      compactToolbar
      sessionId={current.sessionId}
      cwd={current.folder}
      placeholder={`Message ${current.name}…`}
      busy={false}
      onSend={(text) =>
        setMessages((previous) => ({
          ...previous,
          [current.id]: [...(previous[current.id] ?? []), prompt(text)],
        }))
      }
      onStop={noop}
    />
  )

  return (
    <TooltipProvider>
      <AppShell
        rail={
          <Rail
            place="atoms"
            spaces
            onHome={noop}
            onAtoms={() => select("reviewie")}
            onSpaces={noop}
            onDesign={noop}
            onIssues={noop}
            atomsNeedYou={!answered}
            atomsPresence={answered ? "idle" : "blocked"}
            footer={null}
          />
        }
        sidebar={null}
        sidebarMode={sidebarOpen ? "docked" : "hidden"}
        header={
          <div className="flex">
            <div className="flex h-(--titlebar-h) min-w-0 flex-1 items-center gap-2 pr-3 pl-14">
              <SidebarToggle onToggle={toggleSidebar} expanded={sidebarOpen} />
              <AtomTabs
                state={tabs}
                atoms={atoms}
                items={[reviewTask]}
                presence={(item) =>
                  item.id === "reviewie" && !answered ? "blocked" : "idle"
                }
                running={() => false}
                visible
                onPick={(tab) =>
                  setTabs((previous) => activateAtomTab(previous, tab.id))
                }
                onClose={(tab) =>
                  setTabs((previous) => {
                    const next = closeAtomTab(previous, tab.id)
                    return next.tabs.length
                      ? next
                      : openAtomTab(next, "reviewie")
                  })
                }
              />
              <PanelToggle
                onToggle={toggleDetails}
                expanded={detailsOpen}
                label={detailsOpen ? "Hide Atom details" : "Show Atom details"}
              />
            </div>
            {detailsOpen && (
              <div
                ref={setRail}
                className="relative mr-2 flex shrink-0 items-center"
              />
            )}
          </div>
        }
        terminal={
          atom && (
            <>
              <TerminalPane
                sessionId={atom.sessionId}
                rail={rail}
                contentHost={setPanelHost}
                sideOpen={detailsOpen}
                terminals={false}
                views={[]}
                fullHost={null}
                fullTabs={[]}
                hide={() => setDetails(false)}
                lead={{
                  label: "Atom",
                  icon: (
                    <AtomAvatar look={atom.look} presence="idle" size={14} />
                  ),
                  active: true,
                  pick: () => setDetails(true),
                }}
              />
              {panelHost &&
                createPortal(
                  <AtomPanel
                    atom={atom}
                    tasks={tasks(atom)}
                    open={detailsOpen}
                    agents={agents}
                    presence={
                      atom.id === "reviewie" && !answered ? "blocked" : "idle"
                    }
                    favorite={favorites.includes(atom.id)}
                    onToggleFavorite={() => favorite(atom.id)}
                    act={act}
                    onOpenSession={openTask}
                  />,
                  panelHost
                )}
            </>
          )
        }
        footer={null}
        pageOpen
        page={
          <AtomsPage
            detailsOpen={detailsOpen}
            onToggleDetails={toggleDetails}
            favorites={favorites}
            onToggleFavorite={favorite}
            sidebarCollapsed={!sidebarOpen}
            inventory={{ root: home, atoms }}
            error=""
            act={act}
            harness="claude_code"
            agents={agents}
            selectedId={selected}
            onSelect={select}
            tasks={tasks}
            status={() => "idle"}
            thinking={() => false}
            asking={new Set()}
            uncovered={new Set()}
            chat={chat}
            composer={composer}
            onOpenSession={openTask}
          />
        }
      >
        {null}
      </AppShell>
    </TooltipProvider>
  )
}

createRoot(document.getElementById("root")).render(<Workspace />)
