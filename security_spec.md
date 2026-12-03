# Security Specification & Payload-First TDD

## 1. Data Invariants
1. **Default Deny**: All paths not explicitly matched are denied read/write.
2. **Owner-Only PII Isolation**: `/users/{userId}` contains email/displayName/photoURL and is strictly accessible only by `request.auth.uid == userId` with `email_verified == true`. Blanket reads and collection `list` on `/users` are denied.
3. **Master Gate Parent Binding**: Attendance entries under `/users/{userId}/attendance/{dateId}` can only be created or updated when the parent `/users/{userId}` document exists and belongs to `request.auth.uid`.
4. **Immutable Ownership & Timestamps**: `uid`, `date`, and `createdAt` cannot be modified after creation. `createdAt` and `updatedAt` must match server `request.time`.
5. **Strict Keys & Type Boundaries**: Every document enforces exact `keys().hasAll(...)` and `keys().hasOnly(...)` with bounded string sizes and regex validation on IDs and times (including optional `breakOut`/`breakIn` fields forced `null` on `leave` records).

## 2. Dirty Dozen Attack Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Read**: `GET /users/u1/attendance/2026-12-01` with `auth = null`.
2. **Unverified Email Write**: `CREATE /users/u1` with `auth.token.email_verified = false`.
3. **Cross-User Profile Read (PII Leak)**: `GET /users/u1` as `auth.uid = "u2"`.
4. **User Directory Listing**: `LIST /users` as `auth.uid = "u1"`.
5. **Identity Spoofing on Create**: `CREATE /users/u1/attendance/2026-12-01` with `uid: "u2"` as `auth.uid = "u1"`.
6. **Shadow Ghost Field Injection**: `CREATE /users/u1/attendance/2026-12-01` adding `{ isAdmin: true }`.
7. **ID Poisoning**: `CREATE /users/u1/attendance/not-a-date` or 500-char ID.
8. **Client-Forged Timestamp**: `CREATE /users/u1/attendance/2026-12-01` with `createdAt` not equal to `request.time`.
9. **Immutable Field Tampering**: `UPDATE /users/u1/attendance/2026-12-01` changing `date` or `uid` or `createdAt`.
10. **Leave Record Time Injection**: `CREATE /users/u1/attendance/2026-12-01` with `type: "leave"` and non-null `checkIn`/`breakOut`/`breakIn`.
11. **Invalid Time Format**: `CREATE /users/u1/attendance/2026-12-01` with `checkIn: "99:99"`.
12. **Unfiltered Query Scraping**: `LIST /users/u1/attendance` as `u2` or without `where('uid', '==', uid)`.
