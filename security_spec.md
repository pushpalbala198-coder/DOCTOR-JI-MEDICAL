# DOCTOR-JI MEDICAL Security Specification

## Data Invariants
1. Private patient PII (`/users/{userId}`) is strictly readable and writable only by the verified owner (`request.auth.uid == userId && request.auth.token.email_verified == true`).
2. All patient subcollections (`appointments`, `orders`, `savedTips`, `chatSessions`, `messages`) enforce strict `ownerId == request.auth.uid` on both writes and `allow list` queries.
3. Prescription-only medicine orders (`requiresPrescription == true`) cannot be created without a non-empty `prescriptionFileName` string.
4. Terminal states (`cancelled`) block subsequent updates on appointments and orders.
5. `contactSubmissions` is write-only (`allow read, update, delete: if false`) with strict field allowlists and size caps.
6. All timestamps are enforced against `request.time`; all document IDs match `^[a-zA-Z0-9_\-]+$` (max 128 chars).

## Red-Team Verification Checks
- Shadow fields on any write rejected by `hasOnly`.
- Cross-user `get` and `list` denied on all `/users/{userId}/**` paths.
- Unverified email spoofing denied by `request.auth.token.email_verified == true`.
- Prescription bypass (`requiresPrescription: true`, empty `prescriptionFileName`) rejected in `isValidMedicineOrder`.
- Oversized string payloads rejected via explicit `.size()` guards on every string field.
- Orphan chat messages blocked via `exists(...)` check on parent `chatSessions/{sessionId}`.
- Terminal status tampering (`cancelled -> requested`) rejected.
