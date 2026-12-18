import images from '../data/images'
import imageAlt from '../data/imageAlt'

const PLACEHOLDER = 'data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800"><rect width="100%" height="100%" fill="#C9D3CD"/><text x="50%" y="50%" font-family="sans-serif" font-size="22" fill="#1F3D33" text-anchor="middle">Photo</text></svg>'
)

// Tries `src`, then `fallback` if given, then a tinted placeholder. The
// fallback lets a page reference a photo that hasn't been added yet without
// the layout showing a hole in the meantime.
//
// Two things are added here rather than at every call site, from the manifest
// scripts/images.mjs builds out of the files themselves:
//
// The picture's real width and height, so the browser can leave exactly the
// right gap before the photo arrives instead of laying the page out without it
// and shoving everything down when it lands. Those are the page's own
// dimensions, not a size it is displayed at — the CSS still decides that — and
// what the browser takes from them is the shape.
//
// And the WebP written beside each photograph, which is the same picture at
// about two-thirds the bytes. If one is ever missing or refused, onError puts
// the original file back, so the worst case is the page it had before.
// `priority` marks the one image a page should fetch before anything else:
// the big one in the first screen, which is usually what Largest Contentful
// Paint is timing. It drops loading="lazy" (a lazy image is fetched late by
// definition) and asks the browser to put it at the front of the queue.
//
// At most one image per page should carry it. Promoting a second, or one that
// is below the fold, does not make that image early — it makes the real one
// late, because they are then competing for the same connection.
export default function Img({ src, fallback, alt = '', priority = false, ...rest }) {
  const meta = images[src]

  // A call site that describes the picture itself wins; otherwise the
  // description belonging to that photograph is used, and a photograph with
  // none stays decorative. See data/imageAlt.js for which is which and why.
  const described = alt || imageAlt[src] || ''

  const onError = (e) => {
    const el = e.currentTarget

    // A WebP that will not load falls back to the file it was made from before
    // anything else is tried: the photograph is there, only the format failed.
    if (meta && !el.dataset.triedOriginal && el.getAttribute('src') === meta.webp) {
      el.dataset.triedOriginal = '1'
      el.src = src
      return
    }
    if (fallback && !el.dataset.fellBack) {
      el.dataset.fellBack = '1'
      el.src = fallback
      // a stand-in is not the subject the alt text describes, so it becomes decorative
      el.alt = ''
      return
    }
    el.onerror = null
    el.src = PLACEHOLDER
  }

  return (
    <img
      src={meta ? meta.webp : src}
      alt={described}
      {...(priority ? { fetchpriority: 'high' } : { loading: 'lazy' })}
      {...(meta ? { width: meta.w, height: meta.h } : null)}
      onError={onError}
      {...rest}
    />
  )
}
