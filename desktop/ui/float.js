(function () {
  const fillBtn = document.getElementById("fill-btn");
  const form = document.getElementById("fill-form");
  const questionInput = document.getElementById("question-input");
  const generateBtn = document.getElementById("generate-btn");
  const statusEl = document.getElementById("fill-status");

  function setStatus(msg, type = "") {
    statusEl.textContent = msg || "";
    statusEl.className = "status " + type;
  }

  fillBtn.addEventListener("click", () => {
    if (form.classList.contains("hidden")) {
      form.classList.remove("hidden");
      questionInput.value = "";
      setStatus("Paste the question or type it, then click Generate.");
      questionInput.focus();
      if (window.electronAPI?.getClipboard) {
        window.electronAPI.getClipboard().then((t) => {
          if (t && t.trim()) questionInput.value = t.trim();
        });
      }
    } else {
      form.classList.add("hidden");
      setStatus("");
    }
  });

  generateBtn.addEventListener("click", async () => {
    const question = questionInput.value.trim();
    if (!question) {
      setStatus("Enter or paste the question first.", "error");
      return;
    }
    generateBtn.disabled = true;
    setStatus("Generating…");
    try {
      const result = await window.electronAPI?.fill(question);
      if (result?.error) {
        setStatus(result.error, "error");
      } else {
        setStatus("Filled! Pasted into focused field.", "done");
        form.classList.add("hidden");
        setTimeout(() => setStatus(""), 2000);
      }
    } catch (e) {
      setStatus(e.message || "Failed", "error");
    }
    generateBtn.disabled = false;
  });
})();
