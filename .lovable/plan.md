# Mafia Night — Final Revised Stage 1 Plan

## Approval and scope

Stage 1 approved conditionally. Begin non-destructive baseline inspection, code review, and isolated tests; database changes remain blocked until downloadable export and backup evidence are provided and verified.

Extend, never replace, the existing project. Preserve all Stage 1 requirements and working features. Stop after Stage 1 with a detailed testing report; Stage 2 needs separate approval.

Basic statistics/exactly-once recording belong to Stage 1; advanced statistics stay deferred. Stages 2–4 are not approved.

## Stage 1 implementation order after approval

### 1. Baseline and compatibility

Preserve architecture, identities, abilities, host controls, and permitted public reveal rules. Inventory ending/replay paths and audit test scripts before running them. Apply the safety gate below before any database changes.

### 2. Identity and persistent statistics

Reuse one profile per authenticated guest/account identity, never nickname/avatar, even under parallel initialization. Persist completed matches, wins, losses, and pending points in Lovable Cloud across matches and retained-identity sessions. Show personal totals in the existing account and match summary in both languages. Guest conversion must preserve results without merging unrelated accounts.

An unlinked guest needs the retained session: cleared browser storage, anonymous sign-out, or another device cannot safely recover by nickname. Explain this and offer existing account conversion.

### 3. Automatic results and exactly-once accounting

- Record the existing server's valid terminal outcome; do not replace victory rules. Derive individual results from private server roles, including existing Jester/Survivor outcomes, never client claims.
- Capture active participants at start, including later-eliminated teammates; exclude spectators.
- Give each started game a distinct match identity, including replay. Atomically record one completion and one result per participant and update totals; enforce uniqueness against parallel/repeated/delayed requests, refresh, and reconnect.
- No implemented scoring rules were found. Numerical awards remain pending separate approval: no +3/0/+1 assumptions, including assumed zero. Retain point tracking but leave unapproved awards unset and display “Points pending approval.” Final points tests wait for confirmation.
- Tied voting is not a drawn match. Add no draw-ending mechanism. Incomplete/abandoned/canceled games and invalid administrative restarts produce no completed-match increment, win/loss, or points.
- Replay retains previous results; never backfill historical matches from incomplete state.

### 4. Privacy and regression blockers

Return only the caller's hidden assignment, private actions, and investigation. Apply the same checks to guests, accounts, reconnects, and player-hosts. Spectators never receive hidden roles; host status grants no secret view. Preserve only existing rule-permitted public reveals. Audit queries, returned state, live updates, statistics/results, and avatars for leaks.

Fix secret voting to return anonymous totals, not other voter identities; preserve public voting and the caller's vote. Fix Survivor self-selection without changing its one-use ability. Strengthen private invitations compatibly; distinguish removal from banning, with persistent bans deferred.

### 5. Cards, languages, and room flows

Improve portraits, names, readiness, living/eliminated/spectator states, and host badge on phone/desktop. Keep player cards: no virtual table/room or simulated microphones. Provide culturally distinct Arabic/international artwork with stable role identity. Complete localized labels/accessibility/errors and preference restoration; Arabic RTL, English LTR. Polish creation/invitation/joining/waiting without replacing functionality. Restore the same member's own role/room on refresh as needed for Stage 1; advanced absence handling/host transfer stays deferred.

### 6. Basic distribution

- Default deck: one basic Mafia for 5–7 active players, two for 8–20, one Doctor, one Detective, and remaining Citizens.
- Exclude spectators from capacity, readiness requirements, role distribution, and statistics.
- Additional roles remain available only through explicit host selection; preserve randomized secret assignment in manual distribution.
- Update the authoritative rules and the screen's deck helper together. Do not add private Mafia coordination or new role capabilities without separate scope approval.

## Verified existing rules to preserve

Town wins with no living Mafia; Mafia wins at parity or greater than living Town. Current Town count excludes Jester/Survivor and spectators; checks follow night/voting resolution. Jester voted out wins; living Survivor is described as an additional winner, not a terminal team. Tied voting eliminates nobody.

