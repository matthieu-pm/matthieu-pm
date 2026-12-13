// Adapted for the article from Carbon ADE (8a87648). Apache-2.0, see LICENSE.
export const tour = [
  {
    name: "Tasks",
    title: "Work in parallel",
    copy: "Let one agent build a feature while another writes tests in its own worktree.",
  },
  {
    name: "Spaces",
    title: "Give your ideas a home",
    copy: "Write a brief, make slides or record a walkthrough. Mention a page in a task to share it with your agent.",
  },
  {
    name: "Design",
    title: "Draw it together",
    copy: "Ask an agent to lay out a screen on the canvas. Every layer is yours to edit.",
  },
  {
    name: "Issues",
    title: "Start with an issue",
    copy: "Type # in the composer to bring a GitHub or Linear issue into your task.",
  },
  {
    name: "Automations",
    title: "Put work on a schedule",
    copy: "Give an agent a prompt and a schedule. Each run starts a fresh session.",
  },
  {
    name: "Atoms",
    title: "Meet your Atoms",
    copy: "An Atom remembers how you work, follows routines and hands off tasks to project agents.",
  },
] as const

export type Stop = (typeof tour)[number]["name"]
type SculptureStop = Exclude<Stop, "Atoms">
const tau = Math.PI * 2
export const count = 2880
export type Point = [number, number, number]

function house() {
  const front: Point[] = [],
    side: Point[] = [],
    roof: Point[] = []
  for (let x = -16; x <= 16; x++) {
    for (let y = -20 + Math.abs(x); y <= 17; y++) {
      if (Math.abs(x) < 5 && y > 2) continue
      if (Math.hypot(x, y + 9) < 3.2) continue
      front.push([x, y, 12])
    }
  }
  for (let z = -12; z < 12; z++) {
    for (let y = -4; y <= 17; y++) {
      if (Math.abs(z) < 6 && Math.abs(y - 5) < 6 && z !== 0 && y !== 5) continue
      side.push([16, y, z])
    }
  }
  for (let x = -19; x <= 19; x++) {
    for (let z = -14; z <= 14; z++) roof.push([x, -21 + Math.abs(x), z])
  }
  for (let x = 9; x <= 13; x++) {
    for (let y = -19; y < x - 21; y++) roof.push([x, y, -4])
  }
  return [front, side, roof].map((part) =>
    part.map(([x, y, z]): Point => [x / 20, y / 20, z / 20])
  )
}

function painting() {
  const points: Point[] = []
  for (let x = -36; x <= 36; x++) {
    const peak = Math.min(Math.abs(x + 13) - 10, Math.abs(x - 15) - 4)
    for (let y = -27; y <= 27; y++) {
      const edge = Math.min(36 - Math.abs(x), 27 - Math.abs(y))
      if (edge < 3) {
        points.push([x, y, 4 - edge], [x, y, -edge])
      } else if (edge > 5) {
        const sun = Math.hypot(x - 10, y + 12) < 5.5
        const ridge = y >= peak && y <= 9 && (y < peak + 3 || (x + y) % 2 === 0)
        const water = y > 10 && y % 3 === 0 && Math.sin(x / 4 + y) > -0.4
        if (sun || ridge || water) points.push([x, y, sun ? 1 : 0])
      }
    }
  }
  return points.map(([x, y, z]): Point => [x / 31, y / 31, z / 31])
}

export const parts = house()
const models = { Spaces: parts.flat(), Design: painting() }

export function position(stop: SculptureStop, i: number, time: number): Point {
  const u = (i % 120) / 120
  const v = Math.floor(i / 120) / 24
  const a = u * tau
  const band = Math.floor(v * 3)
  switch (stop) {
    case "Tasks": {
      const t = a + time * 0.47
      const r = 0.86 + ((v * 3) % 1) * 0.26
      return [
        r * Math.cos(t),
        (band - 1) * 0.47 + 0.22 * Math.sin(t * 2 + time),
        r * Math.sin(t),
      ]
    }
    case "Spaces":
    case "Design": {
      const model = models[stop]
      return model[Math.floor((i * model.length) / count)]!
    }
    case "Issues": {
      const b = v * tau
      const r = 0.8 + 0.23 * Math.cos(b)
      return [
        r * Math.cos(a),
        r * Math.sin(a),
        0.23 * Math.sin(b) + 0.3 * Math.sin(2 * a + time),
      ]
    }
    case "Automations": {
      const hand = v < 0.17
      const angle = hand ? time * (v < 0.08 ? 0.18 : 1.25) : a
      const r = hand
        ? u * (v < 0.08 ? 0.5 : 0.73)
        : 0.98 - (i % 10 === 0 ? 0.24 : 0.095) * v
      return [
        r * Math.sin(angle),
        -r * Math.cos(angle),
        hand ? v : 0.14 * Math.sin(tau * v),
      ]
    }
  }
}

export function project([x, y, z]: Point, yaw: number, pitch: number): Point {
  const nx = x * Math.cos(yaw) - z * Math.sin(yaw)
  const depth = z * Math.cos(yaw) + x * Math.sin(yaw)
  return [
    nx,
    y * Math.cos(pitch) - depth * Math.sin(pitch),
    depth * Math.cos(pitch) + y * Math.sin(pitch),
  ]
}
