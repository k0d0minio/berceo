import type { Metadata } from "next";

import { FormMessage } from "@/components/auth/field";
import { AccountBlock } from "@/components/compte/account-block";
import { ProfileForm } from "@/components/famille/profile-form";
import { SpaceHeading } from "@/components/shell/space-shell";
import { famille } from "@/content/famille";
import { words } from "@/content/locale";
import { requireAccess } from "@/lib/auth/guard";
import { withQuery } from "@/lib/auth/routing";
import { PROFILE_PATH, safeProfileReturn } from "@/lib/famille/paths";
import { ownFamilyProfile } from "@/lib/famille/profile";

import { saveProfile } from "./actions";
import { familyTab } from "@/lib/famille/tab-title";

const t = words(famille).profil;
const completer = words(famille).accueil.completer;

export const metadata: Metadata = {
  title: familyTab(t.titre),
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/*
 * The family's profile: her details, her commune and her private address.
 * `?completer=1` is where the request form sends her while no commune is saved.
 * « Mon compte » at the bottom signs her out, pauses or deletes her account (JAM-651).
 */
export default async function ProfilFamillePage({
  searchParams,
}: {
  searchParams: Promise<{ completer?: string; retour?: string }>;
}) {
  const query = await searchParams;
  const user = await requireAccess(withQuery(PROFILE_PATH, query));
  const profile = await ownFamilyProfile(user.id);
  const askToComplete = query.completer === "1" && !profile?.locality;

  return (
    <>
      <SpaceHeading user={user} title={t.titre} />
      {askToComplete ? (
        <FormMessage>
          <span className="font-semibold">{completer.titre}</span> {completer.texte}
        </FormMessage>
      ) : null}
      <p className="max-w-2xl text-intro text-texte">{t.intro}</p>
      <ProfileForm
        action={saveProfile}
        retour={safeProfileReturn(query.retour)}
        defaults={{
          prenom: user.firstName,
          nom: user.lastName,
          email: user.email,
          telephone: user.phone ?? "",
          locality: profile?.locality ?? null,
          rue: profile?.street ?? "",
          numero: profile?.houseNumber ?? "",
          boite: profile?.box ?? "",
          acces: profile?.accessNotes ?? "",
          contexte: profile?.context ?? "",
        }}
      />
      <AccountBlock side="famille" lastName={user.lastName} />
    </>
  );
}
