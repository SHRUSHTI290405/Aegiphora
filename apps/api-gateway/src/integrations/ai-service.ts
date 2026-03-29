import type { AssistantMessage, DashboardSnapshot, IncidentRecord } from "@aegiphora/shared";
import { env } from "../config/env.js";

function normalize(text: string) {
  return text.toLowerCase().trim();
}

function extractWindowDays(prompt: string) {
  const match = prompt.match(/(\d+)\s*day/i);
  return match ? Math.max(1, Number(match[1])) : 7;
}

function topIncident(snapshot: DashboardSnapshot, incident?: IncidentRecord) {
  if (incident) {
    return incident;
  }

  return [...snapshot.incidents].sort((left, right) => right.riskScore - left.riskScore)[0];
}

function matchIncident(snapshot: DashboardSnapshot, prompt: string, incident?: IncidentRecord) {
  const normalizedPrompt = normalize(prompt);
  if (incident && (normalizedPrompt.includes(incident.id.toLowerCase()) || normalizedPrompt.includes(incident.asset.toLowerCase()) || normalizedPrompt.includes(incident.title.toLowerCase()))) {
    return incident;
  }

  return snapshot.incidents.find(
    (item) =>
      normalizedPrompt.includes(item.id.toLowerCase()) ||
      normalizedPrompt.includes(item.asset.toLowerCase()) ||
      normalizedPrompt.includes(item.title.toLowerCase())
  );
}

function buildRiskSummary(snapshot: DashboardSnapshot, days: number) {
  const trend = snapshot.riskTrend.slice(-Math.max(1, Math.min(days, snapshot.riskTrend.length)));
  const first = trend[0];
  const last = trend[trend.length - 1];
  const peak = [...trend].sort((left, right) => right.risk - left.risk)[0];
  const delta = last && first ? last.risk - first.risk : 0;

  return [
    `Risk over the last ${days} day(s) moved from ${first?.risk ?? 0} to ${last?.risk ?? 0}, a ${delta >= 0 ? "rise" : "drop"} of ${Math.abs(delta)} points.`,
    `The highest point in that window was ${peak?.risk ?? 0} on ${peak?.day ?? "the latest interval"}.`,
    `Incident volume in the latest point is ${last?.incidents ?? 0}, which is the strongest indicator of the current enterprise pressure level.`
  ].join(" ");
}

function buildIncidentExplanation(snapshot: DashboardSnapshot, prompt: string, incident?: IncidentRecord) {
  const matched = matchIncident(snapshot, prompt, incident) ?? topIncident(snapshot, incident);
  if (!matched) {
    return "No active incident is available in the current snapshot to explain yet.";
  }

  const latestTimeline = matched.timeline.slice(0, 4).map((entry) => `${entry.event}: ${entry.detail}`).join(" ");
  return [
    `${matched.title} is a ${matched.severity} incident affecting ${matched.asset} with risk score ${matched.riskScore}.`,
    matched.description,
    `Key storyline signals are ${matched.tactics.join(", ")}.`,
    latestTimeline ? `Recent activity: ${latestTimeline}` : "",
    `Recommended actions are ${matched.recommendedActions.join(", ")}.`
  ]
    .filter(Boolean)
    .join(" ");
}

function buildAssetSummary(snapshot: DashboardSnapshot) {
  const topEndpoints = [...snapshot.endpoints].sort((left, right) => right.riskScore - left.riskScore).slice(0, 3);
  if (topEndpoints.length === 0) {
    return "No endpoint data is currently available in the active snapshot.";
  }

  return [
    "The most affected assets right now are:",
    ...topEndpoints.map((endpoint) => `${endpoint.hostname} at risk ${endpoint.riskScore} with status ${endpoint.status} owned by ${endpoint.owner}.`)
  ].join(" ");
}

function buildIdentitySummary(snapshot: DashboardSnapshot) {
  const topIdentity = [...snapshot.identities].sort((left, right) => right.riskScore - left.riskScore)[0];
  if (!topIdentity) {
    return "No identity risk records are currently available in the active snapshot.";
  }

  return [
    `${topIdentity.user} is currently the most likely compromised identity with risk score ${topIdentity.riskScore}.`,
    `Role: ${topIdentity.role}. Department: ${topIdentity.department}.`,
    `Primary anomaly: ${topIdentity.anomaly}.`,
    `Last login observed at ${new Date(topIdentity.lastLogin).toLocaleString()}.`
  ].join(" ");
}

function buildRemediationSummary(snapshot: DashboardSnapshot, prompt: string, incident?: IncidentRecord) {
  const matched = matchIncident(snapshot, prompt, incident) ?? topIncident(snapshot, incident);
  const actions = matched?.recommendedActions ?? ["isolate-endpoint", "disable-account", "start-hunt"];
  const reason = matched?.summary ?? snapshot.executiveSummary;

  return [
    `Recommended remediation is to ${actions.join(", ")}.`,
    `This recommendation is driven by ${reason}.`,
    `After containment, validate adjacent assets, rotate affected credentials, and confirm whether persistence or lateral movement reached connected systems.`
  ].join(" ");
}

