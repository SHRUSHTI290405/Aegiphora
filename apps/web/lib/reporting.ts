"use client";

import type { DashboardSnapshot } from "@aegiphora/shared";

function downloadFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(value);
}

function renderMetricCards(snapshot: DashboardSnapshot) {
  return snapshot.metricCards
    .map(
      (card) => `
        <div class="metric-card">
          <div class="metric-label">${escapeHtml(card.label)}</div>
          <div class="metric-value">${escapeHtml(card.value)}</div>
          <div class="metric-delta">${escapeHtml(card.delta)}</div>
        </div>
      `
    )
    .join("");
}

function renderInsightCards(snapshot: DashboardSnapshot) {
  return snapshot.insights
    .map(
      (insight) => `
        <div class="insight-card">
          <div class="insight-title">${escapeHtml(insight.title)}</div>
          <div class="insight-meta">${escapeHtml(insight.category)} · ${escapeHtml(insight.severity)}</div>
          <div class="insight-summary">${escapeHtml(insight.summary)}</div>
          <div class="insight-impact">${escapeHtml(insight.impact)}</div>
        </div>
      `
    )
    .join("");
}

function renderIncidentRows(snapshot: DashboardSnapshot) {
  return snapshot.incidents
    .map(
      (incident) => `
        <tr>
          <td>${escapeHtml(incident.id)}</td>
          <td>${escapeHtml(incident.title)}</td>
          <td>${escapeHtml(incident.severity)}</td>
          <td>${escapeHtml(incident.asset)}</td>
          <td>${escapeHtml(String(incident.riskScore))}</td>
          <td>${escapeHtml(incident.owner)}</td>
        </tr>
      `
    )
    .join("");
}

function renderIdentityRows(snapshot: DashboardSnapshot) {
  return snapshot.identities
    .slice(0, 8)
    .map(
      (identity) => `
        <tr>
          <td>${escapeHtml(identity.user)}</td>
          <td>${escapeHtml(identity.role)}</td>
          <td>${escapeHtml(identity.department)}</td>
          <td>${escapeHtml(String(identity.riskScore))}</td>
          <td>${escapeHtml(identity.anomaly)}</td>
        </tr>
      `
    )
    .join("");
}

function renderVendorRows(snapshot: DashboardSnapshot) {
  return snapshot.intelligenceAgents.spendIntelligence.vendors
    .slice(0, 8)
    .map(
      (vendor) => `
        <tr>
          <td>${escapeHtml(vendor.vendor)}</td>
          <td>${escapeHtml(vendor.category)}</td>
          <td>${escapeHtml(formatCurrency(vendor.amount))}</td>
          <td>${escapeHtml(String(vendor.benchmarkDelta))}%</td>
          <td>${escapeHtml(vendor.recommendation)}</td>
        </tr>
      `
    )
    .join("");
}

function renderSlaRows(snapshot: DashboardSnapshot) {
  return snapshot.intelligenceAgents.slaMonitoring.records
    .slice(0, 8)
    .map(
      (record) => `
        <tr>
          <td>${escapeHtml(record.service)}</td>
          <td>${escapeHtml(record.owner)}</td>
          <td>${escapeHtml(String(record.timeToBreachHours))}h</td>
          <td>${escapeHtml(String(record.breachProbability))}%</td>
          <td>${escapeHtml(record.action)}</td>
        </tr>
      `
    )
    .join("");
}

