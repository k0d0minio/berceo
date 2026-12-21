import Link from "next/link"

import { MobileIcon } from "@/components/berceo-icons"
import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/ui/empty-state"
import { Mark } from "@/components/ui/mark"
import { cn } from "@/lib/utils"
import { words } from "@/content/locale"
import { demandes } from "@/content/demandes"
import { messagerie } from "@/content/messagerie"
import { NEW_REQUEST_PATH } from "@/lib/demandes/paths"
import { professionLabel } from "@/lib/reservations/format"
import { conversationList } from "@/lib/messagerie/conversations"
import { listNight, messageWhen, preview } from "@/lib/messagerie/format"
import { conversationPath } from "@/lib/messagerie/paths"
import { isConversationOpen, type Side } from "@/lib/messagerie/rules"

/*
 * « Messages » (D-91): the viewer's conversations, the latest message first.
 * A row names the other person (the professional's profession for the family,
 * the family's first name only for the professional), the night, the first
 * line of the last message, and marks an unread or a closed conversation. The
 * guide's opening line heads the family's list. A row is a white card on the
 * pearl page, and an empty list is the taupe block (JAM-327).
 */

const t = words(messagerie)
const d = words(demandes)

async function ConversationList({ userId, side }: { userId: string; side: Side }) {
  const rows = await conversationList(userId, side)
  const now = new Date()

  return (
    <>
      <p className="max-w-2xl text-intro text-texte">
        {side === "famille" ? t.liste.introFamille : t.liste.introProfessionnelle}
      </p>
      {rows.length === 0 ? (
        <EmptyState icon={MobileIcon} text={t.liste.vide}>
          {side === "famille" ? (
            <Button asChild variant="taupe">
              <Link href={NEW_REQUEST_PATH}>{d.boutons.publier}</Link>
            </Button>
          ) : null}
        </EmptyState>
      ) : (
        <ul className="flex max-w-3xl flex-col gap-4">
          {rows.map((row) => (
            <li key={row.id}>
              <Link
                href={conversationPath(side, row.id)}
                prefetch={false}
                className="flex flex-col gap-2 rounded-carte bg-blanc px-6 py-5 transition-colors duration-200 ease-out hover:bg-beurre md:px-8"
              >
                <span className="flex flex-wrap items-center gap-2">
                  <span className="text-h3 font-bold text-texte">{row.firstName}</span>
                  {row.unread ? <Mark className="bg-beurre">{t.liste.nonLu}</Mark> : null}
                  {!isConversationOpen(row, now) ? (
                    <Mark className="border border-solid border-taupe bg-blanc">{t.liste.fermee}</Mark>
                  ) : null}
                  <time dateTime={row.lastMessageAt.toISOString()} className="ml-auto text-legende text-texte">
                    {messageWhen(row.lastMessageAt, now)}
                  </time>
                </span>
                {row.profession ? (
                  <span className="text-corps text-texte">{professionLabel(row.profession)}</span>
                ) : null}
                <span className="text-corps font-semibold text-texte">{listNight(row.nightDate)}</span>
                <span className={cn("truncate text-corps text-texte", row.unread && "font-semibold")}>
                  {preview(row.last)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

export { ConversationList }
