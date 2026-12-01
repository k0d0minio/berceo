# Spec: Nous aimerions une page "nos partenaires" en plus avec un formulaire

- ticket: JAM-628
- requests: JAM-628
- touches: src/app/(public)/nos-partenaires/, src/content/partenaires.ts, src/content/common.ts, src/lib/contact/, src/components/contact/, src/components/shell/public-footer.tsx, src/app/sitemap.ts, src/content/vitrine.test.ts, README.md, CLAUDE.md
- complexity: standard

## Problem

Berceo has no page for brands. The client asks for a page « Nos partenaires » with a form. A brand that wants to work with Berceo fills in the form, and Berceo receives it by e-mail. The page will also hold the partners' advertisements. Decision of Jamie, 2026-12-01: "make it simple but make it work".

## Proposed change

A public page `/nos-partenaires`. It has the DA's banner, a section for the partners' advertisements, and a short form for a brand. The form has four fields: the name, the brand, the e-mail address and the message. The form sends one e-mail to the address of `CONTACT_EMAIL`, the same address as « Contact ». The form uses the rules of the contact form: the trap field, the required fields, the 2 000 characters, the limit of 5 messages for each hour and each visitor. The advertisement section shows a short text until the first partner arrives. The footer has a link « Nos partenaires ». The sitemap has the page.

## Acceptance criteria

- [ ] JAM-628#AC-1: WHEN a person opens /inscription-famille THE ACCUEIL HISTOIRE NOS GARDES DE NUIT TARIFS CONTACT SHALL Nous aimerions une page "nos partenaires" en plus avec un formulaire. Comme ça si l'une ou l'autre marque souhaite bosse (verify: operator)
- [ ] The page `/nos-partenaires` shows the banner, the advertisement section and the form. (verify: agent)
- [ ] A brand sends the form with valid fields. Berceo receives one e-mail at the address of `CONTACT_EMAIL`, with the brand's name in the subject and the writer's address in Reply-To. (verify: operator)
- [ ] An empty name, an empty brand, a bad e-mail address or an empty message blocks the form, and the field shows in red. (verify: CI)
- [ ] A value in the trap field sends no e-mail. The sixth message in one hour from one visitor sends no e-mail. (verify: CI)
- [ ] The footer of each public page has the link « Nos partenaires ». The sitemap has `/nos-partenaires`. (verify: CI)
- [ ] Where `CONTACT_EMAIL` is empty, the page is not found, and the footer and the sitemap do not name it. (verify: CI)

## Out of scope

- Real partner advertisements, their images and their links. The section is empty and styled.
- A link in the header. The header is the deck's slide 19, and a DA change needs Surya's written approval.
- A database table or a migration. Nothing is stored.
- A second e-mail address for partners. The form uses `CONTACT_EMAIL`.

## Open questions

- Defaults that Jamie can change at review: the link is in the footer only; the address is `CONTACT_EMAIL`; the page follows the contact page and is not found where that address is empty; the counter of 5 messages for each hour is shared with « Contact ».
- Every word on the page is ours and carries `@relecture` for Surya.
