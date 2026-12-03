# Findings jam-631

## The request status stays `received` in Linear
- kind: finding
- text: `features/requests.md` asks Define to set the status of JAM-631 to `specified`. `features/linear-writes.md` permits no change of a description. The session did not change it. The spec cites the request and keeps its AC line.
- filed: no, no write act permits it

## The request status `built` is not written in Linear
- kind: finding
- text: Build asks for the status `built` on JAM-631. The same limit of `features/linear-writes.md` applies. The status stays `received`.
- filed: no, no write act permits it
