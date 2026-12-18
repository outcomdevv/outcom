-- V97 hardening: protect tables introduced after the original workspace RLS migration.
-- These tables contain workspace-scoped business assessments and remediation details.

alter table public.remediation_proposals enable row level security;
alter table public.business_assessments enable row level security;

-- Match the workspace isolation model used by the core application tables.
drop policy if exists "members access remediation proposals" on public.remediation_proposals;
create policy "members access remediation proposals"
  on public.remediation_proposals
  for all
  using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));

drop policy if exists "members access business assessments" on public.business_assessments;
create policy "members access business assessments"
  on public.business_assessments
  for all
  using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));

create index if not exists remediation_proposals_workspace_created_idx
  on public.remediation_proposals(workspace_id, created_at desc);

-- Keep the service role server-side only; RLS remains active for authenticated clients.
