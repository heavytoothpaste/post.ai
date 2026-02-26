(function () {
  const BADGE_ID = "postai-fill-badge";
  const BADGE_STYLE_ID = "postai-fill-styles";
  let lastFocusedField = null;

  function getQuestionForField(el) {
    const label =
      el.getAttribute("aria-label") ||
      el.getAttribute("placeholder") ||
      "";
    if (label) return label;
    const id = el.id;
    if (id) {
      const labelEl = document.querySelector(`label[for="${id}"]`);
      if (labelEl) return labelEl.textContent.trim();
    }
    const parent = el.closest("label");
    if (parent) return parent.textContent.trim();
    const wrapper = el.closest("[class*='field'], [class*='input'], [class*='question']");
    if (wrapper) {
      const firstLabel = wrapper.querySelector("label");
      if (firstLabel) return firstLabel.textContent.trim();
    }
    return el.name || "Application field";
  }

  function injectStyles() {
    if (document.getElementById(BADGE_STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = BADGE_STYLE_ID;
    style.textContent = `
      #${BADGE_ID} {
        position: absolute;
        z-index: 2147483646;
        padding: 4px 10px;
        font-size: 12px;
        font-family: system-ui, sans-serif;
        background: #059669;
        color: white;
        border: none;
        border-radius: 6px;
        cursor: pointer;
        box-shadow: 0 2px 8px rgba(0,0,0,0.2);
        white-space: nowrap;
      }
      #${BADGE_ID}:hover { background: #047857; }
      #${BADGE_ID}.loading { opacity: 0.8; pointer-events: none; }
    `;
    document.head.appendChild(style);
  }

  function showBadge(input, rect) {
    lastFocusedField = input;
    injectStyles();
    let badge = document.getElementById(BADGE_ID);
    if (!badge) {
      badge = document.createElement("button");
      badge.id = BADGE_ID;
      badge.textContent = "Fill with post.ai";
      badge.type = "button";
      document.body.appendChild(badge);
      badge.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        fillCurrentField();
      });
    }
    badge.classList.remove("loading");
    badge.textContent = "Fill with post.ai";
    badge.style.top = `${rect.top + rect.height + 6}px`;
    badge.style.left = `${rect.left}px`;
    badge.style.display = "block";
  }

  function hideBadge() {
    const badge = document.getElementById(BADGE_ID);
    if (badge) badge.style.display = "none";
  }

  function setBadgeLoading(loading) {
    const badge = document.getElementById(BADGE_ID);
    if (badge) {
      badge.classList.toggle("loading", loading);
      if (loading) badge.textContent = "Filling...";
    }
  }

  async function fillCurrentField() {
    const active = lastFocusedField || document.activeElement;
    if (!active || (active.tagName !== "INPUT" && active.tagName !== "TEXTAREA" && !active.isContentEditable)) return;
    const question = getQuestionForField(active);
    setBadgeLoading(true);
    try {
      const response = await chrome.runtime.sendMessage({
        type: "POSTAI_FILL",
        question,
        maxLength: active.getAttribute("maxlength") ? parseInt(active.getAttribute("maxlength"), 10) : undefined,
      });
      if (response && response.ok && response.text) {
        if (active.isContentEditable) {
          active.focus();
          document.execCommand("insertText", false, response.text);
        } else {
          active.value = response.text;
          active.dispatchEvent(new Event("input", { bubbles: true }));
        }
      } else {
        console.warn("post.ai fill failed:", response?.error);
      }
    } finally {
      setBadgeLoading(false);
    }
  }

  function onFocus(e) {
    const el = e.target;
    if (el.tagName !== "INPUT" && el.tagName !== "TEXTAREA" && !el.isContentEditable) return;
    if (el.type === "hidden" || el.type === "submit" || el.type === "button") return;
    const rect = el.getBoundingClientRect();
    showBadge(el, rect);
  }

  function onScrollOrResize() {
    const active = document.activeElement;
    if (!active || active.id !== "postai-fill-badge") return;
    const input = document.querySelector("input:focus, textarea:focus, [contenteditable=true]:focus");
    if (input) {
      const rect = input.getBoundingClientRect();
      const badge = document.getElementById(BADGE_ID);
      if (badge && badge.style.display === "block") {
        badge.style.top = `${rect.top + rect.height + 6}px`;
        badge.style.left = `${rect.left}px`;
      }
    }
  }

  document.addEventListener("focusin", onFocus);
  document.addEventListener("focusout", () => setTimeout(hideBadge, 150));
  window.addEventListener("scroll", onScrollOrResize, true);
  window.addEventListener("resize", onScrollOrResize);
})();
