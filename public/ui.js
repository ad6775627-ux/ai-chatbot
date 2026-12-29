// Visual features only. No API calls or chat logic here.
(() => {
  const box = document.getElementById("chatBox");
  const input = document.getElementById("userInput");
  const themeSelect = document.getElementById("themeSelect");
  const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

  function decorate(el) {
    el.classList.add("new");
    if (!el.classList.contains("bot-message")) return;

    if (el.textContent === "Thinking...") {
      el.classList.add("typing");
      el.setAttribute("aria-label", "Thinking");
      el.append(...[1, 2, 3].map(() => document.createElement("i")));
      return;
    }

    const text = el.textContent;
    const copy = document.createElement("button");
    copy.type = "button";
    copy.className = "copy";
    copy.textContent = "Copy";
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(text);
        copy.textContent = "Copied";
      } catch {
        copy.textContent = "Couldn't copy";
      }
      setTimeout(() => (copy.textContent = "Copy"), 1500);
    });
    el.append(copy);
  }

  new MutationObserver((changes) => {
    changes.forEach((change) =>
      change.addedNodes.forEach((node) => {
        if (node.classList?.contains("message")) decorate(node);
      })
    );
    box.scrollTop = box.scrollHeight;
  }).observe(box, { childList: true });

  document.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      input.value = chip.textContent;
      input.focus();
    });
  });

  function applyTheme() {
    let theme = themeSelect.value;
    if (theme === "system") theme = darkQuery.matches ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
  }

  themeSelect.value = localStorage.getItem("theme") || "system";
  applyTheme();

  themeSelect.addEventListener("change", () => {
    localStorage.setItem("theme", themeSelect.value);
    applyTheme();
  });
  darkQuery.addEventListener("change", applyTheme);
})();