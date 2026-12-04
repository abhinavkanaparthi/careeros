# Security Specification – CareerNova AI Firestore Rules

## 1. Data Invariants
1. Every document under `/users/{userId}` and `/users/{userId}/workspace/{workspaceDocId}` belongs strictly to the Firebase Authentication UID matching `userId`.
2. Unauthenticated requests (`request.auth == null`) are denied for all reads and writes.
3. No user may read, list, create, update, or delete another user's document (`request.auth.uid == userId`).
4. Both `uid` and `createdAt` are immutable after document creation.
5. `createdAt` on create and `updatedAt` on create/update must equal `request.time`.
6. Every document write enforces exact required and allowed field sets (`hasAll` + `hasOnly`) to block shadow/ghost fields.
7. Every string and list is strictly bounded by `.size()` checks matching `firebase-blueprint.json`.

## 2. Adversarial Test Payloads ("Dirty Dozen")
1. Unauthenticated read of `/users/userA`. -> `PERMISSION_DENIED`
2. Cross-user read by `userB` on `/users/userA`. -> `PERMISSION_DENIED`
3. Cross-user write by `userB` on `/users/userA/workspace/state`. -> `PERMISSION_DENIED`
4. Collection list query on `/users` by authenticated `userA`. -> `PERMISSION_DENIED`
5. Identity spoofing on create: `userA` writes `/users/userA` with `{ uid: "userB", ... }`. -> `PERMISSION_DENIED`
6. Ghost/shadow field injection: `userA` creates `/users/userA` with extra `isAdmin: true`. -> `PERMISSION_DENIED`
7. Oversized path ID (`userId` > 128 chars or invalid characters). -> `PERMISSION_DENIED`
8. Oversized string payload (`name` > 120 chars or `primaryGoal` > 400 chars). -> `PERMISSION_DENIED`
9. Client-forged timestamp (`createdAt` != `request.time` on create or `updatedAt` != `request.time` on update). -> `PERMISSION_DENIED`
10. Immutable field mutation (`uid` or `createdAt` modified on update). -> `PERMISSION_DENIED`
11. Invalid list type (`skills` passed as string instead of bounded list). -> `PERMISSION_DENIED`
12. Unprotected subcollection access (`/users/userA/unknown/doc`). -> `PERMISSION_DENIED`
