import type {
  AlertRecord,
  DashboardSnapshot,
  DatabaseAnalysisReport,
  DatabaseColumnSummary,
  DatabaseConnectionPayload,
  DatabaseConnectionStatus,
  DatabaseTableSummary,
  FinOpsVarianceRecord,
  GeoHeatPoint,
  IdentityRiskRecord,
  IncidentRecord,
  InsightRecord,
  ResourceOptimizationRecord,
  RiskTrendPoint,
  SlaRiskRecord,
  SpendInsight
} from "@aegiphora/shared";
import { sampleDashboardSnapshot } from "@aegiphora/shared";
import { dataStore } from "./data-store.js";

type QueryableConnection = {
  query: (sql: string, values?: unknown[]) => Promise<[unknown, unknown]>;
  end: () => Promise<void>;
};

type QueryablePool = QueryableConnection & {
  getConnection?: () => Promise<QueryableConnection>;
};

type RefreshListener = (snapshot: DashboardSnapshot, report: DatabaseAnalysisReport) => void;
type DbRow = Record<string, unknown>;

const countryCoordinates: Record<string, { lat: number; lng: number }> = {
  india: { lat: 20.5937, lng: 78.9629 },
  singapore: { lat: 1.3521, lng: 103.8198 },
  germany: { lat: 51.1657, lng: 10.4515 },
  usa: { lat: 37.0902, lng: -95.7129 },
  unitedstates: { lat: 37.0902, lng: -95.7129 },
  uk: { lat: 55.3781, lng: -3.436 },
  unitedkingdom: { lat: 55.3781, lng: -3.436 }
};

function blankSnapshot(): DashboardSnapshot {
  const snapshot = structuredClone(sampleDashboardSnapshot) as DashboardSnapshot;
  snapshot.alerts = [];
  snapshot.incidents = [];
  snapshot.endpoints = [];
  snapshot.identities = [];
  snapshot.threatIntel = [];
  snapshot.network = { nodes: [], edges: [], geoHeatPoints: [] };
  snapshot.insights = [];
  snapshot.advancedCharts = { riskByDomain: [], utilizationHeatmap: [] };
  snapshot.intelligenceAgents = {
    spendIntelligence: { totalSpend: 0, optimizationPotentialPercent: 0, vendors: [] },
    slaMonitoring: { atRiskServices: 0, averageTimeToBreachHours: 0, records: [] },
    resourceOptimization: { consolidationCandidates: 0, averageUtilization: 0, records: [] },
    finOps: { unreconciledVariance: 0, records: [] }
  };
  snapshot.executiveSummary = "Awaiting database-derived telemetry and analysis.";
  snapshot.metricCards = [
    { label: "Global Risk", value: "0 / 100", delta: "0%", trend: "down" },
    { label: "Open Incidents", value: "0", delta: "0", trend: "down" },
    { label: "Contained Today", value: "0", delta: "0%", trend: "down" },
    { label: "Autonomous Actions", value: "0", delta: "0%", trend: "down" }
  ];
  snapshot.riskTrend = [];
  return snapshot;
}

function normalizeRow(row: DbRow): DbRow {
  return Object.fromEntries(Object.entries(row).map(([key, value]) => [key.toLowerCase(), value]));
}

function pickValue(row: DbRow, keys: string[]) {
  const normalized = normalizeRow(row);
  for (const key of keys) {
    if (normalized[key] !== undefined && normalized[key] !== null) {
      return normalized[key];
    }
  }
  return undefined;
}

function asNumber(value: unknown) {
  if (typeof value === "number") return value;
  if (typeof value === "bigint") return Number(value);
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : undefined;
  }
  return undefined;
}

function asString(value: unknown) {
  if (value === undefined || value === null) return undefined;
  return String(value);
}

function asDate(value: unknown) {
  if (!value) return undefined;
  const next = new Date(String(value));
  return Number.isNaN(next.getTime()) ? undefined : next;
}

function severityFromRisk(risk: number): AlertRecord["severity"] {
  if (risk >= 90) return "critical";
  if (risk >= 75) return "high";
  if (risk >= 55) return "medium";
  return "low";
}

