import Link from "next/link"
import type { ReactNode } from "react"

import { abonnements } from "@/content/abonnements"
import { words } from "@/content/locale"
import { SUBSCRIPTION_PATH } from "@/lib/abonnements/paths"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { startNightPassAction, startSubscriptionAction } from "@/app/(portail)/espace/famille/abonnement/actions"
import { NIGHT_PASS_CHOICE, type SignupChoice } from "@/lib/abonnements/rules"

/*
 * The one line that takes the place of an action a family without a
 * subscription cannot do (abonnements-acces), with the link to « Votre
 * abonnement ». The page decides where it goes, from `familyMay`.
 */

const t = words(abonnements).requis

/*
 * The two « Publier » pages (JAM-871) are themselves the action: they say what
 * a paid plan opens and offer one button. `toFinish` is the plan she chose and
 * did not pay (`planToFinish`), else the button leads to the plans.
 */
type PublishPlan = { toFinish: SignupChoice | null }

function SubscriptionRequired(
  props: { className?: string } & ({ publier: PublishPlan; action?: never } | { action: ReactNode; publier?: never }),
) {
  const { className, publier, action } = props
  const [avant, apres] = t.texte.split("{action}")
  if (publier) {
    const { toFinish } = publier
    const a = words(abonnements).accueil
    return (
      <div className={cn("flex max-w-2xl flex-col items-start gap-4", className)}>
        <p className="text-corps text-taupe">{t.ouvre}</p>
        {toFinish === NIGHT_PASS_CHOICE ? (
          <form action={startNightPassAction}>
            <Button type="submit">{a.finaliserNuit}</Button>
          </form>
        ) : toFinish ? (
          <form action={startSubscriptionAction.bind(null, toFinish)}>
            <Button type="submit">{a.finaliser}</Button>
          </form>
        ) : (
          <Button asChild>
            <Link href={SUBSCRIPTION_PATH}>{a.voir}</Link>
          </Button>
        )}
      </div>
    )
  }
  return (
    <p className={cn("max-w-2xl text-corps text-taupe", className)}>
      {avant}
      {action}
      {apres}{" "}
      <Link href={SUBSCRIPTION_PATH} className="font-semibold text-taupe underline underline-offset-4">
        {t.lien}
      </Link>
    </p>
  )
}

export { SubscriptionRequired }
