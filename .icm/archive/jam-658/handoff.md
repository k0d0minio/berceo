# Handoff jam-658

## Next action

The operator tests the change on the preview, ticks Ready to merge in pull request #193, then says `release JAM-658`.

## Acceptance criteria

- JAM-658#AC-1: met. The home page shows « Reposez-vous » in place of « Dormez enfin » (agent, local dev server at f2288f2).
- The third home step title is « Reposez-vous »: met (agent, same picture).
- The third home step text is « Votre professionnelle veille sur votre bébé pendant onze heures. »: met (agent, same picture).
- `/comment-ca-marche` does not change: met. The diff does not touch `src/content/comment-ca-marche.ts`.
- CI is green: met (run on f2288f2).

## How to test

Open the home page of the preview. Go to the block « Comment ça marche ». The third step is « Reposez-vous », and its text has no « Vous vous reposez ». `/comment-ca-marche` keeps « Dormez enfin ».

## Blockers

- none

## Do not touch

- The other texts of the home page. JAM-659 changes them in its own run.