async function createMysqlQueryable(payload: DatabaseConnectionPayload, pooled: boolean): Promise<QueryablePool> {
  const mysql = await import("mysql2/promise");
  if (pooled) {
    return mysql.createPool({
      host: payload.host,
      port: payload.port,
      user: payload.username,
      password: payload.password,
      database: payload.database,
      waitForConnections: true,
      connectionLimit: 4,
      queueLimit: 0
    }) as unknown as QueryablePool;
  }

  return mysql.createConnection({
    host: payload.host,
    port: payload.port,
    user: payload.username,
    password: payload.password,
    database: payload.database
  }) as unknown as QueryablePool;
}

async function fetchTables(connection: QueryableConnection, database: string) {
  const [tableRows] = await connection.query(
    `
      select
        table_name as name,
        coalesce(table_rows, 0) as rowEstimate
      from information_schema.tables
      where table_schema = ?
      order by table_name asc
    `,
    [database]
  );

  const tableEntries = tableRows as Array<{ name: string; rowEstimate: number }>;
  const tables: DatabaseTableSummary[] = [];

  for (const table of tableEntries) {
    const [columnRows] = await connection.query(
      `
        select
          column_name as name,
          data_type as type,
          is_nullable as isNullable
        from information_schema.columns
        where table_schema = ? and table_name = ?
        order by ordinal_position asc
      `,
      [database, table.name]
    );

    tables.push({
      name: table.name,
      rowEstimate: Number(table.rowEstimate ?? 0),
      columns: (columnRows as Array<{ name: string; type: string; isNullable: "YES" | "NO" }>).map((column): DatabaseColumnSummary => ({
        name: column.name,
        type: column.type,
        nullable: column.isNullable === "YES"
      }))
    });
  }

  return tables;
}

async function fetchTableRows(connection: QueryableConnection, tableName: string): Promise<DbRow[]> {
  const [rows] = await connection.query(`select * from \`${tableName}\``);
  return (rows as DbRow[]).map(normalizeRow);
}

function buildInsights(tables: DatabaseTableSummary[]): InsightRecord[] {
  const names = tables.map((table) => table.name.toLowerCase());
  const insights: InsightRecord[] = [];

  const hasFinancial = names.some((name) => /invoice|payment|billing|transaction|vendor|procurement/.test(name));
  const hasSecurity = names.some((name) => /user|auth|incident|alert|log|audit|session|login/.test(name));
  const hasOperational = names.some((name) => /ticket|service|sla|asset|resource|usage|server|workload/.test(name));

  if (hasFinancial) {
    insights.push({
      id: "db-finops",
      title: "Financial process data detected",
      category: "finops",
      severity: "medium",
      summary: "Tables suggest billing, payment, vendor, or procurement activity that can drive spend and reconciliation intelligence.",
      impact: "Aegiphora can inspect duplicate payments, pricing anomalies, and unexplained billing variance."
    });
  }

  if (hasSecurity) {
    insights.push({
      id: "db-security",
      title: "Security-relevant operational data detected",
      category: "security",
      severity: "high",
      summary: "The schema includes login, auth, user, log, or incident-like tables suitable for active risk correlation.",
      impact: "These tables can enrich suspicious login alerts, identity risk scoring, and incident timelines."
    });
  }

  if (hasOperational) {
    insights.push({
      id: "db-ops",
      title: "Operational workflow data detected",
      category: "sla",
      severity: "medium",
      summary: "Ticketing, service, resource, or usage tables can drive SLA forecasting and resource optimization agents.",
      impact: "Aegiphora can estimate breach windows, workload pressure, and underused assets."
    });
  }

  if (tables.length >= 8) {
    insights.push({
      id: "db-scale",
      title: "High table diversity indicates rich analysis surface",
      category: "database",
      severity: "info",
      summary: "The connected database exposes enough domain coverage for cross-functional analysis.",
      impact: "This supports deeper correlation between cyber, financial, and operational signals."
    });
  }

  return insights;
}

function tableMatches(table: DatabaseTableSummary, pattern: RegExp) {
  return pattern.test(table.name.toLowerCase());
}

function coordinateFromRow(row: DbRow) {
  const lat = asNumber(pickValue(row, ["latitude", "lat"]));
  const lng = asNumber(pickValue(row, ["longitude", "lng", "lon"]));
  if (lat !== undefined && lng !== undefined) {
    return { lat, lng };
  }

  const country = asString(pickValue(row, ["country", "country_name", "countrycode", "country_code"]))?.toLowerCase().replace(/\s+/g, "");
  return country ? countryCoordinates[country] : undefined;
}

