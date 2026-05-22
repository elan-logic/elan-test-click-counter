(() => {
  "use strict";

  const state = {
    count: 0
  };

  function renderCounter() {
    const counterDisplay = document.querySelector("[data-testid='counter-display']");

    if (!counterDisplay) {
      throw new Error("Counter display element not found.");
    }

    counterDisplay.textContent = String(state.count);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderCounter, { once: true });
  } else {
    renderCounter();
  }
})();
