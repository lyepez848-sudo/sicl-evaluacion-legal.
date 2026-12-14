(function () {
  const STORAGE_KEY = "sicl_5_instituciones_v2";

  const STATUS_META = {
    cumple: { label: "Cumple", factor: 1, badgeClass: "badge-ok" },
    parcial: { label: "Cumple Parcial", factor: 0.5, badgeClass: "badge-warn" },
    nocumple: { label: "No Cumple", factor: 0, badgeClass: "badge-bad" },
    noaplica: { label: "No Aplica", factor: null, badgeClass: "badge-neutral" }
  };

  const RISK_CLASS = {
    "Crítico": "badge-bad",
    "Alto": "badge-warn",
    "Medio": "badge-primary",
    "Bajo": "badge-neutral"
  };

  let state = loadState();
  let activeView = "dashboard";
  let activeInstitutionId = state.institutions[0]?.id || "";

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (
          parsed &&
          Array.isArray(parsed.institutions) &&
          parsed.institutions.length === 5 &&
          parsed.institutions.every((i) => i && Array.isArray(i.obligations))
        ) {
          return parsed;
        }
      }
    } catch (_) {
      // Fallback to initial dataset
    }
    return deepClone(window.INITIAL_COMPLIANCE_DATA);
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Ignore storage quota issues
    }
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatUsd(amount) {
    return "$" + Math.round(Number(amount) || 0).toLocaleString("en-US") + " USD";
  }

  function getItemExposureAtRisk(item) {
    const base = Number(item.penaltyExposure) || 0;
    if (item.status === "nocumple") return base;
    if (item.status === "parcial") return Math.round(base * 0.5);
    return 0;
  }

  function computeInstitutionMetrics(inst) {
    let earned = 0;
    let totalWeight = 0;
    const counts = { cumple: 0, parcial: 0, nocumple: 0, noaplica: 0 };
    let criticalBreaches = 0;
    let exposureAtRisk = 0;
    let totalMaxExposure = 0;

    for (const item of inst.obligations) {
      counts[item.status] = (counts[item.status] || 0) + 1;
      const meta = STATUS_META[item.status] || STATUS_META.nocumple;
      if (meta.factor !== null) {
        totalWeight += Number(item.weight) || 0;
        earned += (Number(item.weight) || 0) * meta.factor;
      }
      if ((item.status === "nocumple" || item.status === "parcial") && item.risk === "Crítico") {
        criticalBreaches += 1;
      }
      totalMaxExposure += Number(item.penaltyExposure) || 0;
      exposureAtRisk += getItemExposureAtRisk(item);
    }

    const score = totalWeight > 0 ? Math.round((earned / totalWeight) * 100) : 0;
    const level = getScoreLevel(score);
    return {
      score,
      level,
      counts,
      criticalBreaches,
      exposureAtRisk,
      totalMaxExposure,
      total: inst.obligations.length
    };
  }

  function getScoreLevel(score) {
    if (score >= 85) return { label: "Cumplimiento Óptimo", color: "#059669", badge: "badge-ok" };
    if (score >= 70) return { label: "Riesgo Moderado", color: "#d97706", badge: "badge-warn" };
    return { label: "Riesgo Crítico", color: "#dc2626", badge: "badge-bad" };
  }

  function computeGlobalMetrics() {
    let totalScore = 0;
    let totalObligations = 0;
    let totalFindings = 0;
    let criticalPending = 0;
    let exposureAtRisk = 0;
    let totalMaxExposure = 0;
    const statusTotals = { cumple: 0, parcial: 0, nocumple: 0, noaplica: 0 };
    const riskTotals = { "Crítico": 0, "Alto": 0, "Medio": 0, "Bajo": 0 };

    for (const inst of state.institutions) {
      const m = computeInstitutionMetrics(inst);
      totalScore += m.score;
      totalObligations += m.total;
      criticalPending += m.criticalBreaches;
      exposureAtRisk += m.exposureAtRisk;
      totalMaxExposure += m.totalMaxExposure;

      for (const item of inst.obligations) {
        statusTotals[item.status] = (statusTotals[item.status] || 0) + 1;
        riskTotals[item.risk] = (riskTotals[item.risk] || 0) + 1;
        if (item.status === "nocumple" || item.status === "parcial") {
          totalFindings += 1;
        }
      }
    }

    const avgScore = state.institutions.length
      ? Math.round(totalScore / state.institutions.length)
      : 0;

    return {
      avgScore,
      totalObligations,
      totalFindings,
      criticalPending,
      exposureAtRisk,
      totalMaxExposure,
      statusTotals,
      riskTotals
    };
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.add("hidden"), 2600);
  }

  function setView(viewName, instId) {
    activeView = viewName;
    if (instId) activeInstitutionId = instId;

    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === viewName);
    });
    document.querySelectorAll(".view").forEach((v) => {
      v.classList.toggle("active", v.id === `view-${viewName}`);
    });

    const titles = {
      dashboard: ["Panel Ejecutivo de Cumplimiento Legal", "Monitoreo normativo ponderado, exposición sancionatoria y gestión de riesgos en 5 instituciones"],
      institution: ["Evaluación Detallada por Institución", "Audita obligaciones específicas, listas de verificación, sanciones potenciales y planes correctivos"],
      findings: ["Hallazgos y Planes de Remediación", "Seguimiento transversal de brechas legales abiertas y exposición económica en las 5 instituciones"],
      report: ["Informe Consolidado de Auditoría Legal", "Dictamen ponderado, matriz de exposición económica y resumen para Comité de Auditoría"],
      business: ["Propuesta de Valor, Beneficiarios y Costos", "Para qué sirve, beneficiarios, beneficiario óptimo, costo de implementación, puesta en marcha y precio comercial"]
    };
    const [t, sub] = titles[viewName] || titles.dashboard;
    document.getElementById("page-title").textContent = t;
    document.getElementById("page-subtitle").textContent = sub;

    renderAll();
  }

  function renderSidebar() {
    const container = document.getElementById("sidebar-institutions");
    container.innerHTML = state.institutions
      .map((inst) => {
        const m = computeInstitutionMetrics(inst);
        return `
          <button class="sidebar-inst-btn" data-open-inst="${esc(inst.id)}">
            <span class="sidebar-inst-name">${esc(inst.code)} · ${esc(inst.shortName)}</span>
            <span class="sidebar-inst-score ${m.level.badge}">${m.score}%</span>
          </button>
        `;
      })
      .join("");

    const gm = computeGlobalMetrics();
    document.getElementById("nav-findings-count").textContent = gm.totalFindings;
  }

  function renderDashboard() {
    const gm = computeGlobalMetrics();
    const globalLevel = getScoreLevel(gm.avgScore);

    document.getElementById("dashboard-kpis").innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">Índice Global de Cumplimiento</div>
        <div class="kpi-value" style="color:${globalLevel.color}">${gm.avgScore}%</div>
        <div class="kpi-sub">Promedio de 5 instituciones · <span class="badge ${globalLevel.badge}">${globalLevel.label}</span></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Obligaciones Legales Evaluadas</div>
        <div class="kpi-value">${gm.totalObligations}</div>
        <div class="kpi-sub">${gm.statusTotals.cumple} cumplen · ${gm.statusTotals.parcial} parciales · ${gm.statusTotals.nocumple} incumplen</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Hallazgos y Brechas Críticas</div>
        <div class="kpi-value" style="color:#d97706">${gm.totalFindings}</div>
        <div class="kpi-sub">${gm.criticalPending} de riesgo crítico requieren acción prioritaria</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Exposición Sancionatoria Activa</div>
        <div class="kpi-value" style="color:#dc2626">${formatUsd(gm.exposureAtRisk).replace(" USD", "")}</div>
        <div class="kpi-sub">USD en riesgo potencial (sobre ${formatUsd(gm.totalMaxExposure)} cubiertos)</div>
      </div>
    `;

    document.getElementById("inst-comparison-bars").innerHTML = state.institutions
      .map((inst) => {
        const m = computeInstitutionMetrics(inst);
        return `
          <div class="comp-row" data-open-inst="${esc(inst.id)}">
            <div class="comp-top">
              <span class="comp-name">${esc(inst.code)} — ${esc(inst.shortName)}</span>
              <span class="comp-score" style="color:${m.level.color}">${m.score}% · Riesgo ${formatUsd(m.exposureAtRisk)}</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width:${m.score}%;background:${m.level.color}"></div>
            </div>
          </div>
        `;
      })
      .join("");

    const total = Math.max(gm.totalObligations, 1);
    const riskOrder = [
      { key: "Crítico", color: "#dc2626" },
      { key: "Alto", color: "#d97706" },
      { key: "Medio", color: "#2563eb" },
      { key: "Bajo", color: "#64748b" }
    ];

    document.getElementById("risk-distribution-panel").innerHTML = `
      <div class="status-summary-grid">
        <div class="mini-stat">
          <div class="mini-stat-num" style="color:#059669">${gm.statusTotals.cumple}</div>
          <div class="mini-stat-lbl">Cumple (100%)</div>
        </div>
        <div class="mini-stat">
          <div class="mini-stat-num" style="color:#d97706">${gm.statusTotals.parcial}</div>
          <div class="mini-stat-lbl">Cumple Parcial (50%)</div>
        </div>
        <div class="mini-stat">
          <div class="mini-stat-num" style="color:#dc2626">${gm.statusTotals.nocumple}</div>
          <div class="mini-stat-lbl">No Cumple (0%)</div>
        </div>
        <div class="mini-stat">
          <div class="mini-stat-num" style="color:#475569">${gm.statusTotals.noaplica}</div>
          <div class="mini-stat-lbl">No Aplica</div>
        </div>
      </div>
      <div class="risk-bars">
        ${riskOrder
          .map((r) => {
            const count = gm.riskTotals[r.key] || 0;
            const pct = Math.round((count / total) * 100);
            return `
              <div class="risk-bar-row">
                <strong>${r.key}</strong>
                <div class="progress-track">
                  <div class="progress-fill" style="width:${pct}%;background:${r.color}"></div>
                </div>
                <span style="text-align:right;font-variant-numeric:tabular-nums">${count} (${pct}%)</span>
              </div>
            `;
          })
          .join("")}
      </div>
    `;

    document.getElementById("dashboard-inst-cards").innerHTML = state.institutions
      .map((inst) => {
        const m = computeInstitutionMetrics(inst);
        return `
          <article class="inst-card">
            <div class="inst-card-head">
              <div>
                <div class="inst-code">${esc(inst.code)}</div>
                <h3>${esc(inst.name)}</h3>
              </div>
              <span class="badge ${m.level.badge}">${m.score}%</span>
            </div>
            <div class="inst-sector">${esc(inst.sector)}</div>
            <div class="inst-sector" style="font-size:12px">🏛️ ${esc(inst.scopeSummary || "")}</div>
            <div class="tag-list">
              ${inst.frameworks.slice(0, 2).map((fw) => `<span class="tag">${esc(fw)}</span>`).join("")}
            </div>
            <div class="inst-sector">
              <strong>${m.counts.cumple}/${m.total}</strong> cumplen ·
              <strong>${m.counts.parcial}</strong> parciales ·
              <strong>${m.counts.nocumple}</strong> incumplen
            </div>
            <div>
              <span class="exposure-pill ${m.exposureAtRisk === 0 ? "covered" : ""}">
                Exposición activa: ${formatUsd(m.exposureAtRisk)}
              </span>
            </div>
            <button class="btn btn-outline btn-sm" data-open-inst="${esc(inst.id)}">
              Auditar Obligaciones →
            </button>
          </article>
        `;
      })
      .join("");
  }

  function renderScoreSvg(score, color) {
    const radius = 28;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (score / 100) * circumference;
    return `
      <svg width="72" height="72" viewBox="0 0 72 72" aria-hidden="true">
        <circle cx="36" cy="36" r="${radius}" fill="none" stroke="#e2e8f0" stroke-width="7"></circle>
        <circle cx="36" cy="36" r="${radius}" fill="none" stroke="${color}" stroke-width="7"
          stroke-linecap="round" stroke-dasharray="${circumference}" stroke-dashoffset="${offset}"
          transform="rotate(-90 36 36)"></circle>
        <text x="36" y="40" text-anchor="middle" font-size="14" font-weight="800" fill="#0f172a">${score}%</text>
      </svg>
    `;
  }

  function renderInstitutionView() {
    const inst = state.institutions.find((i) => i.id === activeInstitutionId) || state.institutions[0];
    if (!inst) return;
    activeInstitutionId = inst.id;

    document.getElementById("institution-tabs").innerHTML = state.institutions
      .map((item) => {
        const m = computeInstitutionMetrics(item);
        return `
          <button class="inst-tab ${item.id === inst.id ? "active" : ""}" data-select-inst="${esc(item.id)}">
            <span>${esc(item.code)} · ${esc(item.shortName)}</span>
            <span class="badge ${item.id === inst.id ? "badge-neutral" : m.level.badge}">${m.score}%</span>
          </button>
        `;
      })
      .join("");

    const m = computeInstitutionMetrics(inst);
    document.getElementById("institution-hero").innerHTML = `
      <div>
        <div class="inst-code">${esc(inst.code)} · ${esc(inst.sector)}</div>
        <h2 style="margin:4px 0 0;font-size:20px">${esc(inst.name)}</h2>
        <div class="inst-hero-meta">
          <span>👤 ${esc(inst.officer)}</span>
          <span>📋 ${m.total} obligaciones (100% ponderado)</span>
          <span>⚠️ ${m.criticalBreaches} brechas críticas</span>
          <span>💰 Exposición activa: <strong>${formatUsd(m.exposureAtRisk)}</strong></span>
        </div>
        ${inst.regulator ? `<div class="inst-scope-line"><strong>Fiscalizadores:</strong> ${esc(inst.regulator)}</div>` : ""}
        ${inst.scopeSummary ? `<div class="inst-scope-line"><strong>Alcance operativo:</strong> ${esc(inst.scopeSummary)}</div>` : ""}
        <div class="tag-list" style="margin-top:12px">
          ${inst.frameworks.map((fw) => `<span class="tag">${esc(fw)}</span>`).join("")}
        </div>
      </div>
      <div class="score-ring-box">
        ${renderScoreSvg(m.score, m.level.color)}
        <div class="score-ring-text">
          <strong style="color:${m.level.color}">${m.score}%</strong>
          <span>${m.level.label}</span>
        </div>
      </div>
    `;

    const query = (document.getElementById("search-obligations").value || "").trim().toLowerCase();
    const statusFilter = document.getElementById("filter-status").value;
    const riskFilter = document.getElementById("filter-risk").value;

    const filtered = inst.obligations.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (riskFilter !== "all" && item.risk !== riskFilter) return false;
      if (query) {
        const haystack = `${item.id} ${item.norm} ${item.title} ${item.owner} ${item.evidence} ${item.verificationMethod || ""}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    const tbody = document.getElementById("obligations-tbody");
    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;color:#64748b;padding:24px">No hay obligaciones que coincidan con los filtros aplicados.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered
      .map((item) => {
        const exposure = getItemExposureAtRisk(item);
        const totalExp = Number(item.penaltyExposure) || 0;
        const checklistDone = Array.isArray(item.checklist)
          ? item.checklist.filter((c) => c.done).length
          : 0;
        const checklistTotal = Array.isArray(item.checklist) ? item.checklist.length : 0;

        return `
          <tr>
            <td><strong>${esc(item.id)}</strong></td>
            <td>
              <div style="font-weight:600">${esc(item.norm)}</div>
              <div class="req-evidence">Periodicidad: ${esc(item.periodicity || "Trimestral")} · ${esc(item.owner)}</div>
            </td>
            <td>
              <div class="req-title">${esc(item.title)}</div>
              <div class="req-evidence">Evidencia: ${esc(item.evidence)}</div>
              ${item.verificationMethod ? `<div class="req-evidence">Verificación: ${esc(item.verificationMethod)}${checklistTotal ? ` · Checklist ${checklistDone}/${checklistTotal}` : ""}</div>` : ""}
            </td>
            <td style="font-variant-numeric:tabular-nums;font-weight:700">${item.weight}%</td>
            <td>
              <div><span class="badge ${RISK_CLASS[item.risk] || "badge-neutral"}">${esc(item.risk)}</span></div>
              <div class="exposure-pill ${exposure === 0 ? "covered" : ""}" title="${esc(item.sanctionType || "Multa o sanción estimada")}">
                ${exposure > 0 ? `Riesgo: ${formatUsd(exposure)}` : `Cubierto (${formatUsd(totalExp)})`}
              </div>
            </td>
            <td style="white-space:nowrap;font-variant-numeric:tabular-nums">${esc(item.deadline)}</td>
            <td>
              <select class="status-select ${esc(item.status)}" data-status-inst="${esc(inst.id)}" data-status-item="${esc(item.id)}">
                <option value="cumple" ${item.status === "cumple" ? "selected" : ""}>Cumple</option>
                <option value="parcial" ${item.status === "parcial" ? "selected" : ""}>Cumple Parcial</option>
                <option value="nocumple" ${item.status === "nocumple" ? "selected" : ""}>No Cumple</option>
                <option value="noaplica" ${item.status === "noaplica" ? "selected" : ""}>No Aplica</option>
              </select>
            </td>
            <td>
              <button class="btn btn-outline btn-sm" data-edit-inst="${esc(inst.id)}" data-edit-item="${esc(item.id)}">
                Detalle
              </button>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  function renderFindingsView() {
    const instSelect = document.getElementById("findings-filter-inst");
    const prevInst = instSelect.value || "all";
    instSelect.innerHTML = `<option value="all">Las 5 instituciones</option>` +
      state.institutions.map((i) => `<option value="${esc(i.id)}">${esc(i.code)} · ${esc(i.shortName)}</option>`).join("");
    instSelect.value = prevInst;

    const riskFilter = document.getElementById("findings-filter-risk").value;
    const rows = [];

    for (const inst of state.institutions) {
      if (prevInst !== "all" && inst.id !== prevInst) continue;
      for (const item of inst.obligations) {
        if (item.status !== "nocumple" && item.status !== "parcial") continue;
        if (riskFilter !== "all" && item.risk !== riskFilter) continue;
        rows.push({ inst, item, exposure: getItemExposureAtRisk(item) });
      }
    }

    rows.sort((a, b) => b.exposure - a.exposure);

    const container = document.getElementById("findings-list");
    if (!rows.length) {
      container.innerHTML = `<p style="color:#64748b">No se registran hallazgos pendientes para los filtros seleccionados.</p>`;
      return;
    }

    container.innerHTML = rows
      .map(({ inst, item, exposure }) => {
        const st = STATUS_META[item.status];
        return `
          <div class="finding-card ${item.status === "parcial" ? "parcial" : ""}">
            <div class="finding-head">
              <span class="badge badge-neutral">${esc(inst.code)} · ${esc(inst.shortName)}</span>
              <div style="display:flex;gap:6px;flex-wrap:wrap">
                <span class="badge ${RISK_CLASS[item.risk] || "badge-neutral"}">${esc(item.risk)}</span>
                <span class="badge ${st.badgeClass}">${st.label}</span>
              </div>
            </div>
            <strong>${esc(item.id)} — ${esc(item.title)}</strong>
            <div style="font-size:12.5px;color:#475569"><strong>Norma:</strong> ${esc(item.norm)} (${esc(item.periodicity || "Trimestral")})</div>
            <div style="font-size:12.5px"><strong>Exposición Sancionatoria:</strong> <span style="color:#b91c1c;font-weight:700">${formatUsd(exposure)}</span> · ${esc(item.sanctionType || "Sanción regulatoria")}</div>
            <div style="font-size:12.5px"><strong>Hallazgo:</strong> ${esc(item.finding || "Sin hallazgo registrado")}</div>
            <div style="font-size:12.5px"><strong>Plan de Acción:</strong> ${esc(item.action || "Pendiente de definir")}</div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:4px;font-size:12px;color:#64748b">
              <span>📅 Límite: ${esc(item.deadline)} · ${esc(item.owner)}</span>
              <button class="btn btn-outline btn-sm" data-edit-inst="${esc(inst.id)}" data-edit-item="${esc(item.id)}">
                Actualizar
              </button>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderReportView() {
    const gm = computeGlobalMetrics();
    const today = new Date().toISOString().slice(0, 10);

    document.getElementById("report-content").innerHTML = `
      <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;padding:14px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px">
        <div><strong>Ciclo Evaluado:</strong> ${esc(state.auditCycle)}</div>
        <div><strong>Fecha de Emisión:</strong> ${today}</div>
        <div><strong>Índice Global Promedio:</strong> ${gm.avgScore}%</div>
        <div><strong>Hallazgos Abiertos:</strong> ${gm.totalFindings} (${gm.criticalPending} críticos)</div>
        <div><strong>Exposición Económica Activa:</strong> <span style="color:#dc2626;font-weight:700">${formatUsd(gm.exposureAtRisk)}</span></div>
      </div>

      <div class="table-wrap">
      <table class="report-table">
        <thead>
          <tr>
            <th>Código</th>
            <th>Institución</th>
            <th>Oficial de Cumplimiento</th>
            <th>Cumplen</th>
            <th>Parciales</th>
            <th>Incumplen</th>
            <th>Exposición en Riesgo</th>
            <th>Puntaje</th>
            <th>Dictamen</th>
          </tr>
        </thead>
        <tbody>
          ${state.institutions
            .map((inst) => {
              const m = computeInstitutionMetrics(inst);
              return `
                <tr>
                  <td><strong>${esc(inst.code)}</strong></td>
                  <td>${esc(inst.name)}</td>
                  <td>${esc(inst.officer)}</td>
                  <td>${m.counts.cumple}</td>
                  <td>${m.counts.parcial}</td>
                  <td>${m.counts.nocumple}</td>
                  <td style="font-variant-numeric:tabular-nums;font-weight:700;color:${m.exposureAtRisk > 0 ? "#b91c1c" : "#059669"}">${formatUsd(m.exposureAtRisk)}</td>
                  <td><strong>${m.score}%</strong></td>
                  <td><span class="badge ${m.level.badge}">${m.level.label}</span></td>
                </tr>
              `;
            })
            .join("")}
          <tr>
            <td colspan="6"><strong>TOTAL CONSOLIDADO (5 INSTITUCIONES · ${gm.totalObligations} OBLIGACIONES)</strong></td>
            <td style="font-variant-numeric:tabular-nums;font-weight:800;color:#b91c1c">${formatUsd(gm.exposureAtRisk)}</td>
            <td><strong>${gm.avgScore}%</strong></td>
            <td><span class="badge ${getScoreLevel(gm.avgScore).badge}">${getScoreLevel(gm.avgScore).label}</span></td>
          </tr>
        </tbody>
      </table>
      </div>
    `;
  }

  function updateCostSimulator() {
    const deployEl = document.getElementById("sim-deploy");
    const instsEl = document.getElementById("sim-insts");
    const supportEl = document.getElementById("sim-support");
    const outEl = document.getElementById("sim-output");
    if (!deployEl || !instsEl || !supportEl || !outEl) return;

    const deploy = deployEl.value;
    const instCount = Math.max(1, Number(instsEl.value) || 5);
    const support = supportEl.value;

    const baseSetup = deploy === "local" ? 3400 : deploy === "cloud" ? 6600 : 11800;
    const extraInstCost = Math.max(0, instCount - 5) * 550;
    const implCost = baseSetup + extraInstCost;

    const infraMonthly = deploy === "local" ? 0 : deploy === "cloud" ? 170 : 330;
    const supportMonthly = support === "basic" ? 250 : support === "normative" ? 350 : 650;
    const monthlyOpex = infraMonthly + supportMonthly + Math.max(0, instCount - 5) * 40;

    const goLiveTotal = implCost + monthlyOpex;
    const yearOneTotal = implCost + monthlyOpex * 12;
    const suggestedClientSetup = Math.round((implCost * 1.2) / 100) * 100;
    const suggestedClientMonthly = Math.round((monthlyOpex * 1.15) / 10) * 10;

    outEl.innerHTML = `
      <div class="sim-box">
        <div class="sim-lbl">Costo de Implementación (CAPEX Único)</div>
        <div class="sim-val">${formatUsd(implCost)}</div>
        <div class="price-sub">Parametrización legal y despliegue (${instCount} entidades)</div>
      </div>
      <div class="sim-box">
        <div class="sim-lbl">Puesta en Funcionamiento (Arranque + Mes 1)</div>
        <div class="sim-val">${formatUsd(goLiveTotal)}</div>
        <div class="price-sub">Operación recurrente: ${formatUsd(monthlyOpex)}/mes</div>
      </div>
      <div class="sim-box">
        <div class="sim-lbl">Costo Operativo Año 1 (CAPEX + 12 Meses)</div>
        <div class="sim-val">${formatUsd(yearOneTotal)}</div>
        <div class="price-sub">Incluye hosting/infraestructura, soporte y backups</div>
      </div>
      <div class="sim-box accent">
        <div class="sim-lbl">¿Cuánto Cobrar al Cliente? (Sugerido)</div>
        <div class="sim-val" style="color:var(--primary)">${formatUsd(suggestedClientSetup)}</div>
        <div class="price-sub">+ ${formatUsd(suggestedClientMonthly)}/mes por licencia, soporte y normas</div>
      </div>
    `;
  }

  function renderBusinessView() {
    const bc = window.SICL_BUSINESS_CASE;
    if (!bc) return;

    const gm = computeGlobalMetrics();
    const totalImpl = bc.implementationCosts.reduce((sum, r) => sum + r.cost, 0);
    const roiRatio = totalImpl > 0 ? Math.round(gm.exposureAtRisk / totalImpl) : 0;

    document.getElementById("business-content").innerHTML = `
      <div class="biz-kpi-strip">
        <div class="kpi-card">
          <div class="kpi-label">Exposición Legal Detectada Hoy</div>
          <div class="kpi-value" style="color:#dc2626">${formatUsd(gm.exposureAtRisk)}</div>
          <div class="kpi-sub">Riesgo sancionatorio activo en las 5 instituciones</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Costo Implementación (5 Entidades)</div>
          <div class="kpi-value">${formatUsd(totalImpl)}</div>
          <div class="kpi-sub">Entrega llave en mano (169 h totales)</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Puesta en Marcha Cloud (Año 1)</div>
          <div class="kpi-value">$12,840 USD</div>
          <div class="kpi-sub">$6,600 arranque + $520/mes operación</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Precio Comercial Recomendado</div>
          <div class="kpi-value" style="color:var(--primary)">$7,900 USD</div>
          <div class="kpi-sub">+ $590/mes soporte y actualización legal</div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <h2>1. ¿Para qué sirve este sistema?</h2>
            <p class="card-desc">${esc(bc.purpose.summary)}</p>
          </div>
        </div>
        <div class="biz-grid">
          ${bc.purpose.pillars
            .map((p) => `
              <div class="biz-item">
                <h3>${esc(p.title)}</h3>
                <p>${esc(p.desc)}</p>
              </div>
            `)
            .join("")}
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <h2>2. ¿Quiénes son los beneficiarios?</h2>
            <p class="card-desc">Beneficiarios directos, indirectos y desglose específico por cada una de las 5 instituciones</p>
          </div>
        </div>
        <div class="biz-grid">
          ${bc.beneficiaries.direct
            .map((b) => `
              <div class="biz-item">
                <span class="badge badge-primary" style="margin-bottom:6px">Beneficiario Directo</span>
                <h3>${esc(b.role)}</h3>
                <p>${esc(b.impact)}</p>
              </div>
            `)
            .join("")}
          ${bc.beneficiaries.indirect
            .map((b) => `
              <div class="biz-item">
                <span class="badge badge-ok" style="margin-bottom:6px">Beneficiario Indirecto</span>
                <h3>${esc(b.role)}</h3>
                <p>${esc(b.impact)}</p>
              </div>
            `)
            .join("")}
        </div>
        <div class="table-wrap" style="margin-top:14px">
          <table class="report-table">
            <thead>
              <tr>
                <th>Código</th>
                <th>Institución</th>
                <th>Beneficiarios Específicos</th>
                <th>Impacto Concreto del Sistema</th>
              </tr>
            </thead>
            <tbody>
              ${bc.beneficiaries.perInstitution
                .map((row) => `
                  <tr>
                    <td><strong>${esc(row.code)}</strong></td>
                    <td>${esc(row.name)}</td>
                    <td>${esc(row.beneficiary)}</td>
                    <td>${esc(row.impact)}</td>
                  </tr>
                `)
                .join("")}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <h2>3. ¿Quién es el beneficiario óptimo?</h2>
            <p class="card-desc">El perfil institucional que captura mayor retorno legal, operativo y financiero</p>
          </div>
        </div>
        <div class="biz-highlight">
          <span class="badge badge-primary">Beneficiario Óptimo · Relación Exposición / Costo = ${roiRatio}x</span>
          <h3>${esc(bc.optimalBeneficiary.profile)}</h3>
          <p style="margin:0;font-size:13px;color:#334155">${esc(bc.optimalBeneficiary.examples)}</p>
          <ul class="biz-list">
            ${bc.optimalBeneficiary.whyOptimal.map((w) => `<li>${esc(w)}</li>`).join("")}
          </ul>
          <div style="margin-top:12px;font-size:13px;font-weight:700;color:#059669">
            ⚡ ${esc(bc.optimalBeneficiary.roiEstimate)}
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <h2>4. Costo de implementación del sistema (CAPEX · 5 Instituciones)</h2>
            <p class="card-desc">Desglose de desarrollo, parametrización normativa, seguridad y capacitación</p>
          </div>
          <span class="badge badge-primary">Total base: ${formatUsd(totalImpl)}</span>
        </div>
        <div class="table-wrap">
          <table class="report-table">
            <thead>
              <tr>
                <th>Componente de Implementación</th>
                <th>Entregable Específico</th>
                <th>Esfuerzo / Rol</th>
                <th>Costo Estimado</th>
              </tr>
            </thead>
            <tbody>
              ${bc.implementationCosts
                .map((row) => `
                  <tr>
                    <td><strong>${esc(row.item)}</strong></td>
                    <td>${esc(row.deliverable)}</td>
                    <td>${esc(row.effort)}</td>
                    <td style="font-variant-numeric:tabular-nums;font-weight:700">${formatUsd(row.cost)}</td>
                  </tr>
                `)
                .join("")}
              <tr>
                <td colspan="3"><strong>TOTAL COSTO DE IMPLEMENTACIÓN (5 INSTITUCIONES · 40 OBLIGACIONES)</strong></td>
                <td style="font-variant-numeric:tabular-nums;font-weight:800;color:var(--primary)">${formatUsd(totalImpl)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <h2>5. ¿Cuánto va a costar poner en funcionamiento? (Simulador + Escenarios)</h2>
            <p class="card-desc">Calcula arranque inicial, gasto mensual operativo (OPEX) y costo total del primer año</p>
          </div>
        </div>
        <div class="sim-grid">
          <label class="field">
            <span>Modalidad de Despliegue</span>
            <select id="sim-deploy" class="select">
              <option value="local">Local / Intranet Institucional (On-Premise)</option>
              <option value="cloud" selected>Cloud Institucional Dedicada (Producción)</option>
              <option value="enterprise">Corporativo / Gobierno con SSO e Integraciones</option>
            </select>
          </label>
          <label class="field">
            <span>Número de Instituciones</span>
            <select id="sim-insts" class="select">
              <option value="5" selected>5 Instituciones (Base actual)</option>
              <option value="8">8 Instituciones</option>
              <option value="12">12 Instituciones</option>
              <option value="15">15 Instituciones</option>
            </select>
          </label>
          <label class="field">
            <span>Plan de Soporte y Actualización Legal</span>
            <select id="sim-support" class="select">
              <option value="basic">Soporte Técnico Básico ($250/mes)</option>
              <option value="normative" selected>Soporte + Actualización Normativa ($350/mes)</option>
              <option value="dedicated">Mesa Dedicada + Consultoría Legal ($650/mes)</option>
            </select>
          </label>
        </div>
        <div id="sim-output" class="sim-results"></div>

        <div class="biz-grid" style="margin-top:16px">
          ${bc.operationalScenarios
            .map((sc) => `
              <div class="biz-item">
                <h3>${esc(sc.name)}</h3>
                <p style="margin-bottom:6px">${esc(sc.breakdown)}</p>
                <p style="margin-bottom:8px;font-size:12px"><strong>Ideal para:</strong> ${esc(sc.idealFor)}</p>
                <div style="font-size:13px;font-weight:700;color:var(--text)">
                  Arranque: ${formatUsd(sc.startupCost)} · Operación: ${formatUsd(sc.monthlyCost)}/mes · Año 1: ${formatUsd(sc.annualCost)}
                </div>
              </div>
            `)
            .join("")}
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <h2>6. ¿Cuánto cobrarías por el sistema? (Propuesta Comercial)</h2>
            <p class="card-desc">Tarifas recomendadas al cliente según modalidad de entrega, riesgo cubierto y escalabilidad</p>
          </div>
        </div>
        <div class="pricing-grid">
          ${bc.pricingTiers
            .map((tier) => `
              <div class="price-card ${tier.recommended ? "recommended" : ""}">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
                  <strong style="font-size:15px">${esc(tier.name)}</strong>
                  <span class="badge ${tier.recommended ? "badge-primary" : "badge-neutral"}">${esc(tier.badge)}</span>
                </div>
                <div class="price-amount">${formatUsd(tier.setupPrice)}</div>
                <div class="price-sub">Implementación inicial + ${formatUsd(tier.monthlyPrice)}/mes (o ${formatUsd(tier.annualRenewal)}/año)</div>
                <div style="font-size:12px;color:#059669;font-weight:600">${esc(tier.marginNote)}</div>
                <ul class="biz-list">
                  ${tier.features.map((f) => `<li>${esc(f)}</li>`).join("")}
                </ul>
              </div>
            `)
            .join("")}
        </div>
      </div>
    `;

    updateCostSimulator();
  }

  function renderAll() {
    renderSidebar();
    if (activeView === "dashboard") renderDashboard();
    if (activeView === "institution") renderInstitutionView();
    if (activeView === "findings") renderFindingsView();
    if (activeView === "report") renderReportView();
    if (activeView === "business") renderBusinessView();
  }

  function openDetailModal(instId, itemId) {
    const inst = state.institutions.find((i) => i.id === instId);
    const item = inst?.obligations.find((o) => o.id === itemId);
    if (!inst || !item) return;

    document.getElementById("detail-inst-id").value = inst.id;
    document.getElementById("detail-item-id").value = item.id;
    document.getElementById("modal-detail-code").textContent = `${inst.code} · ${item.id} · Peso ${item.weight}% · Riesgo ${item.risk}`;
    document.getElementById("modal-detail-title").textContent = item.title;
    document.getElementById("detail-meta-box").innerHTML = `
      <div><strong>Institución:</strong> ${esc(inst.name)}</div>
      <div style="margin-top:4px"><strong>Norma / Artículo:</strong> ${esc(item.norm)}</div>
      ${item.verificationMethod ? `<div style="margin-top:4px"><strong>Método de Verificación:</strong> ${esc(item.verificationMethod)}</div>` : ""}
      ${item.sanctionType ? `<div style="margin-top:4px"><strong>Sanción / Riesgo Legal:</strong> ${esc(item.sanctionType)}</div>` : ""}
    `;

    const checklistBox = document.getElementById("detail-checklist-box");
    const checklist = Array.isArray(item.checklist) ? item.checklist : [];
    if (checklist.length) {
      const doneCount = checklist.filter((c) => c.done).length;
      checklistBox.style.display = "flex";
      checklistBox.innerHTML = `
        <div class="checklist-title">
          <span>Lista de Verificación Normativa</span>
          <span class="badge badge-neutral">${doneCount}/${checklist.length} cumplidos</span>
        </div>
        ${checklist
          .map(
            (chk, idx) => `
              <label class="checklist-item">
                <input type="checkbox" data-checklist-idx="${idx}" ${chk.done ? "checked" : ""} />
                <span>${esc(chk.text)}</span>
              </label>
            `
          )
          .join("")}
      `;
    } else {
      checklistBox.style.display = "none";
      checklistBox.innerHTML = "";
    }

    document.getElementById("detail-status").value = item.status;
    document.getElementById("detail-owner").value = item.owner;
    document.getElementById("detail-deadline").value = item.deadline;
    document.getElementById("detail-exposure").value = Number(item.penaltyExposure) || 0;
    document.getElementById("detail-periodicity").value = item.periodicity || "Trimestral";
    document.getElementById("detail-evidence").value = item.evidence;
    document.getElementById("detail-finding").value = item.finding || "";
    document.getElementById("detail-action").value = item.action || "";

    document.getElementById("modal-detail").classList.remove("hidden");
  }

  function openNewModal() {
    const select = document.getElementById("new-inst-id");
    select.innerHTML = state.institutions
      .map((i) => `<option value="${esc(i.id)}">${esc(i.code)} · ${esc(i.name)}</option>`)
      .join("");
    if (activeInstitutionId) select.value = activeInstitutionId;
    document.getElementById("modal-new").classList.remove("hidden");
  }

  function closeModal(id) {
    document.getElementById(id).classList.add("hidden");
  }

  // Event delegation
  document.addEventListener("click", (e) => {
    const navBtn = e.target.closest(".nav-btn");
    if (navBtn) {
      setView(navBtn.dataset.view);
      return;
    }

    const openInst = e.target.closest("[data-open-inst]");
    if (openInst) {
      setView("institution", openInst.dataset.openInst);
      return;
    }

    const selectInst = e.target.closest("[data-select-inst]");
    if (selectInst) {
      activeInstitutionId = selectInst.dataset.selectInst;
      renderInstitutionView();
      return;
    }

    const editBtn = e.target.closest("[data-edit-item]");
    if (editBtn) {
      openDetailModal(editBtn.dataset.editInst, editBtn.dataset.editItem);
      return;
    }

    const closeBtn = e.target.closest("[data-close-modal]");
    if (closeBtn) {
      closeModal(closeBtn.dataset.closeModal);
      return;
    }
  });

  document.addEventListener("change", (e) => {
    const statusSel = e.target.closest("[data-status-item]");
    if (statusSel) {
      const inst = state.institutions.find((i) => i.id === statusSel.dataset.statusInst);
      const item = inst?.obligations.find((o) => o.id === statusSel.dataset.statusItem);
      if (item) {
        item.status = statusSel.value;
        saveState();
        renderAll();
        showToast(`${item.id} actualizado a "${STATUS_META[item.status].label}"`);
      }
      return;
    }

    if (["filter-status", "filter-risk"].includes(e.target.id)) {
      renderInstitutionView();
    }
    if (["findings-filter-inst", "findings-filter-risk"].includes(e.target.id)) {
      renderFindingsView();
    }
    if (["sim-deploy", "sim-insts", "sim-support"].includes(e.target.id)) {
      updateCostSimulator();
    }
  });

  document.getElementById("search-obligations").addEventListener("input", renderInstitutionView);
  document.getElementById("btn-new-criterion").addEventListener("click", openNewModal);
  document.getElementById("btn-print-report").addEventListener("click", () => window.print());

  document.getElementById("form-detail").addEventListener("submit", (e) => {
    e.preventDefault();
    const instId = document.getElementById("detail-inst-id").value;
    const itemId = document.getElementById("detail-item-id").value;
    const inst = state.institutions.find((i) => i.id === instId);
    const item = inst?.obligations.find((o) => o.id === itemId);
    if (!item) return;

    item.status = document.getElementById("detail-status").value;
    item.owner = document.getElementById("detail-owner").value.trim();
    item.deadline = document.getElementById("detail-deadline").value;
    item.penaltyExposure = Number(document.getElementById("detail-exposure").value) || 0;
    item.periodicity = document.getElementById("detail-periodicity").value.trim();
    item.evidence = document.getElementById("detail-evidence").value.trim();
    item.finding = document.getElementById("detail-finding").value.trim();
    item.action = document.getElementById("detail-action").value.trim();

    if (Array.isArray(item.checklist)) {
      document.querySelectorAll("#detail-checklist-box [data-checklist-idx]").forEach((cb) => {
        const idx = Number(cb.dataset.checklistIdx);
        if (item.checklist[idx]) item.checklist[idx].done = cb.checked;
      });
    }

    saveState();
    closeModal("modal-detail");
    renderAll();
    showToast(`Evaluación guardada para ${item.id}`);
  });

  document.getElementById("form-new").addEventListener("submit", (e) => {
    e.preventDefault();
    const instId = document.getElementById("new-inst-id").value;
    const inst = state.institutions.find((i) => i.id === instId);
    if (!inst) return;

    const prefix = inst.obligations[0]?.id.split("-")[0] || "OBL";
    const nextNum = String(inst.obligations.length + 1).padStart(2, "0");

    const newItem = {
      id: `${prefix}-${nextNum}`,
      norm: document.getElementById("new-norm").value.trim(),
      title: document.getElementById("new-title").value.trim(),
      evidence: document.getElementById("new-evidence").value.trim(),
      weight: Number(document.getElementById("new-weight").value) || 10,
      risk: document.getElementById("new-risk").value,
      periodicity: document.getElementById("new-periodicity").value,
      verificationMethod: "Revisión documental y validación de evidencia por Oficialía",
      penaltyExposure: Number(document.getElementById("new-exposure").value) || 0,
      sanctionType: "Sanción administrativa / observación de control",
      deadline: document.getElementById("new-deadline").value,
      owner: document.getElementById("new-owner").value.trim(),
      status: "parcial",
      finding: "Pendiente de verificación inicial de auditoría.",
      action: "Recabar evidencia documental y validar cumplimiento.",
      checklist: [
        { text: "Evidencia documental cargada y validada", done: false }
      ]
    };

    inst.obligations.push(newItem);
    saveState();
    e.target.reset();
    closeModal("modal-new");
    setView("institution", inst.id);
    showToast(`Obligación ${newItem.id} agregada a ${inst.shortName}`);
  });

  document.getElementById("btn-export-json").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `evaluacion-cumplimiento-legal-${state.auditCycle}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Archivo JSON exportado");
  });

  document.getElementById("btn-reset-data").addEventListener("click", () => {
    state = deepClone(window.INITIAL_COMPLIANCE_DATA);
    saveState();
    renderAll();
    showToast("Datos base restaurados");
  });

  renderAll();
})();