function buildSecurityFindings(loginRows: DbRow[]) {
  const alerts: AlertRecord[] = [];
  const incidents: IncidentRecord[] = [];
  const identities: IdentityRiskRecord[] = [];
  const heatPoints: GeoHeatPoint[] = [];

  const grouped = new Map<string, DbRow[]>();
  for (const row of loginRows) {
    const user = asString(pickValue(row, ["username", "user_name", "user", "email", "account", "login"])) ?? "unknown-user";
    const current = grouped.get(user) ?? [];
    current.push(row);
    grouped.set(user, current);
  }

  for (const [user, rows] of grouped.entries()) {
    const distinctIps = new Set(rows.map((row) => asString(pickValue(row, ["ip", "ip_address", "source_ip", "client_ip"])) ?? "unknown"));
    const failed = rows.filter((row) => /(fail|denied|error|reject|invalid)/i.test(asString(pickValue(row, ["status", "result", "outcome"])) ?? ""));
    const outOfHours = rows.filter((row) => {
      const date = asDate(pickValue(row, ["login_time", "timestamp", "created_at", "event_time", "time"]));
      if (!date) return false;
      const hour = date.getHours();
      return hour < 7 || hour > 21;
    });
    const countries = new Set(
      rows
        .map((row) => asString(pickValue(row, ["country", "country_name", "countrycode", "country_code"])))
        .filter((value): value is string => Boolean(value))
    );

    const risk = Math.min(98, 35 + failed.length * 14 + (distinctIps.size > 1 ? 20 : 0) + (countries.size > 1 ? 22 : 0) + outOfHours.length * 10);
    identities.push({
      id: `id-${user}`,
      user,
      role: asString(pickValue(rows[0], ["role", "user_role", "designation"])) ?? "Database Identity",
      department: asString(pickValue(rows[0], ["department", "team", "group_name"])) ?? "Unknown",
      riskScore: risk,
      anomaly: failed.length > 0 ? `${failed.length} failed logins with ${distinctIps.size} IP path(s)` : `${distinctIps.size} IP path(s), ${countries.size} country signal(s)`,
      lastLogin: asString(pickValue(rows[0], ["login_time", "timestamp", "created_at", "event_time", "time"])) ?? new Date().toISOString()
    });

    const suspicious = risk >= 60 || failed.length >= 2 || distinctIps.size > 1 || countries.size > 1 || outOfHours.length > 0;

    if (suspicious) {
      const createdAt = asString(pickValue(rows[0], ["login_time", "timestamp", "created_at", "event_time", "time"])) ?? new Date().toISOString();
      const lastIp = asString(pickValue(rows[0], ["ip", "ip_address", "source_ip", "client_ip"])) ?? "unknown";
      const lastCountry = asString(pickValue(rows[0], ["country", "country_name", "countrycode", "country_code"])) ?? "unknown";
      const summary = `User ${user} shows suspicious login behavior with ${failed.length} failures, ${distinctIps.size} IP paths, ${countries.size} country signals, last IP ${lastIp}, and last country ${lastCountry}.`;
      const alert: AlertRecord = {
        id: `ALT-DB-${Math.abs(user.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0))}`,
        title: `Suspicious database login detected for ${user}`,
        severity: severityFromRisk(risk),
        status: "open",
        asset: "Database Access Layer",
        owner: "Identity Security",
        source: "Database Login Analytics",
        createdAt,
        riskScore: risk,
        tactics: ["Credential Access", "Valid Accounts"],
        summary
      };
      alerts.push(alert);

      incidents.push({
        ...alert,
        id: `INC-DB-${Math.abs(user.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0))}`,
        description: `Aegiphora detected suspicious login activity directly from the connected database for identity ${user}. Distinct IP paths, failed attempts, and location drift were correlated in realtime.`,
        recommendedActions: ["disable-account", "start-hunt"],
        timeline: rows.map((row, index) => ({
          at: asString(pickValue(row, ["login_time", "timestamp", "created_at", "event_time", "time"])) ?? new Date().toISOString(),
          event: index === 0 ? "Suspicious login burst observed" : "Related login event",
          detail: `IP ${asString(pickValue(row, ["ip", "ip_address", "source_ip", "client_ip"])) ?? "unknown"} · Status ${asString(pickValue(row, ["status", "result", "outcome"])) ?? "unknown"}`
        })),
        storyline: {
          nodes: [
            { id: `user-${user}`, label: user, type: "user", risk },
            { id: `asset-${user}`, label: "Connected DB", type: "endpoint", risk: Math.max(50, risk - 8) },
            { id: `alert-${user}`, label: "Suspicious Login", type: "alert", risk }
          ],
          edges: [
            { source: `user-${user}`, target: `asset-${user}`, relation: "accessed" },
            { source: `asset-${user}`, target: `alert-${user}`, relation: "triggered" }
          ]
        }
      });
    }

    rows.forEach((row, index) => {
      const coordinates = coordinateFromRow(row);
      if (!coordinates) return;
      heatPoints.push({
        id: `geo-${user}-${index}`,
        label: user,
        lat: coordinates.lat,
        lng: coordinates.lng,
        intensity: Math.min(100, risk),
        category: "login",
        detail: `Login activity for ${user}`
      });
    });
  }

  return { alerts, incidents, identities, heatPoints };
}

