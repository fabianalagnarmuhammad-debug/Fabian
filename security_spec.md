# Security Specification — Portfolio Owner CMS

## 1. Data Invariants
1. **Single Verified Owner Write Gate**: Only an authenticated Firebase user with `request.auth.token.email == 'fabianalagnarmuhammad@gmail.com'` AND `request.auth.token.email_verified == true` may create, update, or delete documents in `/portfolio_content/{localeId}`.
2. **Strict Document ID Allowlist**: `localeId` MUST match `isValidId(localeId)` and belong strictly to `['id', 'en']`, and `incoming().locale == localeId`.
3. **Zero Collection Enumeration**: `allow list` is explicitly `false` on `/portfolio_content/{localeId}` and on all fallback paths; public visitors may only `get` exact document IDs `'id'` or `'en'`.
4. **No Ghost / Shadow Fields**: Every create and update enforces strict `keys().hasAll([...]) && keys().hasOnly([...])` and `affectedKeys().hasOnly([...])` checks.
5. **Immutable Audit Fields & Server Timestamps**: `createdAt` and `locale` are immutable on update; `createdAt == request.time` on create and `updatedAt == request.time` on both create and update; `updatedByUid == request.auth.uid`.
6. **Bounded Payloads**: Every string and list is strictly bounded to prevent resource exhaustion / Denial-of-Wallet writes.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Write**: Anonymous visitor attempts `setDoc('/portfolio_content/id', validPayload)` -> MUST FAIL (`PERMISSION_DENIED`).
2. **Non-Owner Authenticated Write**: Recruiter signed in with `recruiter@company.com` attempts `updateDoc('/portfolio_content/id', ...)` -> MUST FAIL (`PERMISSION_DENIED`).
3. **Email Spoofing (Unverified Owner Email)**: Auth token claims `email: 'fabianalagnarmuhammad@gmail.com'` with `email_verified: false` -> MUST FAIL (`PERMISSION_DENIED`).
4. **Shadow / Ghost Field Injection**: Owner attempts to write extra field `isAdmin: true` in `/portfolio_content/id` -> MUST FAIL (`PERMISSION_DENIED`).
5. **ID Poisoning / Invalid Locale ID**: Owner attempts to create `/portfolio_content/fr` or `/portfolio_content/../../etc` -> MUST FAIL (`PERMISSION_DENIED`).
6. **Locale Mismatch**: Owner attempts to write `locale: 'en'` into `/portfolio_content/id` -> MUST FAIL (`PERMISSION_DENIED`).
7. **UID Spoofing**: Owner writes `updatedByUid: 'some-other-uid'` instead of `request.auth.uid` -> MUST FAIL (`PERMISSION_DENIED`).
8. **Client-Forged Timestamp**: Owner writes `updatedAt` with a custom client timestamp instead of `request.time` -> MUST FAIL (`PERMISSION_DENIED`).
9. **Immutable Field Mutation**: Owner attempts to overwrite `createdAt` during an `update` -> MUST FAIL (`PERMISSION_DENIED`).
10. **Value Poisoning (Oversized Bio / Invalid Type)**: Owner attempts to write `profile.bio` exceeding 1500 characters or `experiences: "not-a-list"` -> MUST FAIL (`PERMISSION_DENIED`).
11. **Array Overflow**: Owner attempts to write `experiences` with 41 entries (exceeding cap of 40) -> MUST FAIL (`PERMISSION_DENIED`).
12. **Unauthorized Collection Scraping / Fallback Access**: Any visitor attempts `list` on `/portfolio_content` or `read`/`write` on `/secret_collection/doc1` -> MUST FAIL (`PERMISSION_DENIED`).
