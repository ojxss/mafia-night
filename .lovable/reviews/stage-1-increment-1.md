# Stage 1 — Increment 1 report

Stage 1 remains in progress, not complete. Database writes and migrations remain blocked pending verified downloadable export and backup evidence. Numerical scoring remains unapproved. Stages 2–4 are not authorized.

## Completed

- Recorded conditional approval and database safety gate.
- Audited existing multiplayer scripts: they create identities and mutate live Cloud rooms, so they were not executed.
- Ran the original local baseline: 9 tests passed.
- Added offline room fixtures with mocked Cloud commands/subscriptions and unexpected fetch requests prohibited.
- Reproduced Survivor self-selection failure in both languages before fixing it.
- Changed only screen eligibility: available valid targets now enable selecting self for Survivor. The existing one-use ability and all server game mechanics were left unchanged.

## Verification

- 43 local tests passed: 8 ability/deck tests, 1 routing test, 34 bilingual room-control tests.
- Room controls cover Survivor selection/confirmation and spent protection, Doctor self/other protection, other role targeting, Citizen/Jester inactivity, spent Hunter ability, recorded actions, recorded voting, paused controls, spectators, and eliminated players.
- Four running-app checks passed with synthetic identities and intercepted/mocked auth/game requests: Arabic and English at 1280×1800 and 428×792. Each selected Survivor self, rejected selecting another player, confirmed once, and verified controls disabled after a recorded action.
- External requests were blocked or fulfilled locally; realtime sockets were intercepted. These are UI checks, not live authoritative game or security tests.
- Latest build entry after the code/test changes: build OK.

## Not changed or verified

No database migration, database write, real identity creation, production match mutation, persistent statistics, points calculation, automatic match recording, server privacy fix, or server distribution change was performed.

Secret vote response privacy remains an identified server-side blocker. The existing multiplayer scripts were not run. Email delivery, guest conversion, live role privacy/reconnection, statistics persistence, and real-match finalization were not exercised. Media rendering was not the subject of the blocked-network checks.

## Pending

Owner confirmation that the downloadable database export has been retained, including its date; newest backup UTC timestamp/evidence from the Backups page. Do not upload the raw export in chat.

After the evidence is verified, continue the remaining approved Stage 1 increments and isolated acceptance tests, preserving all production data. Supply the full final Stage 1 report only after completion, then stop.
