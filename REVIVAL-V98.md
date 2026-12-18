# OUTCOM V98 Revival — Trustworthy Outcome Verification

## Goal

Revive OUTCOM by proving one narrow claim before expanding the product: a successful automation execution is not proof that the intended business outcome occurred. OUTCOM must only return PASS/FAIL when it has sufficiently trustworthy evidence from the downstream system of record.

## Changes in this revival pass

### 1. Workflow-reported evidence is no longer treated as proof

The `system: "reported"` path previously wrapped data sent by the automation in `ReportedAdapter`. The outcome checker could then return PASS or FAIL even though the evidence was supplied by the workflow being evaluated. This is useful diagnostic information, but it is not independent verification.

V98 now returns `verification_error` (displayed as UNKNOWN) for workflow-reported evidence. It records whether the workflow claimed a record was found and any reported count, but explicitly states that the result is not independently verified. The recommended next step is a native read-only connection to the destination.

The `output_count` contract remains an execution-level signal based on the event payload; it must not be marketed as independent destination-state verification.

### 2. Supabase workspace RLS hardening

Migration `007_v97_workspace_rls.sql` enables Row Level Security on the V97 `remediation_proposals` and `business_assessments` tables and applies workspace-membership policies using `public.is_workspace_member(workspace_id)`. Apply this migration to the Supabase project before deploying the revised application.

### 3. Product UX made honest

The “Any other app” onboarding now explains that workflow-reported evidence is diagnostic and remains UNKNOWN until independently verified. The demo copy no longer promises PASS/FAIL from self-reported evidence. Duplicate-count checks are disabled for the reported-only path pending destination-side count support.

### 4. Test command corrected

`npm test` now runs the Vitest unit suite followed by the public architecture check. Previously, `npm test` only ran the static architecture check; unit tests required the separate `npm run test:unit` command.

## Verification status in this environment

- Static public architecture check: passed.
- Unit tests: not run; dependencies were unavailable in the supplied environment and `npm ci` timed out.
- TypeScript check / Next.js production build: not run for the same dependency limitation.
- Supabase migration: authored, not applied to the live project.
- External provider integrations: not live-tested.

## Next engineering milestones

1. Install dependencies in the developer environment and run `npm ci`, `npm test`, `npm run typecheck`, `npm run lint`, and `npm run build`.
2. Apply migration 007 to a staging Supabase project; verify authenticated workspace members can access only their own rows and non-members cannot read or mutate them.
3. Build an independent native read-back verifier for the first supported destination (recommended: Google Sheets or HubSpot) and require read-only credentials.
4. Create a deterministic truth-test harness with seeded destination state and known expected outcomes: correct write, missing record, wrong record, missing required field, duplicate record, delayed write, and destination outage.
5. Compare OUTCOM verdicts to independently recorded ground truth. Track false positives, false negatives, and UNKNOWN rate.
6. Only after the truth test passes, expand integrations and revisit AI-assisted diagnosis/remediation.

## Product rule

**Reported evidence can inform diagnosis. Only independently verified evidence can establish a business outcome.**
