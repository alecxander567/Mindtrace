# Mindtrace --- Architecture

> Working project name. The product is a private, AI-assisted
> interpersonal behavior reflection and pattern-awareness platform. It
> is not a clinical, diagnostic, lie-detection, or mind-reading tool.

## 1. Product Vision

Mindtrace helps users reflect on interpersonal
interactions, document observable behavior, explore plausible
explanations, and notice whether a behavior is isolated or recurring
over time.

A user can: 1. Create a private profile for a person they interact with.
2. Record an interaction in their own words. 3. Answer AI-generated
clarifying questions. 4. Add a more detailed narrative, including what
was said, the context, and their own interpretation. 5. Receive a
structured analysis that separates observations from hypotheses. 6.
Record further interactions and compare them with previous records. 7.
Review patterns, frequency, context, changes, and counterexamples over
time.

### Product principles

-   Analyze reported behavior, not a person's hidden thoughts or
    definitive character.
-   Distinguish observed facts, user interpretations, and AI-generated
    hypotheses.
-   Present alternative explanations and uncertainty.
-   Do not diagnose mental health conditions or assign
    clinical/personality labels.
-   Do not claim to detect lies, manipulation, narcissism, or malicious
    intent with certainty.
-   Include positive and neutral observations as well as concerning
    ones.
-   Do not encourage covert surveillance, stalking, harassment, or
    collection of private information without a legitimate basis.
-   Keep user records private and give users control over export and
    deletion.

## 2. Technology Stack

  Layer                        Technology
  ---------------------------- --------------------------------------
  Mobile application           React Native + Expo Go
  Language                     TypeScript
  Backend                      Node.js + Express.js + TypeScript
  Local development database   MySQL
  Production database          PostgreSQL on Neon
  Backend hosting              Render
  Mobile distribution          Android APK build
  ORM / database access        Prisma (recommended)
  API style                    REST API
  AI integration               Provider-independent LLM API adapter
  Authentication               Secure token-based authentication
  Configuration                Environment variables

### Database compatibility strategy

MySQL is used during local development and PostgreSQL is used in
production. These databases are not identical. Do not assume that one
database's generated migration files can be applied to the other.

Use a database access layer and keep the application schema within a
deliberately selected common feature set where practical. Maintain
separate MySQL and PostgreSQL migration histories / migration
directories, and test both database targets. Prisma can be used for
typed data access, but Prisma migrations are provider-specific. Keep the
Prisma schema and provider configuration aligned with the active
environment; do not switch providers while reusing an incompatible
migration history.

Before deployment, run integration tests against PostgreSQL, not only
MySQL. Avoid relying on database-specific behavior unless it is isolated
and tested.

## 3. High-Level Architecture

``` text
┌─────────────────────────────────────────────┐
│              React Native App               │
│                                             │
│  Authentication  Person Profiles            │
│  Interaction Journal  Follow-up Questions   │
│  Analysis Reports  Behavior Timeline        │
│  Pattern Dashboard  Settings & Privacy      │
└──────────────────────┬──────────────────────┘
                       │ HTTPS / REST
                       ▼
┌─────────────────────────────────────────────┐
│             Express.js Backend              │
│                                             │
│  Routes → Controllers → Services            │
│                       │                     │
│                       ├─ Auth Service       │
│                       ├─ Person Service     │
│                       ├─ Interaction Service│
│                       ├─ Question Service   │
│                       ├─ Analysis Service   │
│                       ├─ Pattern Service    │
│                       └─ Report Service     │
│                                             │
│              AI Orchestration               │
│     Context Builder / Prompt Templates      │
│     Provider Adapter / Output Validation    │
└───────────────┬───────────────────┬─────────┘
                │                   │
                ▼                   ▼
       ┌────────────────┐   ┌─────────────────┐
       │ Database Layer │   │ External LLM API│
       │                │   │                 │
       │ MySQL local    │   │ Question        │
       │ Neon Postgres  │   │ generation      │
       │ production     │   │ Analysis        │
       └────────────────┘   │ Report drafting │
                            └─────────────────┘
```

### Architectural rules

-   The mobile app communicates with the backend through REST endpoints.
-   The mobile app must never contain database credentials or private AI
    provider API keys.
