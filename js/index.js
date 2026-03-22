(function () {
  const problems = window.DSA_PROBLEMS || [];
  const grid = document.getElementById("problem-grid");
  const empty = document.getElementById("empty-state");
  const countEl = document.getElementById("problem-count");
  const selModule = document.getElementById("filter-module");
  const selDay = document.getElementById("filter-day");
  const search = document.getElementById("filter-search");

  function uniqueSorted(arr) {
    return [...new Set(arr)].sort((a, b) => {
      if (typeof a === "number" && typeof b === "number") return a - b;
      return String(a).localeCompare(String(b), undefined, { numeric: true });
    });
  }

  function populateFilters() {
    const modules = uniqueSorted(problems.map((p) => p.module).filter(Boolean));
    const days = uniqueSorted(problems.map((p) => p.day).filter((d) => d != null));

    modules.forEach((m) => {
      const opt = document.createElement("option");
      opt.value = m;
      opt.textContent = m;
      selModule.appendChild(opt);
    });

    days.forEach((d) => {
      const opt = document.createElement("option");
      opt.value = String(d);
      opt.textContent = "Day " + d;
      selDay.appendChild(opt);
    });
  }

  function matches(p) {
    const mod = selModule.value;
    const day = selDay.value;
    const q = (search.value || "").trim().toLowerCase();

    if (mod && p.module !== mod) return false;
    if (day && String(p.day) !== day) return false;
    if (q && !String(p.title).toLowerCase().includes(q)) return false;
    return true;
  }

  /** module -> day -> problems[] (preserves order from master list) */
  function groupByModuleAndDay(filtered) {
    const orderIndex = new Map();
    problems.forEach((p, i) => orderIndex.set(p.path, i));

    const tree = new Map();
    for (const p of filtered) {
      const mod = p.module || "Other";
      if (!tree.has(mod)) tree.set(mod, new Map());
      const dayMap = tree.get(mod);
      const day = p.day != null ? p.day : 0;
      if (!dayMap.has(day)) dayMap.set(day, []);
      dayMap.get(day).push(p);
    }

    for (const dayMap of tree.values()) {
      for (const list of dayMap.values()) {
        list.sort((a, b) => orderIndex.get(a.path) - orderIndex.get(b.path));
      }
    }
    return tree;
  }

  function render() {
    const filtered = problems.filter(matches);
    grid.innerHTML = "";

    countEl.textContent =
      filtered.length === problems.length
        ? problems.length + " problem" + (problems.length !== 1 ? "s" : "")
        : filtered.length + " of " + problems.length + " shown";

    if (filtered.length === 0) {
      empty.hidden = false;
      return;
    }
    empty.hidden = true;

    const hierarchy = document.createElement("div");
    hierarchy.className = "index-hierarchy";

    const tree = groupByModuleAndDay(filtered);
    const modKeys = [...tree.keys()].sort((a, b) =>
      String(a).localeCompare(String(b), undefined, { numeric: true })
    );

    for (const mod of modKeys) {
      const modSection = document.createElement("section");
      modSection.className = "module-section";

      const modTitle = document.createElement("h2");
      modTitle.className = "module-title";
      modTitle.textContent = mod;
      modSection.appendChild(modTitle);

      const dayMap = tree.get(mod);
      const dayKeys = [...dayMap.keys()].sort((a, b) => a - b);

      for (const day of dayKeys) {
        const daySection = document.createElement("div");
        daySection.className = "day-section";

        const dayHeader = document.createElement("div");
        dayHeader.className = "day-header";

        const dayHeaderRow = document.createElement("div");
        dayHeaderRow.className = "day-header__row";

        const dayTitle = document.createElement("h3");
        dayTitle.className = "day-title";
        dayTitle.textContent = "Day " + day;
        dayHeaderRow.appendChild(dayTitle);

        const notesLink = document.createElement("a");
        notesLink.className = "day-notes-link";
        notesLink.href = "notes/dsa4-day" + day + ".html";
        notesLink.textContent = "Notes";
        notesLink.title = "Revision notes & patterns for Day " + day;
        dayHeaderRow.appendChild(notesLink);

        dayHeader.appendChild(dayHeaderRow);

        const plist = dayMap.get(day);
        const topic = plist.map((p) => p.topic).find(Boolean);
        if (topic) {
          const tp = document.createElement("p");
          tp.className = "day-topic";
          const strong = document.createElement("strong");
          strong.textContent = "Topic";
          tp.appendChild(strong);
          tp.appendChild(document.createTextNode(": " + topic));
          dayHeader.appendChild(tp);
        }

        daySection.appendChild(dayHeader);

        const nested = document.createElement("div");
        nested.className = "problem-grid-nested";

        plist.forEach((p) => {
          const a = document.createElement("a");
          a.href = p.path;
          let cardClass = "problem-card problem-card--compact";
          if (p.highlightRed) {
            cardClass += " problem-card--highlight-red";
          } else if (p.mustKnow) {
            cardClass += " problem-card--must-know";
          }
          a.className = cardClass;
          a.title = p.highlightRed
            ? p.title + " — Recently added (red tile)"
            : p.mustKnow
              ? p.title + " — Must-know interview problem"
              : p.title;

          const title = document.createElement("span");
          title.className = "problem-card__title";
          title.textContent = p.title;

          a.appendChild(title);
          nested.appendChild(a);
        });

        daySection.appendChild(nested);
        modSection.appendChild(daySection);
      }

      hierarchy.appendChild(modSection);
    }

    grid.appendChild(hierarchy);
  }

  populateFilters();
  render();

  selModule.addEventListener("change", render);
  selDay.addEventListener("change", render);
  search.addEventListener("input", render);
})();
