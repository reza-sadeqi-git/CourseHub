import { useState } from 'react'

export default function ImageWithFallback({ src, alt }) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) return <div className="cd-avatar cd-avatar-fallback">No image</div>
  return <img className="cd-avatar" src={src} alt={alt} onError={() => setFailed(true)} />
}