Boss/Deceiver cannot attack Mafia teammates; preserve highest-count attack and target-ID tie-break. Doctor can protect self/others and cancels attacks; Bodyguard protects another and substitutes if unprotected. Detective/Spy report only Boss as Mafia (Deceiver appears innocent). Citizens/Jester have no night ability. Hunter shoots once; Survivor self-protects once. Preserve phase timing, resolution order, and permitted reveals.

Test these before editing ending paths. Fix only Survivor's screen selection; previously agreed deck changes do not authorize new mechanics.

## Test isolation and database safety gate

Before migrations, retain a downloadable database export from **More → Database → Manage → Settings → Export project data**. The owner checks the newest UTC snapshot in **More → Database → Manage → Backups**. No tool reads backup inventory; backup evidence is pending and database changes are blocked until supplied.

Daily snapshots cover schema/data, not storage; no point-in-time recovery. Same-project restore loses later data and reverts schema. Retain the export first; preserve affected storage separately through More → Storage. Do not restore during testing. Code rollback is not database recovery.

Use dedicated test identities/rooms with protected server-owned test provenance. Reject mixed test/real participants and relabeling. Test results update test identities only, never real statistics. Audit scripts; mutations/cleanup target recorded test IDs only. Verify unrelated records/totals unchanged. No global cleanup, production-account testing, historical backfill, destructive migration, or real-record rewrite. Review additive compatibility and recovery steps before changes.

## Technical details

Use identity-linked profiles, distinct match IDs, protected participant results, locked finalization, and database uniqueness. Clients cannot forge outcomes or edit points. Restrict personal statistics reads; preserve generated integrations/history. Review sensitive changes independently and test them. No unrelated refactoring or paid services.

## Stage 1 acceptance tests

1. Baseline: relevant existing unit/routing and multiplayer tests before/after; report and resolve applicable regressions.
2. Distribution: 5/7/8-player rooms with spectators, boundaries through 20, exact Mafia counts, Doctor/Detective, optional roles absent by default, private manual assignments.
3. Persistence: accounts across sign-out/sign-in; retained guest identity across matches/reconnect/refresh/browser restart; no parallel duplicate profiles. Conversion retains results when confirmation can be tested.
4. Actual mechanics: verified Town/Mafia counts and outcomes, Jester/Survivor, protection/investigation/guard/shot, timing/reveal rules, and eliminated teammates' results.
5. Accounting: automatic single completion/result per participant. One win and one loss gives 2 matches, 1 win, 1 loss; points stay unset pending approval. Repeat/concurrent/late requests, refresh/reconnect never duplicate records. Replay preserves distinct matches.
6. Non-completion: abandoned/incomplete games and tied voting alone generate no completed result or totals update.
7. Spectators: no hidden roles, abilities, votes, match results, or statistics increment; prior personal totals unchanged. Ghost isolation remains intact.
8. Privacy: independent guest/account/spectator/nonmember/host/reconnecting sessions inspect queries, state/responses, live updates, and statistics/results for private-role/action leaks.
9. Tampering/isolation: reject forged outcomes/points, other-player edits, duplicate writes, mixed test/real participants, and provenance relabeling. Test mutations/cleanup touch only recorded test IDs; unrelated real records/totals remain unchanged.
10. Backup/migrations: recorded export/snapshot evidence before database changes; compatible additive changes preserve real data, with documented recovery limitations.
11. Screen regressions: Survivor self-protects once; secret votes hide identities, public voting still works.
12. Both languages: Arabic/RTL and English/LTR flows, stats/results/errors and privacy tests on phone/desktop.

## Completion report and stop condition

Report completed work, executed tests/results, data/privacy checks, limitations, pending confirmations, and unverified items. Inspection is not an executed test; do not claim untested email delivery/conversion verified.

Complete only after applicable tests pass without regression; stop afterward. Stage 2 requires separate approval.

## Deferred stages and exclusions

Stage 2: expanded host management, limited assistants, bans/logs, timers/voting controls, spectator public read-only chat, and advanced roles.

Stage 3: real optional host-controlled voice after connection/cost approval, never simulated audio.

Stage 4: advanced statistics/leaderboards/history, broader recovery/synchronization, absence handling, validated host transfer, and final verification. Basic statistics and exactly-once completion now belong to Stage 1.

No narration, full music, achievements, virtual tables, replacement app, unrelated features, or historical backfills.
