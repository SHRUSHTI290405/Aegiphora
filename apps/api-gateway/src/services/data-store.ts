import type { AlertRecord, AlertWorkflowAction, DashboardSnapshot, EndpointAction, IncidentRecord, ResponseAction } from "@aegiphora/shared";
import { sampleDashboardSnapshot } from "@aegiphora/shared";

const clone = () => structuredClone(sampleDashboardSnapshot) as DashboardSnapshot;

class DataStore {
  private snapshot = clone();
  private mode: "demo" | "database" = "demo";
  private readonly listeners = new Set<(snapshot: DashboardSnapshot) => void>();

  getSnapshot() {
    return this.snapshot;
  }

  isDatabaseMode() {
    return this.mode === "database";
  }

  replaceSnapshot(snapshot: DashboardSnapshot, mode: "demo" | "database" = "database") {
    this.snapshot = snapshot;
    this.mode = mode;
    this.emit();
  }

  resetToDemo() {
    this.snapshot = clone();
    this.mode = "demo";
    this.emit();
  }

  getIncident(id: string) {
    return this.snapshot.incidents.find((incident) => incident.id === id) ?? this.snapshot.incidents[0];
  }

  getEndpoint(id: string) {
    return this.snapshot.endpoints.find((endpoint) => endpoint.id === id) ?? this.snapshot.endpoints[0];
  }

  respondToIncident(id: string, action: ResponseAction) {
    const incident = this.getIncident(id);
    incident.status = "triaged";

    const auditAlert: AlertRecord = {
      id: `ALT-${Math.floor(Math.random() * 9000) + 1000}`,
      title: `SOAR action ${action} queued`,
      severity: incident.severity,
      status: "triaged",
      asset: incident.asset,
      owner: "Aegiphora SOAR",
      source: "SOAR",
      createdAt: new Date().toISOString(),
      riskScore: Math.max(incident.riskScore - 6, 10),
      tactics: incident.tactics,
      summary: `Automation playbook ${action} was queued for ${incident.asset}.`
    };

    this.snapshot.alerts = [auditAlert, ...this.snapshot.alerts].slice(0, 8);
    this.snapshot.executiveSummary = `Autonomous response initiated for ${incident.asset}. ${action} is queued while analysts verify containment effectiveness.`;
    this.emit();

    return { status: "queued" as const, action };
  }

  performEndpointAction(id: string, action: EndpointAction) {
    const endpoint = this.getEndpoint(id);

    if (action === "isolate") {
      endpoint.status = "isolated";
      endpoint.riskScore = Math.max(endpoint.riskScore - 12, 10);
    } else {
      endpoint.status = endpoint.status === "offline" ? "offline" : "healthy";
      endpoint.riskScore = Math.max(endpoint.riskScore - 8, 8);
    }

    endpoint.lastSeen = new Date().toISOString();

    const alert: AlertRecord = {
      id: `ALT-${Math.floor(Math.random() * 9000) + 1000}`,
      title: `Endpoint action ${action} executed`,
      severity: endpoint.riskScore >= 75 ? "high" : endpoint.riskScore >= 50 ? "medium" : "low",
      status: "contained",
      asset: endpoint.hostname,
      owner: "Endpoint Operations",
      source: "EDR Response",
      createdAt: endpoint.lastSeen,
      riskScore: endpoint.riskScore,
      tactics: action === "isolate" ? ["Containment"] : ["Discovery"],
      summary: `${action === "isolate" ? "Isolation" : "Scan"} completed for ${endpoint.hostname}.`
    };

    this.snapshot.alerts = [alert, ...this.snapshot.alerts].slice(0, 8);
    this.snapshot.executiveSummary = `Endpoint action ${action} executed on ${endpoint.hostname}. The device state and risk score were updated immediately.`;
    this.emit();

    return { status: "completed" as const, action, endpointId: id };
  }

  runAlertWorkflow(id: string, action: AlertWorkflowAction) {
    const incident = this.snapshot.incidents.find((item) => item.id === id);
    const alert = this.snapshot.alerts.find((item) => item.id === id);
    const record = incident ?? alert ?? this.snapshot.alerts[0];

    if (!record) {
      return { status: "not-found" as const, action };
    }

    if (action === "triage") {
      record.status = "triaged";
    }

    if (action === "assign") {
      record.owner = "SOC Tier 1";
    }

    if (action === "escalate") {
      record.owner = "Incident Commander";
      record.severity = record.severity === "critical" ? "critical" : "high";
    }

    const workflowAlert: AlertRecord = {
      id: `ALT-${Math.floor(Math.random() * 9000) + 1000}`,
      title: `Alert workflow ${action} executed`,
      severity: record.severity,
      status: "triaged",
      asset: record.asset,
      owner: record.owner,
      source: "Alert Workflow",
      createdAt: new Date().toISOString(),
      riskScore: record.riskScore,
      tactics: record.tactics,
      summary: `${record.title} moved through workflow action ${action}.`
    };

    this.snapshot.alerts = [workflowAlert, ...this.snapshot.alerts.filter((item) => item.id !== workflowAlert.id)].slice(0, 8);
    this.snapshot.executiveSummary = `Workflow action ${action} was applied to ${record.title}. Ownership and status have been refreshed in the live dashboard.`;
    this.emit();

    return { status: "completed" as const, action };
  }

  mutateTelemetryTick() {
    if (this.mode === "database") {
      return;
    }

    const snapshot = this.snapshot;
    snapshot.metricCards = snapshot.metricCards.map((card, index) => {
      if (index === 0) {
        const base = 80 + Math.floor(Math.random() * 8);
        return { ...card, value: `${base} / 100`, delta: `+${(Math.random() * 3 + 5).toFixed(1)}%` };
      }

      if (index === 1) {
        const count = 24 + Math.floor(Math.random() * 8);
        return { ...card, value: `${count}`, delta: `+${Math.floor(Math.random() * 5)}` };
      }

      return card;
    });

    snapshot.riskTrend = snapshot.riskTrend.map((point, index, array) =>
      index === array.length - 1 ? { ...point, risk: 80 + Math.floor(Math.random() * 10), incidents: 24 + Math.floor(Math.random() * 6) } : point
    );

    snapshot.endpoints = snapshot.endpoints.map((endpoint, index) =>
      index === 0 ? { ...endpoint, riskScore: 90 + Math.floor(Math.random() * 8), lastSeen: new Date().toISOString() } : endpoint
    );

    const incident = snapshot.incidents[0] as IncidentRecord;
    incident.riskScore = 91 + Math.floor(Math.random() * 7);
    snapshot.executiveSummary =
      "Aegiphora is actively correlating live identity abuse, suspicious host execution, and east-west movement. Autonomous containment remains recommended for the primary endpoint and user pair.";

    this.emit();
  }

  subscribe(listener: (snapshot: DashboardSnapshot) => void) {
    this.listeners.add(listener);
    listener(this.snapshot);
    return () => this.listeners.delete(listener);
  }

  private emit() {
    for (const listener of this.listeners) {
      listener(this.snapshot);
    }
  }
}

export const dataStore = new DataStore();
