import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import { createRoot } from "react-dom/client"

import Chat from "@/components/Chat"
import { CanvasComposer } from "@/components/canvases/CanvasComposer"
import { newLayer } from "@/components/canvases/document"
import { CanvasEditor } from "@/components/canvases/sdk/CanvasEditor"
import { openCanvasDocument } from "@/components/canvases/useCanvasDocument"
import { normalizePath } from "@/components/canvases/vectorPath"
import AppShell from "@/components/layout/AppShell"
import Rail from "@/components/layout/Rail"
import { PanelToggle } from "@/components/RightPanel"
import { SidebarToggle } from "@/components/Sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"
import { setMode, setTheme } from "@/hooks/useTheme"
import {
  CanvasCommentTarget,
  CanvasComposerSlot,
  canvasDraftKey,
  useCanvasChat,
} from "@/lib/canvasChat"
import { canvasKey } from "@/lib/canvasFile"

import "@/App.css"

const noop = () => {}
const sleep = (ms) => new Promise((done) => setTimeout(done, ms))
const time = "2026-12-08T09:30:00Z"
const file = { project: "/demo/juniper", folder: "", name: "Juniper app" }
const agentSession = "design-agent"
const page = "page-screens"

// A fictional plant-care app. Fills and type colors bind to the canvas tokens.
const tokens = [
  { id: "paper", kind: "Color", name: "paper", value: "#f7f5ef" },
  { id: "ink", kind: "Color", name: "ink", value: "#1d2a22" },
  { id: "leaf", kind: "Color", name: "leaf", value: "#2f7d4f" },
  { id: "muted", kind: "Color", name: "muted", value: "#66706a" },
  { id: "mist", kind: "Color", name: "mist", value: "#e3eee5" },
  { id: "card", kind: "Radius", name: "card", value: "18px" },
]

function layer(kind, parent, x, y, { name, text, look, fill, onPage = page }) {
  const item = newLayer(kind, onPage, parent?.id ?? null, x, y)
  item.name = name
  if (text !== undefined) item.text = text
  if (kind === "Text") item.style.width = "max-content"
  if (look) item.style = { ...item.style, ...look }
  if (fill) item.effects[0].fields.color = fill
  return item
}

function vector(parent, x, y, name, d, width, height, fill) {
  const item = layer("Vector", parent, x, y, {
    name,
    look: { width: width + "px", height: height + "px" },
    fill,
  })
  item.path = { d: normalizePath(d), width, height, fillRule: "nonzero" }
  item.effects[1].enabled = false
  return item
}

const today = layer("Frame", null, 0, 0, {
  name: "Today",
  look: { width: "390px", height: "720px", borderRadius: "28px" },
  fill: "@paper",
})
const plant = layer("Frame", null, 450, 0, {
  name: "Plant",
  look: { width: "390px", height: "720px", borderRadius: "28px" },
  fill: "@ink",
})
const heroLabel = layer("Text", today, 44, 172, {
  name: "Hero label",
  text: "Monstera\nLiving room",
  look: { fontSize: "22px", fontWeight: "600", lineHeight: "1.3" },
  fill: "#ffffff",
})
heroLabel.runs = [
  { start: 9, end: 20, style: { fontSize: "15px", fontWeight: "400" } },
]

function row(y, name, label) {
  const box = layer("Rectangle", today, 24, y, {
    name,
    look: { width: "342px", height: "60px", borderRadius: "14px" },
    fill: "#ffffff",
  })
  const words = layer("Text", today, 44, y + 19, {
    name: name + " label",
    text: label,
    fill: "@ink",
  })
  return [box, words]
}

const buttonFrame = (onPage, x, y, name, label, fill, ink) => {
  const frame = layer("Frame", null, x, y, {
    name,
    onPage,
    look: {
      width: "fit-content",
      height: "fit-content",
      display: "flex",
      flexDirection: "row",
      alignItems: "center",
      padding: "10px 18px",
      borderRadius: "999px",
    },
    fill,
  })
  const words = layer("Text", frame, 0, 0, {
    name: name + " label",
    onPage,
    text: label,
    look: { fontSize: "15px", fontWeight: "600" },
    fill: ink,
  })
  return [frame, words]
}