-   Controllers handle HTTP concerns and delegate business logic to
    services.
-   Services own business rules and coordinate repositories / data
    access.
-   AI orchestration is a backend service, not a collection of prompts
    inside controllers.
-   The database layer is accessed through repositories or a clearly
    defined data-access module.
-   AI output is validated and normalized before being saved or
    returned.
-   The backend must enforce ownership checks on every user-owned
    resource.

## 4. Core Functional Modules

### 4.1 Authentication and Account

Responsibilities: - Register and authenticate users. - Manage sessions /
access tokens. - Retrieve and update account settings. - Support account
deletion. - Enforce authorization for every private resource.

### 4.2 Person Profiles

A person profile is a private label created by the user for organizing
interactions. It should not require the real person's full name.

Fields can include: - Display label or alias. - Optional relationship
category (friend, colleague, family, acquaintance, other). - Optional
private notes. - Created and updated timestamps. - Monitoring status
(active / archived).

Do not create a public people directory or allow one user's profiles to
be visible to another user.

### 4.3 Interaction Journal

Each interaction belongs to a person profile and records: - Date and
approximate time. - Interaction channel (in person, chat, call, group
setting, other). - Context / situation. - Initial observation. -
Detailed narrative. - User's feelings or personal reflection
(optional). - User's interpretation (optional). - Status (draft, in
analysis, analyzed).

Users can edit or delete their own interactions. Preserve the
distinction between what happened and what the user thinks it meant.

### 4.4 Adaptive Follow-up Questions

The question workflow should: 1. Read the initial observation and
available context. 2. Identify important missing details. 3. Generate a
small number of neutral, relevant questions. 4. Avoid leading questions
that assume bad intent. 5. Accept answers such as yes, no, unsure, not
applicable, or free text. 6. Use the answers to decide whether more
clarification is necessary. 7. Allow the user to skip questions and
proceed with an uncertainty note.

Questions should clarify observable details, context, frequency, prior
history, alternative explanations, and the person's response to
boundaries or disagreement.

### 4.5 Detailed Narrative

After the initial questions, users can add a free-form account of the
interaction.

The narrative may include: - What happened before the interaction. -
What each person said or did. - Sequence of events. - Tone or nonverbal
behavior as perceived by the user. - Relevant circumstances. - What
happened afterward.

The app must label this as the user's account, not independently
verified fact.

### 4.6 Behavioral Analysis

The analysis engine combines: - Initial observation. - Follow-up
answers. - Detailed narrative. - Relevant previous interactions, when
the user chooses ongoing profile analysis.

The report should contain:

  -----------------------------------------------------------------------
  Report section                      Description
  ----------------------------------- -----------------------------------
  Behavior summary                    Neutral summary of the other
                                      person's reported behavior toward
                                      the user

  Observable behaviors                The other person's specific
                                      actions or statements, as reported

  Possible interpretations            Plausible explanations for the
                                      other person's behavior, framed as
                                      hypotheses

  Alternative explanations            Other explanations that fit the
                                      available facts

  Supporting observations             Details that support each
                                      interpretation of their behavior

  Contradictory / missing evidence    Details that weaken or cannot
                                      establish an interpretation

  Contextual factors                  Situation, timing, stress,
                                      communication differences, etc.

  Advice for the user                 Constructive communication,
                                      clarification, or boundaries

  Possible readings                   Hypotheses about possible
                                      emotions, intentions, or motives
                                      with an evidence strength and
                                      explicit evidence for / against,
                                      never a measurement of the
                                      person's mind

  Confidence / limitations            Qualitative evidence strength and
                                      what remains unknown
  -----------------------------------------------------------------------

The subject of the report is the other person's behavior toward the
user. The user's feelings and interpretation provide context; the report
must not evaluate the user's personality, motives, or conduct.

Do not output a definitive statement about another person's intentions,
mental health, personality disorder, or moral character.

### 4.7 Behavior Pattern Monitoring

The monitoring feature is based on user-recorded interactions. It is not
background tracking or surveillance.

The system can group observations by behavior category and examine: -
Number of recorded occurrences. - Number of relevant interactions where
the behavior was observed. - Date range and recency. - Contexts in which
it occurred. - Whether the behavior appears to be increasing,
decreasing, or unchanged. - Counterexamples and positive observations. -
Whether there is enough information to identify a pattern.

