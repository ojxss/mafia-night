# Mafia Night — Revised Stage 1 Plan

## Approval and scope

Status: awaiting explicit approval. This revision is planning only; no application code, gameplay data, database structure, or connected service will change before approval.

Extend the existing project; do not rebuild or replace it. Preserve all previously proposed Stage 1 requirements and working functionality. After Stage 1, stop and deliver a detailed testing report. Stage 2 requires separate approval.

Basic persistent player statistics and automatic, exactly-once match recording move from Stage 4 into Stage 1. Advanced statistics and leaderboards remain deferred. This is not approval to implement any stage.

## Confirmed foundation and gaps

The existing TanStack Start/Lovable Cloud project already contains bilingual account/room flows, role decks, complete game phases, ghost/spectator channels, and basic host controls. Its seven live game tables have no dedicated persistent player statistics or completed-match records. The authoritative function calculates winners, but persistent accounting must be added.

Previously confirmed gaps remain in scope: shared artwork, missing host badges, incomplete localization, automatic optional roles, blocked Survivor self-selection, and secret-vote identities returned after voting.

## Stage 1 implementation order after approval

### 1. Baseline and compatibility

- Record a recoverable starting version and run existing unit/routing and multiplayer tests in isolated test rooms.
- Preserve existing architecture, account identities, role abilities, host controls, and permitted public reveal rules.
- Inventory all match-ending and replay paths before changing result accounting.
- Preview and published gameplay share Lovable Cloud: do not alter real matches while testing.

### 2. Persistent player identity and statistics

- Store a player profile associated with the existing authenticated identity for both guests and registered accounts. Do not identify players by nickname or avatar.
- Maintain total completed matches, wins, losses, and points; retain room for valid draws under the previously specified scoring rules.
- Repeated initialization, refresh, reconnect, and parallel requests must reuse the same profile rather than create duplicates.
- Store statistics in Lovable Cloud, not browser counters. Restore them on later sessions when the same identity is restored.
- Preserve statistics when an existing guest identity is converted to a permanent account; do not merge unrelated accounts by display name or email alone.
- Show the player's own statistics in the existing account area and the completed-match summary, with Arabic and English labels.
- Guest persistence depends on retaining the guest session. Clearing browser storage, signing out of an anonymous identity, or using another device cannot safely recover an unlinked guest by nickname. Explain this limitation and offer the existing permanent-account conversion path.

### 3. Authoritative automatic results and exactly-once accounting

- Keep outcome calculation server-authoritative. Town wins when no Mafia remain; Mafia wins at parity with living Town, following the existing neutral-role rules.
- Preserve existing optional-role outcomes: Jester wins when voted out, and a Survivor alive at completion also wins. Determine each participant's result from the server-held role and final outcome, never client claims.
- Capture the active participant roster when the match starts; include eliminated players in their team's final result and exclude spectators.
- Assign a distinct match identity for each started game, including replay within the same room. Do not use room ID or round number alone as match identity.
- At a valid terminal outcome, atomically persist the completed match and one result per participating player, updating totals in the same protected transaction.
- Apply the already specified scoring: win +3, loss 0, valid completed draw +1. A tied vote is not a drawn match and generates no statistics update. Do not introduce a new draw-ending mechanism in Stage 1.
- Enforce one completed record per match and one participant result per match/player. Duplicate, concurrent, delayed, refreshed, or reconnected requests must not score again.
- Abandoned, incomplete, canceled, or administrative restarts without a valid terminal result generate no wins, losses, points, or completed-match increment.
- Preserve recorded results through replay; a new game must not overwrite an earlier completion. Do not infer or backfill historical matches from incomplete room state.

### 4. Role privacy and core regression blockers

- Each participant receives only their own hidden assignment. Guests, registered players, reconnecting players, and player-hosts follow the same privacy rules.
- Spectators never receive hidden roles. Host status alone grants no hidden-role access; preserve only explicitly permitted public reveal behavior under the existing game rules, not a new host-only secret view.
- Inspect returned game state, private queries, live updates, statistics, and result summaries. Public records must not publish role assignments that remain hidden under the selected reveal rules.
- Keep investigation results and actions private to their owner. Public avatar choices must not track assigned roles or leak assignments.
- Fix secret voting so anonymous totals, not voter-target mappings, are returned in secret mode after voting. Preserve public voting and the caller's own vote.
- Fix Survivor self-selection through the actual screen, preserving one-use protection and all other abilities.
- Strengthen private invitation access with a compatible approach. Clearly distinguish removal from banning; persistent bans remain Stage 2.

