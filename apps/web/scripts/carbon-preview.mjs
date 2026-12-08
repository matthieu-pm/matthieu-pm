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
import { createRequire } from "node:module"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

/**
 * Builds an article's live Carbon preview from a pinned revision of the Carbon
 * repository: the desktop sources are archived at `revision`, the entry folder
 * is laid over them, and Vite writes the result to `output`.
 */
export async function buildCarbonPreview({ carbonPath, revision, entry, output }) {
  const carbon = resolve(carbonPath)
  const desktop = join(carbon, "apps/desktop")
  const temporary = mkdtempSync(join(tmpdir(), "carbon-article-preview-"))

  try {
    const snapshot = execFileSync(
      "git",
      [
        "-C",
        carbon,
        "archive",
        revision,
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
    cpSync(fileURLToPath(entry), root, { recursive: true })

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
    const requireFromDesktop = createRequire(join(desktop, "package.json"))
    const load = (name) =>
      import(pathToFileURL(requireFromDesktop.resolve(name)))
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
      throw new Error(`The preview emitted media files: ${media.join(", ")}`)
    for (const license of ["LICENSE", "THIRD-PARTY-LICENSES.md"]) {
      cpSync(join(temporary, license), join(dist, license))
    }
    rmSync(output, { recursive: true, force: true })
    cpSync(dist, output, { recursive: true })
  } finally {
    rmSync(temporary, { recursive: true, force: true })
  }
}
