import fs from 'node:fs';
import path from 'node:path';
const root = process.cwd();
const required = ['supabase/migrations/001_public_architecture.sql','supabase/migrations/007_v97_workspace_rls.sql','lib/supabase/server.ts','lib/auth.ts','middleware.ts','observer/worker.ts','app/auth/login/page.tsx','app/settings/page.tsx','app/auth/confirmed/page.tsx','app/error.tsx','app/global-error.tsx','lib/supabase/client.ts','lib/make-monitor.ts','app/api/make/protect/route.ts'];
for (const file of required) if (!fs.existsSync(path.join(root,file))) throw new Error(`Missing public architecture file: ${file}`);
const all = [];
function walk(dir){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){if(['node_modules','.git','.next'].includes(entry.name))continue;const p=path.join(dir,entry.name);if(entry.isDirectory())walk(p);else all.push(p)}}
walk(root);
const bad = all.filter(f => !/[\\/]scripts[\\/]/.test(f) && !f.endsWith('.tsbuildinfo') && /node:sqlite|outcomeguard\.sqlite|app[\\/]api[\\/]demo/.test(fs.readFileSync(f,'utf8')));
if(bad.length) throw new Error(`Public build still contains local SQLite/demo references: ${bad.join(', ')}`);
const hardening = fs.readFileSync(path.join(root,'supabase/migrations/007_v97_workspace_rls.sql'),'utf8');
for (const marker of ['alter table public.remediation_proposals enable row level security','alter table public.business_assessments enable row level security','public.is_workspace_member(workspace_id)']) if (!hardening.includes(marker)) throw new Error(`Missing V97 workspace RLS hardening: ${marker}`);
const checker = fs.readFileSync(path.join(root,'lib/outcome-checker/index.ts'),'utf8');
if (/new ReportedAdapter/.test(checker)) throw new Error('Workflow-reported evidence must not be used as an independent downstream adapter.');
console.log('Outcom public architecture check passed. Workspace isolation, V97 RLS hardening and reported-evidence trust boundaries are present.');
