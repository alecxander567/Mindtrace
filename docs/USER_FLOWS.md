# User Flows and Wireframes

Status: Phase 0 proposal. Wireframes are low fidelity and define structure, not
final visual design.

## 1. Primary flows

### 1.1 First use and authentication

1. User opens the app; onboarding explains what Mindtrace does and does not do.
2. User registers with email and password, or logs in.
3. The backend returns access and refresh tokens; the app stores them in secure
   storage.
4. User lands on the People list, which shows an empty state on first use.

### 1.2 Create a person profile

1. User taps "New person".
2. User enters a display alias (required), a relationship category (optional),
   and private notes (optional).
3. The backend creates the profile scoped to the authenticated user.
4. The profile appears in the People list and opens its overview.

### 1.3 Record an interaction

1. From a profile, the user taps "New interaction".
2. User selects date/time and channel, and may add context.
3. User writes the initial observation (required).
4. User saves as a draft (resumable) or continues to questions.

### 1.4 Adaptive questions

1. The backend generates a small set of neutral questions from the observation
   and context.
2. User answers with choice options (yes / no / unsure / not applicable) or
   free text, or skips a question.
3. User may request further clarification if answers reveal missing context.
4. Skipped questions produce an uncertainty note in the analysis.

### 1.5 Narrative and analysis

1. User writes the detailed narrative: what was said and done, the sequence,
   and what happened afterward.
2. User optionally adds feelings and their own interpretation.
3. User submits for analysis.
4. The backend validates context, builds the prompt, calls the provider
   adapter, and validates the structured output.
5. The report is saved with a version and displayed.
6. If the interaction is edited later, the report is marked potentially
   outdated and can be regenerated.

### 1.6 Review history and patterns

1. User opens the profile timeline and filters by date, channel, category, or
   status.
2. User opens a pattern summary showing occurrence counts, relevant
   interactions, date range, contexts, and counterexamples.
3. Tapping an occurrence opens the source interaction.

### 1.7 Privacy and deletion

1. Settings shows export and deletion options.
2. Export produces a machine-readable archive of the user's data.
3. Deleting an interaction recalculates pattern summaries and marks linked
   reports stale.
4. Deleting a profile cascades to its interactions, questions, answers,
   observations, patterns, and reports after confirmation.
5. Account deletion requires re-authentication and an explicit confirmation.

## 2. Wireframes

### 2.1 People list

```text
┌────────────────────────────────┐
│ Mindtrace                 [gear]│
│ People                     [+] │
├────────────────────────────────┤
│ Alex · friend · active         │
│   3 interactions · 2 patterns  │
│ Jordan · colleague · active    │
│   1 interaction                │
├────────────────────────────────┤
│ No people yet                  │
│ Create a private profile to    │
│ start recording interactions.  │
│          [New person]          │
└────────────────────────────────┘
```

### 2.2 Person overview

```text
┌────────────────────────────────┐
│ < People                       │
│ Alex                           │
│ friend · active        [edit]  │
├────────────────────────────────┤
│ [New interaction]              │
│                                │
│ Recent interactions            │
│  Dec 20 · chat · analyzed      │
│  Dec 12 · in person · analyzed │
│  Dec 02 · call · draft         │
│                                │
│ Patterns                       │
│  Frequent: abrupt topic change │
│  3 of 7 interactions           │
│                                │
│ [Timeline]  [Patterns] [Notes] │
└────────────────────────────────┘
```

### 2.3 New interaction

```text
┌────────────────────────────────┐
│ < New interaction              │
│ Date/time  [2026-12-22 14:30]   │
│ Channel    [chat        v]      │
│ Context    [optional text    ]  │
│                                │
│ What happened? *               │
│ ┌────────────────────────────┐ │
│ │                            │ │
│ └────────────────────────────┘ │
│                                │
│ [Save draft]   [Continue]      │
└────────────────────────────────┘
```

### 2.4 Follow-up questions

```text
┌────────────────────────────────┐
│ Clarification        2 of 4    │
│ Was this the first time?       │
│ ( ) Yes  ( ) No  ( ) Unsure    │
│ ( ) Not applicable             │
│                                │
│ Anything else to add?          │
│ ┌────────────────────────────┐ │
│ │                            │ │
│ └────────────────────────────┘ │
│                                │
│ [Skip]             [Next]      │
└────────────────────────────────┘
```

### 2.5 Analysis report

```text
┌────────────────────────────────┐
│ < Alex · Dec 22                │
│ Analysis · v1 · current        │
├────────────────────────────────┤
│ Summary                        │
│ Neutral restatement of your    │
│ account.                       │
│                                │
│ Observed                       │
│ · Changed the subject after...  │
│                                │
│ Possible explanations          │
│ · They may have felt...        │
│   supports: ...  limits: ...   │
│ · Alternative: they may have   │
│   been distracted.             │
│                                │
│ Missing context                │
│ · Whether this happened before │
│                                │
│ Next steps                     │
│ · Consider asking neutrally... │
│                                │
│ Limitations                    │
│ Based only on your account;    │
│ not professional advice.       │
│                                │
│ [Re-analyze]  [Timeline]       │
└────────────────────────────────┘
```

### 2.6 Timeline and patterns

```text
┌────────────────────────────────┐
│ < Alex                         │
│ [Timeline] [Patterns]          │
│ Filter: [12 months v] [all v]  │
├────────────────────────────────┤
│ Patterns                       │
│ Abrupt topic change            │
│  Frequent · 3 of 7 recorded    │
│  Nov 03 – Dec 20 · chat, call  │
│  Counterexample: Dec 10        │
│  [view occurrences]            │
│                                │
│ Timeline                       │
│ Dec 20 · chat · 2 observations │
│ Dec 12 · in person · 1         │
│ Dec 02 · call · draft          │
└────────────────────────────────┘
```

### 2.7 Settings and privacy

```text
┌────────────────────────────────┐
│ < Settings                     │
│ Account                        │
│  email · change password       │
│ Privacy                        │
│  Export my data            >   │
│  Delete a profile          >   │
│  Delete my account         >   │
│ AI disclosure                  │
│  How your records are sent    │
│  to the AI provider        >   │
└────────────────────────────────┘
```