function buildSpendIntelligence(financialRows: DbRow[]): { totalSpend: number; optimizationPotentialPercent: number; vendors: SpendInsight[]; finops: FinOpsVarianceRecord[] } {
  const vendorBuckets = new Map<string, { total: number; rows: DbRow[] }>();
  const amountKeys = ["amount", "total", "cost", "price", "spend", "billing_amount", "invoice_amount"];

  for (const row of financialRows) {
    const vendor = asString(pickValue(row, ["vendor", "vendor_name", "supplier", "provider", "merchant"])) ?? "Unknown Vendor";
    const amount = asNumber(pickValue(row, amountKeys)) ?? 0;
    const current = vendorBuckets.get(vendor) ?? { total: 0, rows: [] };
    current.total += amount;
    current.rows.push(row);
    vendorBuckets.set(vendor, current);
  }

  const vendors = Array.from(vendorBuckets.entries())
    .map(([vendor, value]): SpendInsight => {
      const amounts = value.rows.map((row) => asNumber(pickValue(row, amountKeys)) ?? 0).filter((amount) => amount > 0);
      const average = amounts.length > 0 ? amounts.reduce((sum, amount) => sum + amount, 0) / amounts.length : 0;
      const max = amounts.length > 0 ? Math.max(...amounts) : 0;
      const benchmarkDelta = average > 0 ? Math.round(((max - average) / average) * 100) : 0;
      const duplicateMarker = new Set(
        value.rows.map((row) => asString(pickValue(row, ["invoice_id", "invoice_no", "reference", "txn_id", "payment_id"])) ?? "")
      ).size < value.rows.length;
      const anomalyScore = Math.min(99, 40 + Math.max(0, benchmarkDelta) + (duplicateMarker ? 20 : 0));
      return {
        vendor,
        category: "Connected Finance Data",
        amount: Math.round(value.total),
        benchmarkDelta: Math.max(0, benchmarkDelta),
        anomalyScore,
        recommendation: duplicateMarker
          ? "Potential duplicate payment trail found. Review invoice identifiers and approval path."
          : "Benchmark pricing and usage against current contract terms."
      };
    })
    .sort((left, right) => right.amount - left.amount);

  const totalSpend = vendors.reduce((sum, item) => sum + item.amount, 0);
  const optimizationPotentialPercent = vendors.length > 0 ? Math.min(35, Math.max(8, Math.round(vendors.reduce((sum, item) => sum + item.benchmarkDelta, 0) / vendors.length))) : 0;

  const finops = vendors.map((vendor): FinOpsVarianceRecord => ({
    domain: vendor.vendor,
    expectedCost: Math.round(vendor.amount * 0.82),
    actualCost: vendor.amount,
    variancePercent: vendor.benchmarkDelta,
    rootCause: vendor.recommendation
  }));

  return { totalSpend, optimizationPotentialPercent, vendors, finops };
}

