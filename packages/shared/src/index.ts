export type Severity = "critical" | "high" | "medium" | "low";
export type ResponseAction = "isolate-endpoint" | "disable-account" | "block-indicator" | "start-hunt";
export type EndpointAction = "isolate" | "scan";
export type AlertWorkflowAction = "triage" | "assign" | "escalate";

export interface MetricCard {
  label: string;
  value: string;
  delta: string;
  trend: "up" | "down";
}

export interface AlertRecord {
  id: string;
  title: string;
  severity: Severity;
  status: "open" | "triaged" | "contained" | "closed";
  asset: string;
  owner: string;
  source: string;
  createdAt: string;
  riskScore: number;
  tactics: string[];
  summary: string;
}

export interface IncidentStoryNode {
  id: string;
  label: string;
  type: "user" | "endpoint" | "ip" | "ioc" | "process" | "alert";
  risk: number;
}

export interface IncidentStoryEdge {
  source: string;
  target: string;
  relation: string;
}

export interface IncidentRecord extends AlertRecord {
  description: string;
  timeline: Array<{
    at: string;
    event: string;
    detail: string;
  }>;
  recommendedActions: ResponseAction[];
  storyline: {
    nodes: IncidentStoryNode[];
    edges: IncidentStoryEdge[];
  };
}

export interface EndpointRecord {
  id: string;
  hostname: string;
  owner: string;
  status: "healthy" | "warning" | "isolated" | "offline";
  os: string;
  riskScore: number;
  lastSeen: string;
}

export interface IdentityRiskRecord {
  id: string;
  user: string;
  role: string;
  department: string;
  riskScore: number;
  anomaly: string;
  lastLogin: string;
}

export interface ThreatIntelRecord {
  id: string;
  indicator: string;
  type: "ip" | "hash" | "domain";
  confidence: number;
  malwareFamily: string;
  campaign: string;
  verdict: "malicious" | "suspicious" | "unknown";
}

export interface RiskTrendPoint {
  day: string;
  risk: number;
  incidents: number;
}

export interface NetworkNode {
  id: string;
  label: string;
  zone: "corp" | "dmz" | "cloud" | "remote";
  score: number;
}

export interface NetworkEdge {
  source: string;
  target: string;
  volume: number;
  anomalyScore: number;
}

export interface GeoHeatPoint {
  id: string;
  label: string;
  lat: number;
  lng: number;
  intensity: number;
  category: "login" | "database" | "network";
  detail: string;
}

export interface AssistantMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  createdAt: string;
}

export interface InsightRecord {
  id: string;
  title: string;
  category: "security" | "spend" | "sla" | "resource" | "finops" | "database";
  severity: Severity | "info";
  summary: string;
  impact: string;
}

export interface SpendInsight {
  vendor: string;
  category: string;
  amount: number;
  benchmarkDelta: number;
  anomalyScore: number;
  recommendation: string;
}

export interface SlaRiskRecord {
  service: string;
  owner: string;
  timeToBreachHours: number;
  breachProbability: number;
  action: string;
}

export interface ResourceOptimizationRecord {
  resource: string;
  utilization: number;
  wasteScore: number;
  securityRisk: number;
  recommendation: string;
}

export interface FinOpsVarianceRecord {
  domain: string;
  expectedCost: number;
  actualCost: number;
  variancePercent: number;
  rootCause: string;
}

export interface IntelligenceAgentsSnapshot {
  spendIntelligence: {
    totalSpend: number;
    optimizationPotentialPercent: number;
    vendors: SpendInsight[];
  };
  slaMonitoring: {
    atRiskServices: number;
    averageTimeToBreachHours: number;
    records: SlaRiskRecord[];
  };
  resourceOptimization: {
    consolidationCandidates: number;
    averageUtilization: number;
    records: ResourceOptimizationRecord[];
  };
  finOps: {
    unreconciledVariance: number;
    records: FinOpsVarianceRecord[];
  };
}

export interface DatabaseConnectionPayload {
  type: "mysql" | "postgresql" | "sqlserver";
  host: string;
  port: number;
  database: string;
  username: string;
  password: string;
}

export interface DatabaseColumnSummary {
  name: string;
  type: string;
  nullable: boolean;
}

export interface DatabaseTableSummary {
  name: string;
  rowEstimate: number;
  columns: DatabaseColumnSummary[];
}

export interface DatabaseAnalysisReport {
  connected: boolean;
  engine: string;
  database: string;
  tables: DatabaseTableSummary[];
  insights: InsightRecord[];
  summary: string;
}

