import app from "./.open-next/worker.js"
import videos from "./.open-next/videos.json"

export * from "./.open-next/worker.js"

export default {
  async fetch(request, env, ctx) {
    const video = videos[new URL(request.url).pathname]
    if (!video || !["GET", "HEAD"].includes(request.method)) {
      return app.fetch(request, env, ctx)
    }

    const { key, size } = video
    const etag = `"${key}"`
    const headers = new Headers({
      "Content-Type": "video/mp4",
      "Content-Length": String(size),
      "Accept-Ranges": "bytes",
      "Cache-Control": "public, max-age=3600",
      ETag: etag,
    })
    if (request.method === "HEAD") return new Response(null, { headers })

    const ifRange = request.headers.get("If-Range")
    const match = request.headers.get("Range")?.match(/^bytes=(\d*)-(\d*)$/)
    let range
    if (match && (!ifRange || ifRange === etag)) {
      const suffix = !match[1]
      const offset = suffix
        ? Math.max(0, size - Number(match[2]))
        : Number(match[1])
      const end =
        suffix || !match[2] ? size - 1 : Math.min(size - 1, Number(match[2]))
      if (offset > end) {
        return new Response(null, {
          status: 416,
          headers: { "Content-Range": `bytes */${size}` },
        })
      }
      range = { offset, length: end - offset + 1 }
      headers.set("Content-Length", String(range.length))
      headers.set("Content-Range", `bytes ${offset}-${end}/${size}`)
    }
    const object = await env.VIDEOS.get(key, { range })
    if (!object) return new Response("Not found", { status: 404 })
    return new Response(object.body, { status: range ? 206 : 200, headers })
  },
}