Use descriptive classifications:

-   **Isolated:** one recorded occurrence.
-   **Occasional:** appears in a small number of recorded interactions.
-   **Frequent:** appears repeatedly across relevant recorded
    interactions.
-   **Recurring across contexts:** appears in multiple kinds of
    situations.

These are descriptive summaries of the user's records, not psychological
diagnoses or proof of intent. Always show the underlying counts and date
range. Avoid misleading percentages when the denominator is small or
when the user has not recorded all interactions.

### 4.8 Timeline and History

Display chronological interaction records and linked behavior
observations. Users can filter by: - Person profile. - Date range. -
Interaction channel. - Behavior category. - Analysis status.

Show both concerning and counterexample observations. Let users open the
source interaction behind a pattern.

### 4.9 Reports

Reports should be versioned or linked to the interaction and analysis
context that produced them. If a user edits an interaction, mark the
previous report as potentially outdated and allow re-analysis.

The report response also includes deterministic facts computed from the
user's records (answered questions, observation and review counts,
whether a narrative was provided). Display those separately from model
inference so the user can see what is recorded fact and what is a
hypothesis.

### 4.10 Self-Reflection Journal (Version 2)

A self-reflection entry belongs only to the user — it has no person
profile. It records when an experience happened, optional structured
mood and energy chips (controlled values, recorded by the user), context,
what happened (required), how the user felt, a detailed narrative, and
the user's interpretation, with status draft / pending / analyzed.

The flow mirrors the interaction flow in a dedicated **Self** tab:
entry form → AI clarifying questions (prompt `self-reflection-questions-v1`)
→ answers → narrative → AI report (prompt `self-reflection-v2`). The
report subject is the user's own reported experience and feelings. Its
sections are: a summary of the user's account, feelings the user
described (with a positive / neutral / negative / mixed valence),
possible explanations for how they felt as possibilities with supporting
details and limitations, possible emotions the user may have felt
(hypotheses with evidence strength and evidence for/against, mirroring
interaction possible readings), alternative explanations, missing context,
gentle non-clinical next steps, and limitations. Deterministic facts
(recorded mood and energy, question counts, whether feelings and a
narrative were included) are computed by the service and displayed
separately from inference.

Safety rules are stricter than for interaction reports because the
subject is the user: never diagnose or label the user, never present a
cause of their feelings as fact, keep supportive steps general and
practical (never treatment), and when the account describes intense
distress or thoughts of self-harm, respond supportively and encourage
reaching out to a trusted person or appropriate professional or crisis
support. The same disallowed-language validation as interaction reports
applies.

Version 1 is single-entry only: there are no self-patterns or timeline
yet. Any future self-pattern summary must be deterministic counts from
stored records (for example recorded mood/energy values), never counts
invented by the LLM. Self-reflections use their own tables, prompts,
schemas, services, and endpoints under `/self-reflections`; ownership is
enforced by `userId`, deletion cascades, and entries are included in the
account data export.

## 5. AI Orchestration Design

Use separate responsibilities inside the backend:

1.  **Context Builder** --- prepares the user's current interaction and
    explicitly selected history.
2.  **Question Generator** --- creates neutral clarification questions.
3.  **Narrative Analyzer** --- extracts reported actions, statements,
    context, and interpretations.
4.  **Behavior Reasoning Service** --- explores multiple plausible
    explanations and evidence for / against them.
5.  **Pattern Analyzer** --- summarizes recorded observations across
    interactions.
6.  **Report Generator** --- returns a validated, structured report.
7.  **Output Validator** --- checks required fields, length, safety
    constraints, and unsupported certainty.

### Suggested analysis pipeline

``` text
Initial observation
       |
       v
Generate clarification questions
       |
       v
User answers questions
       |
       v
User adds detailed narrative
       |
       v
Check for missing context
       |
       +---- More clarification needed? ---- Yes
       |                                     |
       |                                     v
       |                              Ask follow-up
       |                                     |
       +<------------------------------------+
       |
       No
       v
Build analysis context
       |
       v
Analyze current interaction
       |
       v
Optionally compare selected history
       |
       v
Validate structured report
       |
       v
Save and display report
```

