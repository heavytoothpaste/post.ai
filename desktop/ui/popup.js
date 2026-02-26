document.querySelectorAll("[data-action]").forEach((el) => {
  el.addEventListener("click", () => {
    const action = el.getAttribute("data-action");
    if (action === "fill-field") {
      window.electronAPI?.focusFillOverlay?.();
    } else if (action === "open-website") {
      window.electronAPI?.openWebsite?.();
    }
  });
});

function setStatus(msg) {
  const el = document.getElementById("status");
  if (el) el.textContent = msg;
}