function buildSlaRecords(serviceRows: DbRow[]): { records: SlaRiskRecord[]; atRiskServices: number; averageTimeToBreachHours: number } {
  const records = serviceRows
    .map((row): SlaRiskRecord | null => {
      const service = asString(pickValue(row, ["service", "service_name", "ticket", "ticket_title", "queue", "module"])) ?? asString(pickValue(row, ["id", "ticket_id"])) ?? "Unknown Service";
      const due = asDate(pickValue(row, ["due_date", "sla_deadline", "deadline", "expires_at"]));
      const owner = asString(pickValue(row, ["owner", "assigned_to", "team", "group_name"])) ?? "Operations";
      const status = (asString(pickValue(row, ["status", "state"])) ?? "").toLowerCase();
      if (!due || /closed|resolved|done/.test(status)) {
        return null;
      }
      const timeToBreachHours = Math.max(1, Math.round((due.getTime() - Date.now()) / 36e5));
      const breachProbability = Math.min(97, Math.max(25, 100 - timeToBreachHours * 12));
      return {
        service,
        owner,
        timeToBreachHours,
        breachProbability,
        action: breachProbability > 75 ? "Escalate and reassign immediately" : "Monitor and add surge capacity"
      };
    })
    .filter((item): item is SlaRiskRecord => Boolean(item));

  const atRiskServices = records.filter((record) => record.breachProbability >= 60).length;
  const averageTimeToBreachHours = records.length > 0 ? Number((records.reduce((sum, record) => sum + record.timeToBreachHours, 0) / records.length).toFixed(1)) : 0;
  return { records, atRiskServices, averageTimeToBreachHours };
}

function buildResourceRecords(resourceRows: DbRow[]): { records: ResourceOptimizationRecord[]; averageUtilization: number; consolidationCandidates: number; heatmap: DashboardSnapshot["advancedCharts"]["utilizationHeatmap"] } {
  const records = resourceRows
    .map((row): ResourceOptimizationRecord => {
      const resource = asString(pickValue(row, ["resource", "resource_name", "server", "host", "instance", "tool", "team"])) ?? "Unknown Resource";
      const cpu = asNumber(pickValue(row, ["cpu", "cpu_usage", "utilization", "cpu_percent"])) ?? 0;
      const memory = asNumber(pickValue(row, ["memory", "memory_usage", "mem_usage"])) ?? 0;
      const utilization = Math.round((cpu + memory) / (cpu > 0 || memory > 0 ? 2 : 1));
      const wasteScore = Math.max(0, 100 - utilization);
      const securityRisk = Math.min(90, 35 + wasteScore / 2);
      return {
        resource,
        utilization,
        wasteScore,
        securityRisk: Math.round(securityRisk),
        recommendation: utilization < 35 ? "Consolidate, decommission, or harden this resource." : "Resource is active; review for efficiency opportunities."
      };
    });

  const averageUtilization = records.length > 0 ? Math.round(records.reduce((sum, item) => sum + item.utilization, 0) / records.length) : 0;
  const consolidationCandidates = records.filter((record) => record.utilization < 35).length;
  const heatmap = records.map((record) => ({
    label: record.resource,
    cpu: Math.min(100, record.utilization + 8),
    memory: Math.max(5, record.utilization),
    queue: Math.min(100, record.securityRisk)
  }));

  return { records, averageUtilization, consolidationCandidates, heatmap };
}

function buildRiskTrend(riskScore: number, incidentCount: number): RiskTrendPoint[] {
  return Array.from({ length: 7 }).map((_, index) => ({
    day: new Date(Date.now() - (6 - index) * 86400000).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    risk: Math.max(10, Math.min(99, riskScore - (6 - index) * 3)),
    incidents: Math.max(0, incidentCount - (6 - index))
  }));
}

