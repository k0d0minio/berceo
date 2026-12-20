import type { Metadata } from "next";

import { Charte } from "@/components/professionnelle/charte";
import { SpaceHeading } from "@/components/shell/space-shell";
import { charte } from "@/content/charte";
import { words } from "@/content/locale";
import { requireAccess } from "@/lib/auth/guard";
import { FAMILY_CHARTER_PATH } from "@/lib/famille/paths";
import { familyTab } from "@/lib/famille/tab-title";

const t = words(charte);

export const metadata: Metadata = {
  title: familyTab(t.onglet),
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/*
 * The professionals' charter, opened from the family's home: the same text as
 * `/charte-des-professionnelles`, inside her signed-in shell so she keeps her
 * navigation (round 2, JAM-301). The shell shows the greeting as a
 * paragraph and the charter's title as the page's H1; the sommaire and the
 * sections are H2 under it.
 */
export default async function CharteFamillePage() {
  const user = await requireAccess(FAMILY_CHARTER_PATH);
  return (
    <>
      <SpaceHeading user={user} title={t.title} />
      {/* A long text reads on white (DA, slide 14; JAM-327). */}
      <div className="max-w-2xl rounded-carte bg-blanc px-6 py-8 md:px-10">
        <Charte level={1} hideTitle />
      </div>
    </>
  );
}