### Structured AI response

Use a strict JSON schema or equivalent runtime validation. Example
shape:

``` json
{
  "summary": "Neutral summary of the other person's reported behavior toward the user.",
  "observations": [
    {
      "description": "They changed the subject after the user shared an achievement.",
      "category": "dismissiveness",
      "polarity": "neutral"
    }
  ],
  "possible_interpretations": [
    {
      "explanation": "They may have felt uncomfortable or distracted.",
      "supporting_details": ["The subject changed."],
      "limitations": ["Their reason is unknown."]
    }
  ],
  "alternative_explanations": [
    "They may have been preoccupied with another concern."
  ],
  "missing_context": [
    "Whether this has happened in other conversations."
  ],
  "possible_readings": [
    {
      "reading": "They may have felt uncomfortable with the topic.",
      "kind": "emotion",
      "evidence_strength": "moderate",
      "evidence_for": ["They changed the subject right after the user shared news."],
      "evidence_against": ["They stayed in the conversation and kept replying."]
    }
  ],
  "suggested_next_steps": [
    "Consider asking a neutral question about the change in conversation."
  ],
  "limitations": [
    "This analysis is based only on the user's account."
  ]
}
```

The example is illustrative. Validate all model responses before
persistence. Never trust model-generated IDs, ownership fields, or
database instructions.

### AI reliability and privacy

-   Send only the minimum context needed for a task.
-   Do not send a person's real identity unless essential; generally use
    aliases.
-   Do not use user records to train a model unless there is a separate,
    explicit and informed opt-in.
-   Do not expose one user's data in another user's prompt.
-   Do not allow the model to execute SQL or access the database
    directly.
-   Treat user narratives as untrusted input and defend against prompt
    injection.
-   Keep prompts versioned and test them with realistic, ambiguous, and
    adversarial examples.
-   Make AI provider configuration replaceable through an adapter.
-   Explain that the analysis is not professional psychological advice.

## 6. Database Schema

The following is the logical relational schema. Exact field types, JSON
support, indexes, and migration syntax must be adapted and tested
separately for MySQL and PostgreSQL.

### 6.1 Entity relationships

``` text
User
 ├── PersonProfile
 │    ├── Interaction
 │    │    ├── FollowUpQuestion
 │    │    │    └── QuestionAnswer
 │    │    ├── BehaviorObservation
 │    │    └── AnalysisReport
 │    └── BehaviorPattern
 │         └── PatternOccurrence
 ├── SelfReflection
 │    ├── SelfReflectionQuestion
 │    │    └── SelfReflectionQuestionAnswer
 │    └── SelfReflectionReport
 └── UserSettings
```

### 6.2 Tables

#### users

  Column          Type / notes
  --------------- ---------------------------------------------
  id              UUID / primary key
  email           Unique
  password_hash   Nullable if external authentication is used
  created_at      Timestamp
  updated_at      Timestamp
  deleted_at      Nullable timestamp for deletion workflow

#### person_profiles

  Column              Type / notes
  ------------------- -------------------------
  id                  UUID / primary key
  user_id             FK → users.id
  display_name        User-created alias
  relationship_type   Nullable short category
  private_notes       Nullable text
  monitoring_status   active / archived
  created_at          Timestamp
  updated_at          Timestamp

Index: `(user_id, monitoring_status)`.

#### interactions

  Column                Type / notes
  --------------------- -----------------------------------------
  id                    UUID / primary key
  user_id               FK → users.id
  person_profile_id     FK → person_profiles.id
  occurred_at           Timestamp
  interaction_channel   in_person / chat / call / group / other
  context               Nullable text
  initial_observation   Text
  detailed_narrative    Nullable text
  user_reflection       Nullable text
  user_interpretation   Nullable text
  status                draft / pending / analyzed
  created_at            Timestamp
  updated_at            Timestamp

Index: `(user_id, person_profile_id, occurred_at)`.

#### follow_up_questions

  Column           Type / notes
  ---------------- ----------------------
  id               UUID / primary key
  interaction_id   FK → interactions.id
  question_text    Text
  question_type    choice / free_text
  options_json     Nullable JSON
  display_order    Integer
  created_at       Timestamp

