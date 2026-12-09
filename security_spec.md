# Security Specification (`security_spec.md`)

## 1. Data Invariants
1. User PII (`email`, `displayName`, `photoURL`) and `minutesRemaining` live strictly inside `/users/{userId}/private/profile`.
2. Only an authenticated, email-verified user (`request.auth != null && request.auth.token.email_verified == true`) whose `request.auth.uid == userId` may `get`, `create`, or `update` `/users/{userId}/private/profile`.
3. `uid` and `createdAt` are immutable after creation; `createdAt` (on create) and `updatedAt` (on create and update) must equal `request.time`.
4. `list` and `delete` are denied on `/users/{userId}/private/{docId}` and all unspecified paths are denied by default (`allow read, write: if false`).
5. Non-PII voice catalog definitions live in `/voices/{voiceId}` with `visibility == "public"` and never store PII (`email`, `phone`, `address`) or raw base64 audio blobs.
6. Public `get` and `list` on `/voices/{voiceId}` require `resource.data.visibility == "public"`.
7. Built-in system voices (`isCustom == false`, `ownerId == "system"`) can only be created, edited, or deleted by a verified admin (`isAdmin()`).
8. Custom user voices (`isCustom == true`) can be created only by email-verified users with `ownerId == request.auth.uid`, and can only be edited or deleted by the owner (`existing().ownerId == request.auth.uid`) or `isAdmin()`.
9. Any email-verified user may increment `usageCount` by `1` (alongside `usageLabel` and `updatedAt == request.time`) on an existing public voice without mutating voice metadata or ownership.

## 2. Dirty Dozen Adversarial Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated read of `/users/u1/private/profile`.
2. Authenticated read by a different user (`uid: u2`) of `/users/u1/private/profile`.
3. List query on `/users/u1/private` even by `u1`.
4. Unverified email user creating `/users/u1/private/profile` or `/voices/v1`.
5. Spoofed `uid` field (`uid: "u2"`) while creating `/users/u1/private/profile` as `u1`, or spoofed `ownerId` (`ownerId: "system"` or `"u2"`) by a non-admin creating `/voices/v1`.
6. Ghost field injection (`isAdmin: true`, `referenceAudioDataUrl: "data:..."`, `email: "a@b.com"`) during create or update.
7. Oversized `userId` or `voiceId` path variable (> 128 chars or invalid chars).
8. Oversized `displayName` (> 120 chars), `name` (> 80 chars), `stylePrompt` (> 600 chars), or `sampleText` (> 600 chars).
9. Negative or out-of-range `minutesRemaining` (`-5` or `999999`) or `usageCount` (`-1`).
10. Client-forged `createdAt` or `updatedAt` not matching `request.time`.
11. Attempting to mutate `uid`, `ownerId`, `id`, `isCustom`, or `createdAt` during an `update`, or jumping `usageCount` by +1000 as a non-owner.
12. Deleting `/users/u1/private/profile` or deleting another user's or system's `/voices/{voiceId}` as a non-admin.
