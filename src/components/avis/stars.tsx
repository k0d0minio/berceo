import { avis } from "@/content/avis"
import { fill, words } from "@/content/locale"
import { MAX_SCORE, formatNote, type Scores } from "@/lib/avis/rules"
import type { Note } from "@/lib/avis/ratings"
import { cn } from "@/lib/utils"

/*
 * The stars (avis-etoiles, D-9, D-119): filled and rounded, as every icon of
 * the DA (JAM-300). A given star is sage, an empty one `texte` (pearl and taupe are under 3:1 on white). No outline, no
 * new colour, never red or green, no shadow. With `tone="beurre"` a given star
 * is butter yellow and an empty one taupe: the deck's testimonial stars
 * (slide 27, JAM-327), for a sage or taupe surface only, never white or pearl. `NoteDisplay` is a person's note wherever it shows, with
 * the value in text and the gardes count; `GivenRating` is the stars one side
 * gave on a garde, read-only, to that side only.
 */

const STAR_PATH =
  "M12 2.5l2.94 5.96 6.58.96-4.76 4.64 1.12 6.55L12 17.52l-5.88 3.09 1.12-6.55L2.48 9.42l6.58-.96L12 2.5z"

type StarTone = "sauge" | "beurre"

const starTones: Record<StarTone, { filled: string; empty: string }> = {
  sauge: { filled: "text-icone", empty: "text-texte" },
  beurre: { filled: "text-beurre", empty: "text-taupe" },
}

function Star({
  filled,
  tone = "sauge",
  className,
}: {
  filled: boolean
  tone?: StarTone
  className?: string
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      className={cn("size-5 shrink-0", filled ? starTones[tone].filled : starTones[tone].empty, className)}
    >
      <path
        d={STAR_PATH}
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Five stars filled to `value` (0 to 5, tenths included), for the eye only. */
function StarRow({ value, tone = "sauge", className }: { value: number; tone?: StarTone; className?: string }) {
  const percent = Math.max(0, Math.min(100, (value / MAX_SCORE) * 100))
  return (
    <span className={cn("relative inline-flex", className)} aria-hidden="true">
      <span className="flex gap-0.5">
        {Array.from({ length: MAX_SCORE }, (_, i) => (
          <Star key={i} filled={false} tone={tone} />
        ))}
      </span>
      <span className="absolute inset-y-0 left-0 flex gap-0.5 overflow-hidden" style={{ width: `${percent}%` }}>
        {Array.from({ length: MAX_SCORE }, (_, i) => (
          <Star key={i} filled tone={tone} />
        ))}
      </span>
    </span>
  )
}

function gardesLine(gardes: number): string | null {
  const t = words(avis).note
  if (gardes <= 0) return null
  return gardes === 1 ? t.garde : fill(t.gardes, { n: String(gardes) })
}

/**
 * A person's note (D-119): the stars and the value, or « Pas encore de note »; the gardes count, hidden at zero.
 * The « · » before the count sits in the gap left of its item; when the count wraps to a line of its own, the
 * dot falls left of the list and the list's horizontal clip hides it, at any container width.
 */
function NoteDisplay({
  note,
  label,
  tone = "sauge",
  className,
}: {
  note: Note
  label?: string
  tone?: StarTone
  className?: string
}) {
  const t = words(avis).note
  const gardes = gardesLine(note.gardes)
  return (
    <div className={className}>
      <ul className="flex flex-wrap items-center gap-x-3 gap-y-1 overflow-x-clip text-corps text-taupe">
        {label ? <li className="font-semibold">{label}</li> : null}
        {note.note === null ? (
          <li>{t.aucune}</li>
        ) : (
          <li>
            <span role="img" aria-label={fill(t.accessible, { note: formatNote(note.note) })} className="inline-flex items-center gap-2">
              <StarRow value={note.note} tone={tone} />
              <span aria-hidden="true" className="font-semibold">
                {formatNote(note.note)}
              </span>
            </span>
          </li>
        )}
        {gardes ? (
          <li className="relative basis-full sm:basis-auto">
            <span aria-hidden="true" className="absolute top-0 -left-3 w-3 text-center">
              ·
            </span>
            {gardes}
          </li>
        ) : null}
      </ul>
    </div>
  )
}

/** One criterion's whole stars as text for screen readers, « 3 étoiles sur 5 ». */
function starsText(n: number): string {
  const t = words(avis).formulaire
  return fill(n === 1 ? t.etoile : t.etoiles, { n: String(n) })
}

/** The stars this side gave on a garde, criterion by criterion, read-only (D-117). */
function GivenRating({
  labels,
  scores,
  date,
  publication,
  className,
}: {
  labels: readonly string[]
  scores: Scores
  date: string
  /** When the avis counts in the note: the double-blind line, under the date. */
  publication?: string
  className?: string
}) {
  const t = words(avis).donne
  return (
    <section className={cn("flex flex-col gap-3", className)}>
      <h2 className="text-h3 font-bold text-taupe">{t.titre}</h2>
      <p className="text-legende text-taupe">{fill(t.date, { date })}</p>
      {publication ? <p className="text-corps text-taupe">{publication}</p> : null}
      <dl className="flex flex-col gap-2">
        {labels.map((label, i) => (
          <div key={label} className="flex flex-wrap items-center justify-between gap-x-4">
            <dt className="text-corps font-semibold text-taupe">{label}</dt>
            <dd>
              <span role="img" aria-label={starsText(scores[i])} className="inline-flex">
                <StarRow value={scores[i]} />
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

/** Her own note on her home (D-121): the aggregate and the gardes count, never a single rating. A white card on the pearl page (JAM-327). */
function OwnNote({ note, className }: { note: Note; className?: string }) {
  const t = words(avis).note
  return (
    <section className={cn("flex max-w-2xl flex-col gap-3 rounded-carte bg-blanc px-6 py-6 md:px-8", className)}>
      <h2 className="text-h3 font-bold text-taupe">{t.vous}</h2>
      <NoteDisplay note={note} />
      <p className="text-legende text-taupe">{t.explication}</p>
    </section>
  )
}

export { GivenRating, NoteDisplay, OwnNote, Star }
