
document.addEventListener("DOMContentLoaded", () => {
  console.log("Green Smart Manufacturing aktif!");

  // Navigasi halaman
  const navButtons = document.querySelectorAll("[data-section]");

  navButtons.forEach(button => {
    button.addEventListener("click", () => {
      const target = button.dataset.section;

      document.querySelectorAll(".section").forEach(section => {
        section.classList.remove("active");
      });

      document.getElementById(target)?.classList.add("active");
    });
  });

  // Simulasi produksi
  let timer = null;
  let production = 0;
  let energy = 0;

  const start = document.getElementById("startSimulation");
  const stop = document.getElementById("stopSimulation");

  function update(id, value) {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
  }

  start?.addEventListener("click", () => {
    if (timer) return;

    timer = setInterval(() => {
      production += Math.floor(Math.random() * 5) + 1;
      energy += Math.random() * 2 + 1;

      update("productionOutput", production);
      update("energyConsumption", energy.toFixed(2));
    }, 1000);
  });

  stop?.addEventListener("click", () => {
    clearInterval(timer);
    timer = null;
  });

  // Jam real-time
  function clock() {
    update("clock", new Date().toLocaleTimeString("id-ID"));
  }

  clock();
  setInterval(clock, 1000);
});
