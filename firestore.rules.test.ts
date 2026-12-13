/**
 * Phase 0 Security TDD Specification for Firestore Rules (/portfolio_content/{localeId})
 * Verifies all 12 "Dirty Dozen" adversarial payloads are rejected by firestore.rules.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: {
    uid: string;
    email: string;
    email_verified: boolean;
  } | null;
  payload?: Record<string, unknown>;
  expectedResult: 'ALLOW' | 'PERMISSION_DENIED';
}

export const OWNER_EMAIL = 'fabianalagnarmuhammad@gmail.com';
export const OWNER_EMAILS = [
  'fabianalagnarmuhammad@gmail.com',
  'alagnarfabian@gmail.com',
] as const;

export const DIRTY_DOZEN_TESTS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Unauthenticated visitor attempts to create portfolio_content/id',
    operation: 'create',
    path: '/portfolio_content/id',
    auth: null,
    payload: { locale: 'id' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Recruiter signed in with non-owner email attempts update',
    operation: 'update',
    path: '/portfolio_content/id',
    auth: { uid: 'recruiter-123', email: 'recruiter@company.com', email_verified: true },
    payload: { locale: 'id' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Email spoofing attack with email_verified=false',
    operation: 'update',
    path: '/portfolio_content/id',
    auth: { uid: 'spoof-123', email: OWNER_EMAIL, email_verified: false },
    payload: { locale: 'id' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Shadow / ghost field injection on update',
    operation: 'update',
    path: '/portfolio_content/id',
    auth: { uid: 'owner-uid', email: OWNER_EMAIL, email_verified: true },
    payload: { locale: 'id', ghostField: true },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Path variable ID poisoning with disallowed locale ID',
    operation: 'create',
    path: '/portfolio_content/malicious_locale',
    auth: { uid: 'owner-uid', email: OWNER_EMAIL, email_verified: true },
    payload: { locale: 'malicious_locale' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Locale field mismatch against document path ID',
    operation: 'create',
    path: '/portfolio_content/id',
    auth: { uid: 'owner-uid', email: OWNER_EMAIL, email_verified: true },
    payload: { locale: 'en' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'UID spoofing in updatedByUid field',
    operation: 'create',
    path: '/portfolio_content/id',
    auth: { uid: 'owner-uid', email: OWNER_EMAIL, email_verified: true },
    payload: { locale: 'id', updatedByUid: 'different-uid' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Client-forged updatedAt timestamp instead of request.time',
    operation: 'update',
    path: '/portfolio_content/id',
    auth: { uid: 'owner-uid', email: OWNER_EMAIL, email_verified: true },
    payload: { locale: 'id', updatedAt: '2020-01-01T00:00:00Z' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Mutating immutable createdAt field during update',
    operation: 'update',
    path: '/portfolio_content/id',
    auth: { uid: 'owner-uid', email: OWNER_EMAIL, email_verified: true },
    payload: { locale: 'id', createdAt: '2099-01-01T00:00:00Z' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Value poisoning with invalid field type for experiences',
    operation: 'update',
    path: '/portfolio_content/id',
    auth: { uid: 'owner-uid', email: OWNER_EMAIL, email_verified: true },
    payload: { locale: 'id', experiences: 'not-a-list' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Array overflow attack exceeding max 40 experiences',
    operation: 'update',
    path: '/portfolio_content/id',
    auth: { uid: 'owner-uid', email: OWNER_EMAIL, email_verified: true },
    payload: { locale: 'id', experiences: Array.from({ length: 41 }, () => ({})) },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Unauthorized collection list / scraping attempt',
    operation: 'list',
    path: '/portfolio_content',
    auth: null,
    expectedResult: 'PERMISSION_DENIED',
  },
];
