import { admin } from "@/content/admin"
import { fill, words } from "@/content/locale"
import type { AdminFeeState } from "@/lib/frais-inscription/rules"

const date = new Intl.DateTimeFormat("fr-BE", { dateStyle: "long", timeZone: "Europe/Brussels" })

/** The registration fee's state on the founders' pages (JAM-630): paid with its date, exempt, or not paid. */
function FeeState({ state }: { state: AdminFeeState }) {
  const t = words(admin).fraisInscription
  const text =
    state.kind === "payee"
      ? fill(t.payee, { date: date.format(state.paidAt) })
      : state.kind === "dispensee"
        ? t.dispensee
        : t.nonPayee
  return <span className="inline-flex rounded-capsule bg-perle px-3 py-1 text-legende whitespace-nowrap">{text}</span>
}

export { FeeState }
