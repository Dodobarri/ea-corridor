import { kpis } from "./caseData";

export type Stage = "stability" | "baseline" | "tightening" | "escalation";
export type Operator = "<" | "<=" | ">" | ">=" | "=";
export type ScenarioStatus = "dormant" | "approaching" | "fired";

export type AllocationMetric = "announced_allocation" | "verified_exports";
export type AllocationObservationContext = "real_observation" | "illustrative_example";
export type EvidenceReviewStatus =
  "unreviewed" | "supported" | "contradicted" | "blocked" | "user_confirmed_assumption";
export type EvidenceReviewMethod =
  "AI-assisted source inspection" | "human/domain review" | "user decision";

export interface EvidenceReview {
  status: EvidenceReviewStatus;
  excerpt: string | null;
  decisionNote: string | null;
  locator: string | null;
  reviewedAt: string | null;
  reviewedBy: string | null;
  method: EvidenceReviewMethod | null;
  supportingSignalIds: string[];
}

export interface AllocationSide {
  metric: AllocationMetric | null;
  scope: string | null;
  periodStart: string | null;
  periodEnd: string | null;
  tonnes: number | null;
  sourceUrl: string | null;
  evidenceReview: EvidenceReview | null;
}

export interface AllocationObservation {
  expected: AllocationSide;
  observed: AllocationSide;
  context: AllocationObservationContext;
  strategicReserveTonnes: number | null;
  materialityToleranceRatio: number | null;
  lastUpdated: string | null;
}

export interface Trigger {
  id: string;
  label: string;
  kpi: string;
  metric: string;
  operator: Operator | null;
  threshold: number | null;
  unit: string | null;
  window: string | null;
  currentValue: number | null;
  lastUpdated: string | null;
  allocationObservation?: AllocationObservation | null;
}

export interface ChainShare {
  node: string;
  share: number | null;
}

export interface Action {
  label: string;
  kind: "no-regret" | "switch";
  leadTimeWeeks: number | null;
  owner: string | null;
  reversible: "yes" | "partly" | "no" | null;
}

export interface ScenarioModel {
  id: string;
  name: string;
  stage: Stage;
  stageOrder: number;
  posture: string;
  condition: string;
  triggers: Trigger[];
  status: ScenarioStatus;
  statusSince: string | null;
  signalFilter: { kpi: string } | null;
  chainFrom: ChainShare[];
  chainTo: ChainShare[];
  actions: Action[];
  decideBy: string | null;
}

/** Default KPI trigger sentence; scenario triggers may use a narrower atomic label. */
export function kpiTriggerText(kpi: string): string {
  const found = kpis.find((k) => k.name === kpi);
  if (!found) throw new Error(`Unknown KPI: ${kpi}`);
  return found.trigger;
}

type TriggerSpec = Omit<Trigger, "label" | "currentValue" | "lastUpdated"> & {
  label?: string;
};
const trigger = ({ label, ...t }: TriggerSpec): Trigger => ({
  ...t,
  label: label ?? kpiTriggerText(t.kpi),
  currentValue: null,
  lastUpdated: null,
});
const allocationSide = (
  metric: AllocationMetric,
  scope: string,
  overrides: Partial<AllocationSide> = {},
): AllocationSide => ({
  metric,
  scope,
  periodStart: null,
  periodEnd: null,
  tonnes: null,
  sourceUrl: null,
  evidenceReview: null,
  ...overrides,
});
const action = (label: string, kind: Action["kind"]): Action => ({
  label,
  kind,
  leadTimeWeeks: null,
  owner: null,
  reversible: null,
});
const pools = (...nodes: string[]): ChainShare[] => nodes.map((node) => ({ node, share: null }));

export const SIGNALS_AS_OF = "29 January 2026";