const canvas = {
  version: 1,
  pages: [
    {
      id: page,
      name: "Screens",
      background: "#e6e4dd",
      comments: [
        {
          id: "next-watering",
          x: 330,
          y: 400,
          author: "Maya",
          timestamp: time,
          text: "Could Today show the next watering here?",
          status: "open",
        },
      ],
    },
    { id: "page-parts", name: "Components", background: "#e6e4dd" },
  ],
  elements: [
    today,
    layer("Text", today, 24, 64, {
      name: "Greeting",
      text: "Good morning, Sam",
      look: { fontSize: "28px", fontWeight: "600" },
      fill: "@ink",
    }),
    layer("Text", today, 24, 106, {
      name: "Summary",
      text: "Two plants need water today.",
      fill: "@muted",
    }),
    layer("Rectangle", today, 24, 148, {
      name: "Hero",
      look: { width: "342px", height: "196px", borderRadius: "22px" },
      fill: "@leaf",
    }),
    heroLabel,
    ...row(488, "Fern", "Fern · every 4 days"),
    ...row(560, "Pothos", "Pothos · every 7 days"),
    plant,
    layer("Text", plant, 24, 60, {
      name: "Back",
      text: "← Today",
      fill: "#c9d3cc",
    }),
    layer("Rectangle", plant, 24, 104, {
      name: "Photo",
      look: { width: "342px", height: "260px", borderRadius: "22px" },
      fill: "#3d8a5c",
    }),
    layer("Text", plant, 24, 392, {
      name: "Name",
      text: "Monstera",
      look: { fontSize: "28px", fontWeight: "600" },
      fill: "@paper",
    }),
    layer("Text", plant, 24, 436, {
      name: "Care",
      text: "Water every 7 days · bright, indirect light",
      fill: "#c9d3cc",
    }),
    ...buttonFrame("page-parts", 0, 0, "Button", "Water now", "@leaf", "#ffffff"),
    ...buttonFrame("page-parts", 0, 80, "Chip", "Every 4 days", "@mist", "@leaf"),
  ],
  tokens,
}

/** What the agent drafts, one `carbon canvas preview layer` command per group. */
function reminderGroups() {
  const card = layer("Frame", today, 24, 368, {
    name: "Reminder",
    look: { width: "342px", height: "96px", borderRadius: "@card" },
    fill: "@mist",
  })
  const drop = vector(
    card,
    22,
    30,
    "Drop",
    "M12 0C12 0 0 14 0 21a12 12 0 0 0 24 0C24 14 12 0 12 0Z",
    24,
    33,
    "@leaf"
  )
  const title = layer("Text", card, 62, 26, {
    name: "Reminder title",
    text: "Water the fern",
    look: { fontSize: "16px", fontWeight: "600" },
    fill: "@ink",
  })
  const detail = layer("Text", card, 62, 50, {
    name: "Reminder detail",
    text: "Tomorrow, 8:00 · 250 ml",
    look: { fontSize: "14px" },
    fill: "@muted",
  })
  const button = layer("Frame", card, 244, 29, {
    name: "Done",
    look: {
      width: "fit-content",
      height: "fit-content",
      display: "flex",
      alignItems: "center",
      padding: "8px 16px",
      borderRadius: "999px",
    },
    fill: "@leaf",
  })
  const done = layer("Text", button, 0, 0, {
    name: "Done label",
    text: "Done",
    look: { fontSize: "14px", fontWeight: "600" },
    fill: "#ffffff",
  })
  return [[card], [drop], [title], [detail], [button, done]]
}

// The file behind the editor, kept as the server keeps it: the saved content and
// an agent's draft beside it, with the content it was drafted on.
const stored = {
  content: JSON.stringify(canvas),
  draft: null,
}
const told = () => openCanvasDocument(file).load(true)
const withoutReminder = (doc) => {
  const gone = new Set()
  for (const item of doc.elements)
    if (item.name === "Reminder" || gone.has(item.parent)) gone.add(item.id)
  for (const item of doc.elements) if (gone.has(item.parent)) gone.add(item.id)
  return { ...doc, elements: doc.elements.filter((item) => !gone.has(item.id)) }
}
const disk = {
  async draft(apply) {
    const from =
      stored.draft?.base === stored.content ? stored.draft.content : stored.content
    stored.draft = {
      base: stored.content,
      content: JSON.stringify(apply(JSON.parse(from))),
    }
    await told()
  },
  async commit() {
    if (stored.draft?.base === stored.content) stored.content = stored.draft.content
    stored.draft = null
    await told()
  },
  async drop() {
    stored.draft = null
    await told()
  },
}

