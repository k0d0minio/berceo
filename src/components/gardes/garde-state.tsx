import { gardes } from "@/content/gardes"
import { words } from "@/content/locale"
import type { GardeDisplayState } from "@/lib/gardes/rules"
import { Mark } from "@/components/ui/mark"
import { cn } from "@/lib/utils"

/*
 * The garde's state as a mark (D-17, D-109): « À venir », « En cours »,
 * « Terminée », « Annulée ». The request card's status mark, flat, taupe ink on
 * white; en cours on butter yellow, the DA's only accent, never red or green
 * (D-24).
 */
function GardeStateMark({ state, className }: { state: GardeDisplayState; className?: string }) {
  const t = words(gardes).etats
  return (
    <Mark
      className={cn(
        "border border-solid border-taupe",
        state === "en_cours" ? "bg-beurre" : "bg-blanc",
        className
      )}
    >
      {t[state]}
    </Mark>
  )
}

export { GardeStateMark }
