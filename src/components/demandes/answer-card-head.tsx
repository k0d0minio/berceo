import { NoteDisplay } from "@/components/avis/stars"
import { EuroIcon } from "@/components/icons"
import { AdaptedTimes } from "@/components/reservations/adapted-times"
import { ProfessionalPhoto } from "@/components/reservations/professional-photo"
import type { Profession } from "@/db/schema"
import type { Note } from "@/lib/avis/ratings"
import { extraHourLine, professionLabel, rateLine } from "@/lib/reservations/format"

/*
 * The head of a professional's answer card, on a one-night request and on a
 * regular one: photo, prénom, profession, note, rates and adapted times.
 */

function AnswerCardHead({
  photoId,
  firstName,
  profession,
  note,
  nightRateEur,
  extraHourRateEur,
  lignes,
}: {
  photoId: string | null
  firstName: string
  profession: Profession | null
  note: Note
  nightRateEur: number
  extraHourRateEur: number | null
  lignes: readonly string[]
}) {
  return (
    <>
      <div className="flex items-center gap-4">
        <ProfessionalPhoto photoId={photoId} prenom={firstName} className="size-16" />
        <div className="flex flex-col gap-1">
          <h3 className="text-h3 font-bold text-taupe">{firstName}</h3>
          <p className="text-corps text-taupe">{professionLabel(profession)}</p>
        </div>
      </div>
      <NoteDisplay note={note} />
      <div className="flex items-start gap-3 text-corps">
        <EuroIcon aria-hidden className="mt-0.5 size-6 shrink-0 text-taupe" />
        <div className="flex min-w-0 flex-col">
          <p className="font-semibold text-taupe">{rateLine(nightRateEur)}</p>
          {extraHourRateEur ? <p className="font-semibold text-taupe">{extraHourLine(extraHourRateEur)}</p> : null}
        </div>
      </div>
      <AdaptedTimes prenom={firstName} lignes={lignes} />
    </>
  )
}

export { AnswerCardHead }
