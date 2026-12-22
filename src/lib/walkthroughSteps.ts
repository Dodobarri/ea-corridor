import type { TabValue } from "./tabHash";

export type WalkthroughActionId =
  | "map-explore"
  | "kpi-drilldown"
  | "signal-inspect"
  | "scenario-explore"
  | "timeline-explore"
  | "methodology-open";

export interface WalkthroughStep {
  id: string;
  tab: TabValue | null;
  target: string;
  title: string;
  summary: string;
  whatYouCanDo: readonly string[];
  actionId: WalkthroughActionId | null;
  mission: string | null;
  completedText: string | null;
  nextLabel: string;
  autoAdvanceOnComplete?: boolean;
  skipScroll?: boolean;
}

export const WALKTHROUGH_STEPS: readonly WalkthroughStep[] = [
  {
    id: "analyst-brief",
    tab: "overview",
    target: '[data-tour="analyst-brief"]',
    title: "Executive triage",
    summary:
      "Read the synthesized scenario posture, critical KPI count, open conflicts, and switching thresholds before inspecting raw events.",
    whatYouCanDo: [
      "Check current posture and open evidence conflicts at a glance.",
      "Jump to Scenario Tree, Signal Feed, or Timeline from the three cards.",
    ],
    actionId: null,
    mission: null,
    completedText: null,
    nextLabel: "Start chain audit",
  },
  {
    id: "geo-map",
    tab: "overview",
    target: '[data-tour="geo-map"]',
    title: "Value-chain map & supply pools",
    summary:
      "Inspect the offline vector geography linking DRC hydroxide, Indonesian MHP, and recycled units.",
    whatYouCanDo: [
      "Toggle supply pools to update country highlights and animated routes.",
      "Filter locally by Direction/Confidence or click Focus map stages.",
    ],
    actionId: "map-explore",
    mission: "Switch supply pool to Indonesia or Recycled, or click any Focus map stage button.",
    completedText: "Map updated with synchronized offline highlights and stage counts.",
    nextLabel: "Next step",
  },
  {
    id: "kpis-section",
    tab: "overview",
    target: '[data-tour="kpis-section"]',
    title: "Stage pressure & six KPIs",
    summary:
      "All 92 signals aggregate across Mine → Corridor → Refiner → Plant into six analyst-assigned indicators.",
    whatYouCanDo: [
      "Compare Normal, Elevated, and Critical KPI states and triggers.",
      "Click a stage card or KPI Show signals to open filtered evidence.",
    ],
    actionId: "kpi-drilldown",
    mission: 'Click "Show signals" on any KPI card (or a Stage pressure card) to open Signal Feed.',
    completedText: "Drilled into Signal Feed with your filter active.",
    nextLabel: "Next step",
    autoAdvanceOnComplete: true,
  },
  {
    id: "signal-feed",
    tab: "signals",
    target: '[data-tour="signal-feed"]',
    title: "Signal feed & source provenance",
    summary:
      "Intersect family pills, search, and dropdown filters, then inspect each headline's source URL and conflict flags.",
    whatYouCanDo: [
      "Combine filters or Clear filters to browse all 92 events.",
      "Click any signal title to inspect frozen classification fields and flags.",
    ],
    actionId: "signal-inspect",
    mission: "Click any signal title in the table to open the Classification & Source drawer.",
    completedText: "Drawer opened — review source link and any unresolved evidence flags.",
    nextLabel: "Next step",
  },
  {
    id: "scenario-tree",
    tab: "scenarios",
    target: '[data-tour="scenario-tree"]',
    title: "Scenario tree, triggers & logic",
    summary:
      "Review the four-stage switching ladder, Q4-2025 Expected vs. Observed allocation honesty, and chain moves.",
    whatYouCanDo: [
      "Compare stages with click or arrow keys and jump back to the map.",
      "Toggle Show logic to inspect the trigger decision tree.",
    ],
    actionId: "scenario-explore",
    mission: 'Click "Show logic" or select another stage on the switching ladder.',
    completedText: "Scenario view updated — review triggers and reversible vs. switch actions.",
    nextLabel: "Next step",
  },
  {
    id: "backtest-timeline",
    tab: "backtest",
    target: '[data-tour="backtest-timeline"]',
    title: "Retrospective timeline & lead-time audit",
    summary:
      "Compare five quoted reference prices (est.) against six breaking points, the 20-event cap, and 60-day same-KPI lead times.",
    whatYouCanDo: [
      "Switch period presets, zoom/brush, or scrub the cursor date.",
      "Step through Breaking Points 1–6 and inspect the base-rate table.",
    ],
    actionId: "timeline-explore",
    mission: "Click any Breaking Point (1–6) or switch a period preset.",
    completedText: "Timeline focused — check event price, prior warnings, and lead-time rows.",
    nextLabel: "Next step",
  },
  {
    id: "methodology-trigger",
    tab: null,
    target: '[data-tour="methodology-trigger"]',
    title: "Ontology, scope & limitations",
    summary:
      "Review static JSON provenance, AI-assisted review counts (76 inspected, 16 blocked, 0 rejected), and V2 upgrades.",
    whatYouCanDo: [
      "Open Ontology & Method from the header or footer anytime.",
      "Check unresolved source caveats and ontology definitions.",
    ],
    actionId: "methodology-open",
    mission: 'Click "Ontology & Method" in the top bar to open the methodology dossier.',
    completedText: "Walkthrough complete — you toured the full EA-Corridor pipeline.",
    nextLabel: "Finish tour",
    skipScroll: true,
  },
];

export function isStepUnlocked(
  step: WalkthroughStep,
  completedActions: ReadonlySet<WalkthroughActionId>,
): boolean {
  return step.actionId === null || completedActions.has(step.actionId);
}

export function nextStepIndex(index: number, total = WALKTHROUGH_STEPS.length): number | null {
  if (total <= 0 || index < 0 || index >= total - 1) return null;
  return index + 1;
}

export function prevStepIndex(index: number): number {
  return Math.max(0, index - 1);
}
