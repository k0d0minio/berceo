# Findings — JAM-623

## The request record of JAM-623 fails check-request.sh
- `check-request.sh` reads no `source` and no `status`: Linear stores the field lines as `* source: button`, not `- source: button`.
- Define must set the status to `specified`. `features/linear-writes.md` permits no change of a description. The status stays `received`.
- The button's AC-1 is not exact (`THE TARIFS SHALL Supprimer ...`). The spec keeps it as it is. An exact line needs the operator's yes.
- filed: no, a fault of the blueprint's request button or of `check-request.sh`. Tell the operator.

## ci-status.sh printed GREEN while the ci run of the same commit failed
- On #180 at 4c75600, `ci-status.sh 180 --watch` printed `code ok` and `RESULT: GREEN`. Two `ci` runs exist for that commit: one skipped (the draft push) and one failed (`ready_for_review`, job `code`, run 46614514811). The script read the skipped run.
- filed: no, a fault of the blueprint's `ci-status.sh`. Tell the operator.

## `.env.example` not read
- The session's permission refused a read of `.env.example`. It can still name the Stripe variables as the fee's. Check it by hand.
- filed: no.
