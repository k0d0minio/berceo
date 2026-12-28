# Design system: Berceo

What a builder reads before any UI change. One home for each rule: the tokens' values live in
`src/app/globals.css` (colours, type sizes, radii) and `src/app/fonts.ts` (typefaces); this file
names them and says when to use each. The system is Surya's web art direction (the DA, `Direction
artistique web.pdf`) as the code applies it. The live reference is `/design-system` and
`/design-system/portail` (UAT and previews).

## Tokens
| Role | Token | Use for |
|---|---|---|
| main background | `blanc` (`bg-blanc`, `background`) | the page, sections, white cards and panels |
| identity | `sauge` (`bg-sauge`, `border-sauge`, `primary`) | surfaces, outlines, the zone cards sit on (`CardField`); never text |
| icon | `icone` (`text-icone`) | an icon in the identity colour: the only sage `text-` may paint |
| text and support | `taupe` (`text-taupe`, `bg-taupe`, `foreground`) | all text on white, pearl and butter; editorial blocks with white text |
| text on white | `texte` (`text-texte`) | text on white: a darkened taupe, AA contrast |
| text on sage | `encre-sauge` (`text-encre-sauge`) | the text on the sage block |
| discreet surface | `perle` (`bg-perle`, `border-perle`, `border`, `muted`) | small surfaces (chip, field, calendar day), separators, card edges |
| accent | `beurre` (`bg-beurre`, `accent`) | hover of buttons, warning blocks, illustrative icons on taupe |
| field border | `input` (= taupe, `border-input`) | the border of a field |
| focus | `ring` (= sauge; white on sage and taupe via `[--ring:var(--blanc)]`) | the focus outline |
| danger | `rouge-confirmation` (`destructive`, `text-destructive`) | a refuse or cancel answer; a field that blocks a form |
| confirm | `vert-confirmation` | the confirming answer of a dialog |

Text follows the background: taupe on blanc, perle and beurre; blanc on sauge and taupe
(`src/app/text-colour.test.ts` checks it). Only these colours exist: Tailwind's palette is off.

Type: `text-h1` (H1, Comodo), `text-h2` (H2, Comodo), `text-nav` (navigation, Comodo), `text-h3`
(H3, Nunito bold), `text-intro` (introduction paragraph), `text-corps` (body, the default),
`text-bouton` (buttons), `text-champ` (fields), `text-legende` (captions, helper and error lines,
chips). Each is responsive on its own (mobile size, then the md size). Comodo is set with
`font-display` (uppercase, weight 500, wide spacing) for H1, H2, navigation and short taglines;
everything else is Nunito (`font-sans`) at 400, 600 (`font-semibold`) or 700 (`font-bold`).
Spacing: Tailwind's default scale; the content column is `max-w-6xl` with gutters `px-4
md:px-8`; a paragraph's measure is `max-w-2xl`; a card's padding is `--card-spacing` (8, sm 5).
Radius: `rounded-carte` (32 px) for blocks, cards, panels and textareas; `rounded-capsule` for
buttons, fields and chips; `rounded-md` for the focus outline of a text link; `rounded-full` for
photos. Shadow: none, anywhere. Focus: one 2 px outline in `ring`, offset 3 px, never a shadow.
Motion: `duration-200 ease-out`; a button grows to 1.03 on hover, not under reduced motion.
Surfaces: `motif-raye` (white and taupe stripes, text never on it), `voile-perle` (pearl at 75 %,
never over stripes), `espace-blanc` (signed-in spaces: a white panel gets a pearl border).

## Components
| Component | File | Variants | Use when | Not for |
|---|---|---|---|---|
| `Button` | `src/components/ui/button.tsx` | variant by the background it sits on: `blanc` (default), `raye`, `sauge`, `taupe`; `rouge` (the founders' refuse); `vert` (the confirming answer); size `default`, `icon` | every action; a link that looks like a button (`buttonVariants` with `asChild`) | a text link inside a sentence |
| `Card` and parts | `src/components/ui/card.tsx` | tone `blanc`, `taupe`, `sauge`; size `default`, `sm` | a content block with a title | a full-width band (`VitrineSection`, `StripedSection`) |
| `CardField` | `src/components/ui/card-field.tsx` | none | the sage zone under a list of white cards | text placed straight on sage |
| `Input` | `src/components/ui/input.tsx` | none | a one-line field | a field with label and error: use `Field` |
| `Field`, `FieldError`, `FormMessage`, `BlockingCount`, `useFocusFirstBlocking` | `src/components/auth/field.tsx` | none | a labelled field; the red line under a blocking field; a message for the whole form; the count of blocking fields | success lines (a `role="status"` line) |
| `Textarea` | `src/components/ui/textarea.tsx` | none | long text, in `rounded-carte` | a one-line field (`Input`) |
| `Select` | `src/components/ui/select.tsx` | none | a choice in a native `<select>`, in a capsule | |
| `PasswordInput` | `src/components/auth/password-input.tsx` | none | a password, with show/hide | |
| `ConfirmDialog` | `src/components/ui/confirm-dialog.tsx` | answer tone `sensible` (red), `confirmation` (green) | any confirmation before an act; a reason field as children | information that needs no answer |
| `AlertDialog` | `src/components/ui/alert-dialog.tsx` | none | only through `ConfirmDialog` | direct use |
| `EmptyState` | `src/components/ui/empty-state.tsx` | `title` optional | an empty list or a page with nothing yet; the way out as a `taupe` Button | a search with no result (`NoResult`) |
| `Table` and parts | `src/components/ui/table.tsx` | none | the founders' tables, inside a white `rounded-carte` card | lists for families and professionals (cards) |
| `StripedSection` | `src/components/ui/striped-section.tsx` | `ornament` | a striped band with one taupe block | two in a row; a translucent block on it |
| `TranslucentBlock` | `src/components/ui/translucent-block.tsx` | none | short text or fields over a photo or a coloured band | long text; over stripes |
| `KeepWords`, `keepWordsIn` | `src/components/ui/keep-words.tsx` | none | every title (breaks between words only) | body text |
| `Progress` | `src/components/ui/progress.tsx` | none | a progress bar | |
| icons | `src/components/icons.tsx` | Phosphor, fill weight only | functional icons (menu, check, caret) | illustration |
| illustrative icons | `src/components/berceo-icons.tsx` | Surya's drawings | decoration in taupe blocks (butter) and cards | controls |
| `BerceoLogomark`, `BerceoWordmark` | `src/components/berceo-logo.tsx` | none | the logo | |
| `SpaceShell`, `PortalShell` | `src/components/shell/space-shell.tsx`, `portal-shell.tsx` | none | a page of a signed-in space | the public site |
| `AdminShell` | `src/components/admin/admin-shell.tsx` | none | a founders' back-office page | |
| `PublicHeader`, `MobileMenu`, `PublicFooter` | `src/components/shell/` | none | the public site, through `src/app/(public)/layout.tsx` | |
| `PageHeader`, `VitrineSection` | `src/components/vitrine/page-header.tsx`, `section.tsx` | none | a vitrine page's title; a vitrine band | signed-in spaces |
| `NoteDisplay`, `StarRow`, `GivenRating` | `src/components/avis/stars.tsx` | `tone` (StarRow) | showing a rating | entering one (`StarInput` in `avis/rating-form.tsx`) |
| `Mark` | `src/components/ui/mark.tsx` | `className` (fill, border) | a flat status or label pill | |
| `GardeStateMark` | `src/components/gardes/garde-state.tsx` | by state | a garde's state, built on `Mark` | other statuses |

## Patterns
- **Forms and errors**: `Field` for each field; long text is a `Textarea`,
  often with a live counter (`aria-live="polite"`); choices are a
  `Select`. A blocking field turns its border `destructive` and shows
  `FieldError` under it; `BlockingCount` above the buttons; a refused submit focuses the first
  blocking field. A message for the whole form is `FormMessage`.
- **Action principale**: a page has at most one filled button, its main action. Every other action
  is a `blanc` or `raye` (outline) button, or a text link. In a list of cards, each card has at most
  one action, the same on every card. The main button's colour follows its background: `taupe` on
  white, pearl or sage; `sauge` on a photo (the top of the home page)
  and on a taupe card (the bottom of Comment ça marche). `EmptyState` already ends on a `taupe` button. Shown on `/design-system`, in the buttons section.
- **Empty states**: `EmptyState`, with one illustrative icon and the way out as a `taupe` Button.
- **Loading and pending**: the family space's frame (header, menu, footer) stays while a page loads, and only the
  content shows the spinner (`role="status"`, from each `loading.tsx`). While an action runs, its button is
  `disabled` and its label becomes the « … en cours » text from the content catalogue.
- **Feedback**: failure is `FieldError` and `FormMessage` (`role="alert"`); success is a
  `role="status"` line (`max-w-xs text-legende text-taupe`) beside the button, or a notice shown in
  `FormMessage` on the next page. A warning is a `rounded-carte bg-beurre` block.
- **Before a destructive act**: `ConfirmDialog`, red answer for the sensitive choice, green for
  the confirming one; focus starts on the answer that changes nothing.
- **Navigation**: public pages get the header, mobile menu and footer from the `(public)` layout;
  signed-in pages use `SpaceShell`; the back office uses `AdminShell`. A standalone text link is
  `font-semibold text-taupe underline underline-offset-4` (with `text-corps`, and `w-fit
  rounded-md` for its focus outline); a link inside a sentence is `text-taupe underline`.
- **Lists and tables**: families and professionals see cards (`RequestCard`, `ProfessionalCard`)
  on a `CardField`; the founders see a `Table` in a white card that scrolls sideways on a phone.
- **Dialogs**: only `ConfirmDialog`: a white 32 px panel, taupe border, the page veiled in
  `voile-perle`; Escape closes it and focus returns to the trigger.

## Voice
French, always `vous`. Surya's editorial guide (D-19): no exclamation mark, no em dash, no
ellipsis, the validated lexicon. All copy lives in `src/content/<area>.ts` (`catalogue`, `words`,
`fill`); a component carries no literal text; an entry Surya has not checked is marked
`@relecture`. The names of things, one each: « garde » (one night of care), « demande »,
« réservation », « professionnelle » (« moonie » is the brand name, on the home page and in the
calls to action only), « famille », « abonnement », « espace famille ». Buttons say the act, in
the first person or the infinitive: « Je cherche une garde de nuit », « Créer mon compte »,
« Envoyer mon avis », « Se connecter ». A dialog's answers each say what they do: « Oui, me
déconnecter » / « Non, rester connecté ». An error says what blocks and how to fix it, under the
field, in red.

## Do not
- A raw colour, a hex, or a Tailwind colour outside `globals.css` (mail HTML in
  `src/lib/email/templates.ts` and `src/app/theme-color.ts` are the two exceptions: neither reads CSS).
- Sage text (`text-sauge`); text straight on the stripes or on `CardField`.
- A shadow, a gradient other than `motif-raye`, a second focus style.
- `text-sm`, `text-lg` or another Tailwind size, or an arbitrary `text-[...]`: use the type tokens.
- `font-medium` or `font-light`: Nunito is loaded at 400, 600 and 700 only.
- A second component for a job one already does: a status chip, a field error or a button made by hand.
- shadcn's aliases (`bg-primary`, `bg-muted`) in new code: name the DA colour.
- Copy in a component; « tu »; an exclamation mark.
