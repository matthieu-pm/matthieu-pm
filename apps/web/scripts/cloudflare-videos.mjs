import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import { globSync, readFileSync, writeFileSync } from "node:fs"
import process from "node:process"

const manifest = ".open-next/videos.json"
if (process.argv.includes("--upload")) {
  const videos = JSON.parse(readFileSync(manifest, "utf8"))
  for (const [path, { key }] of Object.entries(videos)) {
    execFileSync(
      "wrangler",
      [
        "r2",
        "object",
        "put",
        `matthieu-pm-videos/${key}`,
        "--remote",
        "--file",
        `.open-next/assets${path}`,
        "--content-type",
        "video/mp4",
      ],
      { stdio: "inherit" }
    )
  }
} else {
  const assets = ".open-next/assets"
  const videos = {}
  for (const path of globSync("**/*.mp4", { cwd: assets })) {
    const data = readFileSync(`${assets}/${path}`)
    const hash = createHash("sha256").update(data).digest("hex")
    videos[`/${path}`] = { key: `${hash}.mp4`, size: data.length }
  }
  writeFileSync(manifest, JSON.stringify(videos))
  writeFileSync(`${assets}/.assetsignore`, "**/*.mp4\n")
}
