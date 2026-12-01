# Findings — JAM-623

## The request record of JAM-623 fails check-request.sh
- `check-request.sh` reads no `source` and no `status`: Linear stores the field lines as `* source: button`, not `- source: button`.
- Define must set the status to `specified`. `features/linear-writes.md` permits no change of a description. The status stays `received`.
- The button's AC-1 is not exact (`THE TARIFS SHALL Supprimer ...`). The spec keeps it as it is. An exact line needs the operator's yes.
- filed: no, a fault of the blueprint's request button or of `check-request.sh`. Tell the operator.