function buildSpendSummary(snapshot: DashboardSnapshot) {
  const vendors = snapshot.intelligenceAgents.spendIntelligence.vendors.slice(0, 3);
  if (vendors.length === 0) {
    return "No spend-intelligence records are currently visible in the active snapshot.";
  }

  return [
    `Total modeled spend is ${snapshot.intelligenceAgents.spendIntelligence.totalSpend} with optimization potential of ${snapshot.intelligenceAgents.spendIntelligence.optimizationPotentialPercent}%.`,
    ...vendors.map((vendor) => `${vendor.vendor} shows amount ${vendor.amount}, benchmark delta ${vendor.benchmarkDelta}%, and recommendation: ${vendor.recommendation}`)
  ].join(" ");
}

function buildSlaSummary(snapshot: DashboardSnapshot) {
  const records = snapshot.intelligenceAgents.slaMonitoring.records.slice(0, 3);
  if (records.length === 0) {
    return "No SLA-risk records are currently visible in the active snapshot.";
  }

  return [
    `${snapshot.intelligenceAgents.slaMonitoring.atRiskServices} services are at risk with average time to breach of ${snapshot.intelligenceAgents.slaMonitoring.averageTimeToBreachHours} hours.`,
    ...records.map((record) => `${record.service} owned by ${record.owner} has ${record.timeToBreachHours} hours to breach with probability ${record.breachProbability}%.`)
  ].join(" ");
}

function buildResourceSummary(snapshot: DashboardSnapshot) {
  const records = snapshot.intelligenceAgents.resourceOptimization.records.slice(0, 3);
  if (records.length === 0) {
    return "No resource optimization records are currently visible in the active snapshot.";
  }

  return [
    `${snapshot.intelligenceAgents.resourceOptimization.consolidationCandidates} consolidation candidates were identified with average utilization ${snapshot.intelligenceAgents.resourceOptimization.averageUtilization}%.`,
    ...records.map((record) => `${record.resource} is at ${record.utilization}% utilization with waste score ${record.wasteScore} and recommendation: ${record.recommendation}`)
  ].join(" ");
}

function buildAlertSummary(snapshot: DashboardSnapshot) {
  const critical = snapshot.alerts.filter((alert) => alert.severity === "critical").length;
  const high = snapshot.alerts.filter((alert) => alert.severity === "high").length;
  const topAlert = [...snapshot.alerts].sort((left, right) => right.riskScore - left.riskScore)[0];

  return [
    `There are ${snapshot.alerts.length} active alerts, including ${critical} critical and ${high} high severity items.`,
    topAlert ? `Top alert is ${topAlert.title} affecting ${topAlert.asset} with risk score ${topAlert.riskScore}.` : "No alert details are currently available."
  ].join(" ");
}

function buildGeneralSummary(snapshot: DashboardSnapshot) {
  return [
    snapshot.executiveSummary,
    `Current posture includes ${snapshot.alerts.length} alerts, ${snapshot.incidents.length} incidents, ${snapshot.endpoints.length} monitored endpoints, and ${snapshot.identities.length} identity risk records.`,
    `You can ask about incidents, risk trends, affected assets, risky users, remediation, spend anomalies, SLA exposure, or resource optimization.`
  ].join(" ");
}

function buildLocalAssistantAnswer(prompt: string, snapshot: DashboardSnapshot, incident?: IncidentRecord) {
  const normalizedPrompt = normalize(prompt);

  if (/(explain|summari[sz]e).*(incident|alert)|what happened|why did/i.test(normalizedPrompt)) {
    return buildIncidentExplanation(snapshot, prompt, incident);
  }

  if (/risk|last\s+\d+\s*day|trend|7 day|seven day/.test(normalizedPrompt)) {
    return buildRiskSummary(snapshot, extractWindowDays(prompt));
  }

  if (/asset|endpoint|device|host|affected/.test(normalizedPrompt)) {
    return buildAssetSummary(snapshot);
  }

  if (/user|identity|login|account|compromised/.test(normalizedPrompt)) {
    return buildIdentitySummary(snapshot);
  }

  if (/remedi|mitigat|contain|respond|playbook|lateral movement|fix/.test(normalizedPrompt)) {
    return buildRemediationSummary(snapshot, prompt, incident);
  }

  if (/spend|vendor|cost|billing|finance|finops|payment|subscription/.test(normalizedPrompt)) {
    return buildSpendSummary(snapshot);
  }

  if (/sla|breach|service|penalty|ticket/.test(normalizedPrompt)) {
    return buildSlaSummary(snapshot);
  }

  if (/resource|utilization|server|cpu|memory|workload|optimization/.test(normalizedPrompt)) {
    return buildResourceSummary(snapshot);
  }

  if (/alert|critical|severity/.test(normalizedPrompt)) {
    return buildAlertSummary(snapshot);
  }

  return buildGeneralSummary(snapshot);
}

export async function queryAiAssistant(
  prompt: string,
  history: AssistantMessage[],
  snapshot: DashboardSnapshot,
  incident?: IncidentRecord
) {
  try {
    const response = await fetch(`${env.AI_SERVICE_URL}/v1/assistant/query`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, history, incident })
    });

    if (!response.ok) {
      throw new Error(`AI service failure: ${response.status}`);
    }

    const payload = (await response.json()) as { answer?: string };
    if (!payload.answer || payload.answer.trim().length < 40) {
      throw new Error("AI service returned insufficient content");
    }

    return { answer: payload.answer };
  } catch {
    return {
      answer: buildLocalAssistantAnswer(prompt, snapshot, incident)
    };
  }
}
