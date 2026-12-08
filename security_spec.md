# Security Specification (`security_spec.md`)

## 1. Data Invariants
1. User PII (`email`, `displayName`, `photoURL`) and `minutesRemaining` live strictly inside `/users/{userId}/private/profile`.
2. Only an authenticated, email-verified user (`request.auth != null && request.auth.token.email_verified == true`) whose `request.auth.uid == userId` may `get`, `create`, or `update` `/users/{userId}/private/profile`.
3. `uid` and `createdAt` are immutable after creation; `createdAt` (on create) and `updatedAt` (on create and update) must equal `request.time`.
4. `list` and `delete` are denied on `/users/{userId}/private/{docId}` and all unspecified paths are denied by default (`allow read, write: if false`).

## 2. Dirty Dozen Adversarial Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated read of `/users/u1/private/profile`.
2. Authenticated read by a different user (`uid: u2`) of `/users/u1/private/profile`.
3. List query on `/users/u1/private` even by `u1`.
4. Unverified email user creating `/users/u1/private/profile`.
5. Spoofed `uid` field (`uid: "u2"`) while creating `/users/u1/private/profile` as `u1`.
6. Ghost field injection (`isAdmin: true`) during create or update.
7. Oversized `userId` path variable (> 128 chars or invalid chars).
8. Oversized `displayName` (> 120 chars) or `email` (> 254 chars) or `photoURL` (> 512 chars).
9. Negative or out-of-range `minutesRemaining` (`-5` or `999999`).
10. Client-forged `createdAt` or `updatedAt` not matching `request.time`.
11. Attempting to mutate `uid` or `createdAt` during an `update`.
12. Deleting `/users/u1/private/profile` via client SDK.
