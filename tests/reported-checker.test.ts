import { describe, it, expect, vi } from "vitest";
vi.mock("@/lib/db", () => ({ getWorkspaceStore: vi.fn() }));
vi.mock("@/lib/adapters/registry", () => ({ adapterFor: vi.fn(async () => { throw new Error("reported evidence must not be treated as a native adapter"); }) }));
import { checkOutcome } from "@/lib/outcome-checker";

const contract = (over: any = {}): any => ({ id: "c1", workflowId: "w", name: "Found in CRM", type: "record_exists", system: "reported", entity: "evidence", severity: "high", enabled: true, configuration: { target: { step: "crm" }, lookup: { valueFrom: "event.data.target_record_id" } }, ...over });
const event = (evidence: any, extra: any = {}): any => ({ id: "e1", workflowId: "w", executionId: "run-1", timestamp: new Date().toISOString(), platform: "n8n", status: "success", metadata: {}, data: { target_record_id: "a@b.com", evidence, ...extra } });

describe("checkOutcome with workflow-reported evidence", () => {
  it("returns UNKNOWN when a workflow reports that a record exists", async () => {
    const r = await checkOutcome(event({ crm: { step: "crm", found: true, key: "a@b.com", fields: {} } }), contract());
    expect(r.state).toBe("verification_error");
    expect(r.title).toMatch(/not independently verified/i);
    expect(r.evidence.join(" ")).toMatch(/cannot independently prove/i);
  });
  it("does not convert a workflow-reported missing record into an independently verified FAIL", async () => {
    const r = await checkOutcome(event({ crm: { step: "crm", found: false, fields: {} } }), contract());
    expect(r.state).toBe("verification_error");
    expect(r.observed).toMatch(/found=false/i);
  });
  it("returns UNKNOWN when the step never reported", async () => {
    const r = await checkOutcome(event({}), contract());
    expect(r.state).toBe("verification_error");
    expect(r.evidence.join(" ")).toMatch(/No evidence was reported/i);
  });
  it("does not trust reported field values as proof of a state invariant", async () => {
    const cfg = { target: { step: "crm" }, mode: "field_condition", field: "Status", operator: "equals", expectedValue: "Qualified", lookup: { valueFrom: "event.data.target_record_id" } };
    const r = await checkOutcome(event({ crm: { step: "crm", found: true, fields: { Status: "Qualified" } } }), contract({ type: "state_invariant", configuration: cfg }));
    expect(r.state).toBe("verification_error");
  });
});
