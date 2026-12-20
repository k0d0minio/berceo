import type { ReactNode } from "react";

import { PublicFooter } from "@/components/shell/public-footer";
import { PublicHeader } from "@/components/shell/public-header";
import { PublicMain, PublicPending } from "@/components/shell/link-pending";

/*
 * Every public page: the header, the page, the footer. The vitrine's pages
 * and the design-system reference live in this group.
 */
export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <PublicPending>
      <div className="flex min-h-dvh flex-col">
        <PublicHeader />
        <PublicMain>{children}</PublicMain>
        <PublicFooter />
      </div>
    </PublicPending>
  );
}
