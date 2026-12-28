// Progressive enhancement only: every page reads and navigates without this file.
{
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const root = document.documentElement;

  const theme = $("#theme");
  theme.hidden = false;
  theme.addEventListener("click", () => {
    const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    root.dataset.theme = dark ? "light" : "dark";
    try { localStorage.setItem("theme", root.dataset.theme); } catch {}
  });

  const dialog = $("#palette");
  const input = $("#q");
  const links = $$("#palette li a");
  let current = 0;
  const shown = () => links.filter((a) => !a.parentElement.hidden);
  const mark = (i) => {
    const list = shown();
    current = list.length ? (i + list.length) % list.length : 0;
    links.forEach((a) => a.classList.remove("on"));
    list[current]?.classList.add("on");
    list[current]?.scrollIntoView({ block: "nearest" });
  };
  const filter = () => {
    const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    links.forEach((a) => (a.parentElement.hidden = !words.every((w) => `${a.textContent} ${a.dataset.words}`.toLowerCase().includes(w))));
    $("#palette .none").hidden = shown().length > 0;
    mark(0);
  };
  const open = () => {
    if (dialog.open) return;
    input.value = "";
    filter();
    dialog.showModal();
    input.focus();
  };

  const search = $("#search");
  search.hidden = false;
  if (!/Mac|iPhone|iPad/.test(navigator.platform)) search.querySelector("kbd").textContent = "Ctrl K";
  search.addEventListener("click", open);
  input.addEventListener("input", filter);
  dialog.addEventListener("click", (e) => e.target === dialog && dialog.close());
  dialog.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      // A search field would otherwise use the first Escape just to clear itself.
      e.preventDefault();
      dialog.close();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      mark(current + (e.key === "ArrowDown" ? 1 : -1));
    } else if (e.key === "Enter" && e.target === input) {
      shown()[current]?.click();
    }
  });
  links.forEach((a) => a.addEventListener("click", () => dialog.close()));
  addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      open();
    }
  });

  const bar = $(".filters");
  if (bar) {
    bar.hidden = false;
    bar.addEventListener("click", (e) => {
      const kind = e.target.dataset.filter;
      if (kind === undefined) return;
      $$(".filters button").forEach((b) => b.setAttribute("aria-pressed", b === e.target));
      $$(".grid.all .card").forEach((c) => (c.hidden = kind !== "" && c.dataset.kind !== kind));
    });
  }
}
