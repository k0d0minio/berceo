# Handoff jam-627

## Change

- `src/app/(public)/tarifs/page.tsx`: the card of the 3-month plan (Parenthèse) shows a butter-yellow capsule « Le plus populaire » above its name.
- `src/content/abonnements.ts`: the words, `populaire`, with `@relecture` for Surya.
- `src/lib/abonnements/rules.ts`: `POPULAR_PLAN = "parenthese"`, the one place that names the plan.
- `src/content/vitrine.test.ts`: the words and the plan of 3 months.

Only `/tarifs` shows the capsule. The plans' block of the sign-up and « Votre abonnement » do not change.

## Next action

The operator tests the preview and ticks Ready to merge.

## How to test

Open `/tarifs` on the preview. The card Parenthèse, 3 mois, 59,90 €, shows « Le plus populaire » above its name. No other card shows it.

## Blockers

- none

## Do not touch

- none
