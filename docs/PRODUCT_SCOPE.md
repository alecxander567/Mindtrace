# Product Scope

Status: Phase 0 proposal. "Mindtrace" is still a working product name.

## 1. Positioning

Mindtrace is a private, AI-assisted reflection tool for interpersonal
interactions. A user records what they observed in their own words, answers
neutral clarification questions, and receives a structured analysis of the
other person's behavior toward them that separates observations from
interpretations, offers plausible alternative explanations, states what is
unknown, and may include practical advice.

The product helps the user think more carefully about the other person's
behavior. It does not tell the user what another person "really" thinks,
feels, or intends, and the report is not an evaluation of the user.

## 2. Explicit non-goals

Mindtrace is not:

- a diagnostic or clinical tool;
- therapy or a substitute for professional advice;
- a lie detector or "truth" machine;
- mind reading or intent detection;
- a surveillance, stalking, or scraping tool;
- a public directory of people;
- a tool that assigns personality-disorder or moral labels.

Non-diagnostic positioning rules:

- Reports describe reported behavior, never a person's identity or mental health.
- Interpretations are framed as hypotheses ("one possible explanation is ...").
- At least one alternative explanation is offered when evidence is ambiguous.
- Missing context and contradictory evidence are shown, not hidden.
- Confidence is qualitative and proportional to the evidence.
- Positive and neutral observations are preserved alongside concerning ones.

## 3. Target users

People who want to:

- reflect on a recurring interpersonal difficulty;
- keep a private record of what happened;
- compare an interaction with earlier ones;
- decide whether to clarify, set a boundary, or let something go.

The user records interactions they personally experienced. Third parties do not
have accounts or visibility into the user's records.

## 4. MVP scope (in)

| Area             | Included in the MVP                                                                                         |
| ---------------- | ------------------------------------------------------------------------------------------------------------ |
| Account          | Register, log in, refresh session, log out, current user, delete account                                      |
| Person profiles  | Private alias-based profiles, archive, private notes                                                          |
| Interactions     | Create, edit, list, view, delete; date, channel, context, observation, narrative, reflection                   |
| AI questions     | Generate neutral follow-ups, answer or skip, request more clarification                                        |
| Analysis         | Single-interaction structured report with versioning and stale marking                                        |
| Observations     | Extract or enter behavior observations; user confirms or corrects                                             |
| Patterns         | Deterministic counts, frequency labels, date ranges, counterexamples                                           |
| Timeline         | Chronological history with filters and links to source interactions                                            |
| Privacy          | Export and deletion of user data; no narrative logging                                                         |

## 5. Out of scope for the MVP

- Reading private messages, chat imports, or account scraping.
- Any form of covert monitoring of another person.
- Sharing profiles or reports with other users.
- Group or team workspaces.
- Clinical screening or crisis-support workflows.
- Real-time notifications from third-party apps.
- Training models on user content.

## 6. MVP success criteria

- A user can record an interaction and receive a report that is clearly
  non-diagnostic.
- Every pattern claim links back to stored observations and shows counts.
- No user can read another user's data.
- A user can export and delete their data.
- The same domain test suite passes against MySQL and PostgreSQL.
