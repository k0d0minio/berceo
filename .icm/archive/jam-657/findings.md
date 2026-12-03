# Findings — JAM-657

## Request status: specified
- The spec cites the request JAM-657. Its status is now `specified`.
- `features/linear-writes.md` permits no change of a description. Set `- status: specified` in the description of JAM-657 by hand.

## The request's field lines fail `check-request.sh`
- Linear shows the field lines of JAM-657 as `* source:` and `* status:`. `check-request.sh` reads only `- <field>:`. It gives `bad-source` and `bad-status`.
- The request button or the check of the blueprint must accept the Linear form. This is a blueprint matter.

## Request status: built
- The pull request of the run is ready. The status of JAM-657 is now `built`.
- Set `- status: built` in the description of JAM-657 by hand.
