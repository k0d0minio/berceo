# Findings jam-652

## Request status not set to `specified`
- kind: finding
- text: `features/requests.md` says to set `- status: specified` in the request's description. `features/linear-writes.md` forbids a change of a description. The session made no change. The operator or BAXTER sets the status.

## Request status not set to `built`
- kind: finding
- text: Same reason as `specified`. The operator or BAXTER sets `- status: built` on JAM-652.
