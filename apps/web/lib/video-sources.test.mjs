import assert from "node:assert/strict"
import { globSync, statSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { test } from "bun:test"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { VideoSources } from "../components/video-sources.tsx"

test("every public MP4 has a WebM fallback", () => {
  const root = new URL("../public/", import.meta.url)
  const videos = globSync("**/*.mp4", { cwd: fileURLToPath(root) })
  assert.ok(videos.length)
  for (const video of videos) {
    const fallback = new URL(video.replace(/\.mp4$/, ".webm"), root)
    assert.ok(statSync(fallback).size > 0, fallback.pathname)
  }
})

test("previews prefer MP4 and keep the cache version on the WebM fallback", () => {
  const markup = renderToStaticMarkup(
    createElement(VideoSources, { src: "/videos/film.mp4?v=4" })
  )
  assert.deepEqual(
    Array.from(markup.matchAll(/src="([^"]+)"/g), (match) => match[1]),
    ["/videos/film.mp4?v=4", "/videos/film.webm?v=4"]
  )
})