function buildPrintableHtml(snapshot: DashboardSnapshot, sourceLabel: string) {
  const logoUrl = `${window.location.origin}/aegiphora-logo.png`;
  const highestIdentityRisk = snapshot.identities.length > 0 ? Math.max(...snapshot.identities.map((identity) => identity.riskScore)) : 0;
  const criticalCount = snapshot.alerts.filter((alert) => alert.severity === "critical").length;
  const highCount = snapshot.alerts.filter((alert) => alert.severity === "high").length;

  return `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Aegiphora Executive Report</title>
        <style>
          :root { color-scheme: dark; }
          * { box-sizing: border-box; }
          body {
            margin: 0;
            padding: 32px;
            font-family: "Segoe UI", Arial, sans-serif;
            background:
              radial-gradient(circle at top, rgba(79, 209, 224, 0.12), transparent 28%),
              #07111f;
            color: #e7f5ff;
          }
          .shell { max-width: 1280px; margin: 0 auto; }
          .hero, .panel, .metric-card, .summary-card, .insight-card {
            border: 1px solid rgba(79, 209, 224, 0.18);
            background: rgba(9, 18, 34, 0.88);
            border-radius: 24px;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.32);
          }
          .hero {
            display: grid;
            grid-template-columns: 112px minmax(0, 1fr);
            gap: 24px;
            padding: 28px;
          }
          .logo-wrap { display: flex; align-items: flex-start; justify-content: center; }
          .logo-chip {
            display: flex;
            width: 96px;
            height: 96px;
            align-items: center;
            justify-content: center;
            border-radius: 28px;
            border: 1px solid rgba(79, 209, 224, 0.32);
            background: linear-gradient(160deg, #0c2e57 0%, #0d1b35 48%, #08101f 100%);
            box-shadow: 0 0 28px rgba(79, 209, 224, 0.28);
          }
          .logo-chip img { width: 72px; height: 72px; object-fit: contain; }
          .eyebrow {
            font-size: 12px;
            text-transform: uppercase;
            letter-spacing: 0.34em;
            color: #4fd1e0;
          }
          h1 { margin: 10px 0 0; font-size: 42px; line-height: 1.1; }
          .subtitle { margin-top: 18px; max-width: 860px; font-size: 17px; line-height: 1.85; color: #cfe4ef; }
          .subtle { margin-top: 10px; color: #8fb2c2; font-size: 14px; }
          .source-pill {
            margin-top: 18px;
            display: inline-flex;
            align-items: center;
            gap: 8px;
            border-radius: 999px;
            border: 1px solid rgba(79, 209, 224, 0.24);
            background: rgba(79, 209, 224, 0.08);
            padding: 10px 16px;
            color: #d9fbff;
            font-size: 13px;
          }
          .section-title { margin: 30px 0 14px; font-size: 20px; font-weight: 700; }
          .metric-grid {
            display: grid;
            grid-template-columns: repeat(4, minmax(0, 1fr));
            gap: 16px;
            margin-top: 20px;
          }
          .metric-card, .summary-card, .insight-card { padding: 18px; }
          .metric-label, .summary-label {
            font-size: 12px;
            color: #9db9c9;
            text-transform: uppercase;
            letter-spacing: 0.18em;
          }
          .metric-value { font-size: 30px; font-weight: 700; margin-top: 10px; }
          .metric-delta, .insight-impact { margin-top: 8px; color: #4fd1e0; }
          .summary-grid, .insight-grid, .detail-grid {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 16px;
          }
          .summary-copy, .insight-summary { margin-top: 12px; color: #d3e7f1; line-height: 1.7; }
          .insight-title { font-size: 17px; font-weight: 700; }
          .insight-meta {
            margin-top: 8px;
            font-size: 12px;
            text-transform: uppercase;
            letter-spacing: 0.18em;
            color: #8fb2c2;
          }
          .panel { padding: 22px; }
          .detail-grid .panel { height: 100%; }
          .kpi-row {
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 12px;
          }
          .mini-kpi {
            border-radius: 18px;
            border: 1px solid rgba(255,255,255,0.06);
            background: rgba(255,255,255,0.03);
            padding: 16px;
          }
          .mini-kpi-label {
            color: #8fb2c2;
            font-size: 12px;
            text-transform: uppercase;
            letter-spacing: 0.18em;
          }
          .mini-kpi-value {
            margin-top: 10px;
            font-size: 28px;
            font-weight: 700;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 8px;
          }
          th, td {
            text-align: left;
            padding: 12px;
            border-bottom: 1px solid rgba(255, 255, 255, 0.08);
            vertical-align: top;
            line-height: 1.55;
          }
          th {
            color: #9db9c9;
            font-size: 12px;
            text-transform: uppercase;
            letter-spacing: 0.16em;
          }
          @media print {
            body { padding: 20px; background: #07111f; }
            .hero, .panel, .metric-card, .summary-card, .insight-card { box-shadow: none; }
          }
          @media (max-width: 960px) {
            body { padding: 18px; }
            .hero, .metric-grid, .summary-grid, .insight-grid, .detail-grid, .kpi-row {
              grid-template-columns: 1fr;
            }
            .logo-wrap { justify-content: flex-start; }
            h1 { font-size: 32px; }
          }
        </style>
      </head>
      <body>
        <div class="shell">
          <section class="hero">
            <div class="logo-wrap">
              <div class="logo-chip">
                <img src="${logoUrl}" alt="Aegiphora logo" />
              </div>
            </div>
            <div>
              <div class="eyebrow">Executive Brief</div>
              <h1>Aegiphora Strategic Situation Report</h1>
              <div class="subtitle">${escapeHtml(snapshot.executiveSummary)}</div>
              <div class="source-pill">${escapeHtml(sourceLabel)}</div>
              <div class="subtle">Generated ${escapeHtml(new Date().toLocaleString())}</div>
            </div>
          </section>

          <div class="section-title">Executive Metrics</div>
          <section class="metric-grid">${renderMetricCards(snapshot)}</section>

          <div class="section-title">Leadership Summary</div>
          <section class="summary-grid">
            <div class="summary-card">
              <div class="summary-label">Security Posture</div>
              <div class="summary-copy">${escapeHtml(
                snapshot.alerts.length > 0
                  ? `${snapshot.alerts.length} active alerts and ${snapshot.incidents.length} incidents are shaping the current risk narrative.`
                  : "No active high-confidence incidents are visible in the current report window."
              )}</div>
            </div>
            <div class="summary-card">
              <div class="summary-label">Business Impact</div>
              <div class="summary-copy">${escapeHtml(
                `Spend optimization potential is ${snapshot.intelligenceAgents.spendIntelligence.optimizationPotentialPercent}% while ${snapshot.intelligenceAgents.slaMonitoring.atRiskServices} services are currently at risk of breaching SLA.`
              )}</div>
            </div>
          </section>

          <div class="section-title">Operational KPIs</div>
          <section class="kpi-row">
            <div class="mini-kpi">
              <div class="mini-kpi-label">Critical Alerts</div>
              <div class="mini-kpi-value">${criticalCount}</div>
            </div>
            <div class="mini-kpi">
              <div class="mini-kpi-label">High Alerts</div>
              <div class="mini-kpi-value">${highCount}</div>
            </div>
            <div class="mini-kpi">
              <div class="mini-kpi-label">Highest Identity Risk</div>
              <div class="mini-kpi-value">${highestIdentityRisk}</div>
            </div>
          </section>

          <div class="section-title">Deep Insights</div>
          <section class="insight-grid">${renderInsightCards(snapshot)}</section>

          <div class="section-title">Priority Incidents</div>
          <section class="panel">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Severity</th>
                  <th>Asset</th>
                  <th>Risk</th>
                  <th>Owner</th>
                </tr>
              </thead>
              <tbody>${renderIncidentRows(snapshot)}</tbody>
            </table>
          </section>

          <div class="section-title">Identity & Business Intelligence</div>
          <section class="detail-grid">
            <div class="panel">
              <div class="summary-label">Identity Exposure</div>
              <table>
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Role</th>
                    <th>Department</th>
                    <th>Risk</th>
                    <th>Anomaly</th>
                  </tr>
                </thead>
                <tbody>${renderIdentityRows(snapshot)}</tbody>
              </table>
            </div>
            <div class="panel">
              <div class="summary-label">Spend Intelligence</div>
              <table>
                <thead>
                  <tr>
                    <th>Vendor</th>
                    <th>Category</th>
                    <th>Amount</th>
                    <th>Delta</th>
                    <th>Recommendation</th>
                  </tr>
                </thead>
                <tbody>${renderVendorRows(snapshot)}</tbody>
              </table>
            </div>
          </section>

          <div class="section-title">SLA Monitoring</div>
          <section class="panel">
            <table>
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Owner</th>
                  <th>Time To Breach</th>
                  <th>Breach Probability</th>
                  <th>Recommended Action</th>
                </tr>
              </thead>
              <tbody>${renderSlaRows(snapshot)}</tbody>
            </table>
          </section>
        </div>
        <script>
          window.addEventListener("load", function () {
            setTimeout(function () {
              window.print();
            }, 250);
          });
        </script>
      </body>
    </html>
  `;
}

