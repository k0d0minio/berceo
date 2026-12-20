"use client"

import { useEffect, useRef, useState } from "react"

/*
 * The image of a dossier file. When the file cannot be served the broken
 * image gives way to one line; the "open in a new tab" link stays beside it.
 * React's onError alone misses a failure: the error can fire before
 * hydration, or on the detached element while a navigation holds the commit
 * for the image (React then drops the event). So on mount an image already
 * broken is caught, and one still loading gets a listener of its own.
 */
function DocumentImage({ src, alt, unavailable }: { src: string; alt: string; unavailable: string }) {
  const [failed, setFailed] = useState(false)
  const ref = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const img = ref.current
    if (!img) return
    const fail = () => setFailed(true)
    if (img.complete) {
      if (img.naturalWidth === 0) fail()
      return
    }
    img.addEventListener("error", fail)
    return () => img.removeEventListener("error", fail)
  }, [])

  if (failed) return <p className="p-4 text-corps text-taupe">{unavailable}</p>

  return (
    // eslint-disable-next-line @next/next/no-img-element -- a private file streamed per request, never optimised or cached
    <img ref={ref} src={src} alt={alt} onError={() => setFailed(true)} className="max-h-[36rem] w-full rounded-carte object-contain" />
  )
}

export { DocumentImage }