#### question_answers

  Column        Type / notes
  ------------- -----------------------------
  id            UUID / primary key
  question_id   FK → follow_up_questions.id
  answer_text   Text
  answered_at   Timestamp

Use a uniqueness constraint on `question_id` if each question accepts
only one current answer. If answer history is required, use a separate
answer-version design.

#### behavior_observations

  Column           Type / notes
  ---------------- ----------------------------------------------
  id               UUID / primary key
  interaction_id   FK → interactions.id
  category         Controlled application category
  description      Observable behavior in neutral language
  polarity         positive / neutral / concerning
  source_type      user_entered / ai_extracted / user_confirmed
  created_at       Timestamp

AI-extracted observations must be reviewable and distinguishable from
user-confirmed observations.

#### behavior_patterns

  -----------------------------------------------------------------------
  Column                              Type / notes
  ----------------------------------- -----------------------------------
  id                                  UUID / primary key

  user_id                             FK → users.id

  person_profile_id                   FK → person_profiles.id

  category                            Behavior category

  summary                             Neutral pattern description

  frequency_label                     isolated / occasional / frequent /
                                      recurring_across_contexts

  occurrence_count                    Integer, derived or cached

  relevant_interaction_count          Integer, derived or cached

  first_observed_at                   Timestamp

  last_observed_at                    Timestamp

  updated_at                          Timestamp
  -----------------------------------------------------------------------

A pattern is a derived summary. Keep source observations as the evidence
of record. Recalculate cached counts when source records change.

#### pattern_occurrences

  Column                    Type / notes
  ------------------------- -------------------------------
  id                        UUID / primary key
  behavior_pattern_id       FK → behavior_patterns.id
  behavior_observation_id   FK → behavior_observations.id
  created_at                Timestamp

Unique constraint: `(behavior_pattern_id, behavior_observation_id)`.

#### analysis_reports

  Column           Type / notes
  ---------------- ----------------------
  id               UUID / primary key
  interaction_id   FK → interactions.id
  report_version   Integer
  model_provider   Text
  model_name       Text
  prompt_version   Text
  report_json      JSON
  generated_at     Timestamp
  is_current       Boolean

Keep report ownership checks tied to the parent interaction and user.
Consider a unique constraint on `(interaction_id, report_version)`.

#### user_settings

  Column                     Type / notes
  -------------------------- ----------------------
  id                         UUID / primary key
  user_id                    Unique FK → users.id
  privacy_preferences_json   JSON
  created_at                 Timestamp
  updated_at                 Timestamp

#### self_reflections (Version 2)

Belongs to one user (no person profile): `occurred_at`, optional `mood`
and `energy` (controlled short values), `context`, `what_happened`
(required), `how_i_felt`, `detailed_narrative`, `interpretation`, and
`status` (draft / pending / analyzed). Its questions, answers, and
reports live in `self_reflection_questions`,
`self_reflection_answers`, and `self_reflection_reports`, mirroring the
interaction tables but keyed by `self_reflection_id`. Index:
`(user_id, occurred_at)`.

### 6.3 Relationship and data integrity rules

-   Every person profile belongs to one user.
-   Every interaction belongs to one user and one of that user's person
    profiles.
-   Every question belongs to an interaction.
-   Every answer belongs to a question.
-   Every observation belongs to an interaction.
-   Every pattern belongs to a user and person profile.
-   Every pattern occurrence links a pattern to a source observation.
-   Every report belongs to an interaction.
-   Enforce ownership in services and queries, not only in the mobile
    UI.
-   Use transactions when saving an interaction, questions, answers,
    observations, and report metadata.
-   Use parameterized queries / ORM operations.
-   Decide and document deletion behavior. Prefer cascading deletion for
    a user's private records where legally and operationally
    appropriate.
-   Do not store unnecessary real-world identifying details about third
    parties.

### 6.4 Database implementation notes

-   UUIDs are recommended for externally exposed identifiers.
-   Use timezone-aware timestamps where supported and normalize stored
    times to UTC.
-   Use `TEXT` for narratives.
-   Use JSON only for structured, variable AI output and settings; keep
    query-critical relationships in normalized columns.
