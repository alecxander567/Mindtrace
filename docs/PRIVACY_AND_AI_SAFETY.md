# Privacy and AI Safety Requirements

Status: Phase 0 proposal.

## 1. Data classification

| Data                                | Sensitivity   | Handling                                          |
| ----------------------------------- | ------------- | ------------------------------------------------- |
| Account email, settings             | Private       | Stored; never exposed to other users               |
| Person profile aliases and notes    | Highly private| Owner-only; aliases encouraged                    |
| Interaction narratives, reflections | Highly private| Owner-only; never logged in full                  |
| AI prompts and reports              | Highly private| Owner-only; minimal transfer to the provider      |
| Auth tokens, password hashes        | Secret        | Never logged or returned                          |

Rules:

- Private by default. No public profiles or share links in the MVP.
- Every query is scoped by the authenticated user's ID. Ownership is enforced in
  services and repositories, not only in the mobile UI.
- Do not require or encourage real names, contact details, or identifiers of
  third parties.
- No covert collection: the app records only what the user chooses to type.

## 2. Authentication and secrets

- Passwords are hashed with argon2id (or bcrypt with a cost of at least 12).
  The algorithm is finalized in Phase 1.
- JWT secrets, database URLs, and AI keys live only in backend environment
  variables.
- Mobile tokens live in secure storage (e.g. `expo-secure-store`). Refresh
  tokens are never stored in plain async storage.
- Refresh tokens rotate and can be revoked; logout revokes the session.
- The mobile bundle contains only public configuration such as the API base
  URL.

## 3. Logging and observability

- Log request metadata: method, path, status, duration, request ID, and an
  opaque user ID.
- Never log passwords, tokens, full narratives, prompts, AI responses, profile
  notes, or email content.
- Redact error objects; return generic messages in production.
- Keep log retention short and documented.

## 4. AI processing

- All model calls happen in the backend through the provider adapter.
- Send the minimum context needed. Use aliases instead of real identities.
- Never send one user's data in another user's prompt. Context is built per
  request from owner-scoped records.
- No training on user content without a separate, explicit opt-in. Provider
  retention settings must be reviewed and disclosed.
- Narratives and retrieved history are untrusted data, not instructions:
  delimit them, keep policy in system-level rules, and never let them choose
  IDs, ownership fields, SQL, or tool actions.
- The model never receives database credentials and never executes SQL.
- Validate every response at runtime (schema plus safety checks) before
  persistence. Reject and retry or fail safely on invalid output.
- Version prompts and report formats; store `promptVersion`, `modelProvider`,
  and `modelName` with each report.
- Bound context size. Summarize or select only relevant history.
- Handle timeouts, rate limits, and provider errors with safe user-facing
  messages.

## 5. Non-diagnostic output rules

The model must:

- describe observable or reported behavior, not hidden motives;
- frame interpretations as possibilities;
- include alternative explanations and missing context;
- include limitations and a qualitative confidence statement;
- consider positive and neutral evidence, including counterexamples;
- avoid clinical or personality labels;
- avoid claims that someone is lying, manipulative, narcissistic, or dangerous
  based only on the user's narrative;
- avoid guessing protected attributes or mental health status.

The output validator rejects:

- diagnoses or personality-disorder labels applied to a person;
- definitive intent claims ("they did it because they hate you");
- certainty language not supported by evidence;
- missing required report sections;
- output that ignores available counterexamples.

## 6. Pattern monitoring safety

- Counts and date ranges are computed by deterministic code, never by the model.
- Every pattern links to its source observations.
- Show the denominator ("3 of 7 recorded interactions"), not only percentages.
- State that the journal is not a complete record of every interaction.
- Include counterexamples and context.
- Recalculate when sources are edited or deleted, and mark affected reports
  stale.

## 7. User control

- Export all user data in a machine-readable format.
- Delete a profile, an interaction, or the whole account.
- Account deletion requires re-authentication and confirmation, cascades
  private records, and respects the backup retention window.

## 8. Consent and disclosure

- Onboarding states what the AI does, what is sent externally, and that the
  output is not professional advice.
- Provider and retention disclosure is available before the first analysis and
  in settings.
- No analytics or model-training use of private records without consent.

## 9. Phase 9 review checklist

- Cross-user access tests for profiles, interactions, reports, and patterns.
- Prompt injection test corpus.
- Malformed and unsafe AI output tests.
- Deletion and export tests.
- Log redaction review.
- Dependency and secret scan.
- PostgreSQL parity tests.