async function buildSnapshotFromDatabase(connection: QueryableConnection, payload: DatabaseConnectionPayload, tables: DatabaseTableSummary[], insights: InsightRecord[]): Promise<DashboardSnapshot> {
  const snapshot = blankSnapshot();

  const loginTable = tables.find((table) => tableMatches(table, /login|auth|session|signin|access|audit/));
  const financeTable = tables.find((table) => tableMatches(table, /invoice|payment|billing|transaction|vendor|procurement|expense/));
  const serviceTable = tables.find((table) => tableMatches(table, /ticket|service|sla|support|case/));
  const resourceTable = tables.find((table) => tableMatches(table, /resource|usage|server|host|instance|asset|tool|workload/));

  const loginRows = loginTable ? await fetchTableRows(connection, loginTable.name) : [];
  const financeRows = financeTable ? await fetchTableRows(connection, financeTable.name) : [];
  const serviceRows = serviceTable ? await fetchTableRows(connection, serviceTable.name) : [];
  const resourceRows = resourceTable ? await fetchTableRows(connection, resourceTable.name) : [];

  const security = buildSecurityFindings(loginRows);
  const spend = buildSpendIntelligence(financeRows);
  const sla = buildSlaRecords(serviceRows);
  const resource = buildResourceRecords(resourceRows);

  const combinedRisk = Math.min(
    98,
    35 +
      security.alerts.length * 14 +
      security.identities.filter((identity) => identity.riskScore >= 70).length * 6 +
      sla.atRiskServices * 5 +
      Math.round(spend.optimizationPotentialPercent / 2)
  );

  snapshot.alerts = security.alerts.sort((left, right) => right.riskScore - left.riskScore);
  snapshot.incidents = security.incidents;
  snapshot.identities = security.identities;
  snapshot.network.geoHeatPoints = security.heatPoints;
  snapshot.network.nodes = security.identities.map((identity, index) => ({
    id: `db-node-${index}`,
    label: identity.user,
    zone: index % 2 === 0 ? "corp" : "remote",
    score: identity.riskScore
  }));
  snapshot.network.edges = snapshot.network.nodes.slice(1).map((node, index) => ({
    source: snapshot.network.nodes[0]?.id ?? node.id,
    target: node.id,
    volume: 180 + index * 70,
    anomalyScore: Math.min(96, node.score)
  }));

  snapshot.intelligenceAgents = {
    spendIntelligence: {
      totalSpend: spend.totalSpend,
      optimizationPotentialPercent: spend.optimizationPotentialPercent,
      vendors: spend.vendors
    },
    slaMonitoring: sla,
    resourceOptimization: {
      consolidationCandidates: resource.consolidationCandidates,
      averageUtilization: resource.averageUtilization,
      records: resource.records
    },
    finOps: {
      unreconciledVariance: spend.finops.length > 0 ? Math.max(...spend.finops.map((record) => record.variancePercent)) : 0,
      records: spend.finops
    }
  };

  snapshot.advancedCharts = {
    riskByDomain: [
      { domain: "Identity", security: Math.min(100, combinedRisk), spend: Math.min(100, Math.round(spend.optimizationPotentialPercent * 2.5)), operational: Math.min(100, sla.atRiskServices * 20) },
      { domain: "Operations", security: Math.min(100, Math.round(combinedRisk * 0.8)), spend: Math.min(100, resource.consolidationCandidates * 12), operational: Math.min(100, Math.round((sla.averageTimeToBreachHours || 1) * 14)) },
      { domain: "Finance", security: Math.min(100, Math.round(combinedRisk * 0.55)), spend: Math.min(100, spend.optimizationPotentialPercent * 3), operational: Math.min(100, spend.finops.length * 18) },
      { domain: "Infrastructure", security: Math.min(100, Math.round(combinedRisk * 0.62)), spend: Math.min(100, resource.consolidationCandidates * 10), operational: Math.min(100, resource.averageUtilization) }
    ],
    utilizationHeatmap: resource.heatmap
  };

  snapshot.insights = [
    ...insights,
    ...security.alerts.map((alert, index): InsightRecord => ({
      id: `ins-sec-${index}`,
      title: alert.title,
      category: "security",
      severity: alert.severity,
      summary: alert.summary,
      impact: `Immediate database login alert raised from connected source ${payload.database}.`
    })),
    ...spend.vendors.map((vendor, index): InsightRecord => ({
      id: `ins-spend-${index}`,
      title: `Spend anomaly: ${vendor.vendor}`,
      category: "spend",
      severity: vendor.anomalyScore > 80 ? "high" : "medium",
      summary: `${vendor.vendor} shows elevated spend compared with peer patterns in the connected data.`,
      impact: vendor.recommendation
    }))
  ];

  snapshot.metricCards = [
    { label: "Global Risk", value: `${combinedRisk} / 100`, delta: `+${Math.max(3, security.alerts.length * 2)}%`, trend: combinedRisk >= 50 ? "up" : "down" },
    { label: "Open Incidents", value: `${snapshot.incidents.length}`, delta: `+${snapshot.alerts.length}`, trend: snapshot.incidents.length > 0 ? "up" : "down" },
    { label: "Contained Today", value: `${Math.max(0, snapshot.alerts.length - snapshot.incidents.length)}`, delta: `${security.alerts.length > 0 ? "+" : ""}${security.alerts.length * 4}%`, trend: security.alerts.length > 0 ? "up" : "down" },
    { label: "Autonomous Actions", value: `${snapshot.alerts.length + sla.atRiskServices + resource.consolidationCandidates}`, delta: `+${Math.max(1, snapshot.insights.length)}`, trend: "up" }
  ];
  snapshot.riskTrend = buildRiskTrend(combinedRisk, snapshot.incidents.length);
  snapshot.executiveSummary =
    snapshot.alerts.length > 0
      ? `Aegiphora is operating on live MySQL data from ${payload.database}. Suspicious access patterns, operational pressure, and financial variance are being tracked continuously until you disconnect the database session.`
      : `Aegiphora is connected to live MySQL data from ${payload.database}. No high-confidence security incident is currently active, but financial and operational intelligence remains online.`;

  return snapshot;
}