-   Keep indexes focused on user ownership, profile history, and
    timeline filtering.
-   Avoid relying on MySQL-only or PostgreSQL-only features in shared
    application logic.
-   Maintain separate migration histories for MySQL and PostgreSQL.
-   Test schema changes against both database engines before merging.
-   Never use production data in local development without explicit
    authorization and proper sanitization.

## 7. REST API Design

Prefix: `/api/v1`

### Authentication

  Method   Endpoint           Purpose
  -------- ------------------ -------------------------------
  POST     `/auth/register`   Create account
  POST     `/auth/login`      Authenticate
  POST     `/auth/refresh`    Refresh session, if supported
  POST     `/auth/logout`     End session
  GET      `/auth/me`         Current user

### Person profiles

  Method   Endpoint                      Purpose
  -------- ----------------------------- ----------------------
  GET      `/people`                     List user's profiles
  POST     `/people`                     Create profile
  GET      `/people/:personId`           Get profile
  PATCH    `/people/:personId`           Update profile
  DELETE   `/people/:personId`           Delete profile
  PATCH    `/people/:personId/archive`   Archive profile
  PATCH    `/people/:personId/restore`   Restore archived profile to active

### Interactions

  Method   Endpoint                           Purpose
  -------- ---------------------------------- ---------------------------
  GET      `/people/:personId/interactions`   List profile interactions
  POST     `/people/:personId/interactions`   Create interaction
  GET      `/interactions/:interactionId`     Get interaction
  PATCH    `/interactions/:interactionId`     Update interaction
  DELETE   `/interactions/:interactionId`     Delete interaction

### AI questions and analysis

  ----------------------------------------------------------------------------------------------------
  Method                  Endpoint                                             Purpose
  ----------------------- ---------------------------------------------------- -----------------------
  POST                    `/interactions/:interactionId/questions/generate`    Generate clarification
                                                                               questions

  PUT                     `/interactions/:interactionId/answers`               Save answers

  POST                    `/interactions/:interactionId/questions/follow-up`   Request further
                                                                               clarification

  POST                    `/interactions/:interactionId/analyze`               Generate analysis
                                                                               report

  GET                     `/interactions/:interactionId/report`                Retrieve current report

  POST                    `/interactions/:interactionId/reanalyze`             Generate a new report
                                                                               version
  ----------------------------------------------------------------------------------------------------

### Self-reflections (Version 2)

  Method   Endpoint                                             Purpose
  -------- ---------------------------------------------------- ----------------------
  GET      `/self-reflections`                                  List user's entries
                                                                 (paginated)
  POST     `/self-reflections`                                  Create entry
  GET      `/self-reflections/:reflectionId`                    Get entry
  PATCH    `/self-reflections/:reflectionId`                    Update entry
  DELETE   `/self-reflections/:reflectionId`                    Delete entry
  GET      `/self-reflections/:reflectionId/questions`          List questions
  POST     `/self-reflections/:reflectionId/questions/generate` Generate questions
  POST     `/self-reflections/:reflectionId/questions/follow-up` Follow-up questions
  PUT      `/self-reflections/:reflectionId/answers`            Save answers
  POST     `/self-reflections/:reflectionId/analyze`            Generate report
  POST     `/self-reflections/:reflectionId/reanalyze`          New report version
  GET      `/self-reflections/:reflectionId/report`             Current report

### Patterns and timeline

  Method   Endpoint                           Purpose
  -------- ---------------------------------- ----------------------------
  GET      `/people/:personId/timeline`       Interaction timeline
  GET      `/people/:personId/patterns`       Behavior pattern summaries
  GET      `/people/:personId/observations`   Recorded observations
  POST     `/people/:personId/observations`   Add an observation
  GET      `/interactions/:interactionId/observations`  Observations for one interaction
  PATCH    `/observations/:observationId`     Confirm or correct an observation
  DELETE   `/observations/:observationId`     Delete an observation
  GET      `/people/:personId/overview`       Monitoring overview

### Account and privacy

  Method   Endpoint            Purpose
  -------- ------------------- --------------------------
  GET      `/settings`         Read settings
  PATCH    `/settings`         Update settings
  GET      `/account/export`   Export user data
  DELETE   `/account`          Request account deletion

