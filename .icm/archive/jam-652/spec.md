# Spec: Précisions d'accès après l'adresse des familles

- ticket: JAM-652
- requests: JAM-652
- touches: src/db/schema.ts, drizzle/, src/lib/famille/validation.ts, src/lib/famille/limits.ts, src/lib/famille/profile.ts, src/components/famille/profile-form.tsx, src/app/(portail)/espace/famille/profil/actions.ts, src/app/(portail)/espace/famille/profil/page.tsx, src/lib/reservations/bookings.ts, src/app/(portail)/espace/professionnelle/gardes/[id]/page.tsx, src/content/famille.ts, src/content/professionnelle.ts, README.md
- complexity: standard

## Problem

Sur « Mon profil », la famille donne la rue, le numéro et la boîte. Elle ne peut rien
ajouter pour aider la professionnelle à trouver la maison et à se garer. Le client
demande un « mini encadré » après l'adresse, pour des précisions comme « on a une place
de garage » ou « tu peux te garer dans la rue ».

## Proposed change

Sur « Mon profil », un petit champ de texte facultatif suit les champs de l'adresse :
« Précisions pour trouver votre domicile ». Une aide courte donne des exemples
(stationnement, entrée, sonnette, étage). Le texte a 300 caractères au plus. La famille
peut le changer ou le vider à tout moment.

La professionnelle réservée lit ces précisions sur la page de sa garde, sous l'adresse,
aux mêmes conditions que l'adresse (D-15) : seulement sur sa propre garde, et seulement
quand l'adresse est révélée. Aucune autre page ne montre ces précisions : pas la demande,
pas la recherche, pas le profil public, pas les e-mails. La suppression du compte efface
le texte avec l'adresse.

Quand la demande a une adresse de nuit différente du profil, la professionnelle ne voit
pas les précisions du profil (Q1, Jamie, 2026-12-03).

## Acceptance criteria

- [ ] JAM-652#AC-1: WHEN a person opens /espace/famille/profil THE rue SHALL pourrais tu rajouter après l'adresse des familles un mini encadré qui permet à la famille de donner des précisions en + (verify: agent)
- [ ] On /espace/famille/profil, an optional text box with a French label and a short help text follows the street, number and box fields. (verify: agent)
- [ ] The family saves a text of at most 300 characters. A longer text blocks the form with a French error on the field. An empty box saves no text. (verify: CI)
- [ ] After a save and a reload, the box shows the saved text. (verify: agent)
- [ ] On the page of her own booked garde, the professional sees the text under the family's address, when the address shows and the text is not empty. (verify: agent)
- [ ] No other page and no e-mail shows the text, and a professional sees no text on a garde that is not hers. (verify: CI)
- [ ] The deletion of the family's account clears the text. (verify: CI)

## Out of scope

- A different text for each request, when the night's address differs from the profile (Q1).
- The text in the e-mails, in the request card and in the conversation.
- A change of the address fields themselves.

## Open questions

- none. Q1 : seulement si l'adresse de la nuit est celle du profil (Jamie, 2026-12-03, dans le chat).