function openGeneratedHtml(filename: string, html: string) {
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.target = "_blank";
  anchor.rel = "noopener noreferrer";
  anchor.download = filename;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export function downloadIncidentCsv(snapshot: DashboardSnapshot) {
  const header = ["id", "title", "severity", "status", "asset", "owner", "riskScore", "createdAt"];
  const rows = snapshot.incidents.map((incident) =>
    [incident.id, incident.title, incident.severity, incident.status, incident.asset, incident.owner, String(incident.riskScore), incident.createdAt]
      .map((value) => `"${String(value).replaceAll('"', '""')}"`)
      .join(",")
  );

  downloadFile("aegiphora-incidents.csv", [header.join(","), ...rows].join("\n"), "text/csv;charset=utf-8");
}

export function downloadExecutiveJson(snapshot: DashboardSnapshot) {
  const payload = {
    generatedAt: new Date().toISOString(),
    executiveSummary: snapshot.executiveSummary,
    metrics: snapshot.metricCards,
    alerts: snapshot.alerts,
    incidents: snapshot.incidents,
    identities: snapshot.identities,
    intelligenceAgents: snapshot.intelligenceAgents,
    insights: snapshot.insights
  };

  downloadFile("aegiphora-executive-brief.json", JSON.stringify(payload, null, 2), "application/json;charset=utf-8");
}

export function openPrintableReport(snapshot: DashboardSnapshot, sourceLabel = "Current Aegiphora snapshot") {
  openGeneratedHtml("aegiphora-executive-report.html", buildPrintableHtml(snapshot, sourceLabel));
}