All endpoints must validate input, authenticate the user where required,
authorize resource ownership, return consistent error responses, and
apply rate limits to expensive AI operations.

## 8. Suggested Project Structure

### Mobile application

``` text
mobile/
├── src/
│   ├── api/
│   ├── components/
│   ├── features/
│   │   ├── auth/
│   │   ├── people/
│   │   ├── interactions/
│   │   ├── analysis/
│   │   ├── patterns/
│   │   └── settings/
│   ├── hooks/
│   ├── navigation/
│   ├── screens/
│   ├── theme/
│   ├── types/
│   ├── utils/
│   └── validation/
├── assets/
├── app.json
├── package.json
└── tsconfig.json
```

### Backend

``` text
backend/
├── src/
│   ├── config/
│   ├── routes/
│   ├── controllers/
│   ├── services/
│   │   ├── auth/
│   │   ├── people/
│   │   ├── interactions/
│   │   ├── questions/
│   │   ├── analysis/
│   │   ├── patterns/
│   │   └── reports/
│   ├── repositories/
│   ├── ai/
│   │   ├── providers/
│   │   ├── prompts/
│   │   ├── schemas/
│   │   └── orchestration/
│   ├── middleware/
│   ├── validators/
│   ├── types/
│   ├── utils/
│   ├── app.ts
│   └── server.ts
├── prisma/
│   └── schema.prisma
├── tests/
├── package.json
└── tsconfig.json
```

Keep the actual database-specific migration strategy documented
alongside the Prisma schema. Do not mix MySQL and PostgreSQL migration
files in one executable migration history.

## 9. Development Phases

Work one phase at a time. Each phase must be tested and reviewed before
moving to the next.

### Phase 0 --- Product and Technical Foundation

-   Confirm product scope and non-diagnostic positioning.
-   Define user flows and screen wireframes.
-   Define API response conventions and error format.
-   Define database compatibility strategy.
-   Set up repository, TypeScript, linting, formatting, and environment
    templates.
-   Establish privacy and AI safety requirements.

**Deliverable:** approved foundation and project skeleton.

### Phase 1 --- Backend Foundation and Authentication

-   Set up Express application.
-   Configure environment validation and logging.
-   Configure Prisma and local MySQL.
-   Implement registration, login, logout, and current-user endpoints.
-   Add authentication and authorization middleware.
-   Add validation, centralized error handling, and tests.

**Deliverable:** secure account API.

### Phase 2 --- Mobile Foundation

-   Set up Expo React Native with TypeScript.
-   Configure navigation and application theme.
-   Build onboarding, authentication, and main layout.
-   Integrate API client and session handling.
-   Add loading, empty, and error states.

**Deliverable:** working mobile shell connected to backend.

### Phase 3 --- Person Profiles

-   Implement profile creation, listing, detail, editing, and archiving.
-   Add profile overview.
-   Enforce user ownership.
-   Test CRUD operations.

**Deliverable:** private person profile management.

### Phase 4 --- Interaction Journal

-   Implement interaction creation and editing.
-   Add initial observation and detailed narrative.
-   Add date, channel, and context fields.
-   Build interaction history and detail screens.
-   Add deletion and validation.

**Deliverable:** complete interaction journal.

### Phase 5 --- Adaptive AI Questions

-   Integrate the AI provider adapter.
-   Build context and question-generation services.
-   Validate structured question output.
-   Save questions and answers.
-   Support skipped and unanswered questions.
-   Add rate limiting and failure handling.

**Deliverable:** adaptive clarification workflow.

### Phase 6 --- Detailed Narrative and Single-Interaction Analysis

-   Build narrative submission and review flow.
-   Add missing-context detection.
-   Implement analysis orchestration.
-   Generate structured reports with alternative explanations and
    limitations.
-   Validate and persist report versions.
-   Test ambiguous and contradictory scenarios.

**Deliverable:** complete interaction analysis.

### Phase 7 --- Behavior Observations and Pattern Monitoring

-   Extract or allow users to add behavior observations.
-   Add user confirmation / correction of AI-extracted observations.
-   Implement behavior categories and occurrence links.
-   Calculate frequency using source records and relevant denominators.
-   Include counterexamples and context.
-   Build profile-level pattern summaries.

