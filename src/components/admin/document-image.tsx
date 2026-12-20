"use client"

import { useEffect, useRef, useState } from "react"

/*
 * The image of a dossier file. When the file cannot be served the broken
 * image gives way to one line; the "open in a new tab" link stays beside it.
 * An image that failed before hydration is caught on mount.
 */
function DocumentImage({ src, alt, unavailable }: { src: string; alt: string; unavailable: string }) {
  const [failed, setFailed] = useState(false)
  const ref = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const img = ref.current
    if (img && img.complete && img.naturalWidth === 0) setFailed(true)
  }, [])

  if (failed) return <p className="p-4 text-corps text-taupe">{unavailable}</p>

  return (
    // eslint-disable-next-line @next/next/no-img-element -- a private file streamed per request, never optimised or cached
    <img ref={ref} src={src} alt={alt} onError={() => setFailed(true)} className="max-h-[36rem] w-full rounded-carte object-contain" />
  )
}

export { DocumentImage }
