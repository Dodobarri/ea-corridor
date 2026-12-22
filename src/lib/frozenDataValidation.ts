type UnknownRecord = Record<string, unknown>;

const FAMILIES = new Set(["Political", "Societal", "In-Country", "Out-of-Country"]);
const CONFIDENCE = new Set(["High", "Medium", "Estimate"]);
const DIRECTIONS = new Set(["Risk-up", "Risk-down"]);
const STAGES = new Set(["mine", "corridor", "refiner", "plant"]);

function fail(path: string, message: string): never {
  throw new Error(`Invalid frozen data at ${path}: ${message}`);
}

function record(value: unknown, path: string): UnknownRecord {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    fail(path, "expected an object");
  return value as UnknownRecord;
}

function array(value: unknown, path: string): unknown[] {
  if (!Array.isArray(value)) fail(path, "expected an array");
  return value;
}

function text(value: unknown, path: string): string {
  if (typeof value !== "string" || value.trim().length === 0)
    fail(path, "expected a non-empty string");
  return value;
}

function stringArray(value: unknown, path: string): string[] {
  const values = array(value, path);
  if (values.length === 0) fail(path, "expected at least one key");
  const result = values.map((entry, index) => text(entry, `${path}[${index}]`));
  if (new Set(result).size !== result.length) fail(path, "duplicate keys are not allowed");
  return result;
}

function finite(value: unknown, path: string): number {
  if (typeof value !== "number" || !Number.isFinite(value)) fail(path, "expected a finite number");
  return value;
}

function strictDate(value: unknown, path: string): string {
  const date = text(value, path);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) fail(path, "expected YYYY-MM-DD");
  const parsed = new Date(`${date}T00:00:00Z`);
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date)
    fail(path, "expected a real calendar date");
  return date;
}

function httpsUrl(value: unknown, path: string): string {
  const url = text(value, path);
  try {
    if (new URL(url).protocol !== "https:") fail(path, "expected an HTTPS URL");
  } catch {
    fail(path, "expected a valid HTTPS URL");
  }
  return url;
}

function stage(value: unknown, path: string): string {
  const valueText = text(value, path);
  if (!STAGES.has(valueText.toLowerCase())) fail(path, "unknown chain stage");
  return valueText;
}

export function validateCaseData(value: unknown): void {
  const root = record(value, "caseData.json");
  const kpiRows = array(root["kpis"], "kpis");
  const kpiNames = new Set<string>();
  kpiRows.forEach((row, index) => {
    const kpi = record(row, `kpis[${index}]`);
    const name = text(kpi["name"], `kpis[${index}].name`);
    if (kpiNames.has(name)) fail(`kpis[${index}].name`, `duplicate KPI ${name}`);
    kpiNames.add(name);
    text(kpi["value"], `kpis[${index}].value`);
    text(kpi["trigger"], `kpis[${index}].trigger`);
    if (!["green", "yellow", "red"].includes(String(kpi["status"])))
      fail(`kpis[${index}].status`, "expected green, yellow, or red");
  });

  const ids = new Set<string>();
  array(root["signals"], "signals").forEach((row, index) => {
    const path = `signals[${index}]`;
    const signal = record(row, path);
    const id = text(signal["id"], `${path}.id`);
    if (ids.has(id)) fail(`${path}.id`, `duplicate signal ${id}`);
    ids.add(id);
    strictDate(signal["date"], `${path}.date`);
    text(signal["title"], `${path}.title`);
    if (!FAMILIES.has(String(signal["family"]))) fail(`${path}.family`, "unknown family");
    text(signal["channel"], `${path}.channel`);
    stage(signal["node"], `${path}.node`);
    if (!kpiNames.has(String(signal["kpi_impacted"])))
      fail(`${path}.kpi_impacted`, "unknown KPI reference");
    if (!DIRECTIONS.has(String(signal["direction"])))
      fail(`${path}.direction`, "unknown direction");
    text(signal["source_publisher"], `${path}.source_publisher`);
    httpsUrl(signal["source_url"], `${path}.source_url`);
    if (!CONFIDENCE.has(String(signal["confidence"])))
      fail(`${path}.confidence`, "unknown confidence");
    const directKeys = signal["geo_node_ids"];
    const poolKeys = signal["pool_keys"];
    if (directKeys !== undefined && poolKeys !== undefined)
      fail(path, "geo_node_ids and pool_keys are mutually exclusive");
    if (directKeys !== undefined) stringArray(directKeys, `${path}.geo_node_ids`);
    if (poolKeys !== undefined) stringArray(poolKeys, `${path}.pool_keys`);
  });

  array(root["scenarios"], "scenarios").forEach((row, index) => {
    const scenario = record(row, `scenarios[${index}]`);
    for (const field of ["name", "condition", "trigger", "action"] as const)
      text(scenario[field], `scenarios[${index}].${field}`);
  });
  array(root["chain_map"], "chain_map").forEach((row, index) => {
    const chain = record(row, `chain_map[${index}]`);
    for (const field of ["pool", "country", "resource"] as const)
      text(chain[field], `chain_map[${index}].${field}`);
    array(chain["nodes"], `chain_map[${index}].nodes`).forEach((nodeRow, nodeIndex) => {
      const node = record(nodeRow, `chain_map[${index}].nodes[${nodeIndex}]`);
      stage(node["stage"], `chain_map[${index}].nodes[${nodeIndex}].stage`);
      text(node["key"], `chain_map[${index}].nodes[${nodeIndex}].key`);
      text(node["label"], `chain_map[${index}].nodes[${nodeIndex}].label`);
    });
  });
}