class DatabaseLiveSession {
  private connectionPayload: DatabaseConnectionPayload | null = null;
  private pool: QueryablePool | null = null;
  private report: DatabaseAnalysisReport | null = null;
  private status: DatabaseConnectionStatus = {
    connected: false,
    engine: null,
    database: null,
    host: null,
    tableCount: 0,
    lastRefreshAt: null,
    autoRefresh: false
  };
  private refreshTimer: NodeJS.Timeout | null = null;
  private readonly listeners = new Set<RefreshListener>();

  async connect(payload: DatabaseConnectionPayload) {
    await this.disconnect();

    const initialConnection = await createMysqlQueryable(payload, false);
    try {
      const tables = await fetchTables(initialConnection, payload.database);
      const insights = buildInsights(tables);
      this.report = {
        connected: true,
        engine: payload.type,
        database: payload.database,
        tables,
        insights,
        summary: `Connected to ${payload.type} database ${payload.database}. ${tables.length} tables were discovered and are now being monitored live until you disconnect.`
      };
    } finally {
      await initialConnection.end();
    }

    this.pool = await createMysqlQueryable(payload, true);
    this.connectionPayload = payload;
    this.status = {
      connected: true,
      engine: payload.type,
      database: payload.database,
      host: payload.host,
      tableCount: this.report.tables.length,
      lastRefreshAt: new Date().toISOString(),
      autoRefresh: true
    };

    await this.refresh();

    this.refreshTimer = setInterval(() => {
      this.refresh().catch(() => {
        // Keep the last good snapshot instead of disconnecting automatically.
      });
    }, 4000);

    return this.report;
  }

  async disconnect() {
    if (this.refreshTimer) {
      clearInterval(this.refreshTimer);
      this.refreshTimer = null;
    }

    if (this.pool) {
      await this.pool.end();
    }

    this.pool = null;
    this.connectionPayload = null;
    this.report = null;
    this.status = {
      connected: false,
      engine: null,
      database: null,
      host: null,
      tableCount: 0,
      lastRefreshAt: null,
      autoRefresh: false
    };
    dataStore.resetToDemo();
  }

  getStatus() {
    return this.status;
  }

  getReport() {
    return this.report;
  }

  subscribe(listener: RefreshListener) {
    this.listeners.add(listener);
    if (this.report) {
      listener(dataStore.getSnapshot(), this.report);
    }
    return () => this.listeners.delete(listener);
  }

  private async refresh() {
    if (!this.pool || !this.connectionPayload || !this.report) {
      return;
    }

    const tables = await fetchTables(this.pool, this.connectionPayload.database);
    const insights = buildInsights(tables);
    const snapshot = await buildSnapshotFromDatabase(this.pool, this.connectionPayload, tables, insights);
    this.report = {
      connected: true,
      engine: this.connectionPayload.type,
      database: this.connectionPayload.database,
      tables,
      insights: snapshot.insights,
      summary: `Live monitoring active for ${this.connectionPayload.database}. ${tables.length} tables are being profiled continuously from the connected MySQL source.`
    };
    this.status = {
      connected: true,
      engine: this.connectionPayload.type,
      database: this.connectionPayload.database,
      host: this.connectionPayload.host,
      tableCount: tables.length,
      lastRefreshAt: new Date().toISOString(),
      autoRefresh: true
    };
    dataStore.replaceSnapshot(snapshot, "database");

    for (const listener of this.listeners) {
      listener(snapshot, this.report);
    }
  }
}

export const databaseLiveSession = new DatabaseLiveSession();

export async function analyzeDatabaseConnection(payload: DatabaseConnectionPayload): Promise<DatabaseAnalysisReport> {
  return databaseLiveSession.connect(payload);
}
