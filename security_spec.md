# Space War — Security Specification (Firestore Rules TDD)

## 1. Data Invariants
1. **No PII in Firestore**: Emails are synthetic Auth-only identifiers (`<usernameLower>@spacewar.local`) and are never written to Firestore.
2. **Atomic Username Uniqueness**: Creating `/users/{userId}` MUST atomically create `/usernames/{usernameLower}` in the same batch with matching `uid` and `username` (`existsAfter` / `getAfter`).
3. **Owner-Only Profile Access**: Only `request.auth.uid == userId` may read or create `/users/{userId}`. Profiles cannot be deleted or hijacked.
4. **Immutable Highscores with Verified Identity**: Every `/highscores/{scoreId}` document must have `uid == request.auth.uid`, a `username` strictly matching the caller's `/users/{uid}` profile document, valid bounded numeric metrics, enum-checked `difficulty` (`normale`, `tactique`, `acharnee`) and `planetCount` (`4`, `5`, `6`), and server timestamp `request.time`. Updates and deletes are denied.
5. **Query-Safe Leaderboard Listing**: `list` on `/highscores` requires authentication AND `resource.data.durationSeconds is number && resource.data.durationSeconds > 0`, enforced by the client query `where('durationSeconds', '>', 0)`.
6. **Path Variable Hardening**: Every single-document target rule enforces `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, `<= 128` chars).

## 2. Dirty Dozen Attack Payloads (All Must Return `PERMISSION_DENIED`)
1. **Unauthenticated highscore read**: `GET /highscores` with `auth == null`.
2. **Unauthenticated highscore write**: `CREATE /highscores/s1` with `auth == null`.
3. **UID spoofing on highscore**: `CREATE /highscores/s1` by `alice` with `{ uid: "bob", ... }`.
4. **Username spoofing on highscore**: `CREATE /highscores/s1` by `alice` with `{ uid: "alice", username: "bob", ... }`.
5. **Shadow/ghost field injection**: `CREATE /highscores/s1` with `{ ..., isAdmin: true }`.
6. **Negative or zero duration**: `CREATE /highscores/s1` with `{ ..., durationSeconds: 0 }`.
7. **Invalid difficulty enum**: `CREATE /highscores/s1` with `{ ..., difficulty: "impossible" }`.
8. **Invalid planetCount**: `CREATE /highscores/s1` with `{ ..., planetCount: 99 }`.
9. **Client-forged timestamp**: `CREATE /highscores/s1` with `{ ..., createdAt: "2020-01-01T00:00:00Z" }`.
10. **Highscore mutation / tampering**: `UPDATE /highscores/s1` with `{ durationSeconds: 1 }`.
11. **Duplicate / orphaned user profile (missing atomic username reservation)**: `CREATE /users/alice` without batch-creating `/usernames/alice`.
12. **Reading another user's profile**: `GET /users/bob` authenticated as `alice`.