export interface DatabaseConnectionStatus {
  connected: boolean;
  engine: string | null;
  database: string | null;
  host: string | null;
  tableCount: number;
  lastRefreshAt: string | null;
  autoRefresh: boolean;
}

export interface DashboardSnapshot {
  metricCards: MetricCard[];
  alerts: AlertRecord[];
  incidents: IncidentRecord[];
  endpoints: EndpointRecord[];
  identities: IdentityRiskRecord[];
  threatIntel: ThreatIntelRecord[];
  riskTrend: RiskTrendPoint[];
  network: {
    nodes: NetworkNode[];
    edges: NetworkEdge[];
    geoHeatPoints: GeoHeatPoint[];
  };
  advancedCharts: {
    riskByDomain: Array<{ domain: string; security: number; spend: number; operational: number }>;
    utilizationHeatmap: Array<{ label: string; cpu: number; memory: number; queue: number }>;
  };
  intelligenceAgents: IntelligenceAgentsSnapshot;
  insights: InsightRecord[];
  executiveSummary: string;
}

const now = "2026-03-29T10:15:00.000Z";

export const sampleDashboardSnapshot: DashboardSnapshot = {
  metricCards: [
    { label: "Global Risk", value: "84 / 100", delta: "+7.2%", trend: "up" },
    { label: "Open Incidents", value: "28", delta: "+4", trend: "up" },
    { label: "Contained Today", value: "16", delta: "+21%", trend: "up" },
    { label: "Autonomous Actions", value: "143", delta: "+11%", trend: "up" }
  ],
  alerts: [
    {
      id: "ALT-1042",
      title: "Credential theft followed by lateral movement",
      severity: "critical",
      status: "open",
      asset: "ENG-LT-22",
      owner: "SOC Tier 2",
      source: "Identity + EDR",
      createdAt: now,
      riskScore: 96,
      tactics: ["Credential Access", "Lateral Movement"],
      summary: "Impossible travel and token replay were correlated with suspicious PowerShell execution."
    },
    {
      id: "ALT-1041",
      title: "Beaconing to known C2 infrastructure",
      severity: "high",
      status: "triaged",
      asset: "PROD-API-03",
      owner: "Threat Hunt",
      source: "NDR",
      createdAt: "2026-03-29T09:48:00.000Z",
      riskScore: 88,
      tactics: ["Command and Control"],
      summary: "Outbound TLS JA3 fingerprint matched a tracked campaign cluster."
    },
    {
      id: "ALT-1038",
      title: "Abnormal privileged role escalation",
      severity: "high",
      status: "open",
      asset: "azure-ad",
      owner: "IAM Team",
      source: "IdP",
      createdAt: "2026-03-29T08:05:00.000Z",
      riskScore: 82,
      tactics: ["Privilege Escalation"],
      summary: "Service account permissions drifted from baseline and accessed finance resources."
    }
  ],
  incidents: [
    {
      id: "INC-9001",
      title: "Coordinated account takeover on engineering tenant",
      severity: "critical",
      status: "open",
      asset: "ENG-LT-22",
      owner: "SOC Tier 2",
      source: "Identity + EDR",
      createdAt: now,
      riskScore: 96,
      tactics: ["Credential Access", "Execution", "Lateral Movement"],
      summary: "Multi-stage intrusion combining token replay, endpoint execution, and SMB traversal.",
      description: "Aegiphora correlated identity anomalies with host telemetry and east-west traffic. The storyline indicates credential theft on a remote engineering laptop, followed by suspicious script execution, suspicious Kerberos requests, and lateral traversal toward build infrastructure.",
      recommendedActions: ["isolate-endpoint", "disable-account", "start-hunt"],
      timeline: [
        { at: "2026-03-29T09:42:00.000Z", event: "Impossible travel", detail: "User authenticated from Singapore 11 minutes after a login from Pune." },
        { at: "2026-03-29T09:47:00.000Z", event: "Suspicious PowerShell", detail: "Encoded command executed via Office child process on ENG-LT-22." },
        { at: "2026-03-29T09:53:00.000Z", event: "Kerberos burst", detail: "TGS requests spiked against privileged service accounts." },
        { at: "2026-03-29T09:59:00.000Z", event: "Lateral movement", detail: "SMB session established to BUILD-SRV-04 with anomalous process tree." }
      ],
      storyline: {
        nodes: [
          { id: "user1", label: "a.singh", type: "user", risk: 93 },
          { id: "endpoint1", label: "ENG-LT-22", type: "endpoint", risk: 96 },
          { id: "ip1", label: "185.220.102.9", type: "ip", risk: 88 },
          { id: "proc1", label: "powershell.exe", type: "process", risk: 91 },
          { id: "alert1", label: "INC-9001", type: "alert", risk: 96 }
        ],
        edges: [
          { source: "user1", target: "endpoint1", relation: "authenticated_on" },
          { source: "ip1", target: "user1", relation: "replayed_token" },
          { source: "endpoint1", target: "proc1", relation: "spawned" },
          { source: "proc1", target: "alert1", relation: "triggered" }
        ]
      }
    }
  ],
  endpoints: [
    { id: "EDR-22", hostname: "ENG-LT-22", owner: "Aditi Singh", status: "warning", os: "Windows 11", riskScore: 96, lastSeen: now },
    { id: "EDR-21", hostname: "FIN-SRV-07", owner: "Finance Apps", status: "healthy", os: "Ubuntu 24.04", riskScore: 24, lastSeen: now },
    { id: "EDR-10", hostname: "BLD-MAC-02", owner: "Creative", status: "isolated", os: "macOS 15", riskScore: 77, lastSeen: "2026-03-29T07:11:00.000Z" }
  ],
  identities: [
    { id: "USR-8", user: "a.singh", role: "Senior Engineer", department: "Engineering", riskScore: 93, anomaly: "Impossible travel + MFA fatigue", lastLogin: now },
    { id: "USR-4", user: "svc-finance-rpa", role: "Automation Service", department: "Finance", riskScore: 81, anomaly: "Privilege expansion outside change window", lastLogin: "2026-03-29T08:04:00.000Z" },
    { id: "USR-2", user: "j.romero", role: "Cloud Admin", department: "Infrastructure", riskScore: 68, anomaly: "Unusual privileged access path", lastLogin: "2026-03-29T08:34:00.000Z" }
  ],
  threatIntel: [
    { id: "IOC-1", indicator: "185.220.102.9", type: "ip", confidence: 95, malwareFamily: "BlackVolt", campaign: "Silent Aurora", verdict: "malicious" },
    { id: "IOC-2", indicator: "d41d8cd98f00b204e9800998ecf8427e", type: "hash", confidence: 74, malwareFamily: "GhostWeaver", campaign: "Supply Veil", verdict: "suspicious" },
    { id: "IOC-3", indicator: "login-sync-secure[.]com", type: "domain", confidence: 89, malwareFamily: "PhantomRelay", campaign: "MFA Mirage", verdict: "malicious" }
  ],
  riskTrend: [
    { day: "Mar 23", risk: 54, incidents: 9 },
    { day: "Mar 24", risk: 58, incidents: 11 },
    { day: "Mar 25", risk: 61, incidents: 10 },
    { day: "Mar 26", risk: 63, incidents: 14 },
    { day: "Mar 27", risk: 69, incidents: 18 },
    { day: "Mar 28", risk: 75, incidents: 21 },
    { day: "Mar 29", risk: 84, incidents: 28 }
  ],
  network: {
    nodes: [
      { id: "n1", label: "ENG-LT-22", zone: "remote", score: 96 },
      { id: "n2", label: "VPN-GW-01", zone: "dmz", score: 66 },
      { id: "n3", label: "BUILD-SRV-04", zone: "corp", score: 79 },
      { id: "n4", label: "PROD-API-03", zone: "cloud", score: 72 }
    ],
    edges: [
      { source: "n1", target: "n2", volume: 860, anomalyScore: 72 },
      { source: "n2", target: "n3", volume: 540, anomalyScore: 91 },
      { source: "n3", target: "n4", volume: 190, anomalyScore: 48 }
    ],
    geoHeatPoints: [
      { id: "geo-1", label: "Pune Login Burst", lat: 18.5204, lng: 73.8567, intensity: 84, category: "login", detail: "High-risk login cluster from engineering identity." },
      { id: "geo-2", label: "Singapore Replay", lat: 1.3521, lng: 103.8198, intensity: 92, category: "login", detail: "Impossible-travel signal for token replay." },
      { id: "geo-3", label: "Frankfurt API Drift", lat: 50.1109, lng: 8.6821, intensity: 61, category: "network", detail: "Suspicious API usage correlated with billing variance." }
    ]
  },
  advancedCharts: {
    riskByDomain: [
      { domain: "Identity", security: 92, spend: 46, operational: 61 },
      { domain: "Endpoints", security: 88, spend: 39, operational: 58 },
      { domain: "Cloud", security: 79, spend: 83, operational: 69 },
      { domain: "Vendors", security: 72, spend: 91, operational: 51 }
    ],
    utilizationHeatmap: [
      { label: "Compute Cluster A", cpu: 81, memory: 76, queue: 43 },
      { label: "Billing Pipelines", cpu: 34, memory: 29, queue: 66 },
      { label: "SOC Case Workers", cpu: 72, memory: 55, queue: 84 },
      { label: "DevOps Toolchain", cpu: 22, memory: 31, queue: 27 }
    ]
  },
  intelligenceAgents: {
    spendIntelligence: {
      totalSpend: 1840000,
      optimizationPotentialPercent: 23,
      vendors: [
        {
          vendor: "CloudMatrix AWS Reseller",
          category: "Cloud",
          amount: 640000,
          benchmarkDelta: 18,
          anomalyScore: 87,
          recommendation: "Terminate idle instances and renegotiate committed usage."
        },
        {
          vendor: "SecureStack SaaS",
          category: "Subscriptions",
          amount: 182000,
          benchmarkDelta: 11,
          anomalyScore: 74,
          recommendation: "Remove duplicate seats across overlapping security tools."
        },
        {
          vendor: "Delta Procurement",
          category: "Vendor Invoices",
          amount: 93000,
          benchmarkDelta: 21,
          anomalyScore: 81,
          recommendation: "Flag duplicate invoice identifiers and verify approver account integrity."
        }
      ]
    },
    slaMonitoring: {
      atRiskServices: 4,
      averageTimeToBreachHours: 3.2,
      records: [
        { service: "Customer Identity API", owner: "Platform Ops", timeToBreachHours: 2, breachProbability: 82, action: "Auto escalate to P1 responder" },
        { service: "Finance Data Sync", owner: "ERP Team", timeToBreachHours: 4, breachProbability: 68, action: "Reassign and add surge capacity" },
        { service: "Managed SOC Queue", owner: "Security Ops", timeToBreachHours: 3, breachProbability: 77, action: "Shift workloads to reserve analysts" }
      ]
    },
    resourceOptimization: {
      consolidationCandidates: 6,
      averageUtilization: 41,
      records: [
        { resource: "Unused DR Node 04", utilization: 20, wasteScore: 84, securityRisk: 73, recommendation: "Decommission or harden immediately." },
        { resource: "Threat Hunt Sandbox", utilization: 28, wasteScore: 69, securityRisk: 55, recommendation: "Share compute pool during off-peak windows." },
        { resource: "Service Desk Team", utilization: 89, wasteScore: 14, securityRisk: 61, recommendation: "Reassign one responder from tooling operations." }
      ]
    },
    finOps: {
      unreconciledVariance: 12.4,
      records: [
        { domain: "API Gateway Usage", expectedCost: 42000, actualCost: 53800, variancePercent: 28.1, rootCause: "Unauthorized API usage caused traffic spike." },
        { domain: "Reserved Cloud Capacity", expectedCost: 91000, actualCost: 103200, variancePercent: 13.4, rootCause: "Idle capacity remained unscaled for 48 hours." },
        { domain: "Vendor Settlement", expectedCost: 30000, actualCost: 36100, variancePercent: 20.3, rootCause: "Duplicate vendor payment detected for two invoices." }
      ]
    }
  },
  insights: [
    {
      id: "ins-1",
      title: "Duplicate vendor payment from risky identity path",
      category: "spend",
      severity: "high",
      summary: "A finance invoice was approved twice after a privileged service account drifted outside its normal role set.",
      impact: "Potential recovery opportunity of $36,100 and elevated fraud risk."
    },
    {
      id: "ins-2",
      title: "Ransomware pressure may trigger SLA breach",
      category: "sla",
      severity: "critical",
      summary: "Case backlog and endpoint containment activity suggest the identity service may miss its recovery SLO within 2 hours.",
      impact: "Customer-facing penalties and reputational impact if left unaddressed."
    },
    {
      id: "ins-3",
      title: "Idle infrastructure is both cost waste and attack surface",
      category: "resource",
      severity: "medium",
      summary: "Multiple low-utilization nodes remain internet-reachable and under-monitored.",
      impact: "23% spend reduction opportunity and reduced exposure if consolidated."
    }
  ],
  executiveSummary: "Aegiphora elevated the enterprise risk posture to 84/100 after correlating identity compromise, suspicious endpoint execution, and lateral movement into build infrastructure. Autonomous containment opportunities are available for the primary user and endpoint pair."
};
