export const acceptedTypes = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/avif",
]
export const maxUploadBytes = 20_000_000

/** Returns why a chosen file can't be used, or null when it can be loaded. */
export function validateUpload(file: { type: string; size: number }) {
  if (!acceptedTypes.includes(file.type))
    return "Choose a PNG, JPEG, WebP or AVIF image."
  if (file.size > maxUploadBytes) return "Choose an image smaller than 20 MB."
  return null
}

/**
 * Studio status. `renderError` means the output is unusable and blocks export.
 * `notice` is feedback that leaves the current output alone, like a rejected
 * upload or a failed export.
 */
export type StudioState<Output> = {
  busy: boolean
  output: Output | null
  renderError: string
  notice: string
}

export type StudioEvent<Output> =
  | { type: "load" }
  | { type: "sourceReady" }
  | { type: "render" }
  | { type: "rendered"; output: Output }
  | { type: "failed"; message: string }
  | { type: "uploadRejected"; message: string }
  | { type: "uploadAccepted" }
  | { type: "exportFailed"; message: string }
  | { type: "dismissNotice" }

export function initialStudioState<Output>(): StudioState<Output> {
  return { busy: true, output: null, renderError: "", notice: "" }
}

export function studioReducer<Output>(
  state: StudioState<Output>,
  event: StudioEvent<Output>
): StudioState<Output> {
  switch (event.type) {
    case "load":
      return { ...state, busy: true, renderError: "" }
    case "sourceReady":
      return { ...state, output: null }
    case "render":
      return { ...state, busy: true }
    case "rendered":
      return { ...state, busy: false, output: event.output, renderError: "" }
    case "failed":
      return { ...state, busy: false, renderError: event.message }
    case "uploadRejected":
    case "exportFailed":
      return { ...state, notice: event.message }
    case "uploadAccepted":
    case "dismissNotice":
      return { ...state, notice: "" }
  }
}

export function canExport(state: StudioState<unknown>) {
  return !state.busy && state.output !== null && !state.renderError
}
