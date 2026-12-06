import { describe, expect, test } from "bun:test"
import {
  canExport,
  initialStudioState,
  studioReducer,
  validateUpload,
  type StudioEvent,
  type StudioState,
} from "./studio-state"

type Output = { id: string }

function run(events: StudioEvent<Output>[]) {
  return events.reduce<StudioState<Output>>(
    studioReducer,
    initialStudioState<Output>()
  )
}

const validRender: StudioEvent<Output>[] = [
  { type: "load" },
  { type: "sourceReady" },
  { type: "rendered", output: { id: "first" } },
]

describe("Studio upload and export state", () => {
  test.each([
    [
      "an SVG",
      { type: "image/svg+xml", size: 1_000 },
      "PNG, JPEG, WebP or AVIF",
    ],
    ["a file over 20 MB", { type: "image/png", size: 20_000_001 }, "20 MB"],
  ])(
    "rejecting %s keeps the finished render exportable",
    (_, file, message) => {
      const before = run(validRender)
      expect(canExport(before)).toBe(true)

      const problem = validateUpload(file)
      expect(problem).toContain(message)
      const after = studioReducer(before, {
        type: "uploadRejected",
        message: problem!,
      })

      expect(after.notice).toBe(problem!)
      expect(after.renderError).toBe("")
      expect(canExport(after)).toBe(true)
      expect(after.output).toBe(before.output)

      // Slider changes after the rejection keep export working too.
      const rerendered = run([
        ...validRender,
        { type: "uploadRejected", message: problem! },
        { type: "render" },
        { type: "rendered", output: { id: "second" } },
      ])
      expect(canExport(rerendered)).toBe(true)
      expect(rerendered.output).toEqual({ id: "second" })
    }
  )

  test("the rejection message clears on the next accepted upload or when dismissed", () => {
    const rejected = run([
      ...validRender,
      {
        type: "uploadRejected",
        message: "Choose an image smaller than 20 MB.",
      },
    ])
    expect(studioReducer(rejected, { type: "uploadAccepted" }).notice).toBe("")
    expect(studioReducer(rejected, { type: "dismissNotice" }).notice).toBe("")
  })

  test("a render failure disables export of the unusable output", () => {
    const failed = run([
      ...validRender,
      { type: "render" },
      { type: "failed", message: "Rendering failed" },
    ])
    expect(failed.renderError).toBe("Rendering failed")
    expect(canExport(failed)).toBe(false)
    expect(studioReducer(failed, { type: "dismissNotice" }).renderError).toBe(
      "Rendering failed"
    )
    expect(canExport(studioReducer(failed, { type: "uploadAccepted" }))).toBe(
      false
    )

    const recovered = studioReducer(failed, {
      type: "rendered",
      output: { id: "fixed" },
    })
    expect(canExport(recovered)).toBe(true)
  })

  test("export waits for a render of the current source", () => {
    expect(canExport(initialStudioState())).toBe(false)
    expect(canExport(run([...validRender, { type: "render" }]))).toBe(false)
    expect(
      canExport(
        run([...validRender, { type: "load" }, { type: "sourceReady" }])
      )
    ).toBe(false)
  })

  test("accepts the supported formats under the size limit", () => {
    for (const type of ["image/png", "image/jpeg", "image/webp", "image/avif"])
      expect(validateUpload({ type, size: 20_000_000 })).toBeNull()
  })
})
