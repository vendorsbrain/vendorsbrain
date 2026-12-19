# VendorsBrain Firestore Security Specification

## Data Invariants

1. **Default Deny**: Any collection or subcollection not explicitly matched is denied for both read and write.
2. **PII Isolation (`leads`)**: Contact leads contain personally identifiable information (`name`, `email`, `phone`, `company`, `message`). Public visitors may only `create` a strictly validated document with `status == 'New'` and server-verified timestamps (`request.time`). Only verified administrators may `get`, `list`, `update`, or `delete` leads.
3. **Admin Identity Integrity**: Admin access requires `request.auth != null`, `request.auth.token.email_verified == true`, and either the bootstrapped admin email (`vendorsbrain@gmail.com`) or an existing record in `/admins/{uid}`. Clients can never self-assign admin status.
4. **Published-Only Public Reads**: Public `get` and `list` queries on `services`, `portfolio`, `posts`, `testimonials`, and `faqs` strictly evaluate `resource.data.published == true`. Drafts are visible only to admins.
5. **Single-Document Settings**: `site_settings` disallows `list` queries and permits `get` only on `/site_settings/global`. Only admins may create or update it.
6. **Strict Schema & Bounds**: Every string check includes a `.size()` bound, every array is bounded in length with element type checks, every `create` enforces both `hasAll` and `hasOnly` keys (no shadow fields), and every `update` begins with `isValid[Entity]()` and checks `affectedKeys().hasOnly(...)` plus immutable `createdAt`.
7. **Temporal Integrity**: `createdAt` must equal `request.time` on `create` and remain equal to `resource.data.createdAt` on `update`. `updatedAt` must equal `request.time` on `create` and `update`.
8. **Path Variable Hardening**: Every single-document operation validates the document ID against `^[a-zA-Z0-9_-]{1,128}$`.

## The Dirty Dozen Payloads (Must Return `PERMISSION_DENIED`)

1. **Shadow Field Injection on Lead Create**: `leads/lead1` with `{ ..., isVerified: true, role: "admin" }` -> Blocked by `hasOnly`.
2. **Status Spoofing on Lead Create**: `leads/lead2` with `{ ..., status: "Closed" }` -> Blocked by `status == 'New'` gate.
3. **Timestamp Forgery on Lead Create**: `leads/lead3` with `{ ..., createdAt: "2020-01-01T00:00:00Z" }` -> Blocked by `createdAt == request.time`.
4. **Invalid Email on Lead Create**: `leads/lead4` with `{ ..., email: "not-an-email" }` -> Blocked by email regex.
5. **Oversized Message (Denial of Wallet)**: `leads/lead5` with `{ ..., message: "A".repeat(10000) }` -> Blocked by `message.size() <= 4000`.
6. **Anonymous Lead Read / PII Leak**: `get` or `list` on `leads` without verified admin auth -> Blocked by `isAdmin()`.
7. **Unverified Admin Email Spoof**: Signed-in user with `email: "vendorsbrain@gmail.com"` and `email_verified: false` reading `leads` -> Blocked by `email_verified == true`.
8. **Draft Blog Post Scraping**: Public `list` on `posts` without `where('published', '==', true)` or `get` on draft post -> Blocked by `existing().published == true`.
9. **Unauthorized Service Mutation**: Non-admin authenticated user writing to `services/ai-automation` -> Blocked by `isAdmin()`.
10. **Self-Admin Privilege Escalation**: Non-admin creating `admins/{ownUid}` -> Blocked by `isAdmin()`.
11. **Immutable Timestamp Tampering**: Admin updating a `leads/{id}` doc while altering `createdAt` -> Blocked by `incoming().createdAt == existing().createdAt`.
12. **Path ID Poisoning**: Creating a document at `leads/../../admins/evil` or with a 200-char ID -> Blocked by `isValidId(leadId)`.