### 5. Player cards, languages, and existing room flows

- Improve readable portraits, names, readiness, living/eliminated/spectator states, and host badge on phone and desktop.
- Keep player-card presentation; no 3D/2.5D table, virtual room, or simulated microphones.
- Provide culturally distinct Arabic/international original artwork with stable role identity.
- Complete Arabic/English labels, accessibility text, errors, and preference restoration; Arabic defaults to RTL, English to LTR.
- Polish creation, invitation, joining, waiting, and error feedback without replacing working flows.
- Restore the same member's room and own role after refresh/reconnect as needed for Stage 1 privacy and persistence tests. Advanced absence grace periods and host transfer remain Stage 4.

### 6. Basic distribution

- Default deck: one basic Mafia for 5–7 active players, two for 8–20, one Doctor, one Detective, and remaining Citizens.
- Exclude spectators from capacity, readiness requirements, role distribution, and statistics.
- Additional roles remain available only through explicit host selection; preserve randomized secret assignment in manual distribution.
- Update the authoritative rules and the screen's deck helper together. Do not add private Mafia coordination or new role capabilities without separate scope approval.

## Technical details

Use additive Lovable Cloud changes for identity-linked profiles, distinct matches, and participant results. Keep finalization in locked transactions with database-enforced profile and match/player uniqueness. Use one authoritative source of totals; clients cannot submit outcomes or edit points. Restrict new reads to the player's own statistics, with protected writes and explicit authorization. Preserve generated integrations and migration history. Review sensitive changes independently before executing regression tests. No unrelated refactoring or paid services.

## Stage 1 acceptance tests

| Area | Acceptance evidence |
| --- | --- |
| Baseline | Relevant existing unit/routing and multiplayer tests pass before and after changes; report and resolve applicable pre-existing failures. |
| Distribution | 5/7/8-player rooms with spectators, boundaries through 20, exact Mafia counts, Doctor/Detective, optional roles absent by default, private manual assignments. |
| Registered persistence | Same profile/totals across matches, refresh, sign-out/sign-in, and restored sessions; parallel initialization creates no duplicates. |
| Guest persistence | Same retained identity/totals across matches, reconnects, refresh, and browser restart; conversion preserves results where confirmation is testable. |
| Victory | No Mafia means Town victory; parity means Mafia victory; correct living counts exclude spectators/eliminated players. Eliminated teammates still share a team win. Existing Jester/Survivor outcomes remain correct. |
| Accounting | Automatic completion creates one match and one result per participant. One win plus one loss gives 2 matches, 1 win, 1 loss, 3 points. |
| Duplicate prevention | Repeated/concurrent finalization, late requests, refresh, and reconnect never score twice. Two games in one room retain distinct match records. |
| Non-completion | Abandoned/incomplete games do not change totals; tied voting is not match completion. |
| Spectators | No hidden role, vote, ability, match result, or statistics increment; previous personal totals remain unchanged. |
| Privacy | Independent guest, registered, spectator, nonmember, host, and reconnecting sessions test returned state, direct queries, live updates, and statistics/results for hidden-role/private-action leaks. |
| Tampering | Forged outcomes, point changes, other-player edits, and duplicate result writes are rejected. |
| Regressions | Survivor self-protection works through the screen once; secret voting hides other voter identities; public voting and isolated ghost chat still work. |
| Languages/layout | Arabic/RTL and English/LTR flows, results, statistics, errors, and privacy checks on desktop and phone. |

## Completion report and stop condition

After Stage 1, report completed work, every test performed and its result, data/privacy checks, remaining limitations, services or confirmations still needed, and anything not verified. Distinguish code inspection from executed tests. Do not claim email confirmation or guest conversion verified if delivery cannot be exercised.

Stage 1 completes only when its applicable acceptance tests pass and existing functionality has not regressed. Stop afterward. Do not proceed to Stage 2 without separate explicit approval.

## Deferred stages and exclusions

- Stage 2 remains host administration and rules: assistants with limited permissions, room management, bans, administrative logs, independent timers, voting controls, spectator public read-only chat, and advanced role configuration.
- Stage 3 remains real optional host-controlled voice, subject to connection, cost, and separate service approval; no simulated audio.
- Stage 4 retains advanced statistics/leaderboards, broader history views, advanced recovery and synchronization, absence handling, validated host transfer, and final verification. Basic persistent statistics and exactly-once completion are now Stage 1 and must not be postponed or implemented twice.
- Narration, full music, achievements, virtual tables, replacement apps, unrelated features, and automatic historical backfills are excluded.