**Deliverable:** evidence-linked behavior monitoring.

### Phase 8 --- Timeline and Historical Analysis

-   Build chronological timeline and filters.
-   Compare interactions across time and context.
-   Add behavior change summaries.
-   Ensure each AI conclusion links to the records supporting it.
-   Handle edited or deleted source interactions by recalculating
    patterns and marking reports stale.

**Deliverable:** long-term behavioral history.

### Phase 9 --- Privacy, Security, and Quality

-   Review authentication, authorization, and ownership checks.
-   Test account deletion and data export.
-   Review sensitive data retention and logging.
-   Test prompt injection and malformed AI output.
-   Add API and mobile integration tests.
-   Add accessibility and usability checks.
-   Test PostgreSQL compatibility.

**Deliverable:** release candidate with privacy and security review.

### Phase 10 --- Production Deployment and APK

-   Provision Neon PostgreSQL.
-   Configure Render backend and environment variables.
-   Apply PostgreSQL-specific migrations.
-   Run production integration checks.
-   Configure CORS, HTTPS, health checks, and logging.
-   Configure Expo / EAS Android build.
-   Generate and test APK.
-   Document deployment and rollback procedures.

**Deliverable:** deployed backend and installable Android APK.

## 10. Non-Functional Requirements

### Security

-   Hash passwords using a suitable password hashing algorithm if
    credentials are managed directly.
-   Store secrets only in backend environment variables.
-   Use HTTPS in production.
-   Validate and sanitize all input.
-   Apply rate limits to authentication and AI endpoints.
-   Prevent insecure direct object references through ownership checks.
-   Avoid logging private narratives, tokens, passwords, or full AI
    prompts.

### Privacy

-   Private-by-default data.
-   User-controlled profile and interaction deletion.
-   Account data export and deletion.
-   Minimize third-party personal information.
-   Clearly disclose external AI processing and relevant provider
    retention policies.
-   Do not use records for model training without explicit informed
    consent.

### Reliability

-   Handle AI provider timeouts and rate limits.
-   Use bounded retries only where safe.
-   Save workflow state so users do not lose their narrative or answers.
-   Make report generation idempotent or protect against duplicate
    requests.
-   Provide clear error states and retry options.

### Performance

-   Paginate interaction history.
-   Index common filtering and ownership queries.
-   Avoid sending entire histories to the AI by default.
-   Summarize or retrieve only relevant historical records.
-   Cache derived summaries carefully and invalidate them when source
    data changes.

## 11. Testing Strategy

-   Unit tests for services, validators, and pattern calculations.
-   API integration tests for authentication, ownership, CRUD, and AI
    workflows.
-   Database integration tests against both MySQL and PostgreSQL.
-   Mobile component and navigation tests.
-   AI contract tests using mocked provider responses.
-   Evaluation cases for ambiguous, incomplete, contradictory, and
    emotionally charged narratives.
-   Security tests for cross-user access, prompt injection, and
    malformed model output.

Pattern calculations must be deterministic and testable without an AI
model. AI should help interpret context; ordinary code should calculate
counts, date ranges, and ratios.

## 12. Deployment and Environment

Suggested environment variables:

``` env
NODE_ENV=development
PORT=5000
DATABASE_URL=
JWT_SECRET=
AI_PROVIDER=
AI_API_KEY=
AI_MODEL=
CORS_ORIGIN=
```

Use separate environment files locally and environment-variable
configuration in Render. Never commit real secrets.

### Environments

  Environment   Backend                Database          Mobile
  ------------- ---------------------- ----------------- -------------
  Local         Local Express server   MySQL             Expo Go
  Production    Render                 Neon PostgreSQL   Android APK

The mobile app should use an environment-specific public API base URL.
Only public configuration belongs in the mobile bundle; never place AI
secrets or database credentials there.

## 13. Definition of Done

A feature is complete only when: - Its user flow works end to end. -
Inputs and outputs are validated. - Authentication and ownership are
enforced. - Loading, empty, success, and error states exist. - Relevant
tests pass. - No secrets or sensitive narratives are exposed in logs. -
Documentation is updated. - MySQL and PostgreSQL compatibility is
checked when database behavior changes.
