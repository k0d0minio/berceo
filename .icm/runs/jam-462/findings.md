# Findings — jam-462

## The Linear description of JAM-462 still has the full scope
- date: 2026-12-02
- J chose scope A on 2026-12-02 ("A: Neon branch"): no sign-in bypass. The ticket
  description still asks for the bypass (AC 4). `features/linear-writes.md` lets a session
  write no description change. The spec records the decision. J or BAXTER edits the ticket.
- filed: no, a description edit is not a session act

## ci-status.sh said GREEN while the run `ci` failed (blueprint)
- date: 2026-12-03
- `ci-status.sh 190 --watch` printed `code ok` and `RESULT: GREEN` at e175454. The run `ci` of
  e175454 had failed (job `code`, three isolation tests). The script read the skipped `code` of
  the draft run, not the failed one of the ready run. A fault of `.icm/_system/scripts/`: the
  operator tells the blueprint. The run `ci` of 6eb4fdd is green.
- filed: no, a fault of the blueprint goes to the operator
