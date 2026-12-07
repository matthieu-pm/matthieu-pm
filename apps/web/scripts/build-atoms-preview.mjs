import { execFileSync } from "node:child_process"
import {
  cpSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import process from "node:process"
import { pathToFileURL } from "node:url"

const carbonRevision = "903ae8e8361b63e1cb806c5fc31636a0b735d42e"
const source = process.argv[2]
if (!source) throw new Error("Pass the local Carbon repository path")

const carbon = resolve(source)
const desktop = join(carbon, "apps/desktop")
const output = new URL("../public/writing/atoms-workspace/", import.meta.url)
const temporary = mkdtempSync(join(tmpdir(), "carbon-atoms-article-"))

try {
  const snapshot = execFileSync(
    "git",
    [
      "-C",
      carbon,
      "archive",
      carbonRevision,
      "apps/desktop/src",
      "apps/desktop/package.json",
      "LICENSE",
      "THIRD-PARTY-LICENSES.md",
    ],
    { maxBuffer: 128 * 1024 * 1024 }
  )
  execFileSync("tar", ["-xf", "-", "-C", temporary], { input: snapshot })

  const root = join(temporary, "apps/desktop")
  symlinkSync(join(desktop, "node_modules"), join(root, "node_modules"), "dir")
  cpSync(new URL("./atoms-preview/", import.meta.url), root, {
    recursive: true,
  })

  const css = join(root, "src/App.css")
  writeFileSync(
    css,
    readFileSync(css, "utf8")
      .replace(
        /^@import "(?:\.\/assets\/fonts\/|@fontsource-variable\/)[^"]+";\n/gm,
        ""
      )
      .replace(/url\("\.\/assets\/carbon-backdrop\.webp"\)/g, "none")
  )
  const requireFromDesktop = (await import("node:module")).createRequire(
    join(desktop, "package.json")
  )
  const load = (name) => import(pathToFileURL(requireFromDesktop.resolve(name)))
  const [{ build }, { default: react }, { default: tailwind }] =
    await Promise.all([
      load("vite"),
      load("@vitejs/plugin-react"),
      load("@tailwindcss/vite"),
    ])

  await build({
    root,
    plugins: [react(), tailwind()],
    configFile: false,
    publicDir: false,
    base: "./",
    logLevel: "warn",
    resolve: {
      alias: [
        {
          find: /^shiki\/langs$/,
          replacement: join(root, "preview-languages.mjs"),
        },
        { find: "@/lib/sound", replacement: join(root, "preview-sound.mjs") },
        { find: "@", replacement: join(root, "src") },
      ],
    },
    define: { __DEV_BRANCH__: "null" },
    build: {
      outDir: join(temporary, "dist"),
      emptyOutDir: true,
      assetsInlineLimit: 0,
    },
    worker: { format: "es" },
  })
  const dist = join(temporary, "dist")
  const media = readdirSync(dist, { recursive: true }).filter((file) =>
    /\.(avif|gif|jpe?g|mp[34]|mov|ogg|png|wav|webm|webp)$/i.test(file)
  )
  if (media.length)
    throw new Error(
      `The Atoms preview emitted media files: ${media.join(", ")}`
    )
  for (const license of ["LICENSE", "THIRD-PARTY-LICENSES.md"]) {
    cpSync(join(temporary, license), join(dist, license))
  }
  rmSync(output, { recursive: true, force: true })
  cpSync(dist, output, { recursive: true })
} finally {
  rmSync(temporary, { recursive: true, force: true })
}
