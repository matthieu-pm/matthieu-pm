export const acceptedTypes = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/avif",
]
export const maxUploadBytes = 20_000_000

export type UploadFile = { name: string; type: string; size: number }

/** Returns why a chosen file can't be used, or null when it can be loaded. */
export function validateUpload(file: { type: string; size: number }) {
  if (!acceptedTypes.includes(file.type))
    return "Choose a PNG, JPEG, WebP or AVIF image."
  if (file.size > maxUploadBytes) return "Choose an image smaller than 20 MB."
  return null
}

/** A decoded image the studio renders from. `generation` changes per source. */
export type StudioSource<Input, Image> = {
  input: Input
  filename: string
  image: Image
  generation: number
}

/** A finished render, tied to the source and filename it was made from. */
export type StudioOutput<Image> = {
  image: Image
  filename: string
  generation: number
}

/**
 * `renderError` means the output is unusable and blocks export. `notice` is
 * feedback that leaves the current source and output alone, like a rejected or
 * undecodable upload, or a failed export.
 */
export type StudioStatus<Input, Image> = {
  source: StudioSource<Input, Image> | null
  output: StudioOutput<Image> | null
  loading: boolean
  rendering: boolean
  renderError: string
  notice: string
}

export function emptyStudioStatus<Input, Image>(): StudioStatus<Input, Image> {
  return {
    source: null,
    output: null,
    loading: false,
    rendering: false,
    renderError: "",
    notice: "",
  }
}

export type RenderResult<Image> = { id: number; image?: Image; error?: string }

export type StudioDeps<Input, Image, Options> = {
  decode: (input: Input, maxWidth: number) => Promise<Image>
  postSource: (image: Image) => void
  postRender: (options: Options, id: number) => void
  onChange: (status: StudioStatus<Input, Image>) => void
  /** Debounces renders after option changes. Returns a cancel function. */
  schedule?: (run: () => void) => () => void
}

const debounce = (run: () => void) => {
  const timeout = setTimeout(run, 40)
  return () => clearTimeout(timeout)
}

/** The output that may be exported right now, or null when export is off. */
export function exportableOutput<Image>(status: StudioStatus<unknown, Image>) {
  const { source, output } = status
  if (status.loading || status.rendering || status.renderError) return null
  if (!source || !output || output.generation !== source.generation) return null
  return output
}

/**
 * Coordinates decoding, rendering and export for the studio. A replacement
 * image only becomes the source once it decodes; until then the previous
 * source, output and filename stay together.
 */
export class StudioController<Input, Image, Options> {
  status: StudioStatus<Input, Image> = emptyStudioStatus()
  private loadId = 0
  private pending: { input: Input; filename: string } | null = null
  private generation = 0
  private renderId = 0
  private renderGeneration = 0
  private cancelRender = () => {}
  private disposed = false

  constructor(
    private deps: StudioDeps<Input, Image, Options>,
    private options: Options,
    private maxWidth: number
  ) {}

  /** Validates a chosen file, then loads it or explains why it can't. */
  upload(file: Input & UploadFile) {
    const problem = validateUpload(file)
    if (problem) return this.update({ notice: problem })
    this.update({ notice: "" })
    void this.load(file, file.name)
  }

  async load(input: Input, filename: string) {
    const id = ++this.loadId
    this.pending = { input, filename }
    this.update({ loading: true })
    let image: Image
    try {
      image = await this.deps.decode(input, this.maxWidth)
    } catch (e) {
      if (this.disposed || id !== this.loadId) return
      this.pending = null
      this.update({
        loading: false,
        notice:
          e instanceof Error && e.message
            ? e.message
            : "Could not open this image. Try a PNG, JPEG, WebP or AVIF.",
      })
      return
    }
    if (this.disposed || id !== this.loadId) return
    this.pending = null
    const generation = ++this.generation
    this.update({
      loading: false,
      source: { input, filename, image, generation },
      output: null,
    })
    this.deps.postSource(image)
    this.requestRender(true)
  }

  setOptions(options: Options) {
    this.options = options
    if (this.status.source) this.requestRender(false)
  }

  /** Re-decodes the image being loaded, or the current one, at a new size. */
  setMaxWidth(maxWidth: number) {
    this.maxWidth = maxWidth
    const target = this.pending ?? this.status.source
    if (target) void this.load(target.input, target.filename)
  }

  handleResult(result: RenderResult<Image>) {
    if (this.disposed || result.id !== this.renderId) return
    const source = this.status.source
    if (result.error || !result.image || !source)
      return this.fail(result.error ?? "Could not render this image.")
    this.update({
      rendering: false,
      renderError: "",
      output: {
        image: result.image,
        filename: source.filename,
        generation: this.renderGeneration,
      },
    })
  }

  fail(message: string) {
    this.update({ rendering: false, renderError: message })
  }

  notify(message: string) {
    this.update({ notice: message })
  }

  dismissNotice() {
    this.update({ notice: "" })
  }

  dispose() {
    this.disposed = true
    this.cancelRender()
  }

  private requestRender(immediate: boolean) {
    this.cancelRender()
    const id = ++this.renderId
    this.renderGeneration = this.generation
    this.update({ rendering: true })
    const send = () => this.deps.postRender(this.options, id)
    if (immediate) send()
    else this.cancelRender = (this.deps.schedule ?? debounce)(send)
  }

  private update(patch: Partial<StudioStatus<Input, Image>>) {
    if (this.disposed) return
    this.status = { ...this.status, ...patch }
    this.deps.onChange(this.status)
  }
}
