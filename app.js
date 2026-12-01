document.addEventListener("DOMContentLoaded", () => {
  // 1. Data Dasar Mesin (sesuai tabel Data & Parameters)
  const machines = [
    { id: "M-01", name: "Material dryer", runKw: 8.0, idleKw: 1.2, status: "active" },
    { id: "M-02", name: "Injection A", runKw: 15.0, idleKw: 2.0, status: "active" },
    { id: "M-03", name: "Injection B", runKw: 14.0, idleKw: 1.8, status: "idle" },
    { id: "M-04", name: "Injection C", runKw: 16.0, idleKw: 2.1, status: "active" },
    { id: "M-05", name: "Trimming", runKw: 4.0, idleKw: 0.7, status: "active" },
    { id: "M-06", name: "Finishing", runKw: 5.0, idleKw: 0.8, status: "active" },
    { id: "M-07", name: "Assembly", runKw: 6.0, idleKw: 0.9, status: "maintenance" },
    { id: "M-08", name: "Final process", runKw: 4.5, idleKw: 0.6, status: "active" }
  ];

  let paretoSolutions = [
    { name: "A", hours: 8.0, energy: 540 },
    { name: "B", hours: 8.8, energy: 490 },
    { name: "C", hours: 9.6, energy: 455 },
    { name: "D", hours: 10.5, energy: 430 }
  ];

  let scenarios = [
    { id: "SC-001", demand: "100%", downtime: "5%", lead: "8 h", replications: 30, status: "Draft" }
  ];

  // 2. Utilitas Toast & Tanggal
  const toastEl = document.getElementById("toast");
  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  const todayEl = document.getElementById("today");
  if (todayEl) {
    todayEl.textContent = new Date().toLocaleDateString("id-ID", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  }

  // 3. Navigasi Halaman & Sidebar Mobile
  const sidebar = document.getElementById("sidebar");
  const menuBtn = document.getElementById("menuBtn");
  const crumbEl = document.getElementById("crumb");
  const navItems = document.querySelectorAll(".nav-item[data-page]");
  const pages = document.querySelectorAll(".page");

  const pageLabels = {
    overview: "OVERVIEW",
    factory: "FACTORY SIMULATION",
    energy: "ENERGY MONITORING",
    optimization: "OPTIMIZATION CENTER",
    experiments: "EXPERIMENT LAB",
    data: "DATA & PARAMETERS",
    about: "PROJECT INFORMATION"
  };

  function navigateTo(pageKey) {
    const targetPage = document.getElementById(`page-${pageKey}`);
    if (!targetPage) return;

    navItems.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.page === pageKey);
    });
    pages.forEach((sec) => {
      sec.classList.toggle("active", sec.id === `page-${pageKey}`);
    });

    if (crumbEl) {
      crumbEl.textContent = pageLabels[pageKey] || pageKey.toUpperCase();
    }
    if (sidebar) {
      sidebar.classList.remove("open");
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
    requestAnimationFrame(drawAllCharts);
  }

  navItems.forEach((btn) => {
    btn.addEventListener("click", () => navigateTo(btn.dataset.page));
  });

  document.querySelectorAll("[data-goto]").forEach((btn) => {
    btn.addEventListener("click", () => navigateTo(btn.dataset.goto));
  });

  if (menuBtn && sidebar) {
    menuBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      sidebar.classList.toggle("open");
    });
    document.addEventListener("click", (e) => {
      if (sidebar.classList.contains("open") && !sidebar.contains(e.target) && e.target !== menuBtn) {
        sidebar.classList.remove("open");
      }
    });
  }

  // 4. Render Status Mesin (Overview & Factory Floor)
  function renderMachines() {
    const miniContainer = document.getElementById("machineMini");
    if (miniContainer) {
      miniContainer.innerHTML = machines
        .slice(0, 6)
        .map(
          (m) => `
          <div class="machine-row">
            <span class="machine-id">${m.id}</span>
            <span class="machine-name">${m.name}</span>
            <span class="machine-state ${m.status}">${m.status.toUpperCase()}</span>
          </div>`
        )
        .join("");
    }

    const gridContainer = document.getElementById("machineGrid");
    if (gridContainer) {
      gridContainer.innerHTML = machines
        .map(
          (m) => `
          <div class="machine-tile ${m.status}">
            <div class="gear">⚙</div>
            <b>${m.id}</b>
            <small>${m.status.toUpperCase()}</small>
          </div>`
        )
        .join("");
    }
  }

  // 5. Grafik HTML5 Canvas
  function setupCanvas(canvas, defaultHeight) {
    if (!canvas) return null;
    const dpr = window.devicePixelRatio || 1;
    const width = canvas.parentElement.clientWidth || 520;
    const height = Number(canvas.getAttribute("height")) || defaultHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);
    return { ctx, width, height };
  }

  function drawBarChart(canvasId, labels, values, colors, unit) {
    const canvas = document.getElementById(canvasId);
    const setup = setupCanvas(canvas, 200);
    if (!setup) return;
    const { ctx, width, height } = setup;

    const pad = { top: 22, right: 18, bottom: 34, left: 44 };
    const chartW = width - pad.left - pad.right;
    const chartH = height - pad.top - pad.bottom;
    const maxVal = Math.max(...values) * 1.18;

    ctx.strokeStyle = "#20382e";
    ctx.lineWidth = 1;
    ctx.font = "10px 'DM Mono', monospace";
    ctx.fillStyle = "#8ba196";

    for (let i = 0; i <= 4; i++) {
      const y = pad.top + (chartH * i) / 4;
      const val = Math.round(maxVal - (maxVal * i) / 4);
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(width - pad.right, y);
      ctx.stroke();
      ctx.textAlign = "right";
      ctx.fillText(val, pad.left - 8, y + 3);
    }

    const slotW = chartW / labels.length;
    const barW = Math.min(44, slotW * 0.52);

    labels.forEach((label, idx) => {
      const val = values[idx];
      const barH = (val / maxVal) * chartH;
      const x = pad.left + slotW * idx + (slotW - barW) / 2;
      const y = pad.top + chartH - barH;

      ctx.fillStyle = colors[idx % colors.length];
      ctx.beginPath();
      ctx.roundRect(x, y, barW, barH, [4, 4, 0, 0]);
      ctx.fill();

      ctx.fillStyle = "#edf5ef";
      ctx.textAlign = "center";
      ctx.fillText(`${val}${unit}`, x + barW / 2, y - 6);

      ctx.fillStyle = "#8ba196";
      ctx.fillText(label, x + barW / 2, height - 12);
    });
  }

  function drawParetoChart() {
    const canvas = document.getElementById("paretoChart");
    const setup = setupCanvas(canvas, 270);
    if (!setup) return;
    const { ctx, width, height } = setup;

    const pad = { top: 24, right: 26, bottom: 38, left: 50 };
    const chartW = width - pad.left - pad.right;
    const chartH = height - pad.top - pad.bottom;

    const minX = Math.min(...paretoSolutions.map((s) => s.hours)) - 0.5;
    const maxX = Math.max(...paretoSolutions.map((s) => s.hours)) + 0.5;
    const minY = Math.min(...paretoSolutions.map((s) => s.energy)) - 25;
    const maxY = Math.max(...paretoSolutions.map((s) => s.energy)) + 25;

    ctx.strokeStyle = "#20382e";
    ctx.font = "10px 'DM Mono', monospace";
    ctx.fillStyle = "#8ba196";

    for (let i = 0; i <= 4; i++) {
      const y = pad.top + (chartH * i) / 4;
      const yVal = Math.round(maxY - ((maxY - minY) * i) / 4);
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(width - pad.right, y);
      ctx.stroke();
      ctx.textAlign = "right";
      ctx.fillText(`${yVal}`, pad.left - 8, y + 3);
    }

    const points = paretoSolutions.map((s) => ({
      ...s,
      px: pad.left + ((s.hours - minX) / (maxX - minX)) * chartW,
      py: pad.top + chartH - ((s.energy - minY) / (maxY - minY)) * chartH
    }));

    ctx.strokeStyle = "#67c78c";
    ctx.lineWidth = 2;
    ctx.beginPath();
    points.forEach((pt, idx) => {
      if (idx === 0) ctx.moveTo(pt.px, pt.py);
      else ctx.lineTo(pt.px, pt.py);
    });
    ctx.stroke();

    points.forEach((pt) => {
      ctx.fillStyle = "#a7ef75";
      ctx.beginPath();
      ctx.arc(pt.px, pt.py, 5.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#edf5ef";
      ctx.textAlign = "center";
      ctx.fillText(`${pt.name} (${pt.hours}h)`, pt.px, pt.py - 10);

      ctx.fillStyle = "#8ba196";
      ctx.fillText(`${pt.hours}h`, pt.px, height - 14);
    });
  }

  function drawAllCharts() {
    drawBarChart(
      "overviewChart",
      ["Production", "Logistics", "Warehouse", "Facility"],
      [760, 200, 180, 140],
      ["#a7ef75", "#75b9dc", "#67c78c", "#e7b86b"],
      ""
    );
    drawBarChart(
      "energyChart",
      ["Injection", "Dryer", "Logistics", "Warehouse", "Finishing"],
      [540, 220, 200, 180, 140],
      ["#a7ef75", "#67c78c", "#75b9dc", "#e7b86b", "#9aafa3"],
      " kWh"
    );
    drawParetoChart();
  }

  // 6. Kontrol Simulasi Pabrik (Factory Simulation)
  let simInterval = null;
  let simStep = 0;
  const totalSteps = 32; // merepresentasikan 8 jam (480 menit / 15 menit per langkah)

  const runSimBtn = document.getElementById("runSim");
  const resetSimBtn = document.getElementById("resetSim");
  const demandSelect = document.getElementById("demandSelect");
  const simStatus = document.getElementById("simStatus");
  const simClock = document.getElementById("simClock");
  const simCompleted = document.getElementById("simCompleted");
  const simEnergy = document.getElementById("simEnergy");
  const simWip = document.getElementById("simWip");
  const simDefects = document.getElementById("simDefects");

  function resetSimulation() {
    clearInterval(simInterval);
    simInterval = null;
    simStep = 0;
    if (simStatus) simStatus.textContent = "Ready to simulate";
    if (simClock) simClock.textContent = "Simulation time: 00:00";
    if (simCompleted) simCompleted.textContent = "0";
    if (simEnergy) simEnergy.innerHTML = '0 <small>kWh</small>';
    if (simWip) simWip.textContent = "0";
    if (simDefects) simDefects.textContent = "0";
    if (runSimBtn) runSimBtn.textContent = "▶ Run simulation";
  }

  if (runSimBtn) {
    runSimBtn.addEventListener("click", () => {
      if (simInterval) return;
      if (simStep >= totalSteps) resetSimulation();

      const targetDemand = Number(demandSelect ? demandSelect.value : 10000);
      if (simStatus) simStatus.textContent = "Simulation running...";
      runSimBtn.textContent = "⏳ Running...";

      simInterval = setInterval(() => {
        simStep += 1;
        const progress = simStep / totalSteps;
        const totalMinutes = simStep * 15;
        const hrs = String(Math.floor(totalMinutes / 60)).padStart(2, "0");
        const mins = String(totalMinutes % 60).padStart(2, "0");

        const completed = Math.round(targetDemand * progress * 0.975);
        const defects = Math.round(targetDemand * progress * 0.025);
        const wip = simStep < totalSteps ? Math.round((targetDemand / 25) * (0.7 + Math.random() * 0.5)) : 0;
        const energyUsed = Math.round((targetDemand / 10000) * 1280 * progress);

        if (simClock) simClock.textContent = `Simulation time: ${hrs}:${mins}`;
        if (simCompleted) simCompleted.textContent = completed.toLocaleString("en-US");
        if (simDefects) simDefects.textContent = defects.toLocaleString("en-US");
        if (simWip) simWip.textContent = wip.toLocaleString("en-US");
        if (simEnergy) simEnergy.innerHTML = `${energyUsed.toLocaleString("en-US")} <small>kWh</small>`;

        if (simStep >= totalSteps) {
          clearInterval(simInterval);
          simInterval = null;
          if (simStatus) simStatus.textContent = "Simulation completed";
          runSimBtn.textContent = "▶ Run simulation";
          showToast("Demo simulation completed");
        }
      }, 180);
    });
  }

  if (resetSimBtn) {
    resetSimBtn.addEventListener("click", () => {
      resetSimulation();
      showToast("Simulation reset");
    });
  }

  // 7. Optimization Center (Demo NSGA-II)
  const runOptBtn = document.getElementById("runOptimization");
  const optStatus = document.getElementById("optStatus");
  const paretoTable = document.getElementById("paretoTable");

  if (runOptBtn) {
    runOptBtn.addEventListener("click", () => {
      const pop = Number(document.getElementById("popSize")?.value || 50);
      const gen = Number(document.getElementById("generations")?.value || 100);
      const factor = Math.max(0.88, 1 - (pop + gen) / 3000);

      paretoSolutions = [
        { name: "A", hours: Number((7.9 * factor + 0.4).toFixed(1)), energy: Math.round(535 * factor) },
        { name: "B", hours: Number((8.7 * factor + 0.5).toFixed(1)), energy: Math.round(485 * factor) },
        { name: "C", hours: Number((9.5 * factor + 0.5).toFixed(1)), energy: Math.round(450 * factor) },
        { name: "D", hours: Number((10.3 * factor + 0.6).toFixed(1)), energy: Math.round(425 * factor) }
      ];

      if (paretoTable) {
        paretoTable.innerHTML = paretoSolutions
          .map((s) => `<tr><td>${s.name}</td><td>${s.hours.toFixed(1)}</td><td>${s.energy}</td></tr>`)
          .join("");
      }
      if (optStatus) {
        optStatus.textContent = `Updated · Pop ${pop}, Gen ${gen} (illustrative)`;
      }
      drawParetoChart();
      showToast("Pareto candidates updated");
    });
  }

  // 8. Experiment Laboratory & Ekspor CSV
  const saveScenarioBtn = document.getElementById("saveScenario");
  const scenarioRows = document.getElementById("scenarioRows");
  const scenarioMsg = document.getElementById("scenarioMessage");

  if (saveScenarioBtn && scenarioRows) {
    saveScenarioBtn.addEventListener("click", () => {
      const demand = document.getElementById("expDemand")?.value || "100";
      const down = document.getElementById("expDown")?.value || "5";
      const lead = document.getElementById("expLead")?.value || "8";
      const reps = document.getElementById("replications")?.value || "30";

      const nextId = `SC-${String(scenarios.length + 1).padStart(3, "0")}`;
      const item = {
        id: nextId,
        demand: `${demand}%`,
        downtime: `${down}%`,
        lead: `${lead} h`,
        replications: reps,
        status: "Ready"
      };
      scenarios.push(item);

      scenarioRows.innerHTML = scenarios
        .map(
          (sc) => `
          <tr>
            <td>${sc.id}</td>
            <td>${sc.demand}</td>
            <td>${sc.downtime}</td>
            <td>${sc.lead}</td>
            <td>${sc.replications}</td>
            <td><span class="table-status">${sc.status}</span></td>
          </tr>`
        )
        .join("");

      if (scenarioMsg) {
        scenarioMsg.textContent = `Scenario ${nextId} added to register.`;
      }
      showToast(`Scenario ${nextId} saved`);
    });
  }

  function downloadCsv(filename, rows) {
    const csvContent = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  const exportScenariosBtn = document.getElementById("exportScenarios");
  if (exportScenariosBtn) {
    exportScenariosBtn.addEventListener("click", () => {
      const csvRows = [
        ["ID", "Demand", "Downtime", "LeadTime", "Replications", "Status"],
        ...scenarios.map((s) => [s.id, s.demand, s.downtime, s.lead, s.replications, s.status])
      ];
      downloadCsv("gsms_scenarios.csv", csvRows);
      showToast("Scenarios exported to CSV");
    });
  }

  const downloadTemplateBtn = document.getElementById("downloadTemplate");
  if (downloadTemplateBtn) {
    downloadTemplateBtn.addEventListener("click", () => {
      const templateRows = [
        ["Machine_ID", "Process", "Run_kW", "Idle_kW", "Cycle_Time", "Capacity"],
        ["M-01", "Material dryer", "8.0", "1.2", "20 min/batch", "3 batch/h"],
        ["M-02", "Injection A", "15.0", "2.0", "2.0 min", "30 unit/h"],
        ["M-03", "Injection B", "14.0", "1.8", "2.2 min", "27 unit/h"],
        ["M-04", "Injection C", "16.0", "2.1", "1.8 min", "33 unit/h"],
        ["M-05", "Trimming", "4.0", "0.7", "1.0 min", "60 unit/h"],
        ["M-06", "Finishing", "5.0", "0.8", "1.2 min", "50 unit/h"],
        ["M-07", "Assembly", "6.0", "0.9", "1.5 min", "40 unit/h"],
        ["M-08", "Final process", "4.5", "0.6", "1.0 min", "60 unit/h"]
      ];
      downloadCsv("gsms_machine_parameters_template.csv", templateRows);
      showToast("CSV template downloaded");
    });
  }

  // Inisialisasi Awal
  renderMachines();
  drawAllCharts();
  window.addEventListener("resize", drawAllCharts);
});
