import assert from "node:assert/strict"
import process from "node:process"
import { test } from "node:test"

import {
  combineActivity,
  getCodingActivity,
  parseGitHubCalendar,
} from "./coding-activity.ts"

const githubHtml = `
  <td data-date="2026-01-05" id="day-b" data-level="4"></td>
  <td id="day-a" data-date="2026-01-04" data-level="0"></td>
  <tool-tip for="day-a">No contributions on January 4th.</tool-tip>
  <tool-tip for="day-b">1,234 contributions on January 5th.</tool-tip>`

test("matches GitHub counts by cell ID, including zeroes and thousands", () => {
  assert.deepEqual(parseGitHubCalendar(githubHtml), [
    { date: "2026-01-04", count: 0 },
    { date: "2026-01-05", count: 1234 },
  ])
})

test("rejects missing counts, invalid dates and changed calendar markup", () => {
  for (const html of [
    "<html>Rate limited</html>",
    githubHtml.replace('for="day-b"', 'for="missing"'),
    githubHtml.replace("2026-01-05", "2026-02-30"),
    githubHtml.replace("1,234 contributions", "unknown contributions"),
    githubHtml + '<td data-date="2026-01-05" id="day-b"></td>',
  ])
    assert.throws(() => parseGitHubCalendar(html))
})

test("combines both platforms into calendar weeks, preserving source counts", () => {
  const result = combineActivity(
    [
      { date: "2026-01-03", count: 2 },
      { date: "2026-01-04", count: 4 },
      { date: "2026-01-06", count: 99 },
    ],
    [
      { date: "2026-01-04", count: 7 },
      { date: "2026-01-05", count: 1 },
      { date: "2025-12-31", count: 50 },
    ],
    "2026-01-05"
  )
  assert.equal(result.weeks.length, 52)
  assert.equal(result.weeks.at(-2).start, "2025-12-28")
  assert.equal(result.weeks.at(-2).total, 52)
  assert.deepEqual(result.weeks.at(-1), {
    start: "2026-01-04",
    end: "2026-01-10",
    github: 4,
    gitlab: 8,
    total: 12,
    activeDays: 2,
    current: true,
    future: false,
  })
  assert.equal(result.weeks.at(-1).current, true)
  assert.equal(
    result.weeks.some((week) => week.future),
    false
  )
})

test("keeps the previous year's activity on New Year's Day", () => {
  const result = combineActivity(
    [
      { date: "2026-01-03", count: 100 },
      { date: "2026-01-04", count: 1 },
      { date: "2026-06-15", count: 2 },
      { date: "2026-12-31", count: 3 },
      { date: "2027-01-01", count: 4 },
    ],
    [],
    "2027-01-01"
  )
  assert.equal(result.weeks.length, 52)
  assert.equal(result.weeks[0].start, "2026-01-04")
  assert.equal(
    result.weeks.reduce((sum, week) => sum + week.total, 0),
    10
  )
  assert.deepEqual(
    [result.weeks.at(-1).start, result.weeks.at(-1).end],
    ["2026-12-27", "2027-01-02"]
  )
  assert.equal(result.weeks.at(-1).total, 7)
})

test("always ends with the current week, including at year boundaries", () => {
  for (const asOf of [
    "2026-01-01",
    "2026-01-04",
    "2026-06-15",
    "2026-11-09",
    "2026-12-31",
  ]) {
    const result = combineActivity([], [], asOf)
    assert.equal(result.weeks.length, 52)
    assert.equal(result.weeks.at(-1).current, true)
    assert.ok(result.weeks.every((week) => week.start <= asOf && !week.future))
    assert.equal(result.weeks.filter((week) => week.current).length, 1)
  }
})

test("handles leap years, the final week and known zero activity", () => {
  const result = combineActivity(
    [],
    [
      { date: "2024-02-29", count: 3 },
      { date: "2024-12-31", count: 5 },
    ],
    "2024-12-31"
  )
  assert.equal(
    result.weeks.reduce((sum, week) => sum + week.total, 0),
    8
  )
  assert.equal(result.weeks.at(-1).current, true)
  assert.equal(
    result.weeks.some((week) => week.future),
    false
  )
  assert.equal(result.githubAvailable, true)
  assert.equal(result.weeks[0].github, 0)
})

test("unavailable sources remain unknown instead of reporting zero", () => {
  const result = combineActivity(
    null,
    [{ date: "2026-01-05", count: 5 }],
    "2026-01-05"
  )
  assert.equal(result.githubAvailable, false)
  assert.equal(result.gitlabAvailable, true)
  assert.equal(result.weeks.at(-1).github, null)
  assert.equal(result.weeks.at(-1).total, 5)
})

function mockProfiles() {
  const state = { githubFails: false, gitlabFails: false, urls: [] }
  globalThis.fetch = async (url, options) => {
    state.urls.push(String(url))
    assert.equal(options.next.revalidate, 3600)
    assert.ok(options.signal instanceof AbortSignal)
    if (String(url) === "https://github.com/users/matthieu-pm/contributions") {
      if (state.githubFails)
        return new Response("Rate limited", { status: 429 })
      return new Response(githubHtml)
    }
    assert.equal(url, "https://gitlab.com/users/wondertale-dev/calendar.json")
    if (state.gitlabFails) throw new DOMException("Timed out", "TimeoutError")
    return Response.json({ "2026-01-05": 4 })
  }
  return state
}

async function withEnv(env, run) {
  const originalFetch = globalThis.fetch
  const originalError = console.error
  const original = Object.fromEntries(
    Object.keys(env).map((key) => [key, process.env[key]])
  )
  Object.assign(process.env, env)
  console.error = () => {}
  try {
    await run()
  } finally {
    globalThis.fetch = originalFetch
    console.error = originalError
    for (const [key, value] of Object.entries(original))
      if (value === undefined) delete process.env[key]
      else process.env[key] = value
  }
}

test("fetches the two public profiles with hourly caching and degrades independently at build time", () =>
  withEnv(
    { NODE_ENV: "production", NEXT_PHASE: "phase-production-build" },
    async () => {
      const profiles = mockProfiles()
      const complete = await getCodingActivity()
      assert.equal(complete.githubAvailable, true)
      assert.equal(complete.gitlabAvailable, true)
      assert.equal(profiles.urls.length, 2)
      profiles.githubFails = true
      const partial = await getCodingActivity()
      assert.equal(partial.githubAvailable, false)
      assert.equal(partial.gitlabAvailable, true)
      profiles.gitlabFails = true
      const unavailable = await getCodingActivity()
      assert.equal(unavailable.githubAvailable, false)
      assert.equal(unavailable.gitlabAvailable, false)
    }
  ))

test("fails a production refresh when either profile is unavailable, keeping the cached page", () =>
  withEnv({ NODE_ENV: "production", NEXT_PHASE: "" }, async () => {
    const profiles = mockProfiles()
    assert.equal((await getCodingActivity()).githubAvailable, true)
    profiles.gitlabFails = true
    await assert.rejects(getCodingActivity(), /incomplete/)
    profiles.gitlabFails = false
    profiles.githubFails = true
    await assert.rejects(getCodingActivity(), /incomplete/)
  }))

test("still renders the fallback in development", () =>
  withEnv({ NODE_ENV: "development", NEXT_PHASE: "" }, async () => {
    const profiles = mockProfiles()
    profiles.githubFails = true
    profiles.gitlabFails = true
    const unavailable = await getCodingActivity()
    assert.equal(unavailable.githubAvailable, false)
    assert.equal(unavailable.gitlabAvailable, false)
  }))
