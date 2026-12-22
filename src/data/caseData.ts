import raw from "./caseData.json";
import { validateCaseData } from "@/lib/frozenDataValidation";

validateCaseData(raw);

export type KpiStatus = "green" | "yellow" | "red";
export type Kpi = { name: string; value: string; status: KpiStatus; trigger: string };

export type Family = "Political" | "Societal" | "In-Country" | "Out-of-Country";
export type Confidence = "High" | "Medium" | "Estimate";

export interface Signal {
  id: string;
  date: string;
  title: string;
  family: Family;
  channel: string;
  node: string;
  kpi_impacted: string;
  direction: string;
  source_publisher: string;
  source_url: string;
  confidence: Confidence;
  /** Approved direct geographic node IDs; mutually exclusive with pool_keys. */
  geo_node_ids?: string[];
  /** Approved pool keys; matching still requires the shared chain stage. */
  pool_keys?: string[];
}

export const kpis = raw.kpis as Kpi[];
export const signals: Signal[] = raw.signals as Signal[];
export interface ChainNode {
  stage: string;
  key: string;
  label: string;
}

export interface ChainMapRow {
  pool: string;
  country: string;
  resource: string;
  nodes: ChainNode[];
}

export const chainMap: ChainMapRow[] = raw.chain_map as ChainMapRow[];
