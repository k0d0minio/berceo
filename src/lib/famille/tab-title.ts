import { common } from "@/content/common"
import { words } from "@/content/locale"

/** The tab title of a page of the family space: « <page> | Berceo ». */
export function familyTab(page: string): string {
  return `${page} | ${words(common).name}`
}
