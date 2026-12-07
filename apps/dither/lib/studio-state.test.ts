import { describe, expect, test } from "bun:test"
import {
  exportableOutput,
  StudioController,
  validateUpload,
  type UploadFile,
} from "./studio-state"

type Input = UploadFile | null
type Image = { label: string; width: number; height: number }
type Options = { level: number }

const file = (name: string, type = "image/png", size = 1_000): UploadFile => ({
  name,
  type,
  size,
})

const tick = () => new Promise((resolve) => setTimeout(resolve, 0))

/**
 * Drives the real controller with a decoder whose results the test settles by
 * hand and a worker stand-in that renders only when told to.
 */
function setup() {
  const decodes: {
    input: Input
    maxWidth: number
    resolve: (image: Image) => void
    reject: (error: Error) => void
  }[] = []
  const renders: { id: number; options: Options; source: Image }[] = []
  let workerSource: Image | null = null
  const studio = new StudioController<Input, Image, Options>(
    {
      decode: (input, maxWidth) =>
        new Promise((resolve, reject) =>
          decodes.push({ input, maxWidth, resolve, reject })
        ),
      postSource: (image) => (workerSource = image),
      postRender: (options, id) =>
        renders.push({ id, options, source: workerSource! }),
      onChange: () => {},
      schedule: (run) => {
        run()
        return () => {}
      },
    },
    { level: 1 },
    2048
  )
  const decoded = async (label: string) => {
    decodes.at(-1)!.resolve({ label, width: 4, height: 3 })
    await tick()
  }
  const failed = async (message: string) => {
    decodes.at(-1)!.reject(new Error(message))
    await tick()
  }
  const finish = (render = renders.at(-1)!) =>
    studio.handleResult({
      id: render.id,
      image: {
        ...render.source,
        label: `${render.source.label}@${render.options.level}`,
      },
    })
  const exported = () => {
    const output = exportableOutput(studio.status)
    return output && { image: output.image.label, filename: output.filename }
  }
  const renderA = async () => {
    studio.upload(file("a.png"))
    await decoded("A")
    finish()
    expect(exported()).toEqual({ image: "A@1", filename: "a.png" })
  }
  return {
    studio,
    decodes,
    renders,
    decoded,
    failed,
    finish,
    exported,
    renderA,
  }
}

describe("Studio upload validation", () => {
  test.each([
    ["an SVG", file("b.svg", "image/svg+xml"), "PNG, JPEG, WebP or AVIF"],
    ["a file over 20 MB", file("b.png", "image/png", 20_000_001), "20 MB"],
  ])(
    "rejecting %s keeps the finished render exportable",
    async (_, bad, message) => {
      const { studio, decodes, renders, finish, exported, renderA } = setup()
      await renderA()

      studio.upload(bad)
      expect(studio.status.notice).toContain(message)
      expect(studio.status.renderError).toBe("")
      expect(decodes).toHaveLength(1)
      expect(exported()).toEqual({ image: "A@1", filename: "a.png" })

      studio.setOptions({ level: 2 })
      finish()
      expect(renders).toHaveLength(2)
      expect(exported()).toEqual({ image: "A@2", filename: "a.png" })
    }
  )

  test("the notice clears on the next accepted upload or when dismissed", async () => {
    const { studio, renderA } = setup()
    await renderA()
    studio.upload(file("b.svg", "image/svg+xml"))
    studio.dismissNotice()
    expect(studio.status.notice).toBe("")
    studio.upload(file("b.svg", "image/svg+xml"))
    studio.upload(file("c.png"))
    expect(studio.status.notice).toBe("")
  })

  test("accepts the supported formats under the size limit", () => {
    for (const type of ["image/png", "image/jpeg", "image/webp", "image/avif"])
      expect(validateUpload({ type, size: 20_000_000 })).toBeNull()
  })
})

describe("Studio replacement loading", () => {
  test.each([
    "The source image could not be decoded.",
    "Choose an image under 24 megapixels",
  ])(
    "a replacement that fails to decode (%s) keeps the previous source, output and filename",
    async (message) => {
      const { studio, decodes, failed, exported, renderA } = setup()
      await renderA()
      const before = studio.status.source

      studio.upload(file("broken.png"))
      expect(exported()).toBeNull()
      await failed(message)

      expect(studio.status.notice).toBe(message)
      expect(studio.status.renderError).toBe("")
      expect(studio.status.loading).toBe(false)
      expect(studio.status.source).toBe(before)
      expect(exported()).toEqual({ image: "A@1", filename: "a.png" })

      // A size change re-decodes the image still on screen, not the failed one.
      studio.setMaxWidth(1024)
      expect(decodes.at(-1)).toMatchObject({
        input: { name: "a.png" },
        maxWidth: 1024,
      })
    }
  )

  test("a slider render of A while B decodes is never exported as B", async () => {
    const { studio, renders, decoded, finish, exported, renderA } = setup()
    await renderA()

    studio.upload(file("b.png"))
    studio.setOptions({ level: 2 })
    expect(renders.at(-1)!.source.label).toBe("A")
    finish()

    expect(studio.status.loading).toBe(true)
    expect(studio.status.output).toMatchObject({ filename: "a.png" })
    expect(exported()).toBeNull()

    await decoded("B")
    expect(studio.status.source?.filename).toBe("b.png")
    expect(exported()).toBeNull()
    finish()
    expect(exported()).toEqual({ image: "B@2", filename: "b.png" })
  })

  test("a render of A that finishes after B is ready is ignored", async () => {
    const { studio, renders, decoded, finish, exported, renderA } = setup()
    await renderA()

    studio.upload(file("b.png"))
    studio.setOptions({ level: 2 })
    const staleRender = renders.at(-1)!
    await decoded("B")
    finish(staleRender)

    expect(studio.status.output).toBeNull()
    expect(exported()).toBeNull()
    finish()
    expect(exported()).toEqual({ image: "B@2", filename: "b.png" })
  })

  test("only the latest of two overlapping replacements is used", async () => {
    const { studio, decodes, finish, exported, renderA } = setup()
    await renderA()

    studio.upload(file("b.png"))
    studio.upload(file("c.png"))
    decodes[2]!.resolve({ label: "C", width: 4, height: 3 })
    await tick()
    decodes[1]!.resolve({ label: "B", width: 4, height: 3 })
    await tick()
    finish()
    expect(exported()).toEqual({ image: "C@1", filename: "c.png" })
  })
})

describe("Studio render failures", () => {
  test("a render failure disables export until a render succeeds", async () => {
    const { studio, renders, finish, exported, renderA } = setup()
    await renderA()

    studio.setOptions({ level: 2 })
    studio.handleResult({ id: renders.at(-1)!.id, error: "Rendering failed" })
    expect(studio.status.renderError).toBe("Rendering failed")
    expect(exported()).toBeNull()
    studio.dismissNotice()
    studio.upload(file("b.svg", "image/svg+xml"))
    expect(exported()).toBeNull()

    studio.setOptions({ level: 3 })
    finish()
    expect(exported()).toEqual({ image: "A@3", filename: "a.png" })
  })

  test("export waits for a render of the current source", async () => {
    const { studio, decoded, exported } = setup()
    expect(exported()).toBeNull()
    studio.upload(file("a.png"))
    expect(exported()).toBeNull()
    await decoded("A")
    expect(exported()).toBeNull()
  })
})