Object.assign(window, {
  __TAURI_EVENT_PLUGIN_INTERNALS__: { unregisterListener: noop },
  __TAURI_INTERNALS__: {
    metadata: {
      currentWindow: { label: "main" },
      currentWebview: { label: "main", windowLabel: "main" },
    },
    transformCallback: () => 1,
    invoke: async (outer, outerArgs) => {
      const wrapped = outer === "server_invoke"
      const command = wrapped ? outerArgs?.cmd : outer
      const args = (wrapped ? outerArgs?.args : outerArgs) ?? {}
      if (command?.startsWith("plugin:event|")) return 1
      if (command === "read_canvas_document")
        return args.includePreview && stored.draft?.base === stored.content
          ? {
              content: stored.content,
              preview: stored.draft.content,
              owner: agentSession,
            }
          : stored.content
      if (command === "save_canvas_document") {
        if (args.previous !== stored.content)
          throw Error("Canvas changed on disk since it was opened.")
        stored.content = String(args.content)
        return null
      }
      if (command === "save_canvas_document_gzip") throw Error("unknown command")
      if (command === "list_session_index_items")
        return [{ sessionId: agentSession, harness: "claude_code" }]
      if (command === "canvas_snapshot")
        return {
          name: "ask.png",
          mimeType: "image/png",
          size: String(args.png).length,
          isImage: true,
          preview: "data:image/png;base64," + args.png,
          path: "/demo/ask.png",
        }
      if (
        [
          "agent_availability",
          "list_slash_commands",
          "list_mcp_mentions",
          "search_files",
          "list_servers",
          "list_open_apps",
          "paste_attachments",
        ].includes(command)
      )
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

const subscribeToWidth = (onChange) => {
  window.addEventListener("resize", onChange)
  return () => window.removeEventListener("resize", onChange)
}
// The article column is about 800px wide; the inspector only fits beside the composer when expanded.
const widthClass = () =>
  window.innerWidth < 720 ? "narrow" : window.innerWidth < 1000 ? "medium" : "wide"

const prompt = (text) => ({
  type: "user_message",
  text,
  images: [],
  issues: [],
  mcpServers: [],
  queued: false,
})
const say = (text) => ({ type: "assistant_text", text })

const picker = {
  models: [
    {
      id: "opus",
      label: "Claude Opus",
      efforts: ["low", "medium", "high"],
      defaultEffort: "medium",
      arg: "opus",
      provider: "",
      acceptsImages: true,
      secondary: false,
      supportsFast: false,
    },
  ],
  modelId: "opus",
  effort: "medium",
  fast: false,
  fastNote: null,
  permissionMode: "auto",
  contextUsage: null,
  loadingModels: false,
  onPick: noop,
  onRefreshModels: noop,
  onReloadModels: noop,
  onSeedProvider: noop,
}

function Workspace() {
  const width = useSyncExternalStore(subscribeToWidth, widthClass)
  const dock = useCanvasChat(canvasKey(file))
  const api = useRef(null)
  const turn = useRef(0)
  const [sidebar, setSidebar] = useState(null)
  const [inspector, setInspector] = useState(null)
  const [busy, setBusy] = useState(false)
  const [log, setLog] = useState([])
  const sidebarOpen = sidebar ?? width !== "narrow"
  const inspectorOpen = inspector ?? width === "wide"
  // A phone-width embed fitted to both screens shows them too small to read, so it frames Today alone.
  const frame = () => {
    if (width !== "narrow") return api.current?.fit()
    api.current?.viewport.fit({ left: 0, top: 0, right: 390, bottom: 720 }, { padding: 24, maxZoom: 1 })
  }

  useEffect(() => {
    if (width !== "narrow") return
    let tries = 0
    const wait = setInterval(() => {
      if (api.current?.viewport || ++tries > 40) clearInterval(wait)
      if (api.current?.viewport) frame()
    }, 100)
    return () => clearInterval(wait)
  }, [width])

  const build = async (text) => {
    const run = ++turn.current
    const live = () => turn.current === run
    setBusy(true)
    setLog((previous) => [
      ...previous,
      prompt(text),
      say(
        "In this preview I can build one thing: the watering reminder Maya asked for in her comment. I’ll draft it on the Today screen so you can watch, then save it."
      ),
    ])
    await disk.draft(withoutReminder)
    for (const [index, group] of reminderGroups().entries()) {
      await sleep(900)
      if (!live()) return
      await disk.draft((doc) => ({
        ...doc,
        elements: [...doc.elements, ...structuredClone(group)],
      }))
      // Fit once the first drafted layer is on the page, as Carbon's own canvas demo does.
      // On a phone the open transcript would cover the card, so it folds back to the composer.
      if (index === 0) {
        if (width === "narrow") dock.setOpen(false)
        requestAnimationFrame(frame)
      }
    }
    await sleep(900)
    if (!live()) return
    await disk.commit()
    setBusy(false)
    setLog((previous) => [
      ...previous,
      say(
        "Saved. The reminder sits under the hero card. Its fill, radius and button use your mist, card and leaf tokens, so it follows the theme."
      ),
    ])
  }

  const stop = async () => {
    turn.current++
    await disk.drop()
    setBusy(false)
    setLog((previous) => [
      ...previous,
      say("Stopped. I discarded the preview, so the canvas is as you left it."),
    ])
  }

  const composer = dock && (
    <CanvasComposer
      file={file}
      dock={dock}
      items={[]}
      cwd={file.project}
      harness="claude_code"
      issueTrackers={{ linear: false, github: false }}
      modelTakesImages
      busy={busy}
      transcript={() => (
        <Chat
          session={{
            sessionId: dock.active,
            harness: "claude_code",
            cwd: file.project,
            title: "Juniper app",
            status: "idle",
            olderBefore: null,
            events: log.map((payload, index) => ({
              id: `canvas-${index}`,
              sessionId: dock.active,
              seq: index + 1,
              ts: time,
              turnId: null,
              subagent: null,
              harness: "claude_code",
              payload,
            })),
          }}
          busy={busy}
          crowded
          rail={false}
          onOpenSubagent={noop}
          onOpenSubagentPanel={noop}
          onOpenSession={noop}
          onOpenPlan={noop}
          onRespondPermission={noop}
          onAnswerQuestions={noop}
        />
      )}
      send={async (text) => {
        if (!dock.open) dock.setOpen(true)
        dock.sent(dock.active)
        void build(text || "Add the reminder Maya asked for.")
        return dock.active
      }}
      onStop={stop}
      dictation={null}
      dictating={false}
      onCancelRecording={() => false}
      appError={null}
      onDismissAppError={noop}
      picker={picker}
    />
  )

  return (
    <TooltipProvider>
      <AppShell
        rail={
          <Rail
            place="design"
            spaces
            onHome={noop}
            onDesign={noop}
            onSpaces={noop}
            onIssues={noop}
            footer={null}
          />
        }
        sidebar={null}
        sidebarMode="hidden"
        header={
          <div className="flex h-(--titlebar-h) min-w-0 items-center gap-2 pr-3 pl-14">
            <SidebarToggle
              onToggle={() => setSidebar(!sidebarOpen)}
              expanded={sidebarOpen}
            />
            <span className="min-w-0 flex-1 truncate text-ui text-muted-foreground">
              Juniper app
            </span>
            <PanelToggle
              onToggle={() => setInspector(!inspectorOpen)}
              expanded={inspectorOpen}
              label={inspectorOpen ? "Hide inspector" : "Show inspector"}
            />
          </div>
        }
        footer={null}
        pageOpen
        page={
          <div className="flex min-w-0 flex-1">
            <CanvasCommentTarget.Provider
              value={
                dock && {
                  draftKey: canvasDraftKey(file, dock),
                  send: async (text) => {
                    if (!dock.open) dock.setOpen(true)
                    void build(text)
                  },
                }
              }
            >
              <CanvasComposerSlot.Provider value={composer}>
                <CanvasEditor
                  file={file}
                  projects={[]}
                  collapsed={!sidebarOpen}
                  controlsOpen={inspectorOpen}
                  sidebarStyle={{ width: 232 }}
                  apiRef={api}
                  rememberView={false}
                />
              </CanvasComposerSlot.Provider>
            </CanvasCommentTarget.Provider>
          </div>
        }
      >
        {null}
      </AppShell>
    </TooltipProvider>
  )
}

createRoot(document.getElementById("root")).render(<Workspace />)