export const scenarioModels: ScenarioModel[] = [
  {
    id: "stability",
    name: "Quota stability, Indonesian recovery",
    stage: "stability",
    stageOrder: 1,
    posture: "Monitor and preserve options",
    condition:
      "The quota system runs predictably, Indonesian MHP supply keeps growing, and hydroxide payable share remains at or above the analyst-assigned 80% review boundary",
    triggers: [
      trigger({
        id: "payable-share",
        kpi: "Price Transmission Lag",
        metric: "Hydroxide payable share of metal price",
        label:
          "Hydroxide payable share remains at or above 80% of metal price for a full quarter (illustrative stability condition)",
        operator: ">=",
        threshold: 80,
        unit: "%",
        window: "full quarter",
      }),
    ],
    status: "dormant",
    statusSince: null,
    signalFilter: { kpi: "Price Transmission Lag" },
    chainFrom: pools("DRC hydroxide"),
    chainTo: pools("Indonesian MHP"),
    actions: [
      action("Maintain qualified spot and alternative-supplier options", "no-regret"),
      action("Shift part of long-term contracts to Indonesian feedstock", "switch"),
      action("Review supplier viability before increasing spot exposure", "no-regret"),
    ],
    decideBy: null,
  },
  {
    id: "baseline",
    name: "Baseline",
    stage: "baseline",
    stageOrder: 2,
    posture: "Monitor",
    condition: "The quota regime runs as announced, with no trigger fired",
    triggers: [],
    status: "dormant",
    statusSince: null,
    signalFilter: null,
    chainFrom: [],
    chainTo: [],
    actions: [],
    decideBy: null,
  },
  {
    id: "tightening",
    name: "Quota tightening",
    stage: "tightening",
    stageOrder: 3,
    posture: "Prepare to switch",
    condition:
      "The DRC keeps the ARECOMS quota regime (96,600 t total for 2026; 2027 subject to quarterly adjustments) and tightens enforcement: revocation warnings, shorter payment windows and quota backlogs persist into 2026",
    triggers: [
      trigger({
        id: "quarterly-allocation",
        kpi: "Quota Compliance Risk",
        metric: "Period- and scope-aligned announced quota allocation",
        operator: null,
        threshold: null,
        unit: null,
        window: null,
        allocationObservation: {
          context: "illustrative_example",
          expected: allocationSide("announced_allocation", "DRC_total", {
            periodStart: "2025-10-16",
            periodEnd: "2025-12-31",
            tonnes: 18_125,
            evidenceReview: {
              status: "user_confirmed_assumption",
              excerpt: null,
              decisionNote:
                "User selected expected = observed = 18,125 t for the illustrative Q4-2025 example; this is not an independently published expected base.",
              locator: "Gap-resolution user decision, 2026-12-21",
              reviewedAt: "2026-12-21",
              reviewedBy: "Edoardo Barca",
              method: "user decision",
              supportingSignalIds: [],
            },
          }),
          observed: allocationSide("announced_allocation", "DRC_total", {
            periodStart: "2025-10-16",
            periodEnd: "2025-12-31",
            tonnes: 18_125,
            sourceUrl:
              "https://www.glencore.com/media-and-insights/news/third-quarter-2025-production-report",
            evidenceReview: {
              status: "supported",
              excerpt:
                "The DRC recently lifted its cobalt export ban, introducing total export quotas of 87,000 tonnes of contained cobalt per year for 2026 and 2027, and 18,125 tonnes for the remainder of 2025. In addition, the government has retained a 9,600 tonnes per-annum strategic quota.",
              decisionNote: null,
              locator:
                "Glencore Third Quarter 2025 Production Report, DRC cobalt update, first bullet; 16 Oct start cross-checked against sig-043",
              reviewedAt: "2026-12-21",
              reviewedBy: "AI-assisted provenance review (no human/domain validation)",
              method: "AI-assisted source inspection",
              supportingSignalIds: ["sig-043", "sig-050", "sig-055"],
            },
          }),
          // The 9,600 t strategic quota is annual and is not assigned to this partial Q4 period.
          strategicReserveTonnes: null,
          materialityToleranceRatio: null,
          lastUpdated: "2025-10-29",
        },
      }),
      trigger({
        id: "mhp-stall",
        kpi: "Alternative Supply Readiness",
        metric: "Consecutive quarters of stalled Indonesian MHP output",
        operator: ">=",
        threshold: 2,
        unit: "quarters",
        window: "2 consecutive quarters",
      }),
      trigger({
        id: "payable-share-pressure",
        kpi: "Price Transmission Lag",
        metric: "Hydroxide payable share of metal price",
        label:
          "Hydroxide payable share falls below 80% of metal price for a full quarter (adverse condition)",
        operator: "<",
        threshold: 80,
        unit: "%",
        window: "full quarter",
      }),
    ],
    status: "dormant",
    statusSince: null,
    signalFilter: { kpi: "Quota Compliance Risk" },
    chainFrom: pools("DRC hydroxide"),
    chainTo: pools("DRC hydroxide", "Indonesian MHP", "Recycled units"),
    actions: [
      action("Lock quota-backed volumes contractually", "no-regret"),
      action("Pre-qualify Indonesian MHP and recycled cobalt suppliers", "no-regret"),
      action("Hold a 3-month inventory buffer", "no-regret"),
      action("Renegotiate payables quarterly", "no-regret"),
    ],
    decideBy: null,
  },
  {
    id: "escalation",
    name: "Escalation",
    stage: "escalation",
    stageOrder: 4,
    posture: "Switch now",
    condition:
      "A new export suspension, a protracted blockade on the Kasumbalesa-Kolwezi axis or renewed large-scale Lualaba unrest stops export logistics for weeks",
    triggers: [
      trigger({
        id: "corridor-blockade",
        kpi: "Corridor Exposure Index",
        metric: "Corridor blockade duration",
        operator: ">",
        threshold: 7,
        unit: "days",
        window: "7 days",
      }),
      trigger({
        id: "export-suspension",
        kpi: "Quota Compliance Risk",
        metric: "New DRC export suspension",
        operator: null,
        threshold: null,
        unit: null,
        window: null,
      }),
    ],
    status: "dormant",
    statusSince: null,
    signalFilter: { kpi: "Corridor Exposure Index" },
    chainFrom: pools("DRC hydroxide via Kasumbalesa"),
    chainTo: pools("Pre-qualified alternative suppliers", "DRC hydroxide via Lobito rail"),
    actions: [
      action("Activate pre-qualified alternative suppliers", "switch"),
      action("Reroute volumes via the Lobito rail corridor", "switch"),
      action("Draw strategic inventory", "switch"),
      action("Escalate to government-level quota renegotiation", "switch"),
    ],
    decideBy: null,
  },
];

export const ladder = [...scenarioModels].sort((a, b) => a.stageOrder - b.stageOrder);

/**
 * Highest explicitly fired stage. Readings and observation examples alone never
 * infer Baseline or any other current stage.
 */
export function currentStage(list: ScenarioModel[] = ladder): ScenarioModel | null {
  return (
    list.filter((s) => s.status === "fired").sort((a, b) => b.stageOrder - a.stageOrder)[0] ?? null
  );
}

/** Next stage up from the assessed one, or the first explorable stage when unset. */
export function defaultSelectedStage(list: ScenarioModel[] = ladder): ScenarioModel {
  const reference = currentStage(list) ?? list.find((s) => s.stage === "baseline") ?? list[0];
  if (!reference) throw new Error("Scenario ladder must contain at least one stage");
  return list.find((s) => s.stageOrder === reference.stageOrder + 1) ?? reference;
}