export function validateGeoMap(value: unknown): void {
  const root = record(value, "geoMap");
  const ids = new Set<string>();
  array(root["nodes"], "geoMap.nodes").forEach((row, index) => {
    const path = `geoMap.nodes[${index}]`;
    const node = record(row, path);
    const id = text(node["id"], `${path}.id`);
    if (ids.has(id)) fail(`${path}.id`, `duplicate node ${id}`);
    ids.add(id);
    text(node["label"], `${path}.label`);
    stage(node["stage"], `${path}.stage`);
    text(node["key"], `${path}.key`);
    const pools = array(node["pools"], `${path}.pools`);
    if (pools.length === 0) fail(`${path}.pools`, "expected at least one pool");
    pools.forEach((pool, poolIndex) => text(pool, `${path}.pools[${poolIndex}]`));
    const lat = finite(node["lat"], `${path}.lat`);
    const lon = finite(node["lon"], `${path}.lon`);
    if (lat < -90 || lat > 90 || lon < -180 || lon > 180)
      fail(path, "coordinates outside valid latitude/longitude ranges");
  });
  array(root["routes"], "geoMap.routes").forEach((row, index) => {
    const route = record(row, `geoMap.routes[${index}]`);
    text(route["pool"], `geoMap.routes[${index}].pool`);
    array(route["legs"], `geoMap.routes[${index}].legs`).forEach((legRow, legIndex) => {
      const path = `geoMap.routes[${index}].legs[${legIndex}]`;
      const leg = record(legRow, path);
      const from = text(leg["from"], `${path}.from`);
      const to = text(leg["to"], `${path}.to`);
      if (!ids.has(from) || !ids.has(to)) fail(path, "route references an unknown node");
      if (leg["mode"] !== "land" && leg["mode"] !== "sea")
        fail(`${path}.mode`, "expected land or sea");
    });
  });
}

export function validateSignalGeography(signalsValue: unknown, geoValue: unknown): void {
  validateGeoMap(geoValue);
  const root = record(geoValue, "geoMap");
  const nodes = array(root["nodes"], "geoMap.nodes").map((row, index) =>
    record(row, `geoMap.nodes[${index}]`),
  );
  const byId = new Map<string, UnknownRecord>();
  const pools = new Set<string>();
  nodes.forEach((node, nodeIndex) => {
    const id = text(node["id"], `geoMap.nodes[${nodeIndex}].id`);
    byId.set(id, node);
    array(node["pools"], `geoMap.nodes[${nodeIndex}].pools`).forEach((pool, poolIndex) => {
      pools.add(text(pool, `geoMap.nodes[${nodeIndex}].pools[${poolIndex}]`));
    });
  });

  array(signalsValue, "signals").forEach((row, index) => {
    const path = `signals[${index}]`;
    const signal = record(row, path);
    const signalStage = stage(signal["node"], `${path}.node`);
    const directValue = signal["geo_node_ids"];
    const poolValue = signal["pool_keys"];
    if (directValue !== undefined && poolValue !== undefined)
      fail(path, "geo_node_ids and pool_keys are mutually exclusive");

    if (directValue !== undefined) {
      for (const id of stringArray(directValue, `${path}.geo_node_ids`)) {
        const node = byId.get(id);
        if (!node) fail(`${path}.geo_node_ids`, `unknown geographic node ${id}`);
        const nodeStage = stage(node["stage"], `geoMap.nodes.${id}.stage`);
        if (nodeStage.toLowerCase() !== signalStage.toLowerCase())
          fail(
            `${path}.geo_node_ids`,
            `node ${id} stage ${nodeStage} conflicts with ${signalStage}`,
          );
      }
    }
    if (poolValue !== undefined) {
      for (const pool of stringArray(poolValue, `${path}.pool_keys`)) {
        if (!pools.has(pool)) fail(`${path}.pool_keys`, `unknown pool ${pool}`);
      }
    }
  });
}

export function validateDemoSignals(value: unknown): void {
  array(value, "demoSignals").forEach((row, index) => {
    const path = `demoSignals[${index}]`;
    const signal = record(row, path);
    strictDate(signal["date"], `${path}.date`);
    text(signal["title"], `${path}.title`);
    stage(signal["node"], `${path}.node`);
  });
}
