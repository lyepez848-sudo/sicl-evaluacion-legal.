(function () {
  /**
   * Configuración de Acceso Curador (edición).
   * Nota: En un sitio estático la clave vive en el cliente; para seguridad real en
   * producción con múltiples curadores, mueve esta validación a Supabase Auth o un backend.
   * Clave/PIN por defecto: "SICL-2026"
   */
  const CURATOR_CONFIG = {
    defaultPin: "SICL-2026",
    sessionKey: "sicl_curator_session_v1"
  };

  /**
   * Capa de persistencia desacoplada (LocalStorage + datos base precargados).
   * Para persistencia compartida entre todos los usuarios (por ejemplo Supabase o API REST),
   * reemplaza los métodos de `DataStore` por llamadas asíncronas (`fetch` / SDK)
   * conservando el mismo formato de `state` y `activityLog`.
   */
  const DataStore = {
    STORAGE_KEY: "sicl_5_instituciones_v2",
    ACTIVITY_KEY: "sicl_activity_log_v1",
    MAX_ACTIVITY: 50,

    loadState() {
      try {
        const raw = localStorage.getItem(this.STORAGE_KEY);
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
    },

    saveState(nextState) {
      try {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(nextState));
      } catch (_) {
        // Ignore storage quota issues
      }
    },

    resetState() {
      const fresh = deepClone(window.INITIAL_COMPLIANCE_DATA);
      this.saveState(fresh);
      return fresh;
    },

    loadActivityLog() {
      try {
        const raw = localStorage.getItem(this.ACTIVITY_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) return parsed;
        }
      } catch (_) {
        // Fallback to empty log
      }
      return [];
    },

    saveActivityLog(entries) {
      try {
        localStorage.setItem(this.ACTIVITY_KEY, JSON.stringify(entries.slice(0, this.MAX_ACTIVITY)));
      } catch (_) {
        // Ignore storage quota issues
      }
    }
  };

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

  let state = DataStore.loadState();
  let activityLog = DataStore.loadActivityLog();
  let isCurator = loadCuratorSession();
  let activeView = "dashboard";
  let activeInstitutionId = state.institutions[0]?.id || "";

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadCuratorSession() {
    try {
      return sessionStorage.getItem(CURATOR_CONFIG.sessionKey) === "1";
    } catch (_) {
      return false;
    }
  }

  function setCuratorSession(enabled) {
    isCurator = Boolean(enabled);
    try {
      if (isCurator) {
        sessionStorage.setItem(CURATOR_CONFIG.sessionKey, "1");
      } else {
        sessionStorage.removeItem(CURATOR_CONFIG.sessionKey);
      }
    } catch (_) {
      // Ignore sessionStorage restrictions
    }
  }

  function saveState() {
    DataStore.saveState(state);
  }

  function recordActivity(actionType, target, detail) {
    const entry = {
      id: `ACT-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actionType,
      target,
      detail
    };
    activityLog = [entry, ...activityLog].slice(0, DataStore.MAX_ACTIVITY);
    DataStore.saveActivityLog(activityLog);
  }

  function formatTimestamp(iso) {
    if (!iso) return "Fecha no registrada";
    try {
      return new Date(iso).toLocaleString("es-ES", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit"
      });
    } catch (_) {
      return String(iso);
    }
  }

  function safeText(val, fallback) {
    const text = String(val ?? "").trim();
    return text || fallback;
  }

  function getRemediationInfo(item) {
    const status = item?.status || "nocumple";
    const deadline = String(item?.deadline || "").trim();
    const today = new Date().toISOString().slice(0, 10);

    if (status === "cumple") {
      return { label: "Cumplido", badgeClass: "badge-ok" };
    }
    if (status === "noaplica") {
      return { label: "Excluido", badgeClass: "badge-neutral" };
    }
    if (deadline && deadline < today) {
      return { label: "Plazo vencido", badgeClass: "badge-bad" };
    }
    return status === "parcial"
      ? { label: "En remediación", badgeClass: "badge-warn" }
      : { label: "Requiere acción", badgeClass: "badge-bad" };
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

    renderActivityLog();
  }

  function renderActivityLog() {
    const container = document.getElementById("activity-log-list");
    if (!container) return;

    if (!activityLog.length) {
      container.innerHTML = `<div class="activity-empty">Sin modificaciones registradas en este navegador. Mostrando datos base precargados del ciclo ${esc(state.auditCycle)}.</div>`;
      return;
    }

    container.innerHTML = activityLog
      .slice(0, 10)
      .map((entry) => {
        const typeClass =
          entry.actionType === "Creación"
            ? "badge-ok"
            : entry.actionType === "Restauración"
            ? "badge-warn"
            : "badge-primary";
        return `
          <div class="activity-item">
            <div class="activity-main">
              <span class="badge ${typeClass}">${esc(entry.actionType)}</span>
              <strong>${esc(entry.target)}</strong>
              <span class="activity-detail">${esc(entry.detail)}</span>
            </div>
            <span class="activity-time">${esc(formatTimestamp(entry.timestamp))}</span>
          </div>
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
    const isAllMode = activeInstitutionId === "all";
    const selectedInst = !isAllMode
      ? state.institutions.find((i) => i.id === activeInstitutionId) || state.institutions[0]
      : null;

    if (!isAllMode && selectedInst) {
      activeInstitutionId = selectedInst.id;
    }

    const instFilter = document.getElementById("filter-institution");
    if (instFilter) {
      instFilter.innerHTML =
        `<option value="all">Todas (5 Instituciones)</option>` +
        state.institutions
          .map((i) => `<option value="${esc(i.id)}">${esc(i.code)} · ${esc(i.shortName)}</option>`)
          .join("");
      instFilter.value = activeInstitutionId || "all";
    }

    document.getElementById("institution-tabs").innerHTML =
      `<button class="inst-tab ${isAllMode ? "active" : ""}" data-select-inst="all">
        <span>Todas (5)</span>
        <span class="badge ${isAllMode ? "badge-neutral" : "badge-primary"}">${computeGlobalMetrics().avgScore}%</span>
      </button>` +
      state.institutions
        .map((item) => {
          const m = computeInstitutionMetrics(item);
          const isCurrent = !isAllMode && item.id === selectedInst?.id;
          return `
            <button class="inst-tab ${isCurrent ? "active" : ""}" data-select-inst="${esc(item.id)}">
              <span>${esc(item.code)} · ${esc(item.shortName)}</span>
              <span class="badge ${isCurrent ? "badge-neutral" : m.level.badge}">${m.score}%</span>
            </button>
          `;
        })
        .join("");

    if (isAllMode) {
      const gm = computeGlobalMetrics();
      const gLevel = getScoreLevel(gm.avgScore);
      document.getElementById("institution-hero").innerHTML = `
        <div>
          <div class="inst-code">VISTA CONSOLIDADA · 5 INSTITUCIONES</div>
          <h2 style="margin:4px 0 0;font-size:20px">Matriz Transversal de Obligaciones Legales</h2>
          <div class="inst-hero-meta">
            <span>📋 ${gm.totalObligations} obligaciones totales</span>
            <span>⚠️ ${gm.totalFindings} hallazgos (${gm.criticalPending} críticos)</span>
            <span>💰 Exposición activa: <strong>${formatUsd(gm.exposureAtRisk)}</strong></span>
          </div>
          <div class="inst-scope-line"><strong>Modo de visualización:</strong> Consulta combinada por institución, riesgo, estado y palabra clave.</div>
        </div>
        <div class="score-ring-box">
          ${renderScoreSvg(gm.avgScore, gLevel.color)}
          <div class="score-ring-text">
            <strong style="color:${gLevel.color}">${gm.avgScore}%</strong>
            <span>${gLevel.label}</span>
          </div>
        </div>
      `;
    } else if (selectedInst) {
      const m = computeInstitutionMetrics(selectedInst);
      document.getElementById("institution-hero").innerHTML = `
        <div>
          <div class="inst-code">${esc(selectedInst.code)} · ${esc(selectedInst.sector)}</div>
          <h2 style="margin:4px 0 0;font-size:20px">${esc(selectedInst.name)}</h2>
          <div class="inst-hero-meta">
            <span>👤 ${esc(safeText(selectedInst.officer, "Oficialía sin asignar"))}</span>
            <span>📋 ${m.total} obligaciones (100% ponderado)</span>
            <span>⚠️ ${m.criticalBreaches} brechas críticas</span>
            <span>💰 Exposición activa: <strong>${formatUsd(m.exposureAtRisk)}</strong></span>
          </div>
          ${selectedInst.regulator ? `<div class="inst-scope-line"><strong>Fiscalizadores:</strong> ${esc(selectedInst.regulator)}</div>` : ""}
          ${selectedInst.scopeSummary ? `<div class="inst-scope-line"><strong>Alcance operativo:</strong> ${esc(selectedInst.scopeSummary)}</div>` : ""}
          <div class="tag-list" style="margin-top:12px">
            ${selectedInst.frameworks.map((fw) => `<span class="tag">${esc(fw)}</span>`).join("")}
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
    }

    const query = (document.getElementById("search-obligations").value || "").trim().toLowerCase();
    const statusFilter = document.getElementById("filter-status").value;
    const riskFilter = document.getElementById("filter-risk").value;

    const targetInstitutions = isAllMode ? state.institutions : selectedInst ? [selectedInst] : [];
    const filtered = [];

    for (const inst of targetInstitutions) {
      for (const item of inst.obligations) {
        if (statusFilter !== "all" && item.status !== statusFilter) continue;
        if (riskFilter !== "all" && item.risk !== riskFilter) continue;
        if (query) {
          const haystack = `${inst.code} ${inst.shortName} ${item.id} ${item.norm || ""} ${item.title || ""} ${item.owner || ""} ${item.evidence || ""} ${item.verificationMethod || ""} ${item.action || ""}`.toLowerCase();
          if (!haystack.includes(query)) continue;
        }
        filtered.push({ inst, item });
      }
    }

    const tbody = document.getElementById("obligations-tbody");
    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;color:#64748b;padding:24px">No hay obligaciones que coincidan con los filtros aplicados.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered
      .map(({ inst, item }) => {
        const exposure = getItemExposureAtRisk(item);
        const totalExp = Number(item.penaltyExposure) || 0;
        const checklistDone = Array.isArray(item.checklist)
          ? item.checklist.filter((c) => c.done).length
          : 0;
        const checklistTotal = Array.isArray(item.checklist) ? item.checklist.length : 0;
        const statusMeta = STATUS_META[item.status] || STATUS_META.nocumple;
        const remInfo = getRemediationInfo(item);
        const ownerText = safeText(item.owner, "Área sin asignar");
        const evidenceText = safeText(item.evidence, "Pendiente de respaldo documental");
        const deadlineText = safeText(item.deadline, "Sin fecha límite");
        const actionSummary = safeText(item.action, "Sin plan de acción registrado");

        const statusCell = isCurator
          ? `<select class="status-select ${esc(item.status)}" data-status-inst="${esc(inst.id)}" data-status-item="${esc(item.id)}">
               <option value="cumple" ${item.status === "cumple" ? "selected" : ""}>Cumple</option>
               <option value="parcial" ${item.status === "parcial" ? "selected" : ""}>Cumple Parcial</option>
               <option value="nocumple" ${item.status === "nocumple" ? "selected" : ""}>No Cumple</option>
               <option value="noaplica" ${item.status === "noaplica" ? "selected" : ""}>No Aplica</option>
             </select>`
          : `<span class="badge ${statusMeta.badgeClass}">${esc(statusMeta.label)}</span>`;

        return `
          <tr>
            <td>
              <strong>${esc(item.id)}</strong>
              ${isAllMode ? `<div class="req-evidence">${esc(inst.code)} · ${esc(inst.shortName)}</div>` : ""}
            </td>
            <td>
              <div style="font-weight:600">${esc(safeText(item.norm, "Norma no especificada"))}</div>
              <div class="req-evidence"><strong>Responsable:</strong> ${esc(ownerText)}</div>
              <div class="req-evidence">Periodicidad: ${esc(safeText(item.periodicity, "Trimestral"))}</div>
            </td>
            <td>
              <div class="req-title">${esc(safeText(item.title, "Obligación sin título"))}</div>
              <div class="req-evidence"><strong>Evidencia:</strong> ${esc(evidenceText)}</div>
              ${item.verificationMethod ? `<div class="req-evidence"><strong>Verificación:</strong> ${esc(item.verificationMethod)}${checklistTotal ? ` · Checklist ${checklistDone}/${checklistTotal}` : ""}</div>` : ""}
            </td>
            <td style="font-variant-numeric:tabular-nums;font-weight:700">${Number(item.weight) || 0}%</td>
            <td>
              <div><span class="badge ${RISK_CLASS[item.risk] || "badge-neutral"}">${esc(safeText(item.risk, "Medio"))}</span></div>
              <div class="exposure-pill ${exposure === 0 ? "covered" : ""}" title="${esc(safeText(item.sanctionType, "Multa o sanción estimada"))}">
                ${exposure > 0 ? `Riesgo: ${formatUsd(exposure)}` : `Cubierto (${formatUsd(totalExp)})`}
              </div>
            </td>
            <td>
              <div style="white-space:nowrap;font-variant-numeric:tabular-nums;font-weight:600">${esc(deadlineText)}</div>
              <div style="margin-top:4px"><span class="badge ${remInfo.badgeClass}">${esc(remInfo.label)}</span></div>
              ${item.status === "nocumple" || item.status === "parcial" ? `<div class="req-evidence" title="${esc(actionSummary)}">${esc(actionSummary.slice(0, 68))}${actionSummary.length > 68 ? "…" : ""}</div>` : ""}
            </td>
            <td>${statusCell}</td>
            <td>
              <button class="btn btn-outline btn-sm" data-edit-inst="${esc(inst.id)}" data-edit-item="${esc(item.id)}">
                ${isCurator ? "Editar" : "Ver detalle"}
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
    const statusFilter = document.getElementById("findings-filter-status")?.value || "all";
    const query = (document.getElementById("findings-search")?.value || "").trim().toLowerCase();
    const rows = [];

    for (const inst of state.institutions) {
      if (prevInst !== "all" && inst.id !== prevInst) continue;
      for (const item of inst.obligations) {
        if (item.status !== "nocumple" && item.status !== "parcial") continue;
        if (statusFilter !== "all" && item.status !== statusFilter) continue;
        if (riskFilter !== "all" && item.risk !== riskFilter) continue;
        if (query) {
          const haystack = `${inst.code} ${inst.shortName} ${item.id} ${item.norm || ""} ${item.title || ""} ${item.owner || ""} ${item.evidence || ""} ${item.finding || ""} ${item.action || ""}`.toLowerCase();
          if (!haystack.includes(query)) continue;
        }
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
        const st = STATUS_META[item.status] || STATUS_META.nocumple;
        const remInfo = getRemediationInfo(item);
        return `
          <div class="finding-card ${item.status === "parcial" ? "parcial" : ""}">
            <div class="finding-head">
              <span class="badge badge-neutral">${esc(inst.code)} · ${esc(inst.shortName)}</span>
              <div style="display:flex;gap:6px;flex-wrap:wrap">
                <span class="badge ${RISK_CLASS[item.risk] || "badge-neutral"}">${esc(safeText(item.risk, "Medio"))}</span>
                <span class="badge ${st.badgeClass}">${st.label}</span>
                <span class="badge ${remInfo.badgeClass}">${esc(remInfo.label)}</span>
              </div>
            </div>
            <strong>${esc(item.id)} — ${esc(safeText(item.title, "Obligación sin título"))}</strong>
            <div style="font-size:12.5px;color:#475569"><strong>Norma:</strong> ${esc(safeText(item.norm, "No especificada"))} (${esc(safeText(item.periodicity, "Trimestral"))})</div>
            <div style="font-size:12.5px"><strong>Exposición Sancionatoria:</strong> <span style="color:#b91c1c;font-weight:700">${formatUsd(exposure)}</span> · ${esc(safeText(item.sanctionType, "Sanción regulatoria"))}</div>
            <div style="font-size:12.5px"><strong>Evidencia documental:</strong> ${esc(safeText(item.evidence, "Pendiente de respaldo documental"))}</div>
            <div style="font-size:12.5px"><strong>Hallazgo:</strong> ${esc(safeText(item.finding, "Sin hallazgo registrado"))}</div>
            <div style="font-size:12.5px"><strong>Plan de Remediación:</strong> ${esc(safeText(item.action, "Pendiente de definir"))}</div>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-top:4px;font-size:12px;color:#64748b">
              <span>📅 Límite: ${esc(safeText(item.deadline, "Sin fecha"))} · 👤 ${esc(safeText(item.owner, "Área sin asignar"))}</span>
              <button class="btn btn-outline btn-sm" data-edit-inst="${esc(inst.id)}" data-edit-item="${esc(item.id)}">
                ${isCurator ? "Actualizar" : "Ver trazabilidad"}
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

  function syncCuratorUI() {
    const modeBadge = document.getElementById("access-mode-badge");
    const curatorBtn = document.getElementById("btn-curator-access");

    if (modeBadge) {
      modeBadge.textContent = isCurator ? "Modo Curador" : "Modo Consulta";
      modeBadge.className = `mode-badge ${isCurator ? "mode-curator" : "mode-public"}`;
    }
    if (curatorBtn) {
      curatorBtn.innerHTML = isCurator ? "🔓 Salir Curador" : "🔒 Acceso Curador";
      curatorBtn.classList.toggle("btn-curator-active", isCurator);
    }

    document.querySelectorAll("[data-curator-only]").forEach((el) => {
      el.classList.toggle("hidden", !isCurator);
    });
  }

  function renderAll() {
    syncCuratorUI();
    renderSidebar();
    if (activeView === "dashboard") renderDashboard();
    if (activeView === "institution") renderInstitutionView();
    if (activeView === "findings") renderFindingsView();
    if (activeView === "report") renderReportView();
    if (activeView === "business") renderBusinessView();
  }

  function openCuratorModal() {
    const form = document.getElementById("form-curator");
    const err = document.getElementById("curator-error");
    const input = document.getElementById("curator-pin-input");
    if (form) form.reset();
    if (err) {
      err.textContent = "";
      err.classList.add("hidden");
    }
    document.getElementById("modal-curator").classList.remove("hidden");
    setTimeout(() => input?.focus(), 40);
  }

  function openDetailModal(instId, itemId) {
    const inst = state.institutions.find((i) => i.id === instId);
    const item = inst?.obligations.find((o) => o.id === itemId);
    if (!inst || !item) return;

    document.getElementById("detail-inst-id").value = inst.id;
    document.getElementById("detail-item-id").value = item.id;
    document.getElementById("modal-detail-code").textContent = `${inst.code} · ${item.id} · Peso ${Number(item.weight) || 0}% · Riesgo ${safeText(item.risk, "Medio")}`;
    document.getElementById("modal-detail-title").textContent = safeText(item.title, "Detalle de Obligación Legal");
    document.getElementById("detail-meta-box").innerHTML = `
      <div><strong>Institución:</strong> ${esc(inst.name)}</div>
      <div style="margin-top:4px"><strong>Norma / Artículo:</strong> ${esc(safeText(item.norm, "No especificada"))}</div>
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
                <input type="checkbox" data-checklist-idx="${idx}" ${chk.done ? "checked" : ""} ${isCurator ? "" : "disabled"} />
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

    const fieldIds = [
      "detail-status",
      "detail-owner",
      "detail-deadline",
      "detail-exposure",
      "detail-periodicity",
      "detail-evidence",
      "detail-finding",
      "detail-action"
    ];

    document.getElementById("detail-status").value = item.status || "nocumple";
    document.getElementById("detail-owner").value = item.owner || "";
    document.getElementById("detail-deadline").value = item.deadline || "";
    document.getElementById("detail-exposure").value = Number(item.penaltyExposure) || 0;
    document.getElementById("detail-periodicity").value = item.periodicity || "Trimestral";
    document.getElementById("detail-evidence").value = item.evidence || "";
    document.getElementById("detail-finding").value = item.finding || "";
    document.getElementById("detail-action").value = item.action || "";

    fieldIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.disabled = !isCurator;
    });

    const roBanner = document.getElementById("detail-readonly-banner");
    const saveBtn = document.getElementById("detail-save-btn");
    const cancelBtn = document.getElementById("detail-cancel-btn");
    if (roBanner) roBanner.classList.toggle("hidden", isCurator);
    if (saveBtn) saveBtn.classList.toggle("hidden", !isCurator);
    if (cancelBtn) cancelBtn.textContent = isCurator ? "Cancelar" : "Cerrar";

    document.getElementById("modal-detail").classList.remove("hidden");
  }

  function openNewModal() {
    if (!isCurator) {
      showToast("Modo consulta: activa Acceso Curador para agregar obligaciones");
      return;
    }
    const select = document.getElementById("new-inst-id");
    select.innerHTML = state.institutions
      .map((i) => `<option value="${esc(i.id)}">${esc(i.code)} · ${esc(i.name)}</option>`)
      .join("");
    if (activeInstitutionId && activeInstitutionId !== "all") {
      select.value = activeInstitutionId;
    }
    document.getElementById("modal-new").classList.remove("hidden");
  }

  function closeModal(id) {
    document.getElementById(id).classList.add("hidden");
  }

  function csvCell(value) {
    const text = String(value ?? "").replace(/\r?\n/g, " ");
    return `"${text.replace(/"/g, '""')}"`;
  }

  function exportJson() {
    const payload = {
      exportedAt: new Date().toISOString(),
      ...state,
      activityLog
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `evaluacion-cumplimiento-legal-${state.auditCycle}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Archivo JSON exportado");
  }

  function exportCsv() {
    const headers = [
      "Código Institución",
      "Institución",
      "Código Obligación",
      "Norma",
      "Obligación Legal",
      "Estado",
      "Estado Remediación",
      "Riesgo",
      "Peso (%)",
      "Exposición Máxima (USD)",
      "Exposición Activa (USD)",
      "Responsable / Área",
      "Fecha Límite",
      "Periodicidad",
      "Evidencia Documental",
      "Hallazgo",
      "Plan de Acción"
    ];

    const lines = [headers.map(csvCell).join(",")];
    for (const inst of state.institutions) {
      for (const item of inst.obligations) {
        const st = STATUS_META[item.status] || STATUS_META.nocumple;
        const rem = getRemediationInfo(item);
        const row = [
          inst.code,
          inst.name,
          item.id,
          safeText(item.norm, ""),
          safeText(item.title, ""),
          st.label,
          rem.label,
          safeText(item.risk, ""),
          Number(item.weight) || 0,
          Number(item.penaltyExposure) || 0,
          getItemExposureAtRisk(item),
          safeText(item.owner, "Área sin asignar"),
          safeText(item.deadline, "Sin fecha"),
          safeText(item.periodicity, "Trimestral"),
          safeText(item.evidence, "Sin evidencia"),
          safeText(item.finding, ""),
          safeText(item.action, "")
        ];
        lines.push(row.map(csvCell).join(","));
      }
    }

    const csvContent = "\uFEFF" + lines.join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `matriz-cumplimiento-sicl-${state.auditCycle}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Matriz CSV (compatible con Excel) exportada");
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
      if (!isCurator) {
        renderInstitutionView();
        showToast("Modo consulta: activa Acceso Curador para editar");
        return;
      }
      const inst = state.institutions.find((i) => i.id === statusSel.dataset.statusInst);
      const item = inst?.obligations.find((o) => o.id === statusSel.dataset.statusItem);
      if (item) {
        const prevLabel = (STATUS_META[item.status] || STATUS_META.nocumple).label;
        item.status = statusSel.value;
        const nextLabel = (STATUS_META[item.status] || STATUS_META.nocumple).label;
        saveState();
        recordActivity("Edición de estado", `${inst.code} · ${item.id}`, `${prevLabel} → ${nextLabel}`);
        renderAll();
        showToast(`${item.id} actualizado a "${nextLabel}"`);
      }
      return;
    }

    if (e.target.id === "filter-institution") {
      activeInstitutionId = e.target.value || "all";
      renderInstitutionView();
      return;
    }

    if (["filter-status", "filter-risk"].includes(e.target.id)) {
      renderInstitutionView();
    }
    if (["findings-filter-inst", "findings-filter-risk", "findings-filter-status"].includes(e.target.id)) {
      renderFindingsView();
    }
    if (["sim-deploy", "sim-insts", "sim-support"].includes(e.target.id)) {
      updateCostSimulator();
    }
  });

  document.getElementById("search-obligations").addEventListener("input", renderInstitutionView);
  document.getElementById("findings-search")?.addEventListener("input", renderFindingsView);
  document.getElementById("btn-new-criterion").addEventListener("click", openNewModal);
  document.getElementById("btn-print-report").addEventListener("click", () => window.print());
  document.getElementById("btn-export-json").addEventListener("click", exportJson);
  document.getElementById("btn-export-csv")?.addEventListener("click", exportCsv);
  document.getElementById("btn-report-csv")?.addEventListener("click", exportCsv);

  document.getElementById("btn-curator-access")?.addEventListener("click", () => {
    if (isCurator) {
      setCuratorSession(false);
      closeModal("modal-new");
      renderAll();
      showToast("Sesión de Curador cerrada (modo consulta activo)");
    } else {
      openCuratorModal();
    }
  });

  document.getElementById("form-curator")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("curator-pin-input");
    const err = document.getElementById("curator-error");
    const pin = (input?.value || "").trim();

    if (pin === CURATOR_CONFIG.defaultPin) {
      setCuratorSession(true);
      closeModal("modal-curator");
      renderAll();
      showToast("Modo Curador activado: edición habilitada");
    } else if (err) {
      err.textContent = "Clave/PIN incorrecto. Verifica e intenta nuevamente.";
      err.classList.remove("hidden");
      input?.select();
    }
  });

  document.getElementById("form-detail").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!isCurator) {
      showToast("Modo consulta: activa Acceso Curador para guardar cambios");
      return;
    }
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
    recordActivity(
      "Edición de ficha",
      `${inst.code} · ${item.id}`,
      `Estado: ${(STATUS_META[item.status] || STATUS_META.nocumple).label} · Resp.: ${safeText(item.owner, "Sin asignar")}`
    );
    closeModal("modal-detail");
    renderAll();
    showToast(`Evaluación guardada para ${item.id}`);
  });

  document.getElementById("form-new").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!isCurator) {
      showToast("Modo consulta: activa Acceso Curador para crear obligaciones");
      return;
    }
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
    recordActivity("Creación", `${inst.code} · ${newItem.id}`, `${newItem.norm} (${newItem.risk})`);
    e.target.reset();
    closeModal("modal-new");
    setView("institution", inst.id);
    showToast(`Obligación ${newItem.id} agregada a ${inst.shortName}`);
  });

  document.getElementById("btn-reset-data").addEventListener("click", () => {
    if (!isCurator) {
      showToast("Modo consulta: activa Acceso Curador para restaurar datos");
      return;
    }
    state = DataStore.resetState();
    recordActivity("Restauración", "Sistema completo", "Se restauraron los datos base de las 5 instituciones");
    renderAll();
    showToast("Datos base restaurados");
  });

  document.getElementById("btn-clear-activity")?.addEventListener("click", () => {
    if (!isCurator) return;
    activityLog = [];
    DataStore.saveActivityLog(activityLog);
    renderActivityLog();
    showToast("Bitácora de actividad limpiada");
  });

  renderAll();
})();
