"use client";

import type {
  AssistantMessage,
  AlertWorkflowAction,
  DashboardSnapshot,
  DatabaseAnalysisReport,
  DatabaseConnectionPayload,
  DatabaseConnectionStatus,
  EndpointAction,
  IncidentRecord,
  ResponseAction
} from "@aegiphora/shared";
import { sampleDashboardSnapshot } from "@aegiphora/shared";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";

async function readJson<T>(path: string, init?: RequestInit, fallback?: T): Promise<T> {
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        "x-demo-role": "admin",
        ...(init?.headers ?? {})
      },
      cache: "no-store"
    });

    if (!response.ok) {
      throw new Error(`Request failed: ${response.status}`);
    }

    return (await response.json()) as T;
  } catch {
    if (fallback !== undefined) {
      return fallback;
    }
    throw new Error("Unable to fetch API resource");
  }
}

export function fetchSnapshot() {
  return readJson<DashboardSnapshot>("/api/dashboard/snapshot", undefined, sampleDashboardSnapshot);
}

export function fetchIncident(incidentId: string) {
  const incident = sampleDashboardSnapshot.incidents.find((item) => item.id === incidentId) ?? sampleDashboardSnapshot.incidents[0];
  return readJson<IncidentRecord>(`/api/incidents/${incidentId}`, undefined, incident);
}

export function askAssistant(prompt: string, history: AssistantMessage[]) {
  return readJson<{ answer: string }>("/api/assistant/query", {
    method: "POST",
    body: JSON.stringify({ prompt, history })
  }, {
    answer:
      "Aegiphora correlates this incident across identity, endpoint, and network signals. Initial guidance is to isolate the host, disable the affected identity, and validate persistence across connected infrastructure."
  });
}

export function runResponseAction(incidentId: string, action: ResponseAction) {
  return readJson<{ status: string; action: ResponseAction }>(`/api/incidents/${incidentId}/respond`, {
    method: "POST",
    body: JSON.stringify({ action })
  }, {
    status: "queued",
    action
  });
}

export function runIncidentWorkflowAction(incidentId: string, action: AlertWorkflowAction) {
  return readJson<{ status: string; action: AlertWorkflowAction }>(`/api/incidents/${incidentId}/workflow`, {
    method: "POST",
    body: JSON.stringify({ action })
  });
}

export function runEndpointAction(endpointId: string, action: EndpointAction) {
  return readJson<{ status: string; action: EndpointAction; endpointId: string }>(`/api/endpoints/${endpointId}/action`, {
    method: "POST",
    body: JSON.stringify({ action })
  });
}

export function connectDatabase(payload: DatabaseConnectionPayload) {
  return readJson<DatabaseAnalysisReport>("/api/database/connect", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function getDatabaseStatus() {
  return readJson<DatabaseConnectionStatus>("/api/database/status");
}

export function getDatabaseReport() {
  return readJson<DatabaseAnalysisReport>("/api/database/report");
}

export function disconnectDatabase() {
  return readJson<{ disconnected: boolean }>("/api/database/disconnect", {
    method: "POST",
    body: JSON.stringify({})
  });
}
