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

const licenseFile = /^(licen[cs]e|copying|notice)([-_.][\w.-]*)?$/i

/**
 * Collects the npm packages whose code ends up in the emitted chunks, so
 * their licence and copyright notices can ship beside the bundle.
 */
function bundledPackages(found) {
  return {
    name: "carbon-preview-bundled-packages",
    generateBundle(_, bundle) {
      for (const file of Object.values(bundle)) {
        for (const id of file.moduleIds ?? Object.keys(file.modules ?? {})) {
          const path = id.replace(/^\0/, "").split("?")[0]
          const at = path.lastIndexOf("/node_modules/")
          if (at < 0) continue
          const rest = path.slice(at + "/node_modules/".length).split("/")
          const name = rest[0].startsWith("@") ? `${rest[0]}/${rest[1]}` : rest[0]
          found.set(name, path.slice(0, at) + "/node_modules/" + name)
        }
      }
    },
  }
}

/**
 * Upstream notices for bundled packages whose npm tarball ships no licence
 * file, copied verbatim from the repository at a reviewed commit.
 */
const upstreamNotices = {
  "react-remove-scroll-bar": {
    file: "react-remove-scroll-bar.LICENSE",
    source:
      "https://github.com/theKashey/react-remove-scroll-bar/blob/8ca9ba5ea52de03308fe8ced94f7b159a44d28ff/LICENSE",
  },
}

function upstreamNotice(name) {
  const notice = upstreamNotices[name]
  if (!notice)
    throw new Error(
      `${name} ships no licence file. Add its upstream notice to scripts/preview-notices.`
    )
  const text = readFileSync(
    fileURLToPath(new URL(`./preview-notices/${notice.file}`, import.meta.url)),
    "utf8"
  ).trim()
  return `The npm package ships no licence file. This is the upstream notice from <${notice.source}>.\n\n\`\`\`\n${text}\n\`\`\``
}

/** Writes one notice section per bundled package, with its licence text in full. */
function writeNotices(found, file) {
  const sections = [...found.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, root]) => {
      const manifest = JSON.parse(readFileSync(join(root, "package.json"), "utf8"))
      const texts = readdirSync(root)
        .filter((entry) => licenseFile.test(entry))
        .sort()
        .map((entry) => readFileSync(join(root, entry), "utf8").trim())
      const license =
        manifest.license ?? manifest.licenses?.map((l) => l.type).join(", ") ?? "unknown"
      const body = texts.length
        ? texts.map((text) => "```\n" + text + "\n```").join("\n\n")
        : upstreamNotice(name)
      return `## ${name} ${manifest.version}\n\nLicence: ${license}\n\n${body}`
    })
  writeFileSync(
    file,
    "# Bundled package notices\n\n" +
      "The npm packages compiled into this preview, with the licence and copyright " +
      "notices each one ships. Carbon's own licence is in `LICENSE`, and the other " +
      "work Carbon ships is in `THIRD-PARTY-LICENSES.md`.\n\n" +
      sections.join("\n\n---\n\n") +
      "\n"
  )
}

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

    const packages = new Map()
    // Tailwind inlines App.css's own @imports, so those packages never show up as modules.
    for (const [, name] of readFileSync(css, "utf8").matchAll(
      /^@import "((?:@[^/"]+\/)?[^./@"][^/"]*)/gm
    )) {
      packages.set(name, join(root, "node_modules", name))
    }
    await build({
      root,
      plugins: [react(), tailwind(), bundledPackages(packages)],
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
      worker: { format: "es", plugins: () => [bundledPackages(packages)] },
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
    if (!packages.has("react-dom"))
      throw new Error("No bundled packages were found; the notices would be incomplete.")
    writeNotices(packages, join(dist, "THIRD-PARTY-NOTICES.md"))
    rmSync(output, { recursive: true, force: true })
    cpSync(dist, output, { recursive: true })
  } finally {
    rmSync(temporary, { recursive: true, force: true })
  }
}
