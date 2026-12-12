export function VideoSources({
  src,
  onError,
}: {
  src: string
  onError: () => void
}) {
  return (
    <>
      <source src={src} type='video/mp4; codecs="avc1"' />
      <source
        src={src.replace(/\.mp4(?=[?#]|$)/, ".webm")}
        type="video/webm"
        onError={onError}
      />
    </>
  )
}
