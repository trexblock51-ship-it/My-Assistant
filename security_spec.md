# Security Specification & Payload-First TDD

## 1. Data Invariants
1. **Default Deny**: All paths not explicitly matched are denied read/write.
2. **Owner-Only PII Isolation**: `/users/{userId}` contains `email` and is strictly accessible only by `request.auth.uid == userId` with `email_verified == true`. Blanket reads and collection `list` on `/users` are denied.
3. **Zero-PII Public Profiles Split Collection**: `/publicProfiles/{userId}` stores only non-PII profile customization (`displayName`, `photoURL`, `bio`, `department`, `accentTheme`, `avatarFrame`, `avatarSticker`, `presenceStatus`, `lastSeenAt`, `isPublic`) and creator spotlight flags (`isCreator`, `creatorBadgeText`).
4. **Tiered Creator Exclusivity (Email + Verified Guard)**: Only `request.auth.token.email_verified == true && request.auth.token.email.lower() == 'trexblock51@gmail.com'` can set `isCreator: true`, `accentTheme: 'gold'`, `avatarFrame: 'creator_aurora'`, `avatarSticker: 'crown'`, or non-empty `creatorBadgeText`.
5. **Master Gate Parent Binding**:
   - `/users/{userId}/attendance/{dateId}` requires parent `/users/{userId}` ownership.
   - `/publicProfiles/{userId}` requires parent `/users/{userId}` ownership.
   - `/publicProfiles/{targetUid}/likes/{reactorUid}` requires target `/publicProfiles/{targetUid}` to exist with `isPublic == true`.
6. **Secure List Queries**: `allow list` on `/publicProfiles` enforces `resource.data.isPublic == true`, and `allow list` on `likes` enforces `resource.data.targetUid == targetUid`.

## 2. Dirty Dozen Attack Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Read**: `GET /users/u1/attendance/2026-12-01` or `LIST /publicProfiles` with `auth = null`.
2. **Unverified Email Write**: `CREATE /publicProfiles/u1` with `auth.token.email_verified = false`.
3. **Cross-User Private Profile Read (PII Leak)**: `GET /users/u1` as `auth.uid = "u2"`.
4. **User Directory Listing on Private Collection**: `LIST /users` as `auth.uid = "u1"`.
5. **Creator Privilege Escalation**: `CREATE /publicProfiles/u2` with `isCreator: true` or `accentTheme: "gold"` or `avatarFrame: "creator_aurora"` or `avatarSticker: "crown"` as `u2@gmail.com`.
6. **Creator Email Spoof Without Verification**: `CREATE /publicProfiles/u3` with `auth.token.email = "trexblock51@gmail.com"` and `email_verified = false`.
7. **XSS Photo URL Injection**: `UPDATE /publicProfiles/u1` with `photoURL: "javascript:alert(1)"`.
8. **Shadow Ghost Field Injection**: `CREATE /publicProfiles/u1` adding `{ isAdmin: true }`.
9. **Private Profile Scraping**: `LIST /publicProfiles` without `where('isPublic', '==', true)` or `GET /publicProfiles/u1` when `u1.isPublic == false` as `u2`.
10. **Client-Forged Timestamps**: `UPDATE /publicProfiles/u1` with `lastSeenAt` or `updatedAt` != `request.time`.
11. **Like Impersonation**: `CREATE /publicProfiles/u1/likes/u2` as `auth.uid = "u3"`.
12. **Unfiltered Attendance Query Scraping**: `LIST /users/u1/attendance` as `u2`.
