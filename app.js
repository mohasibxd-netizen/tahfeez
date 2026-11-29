(function () {
  const OWNER_LINE = "MOAMEN IBRAHIM HASEEB. ALL RIGHTS RESERVED.";
  const LOCK_ID = "app-copyright-lock";

  const state = {
    theme: localStorage.getItem("tibyan_theme") || "dark",
    students: JSON.parse(localStorage.getItem("tibyan_students") || "null") || [
      { id: 1, name: "أحمد محمود", assignment: "البقرة (1-25)", present: true, paid: true },
      { id: 2, name: "يوسف إبراهيم", assignment: "آل عمران (1-15)", present: true, paid: false },
      { id: 3, name: "عمر حسن", assignment: "النبأ (1-40)", present: false, paid: true }
    ],
    evaluations: JSON.parse(localStorage.getItem("tibyan_evaluations") || "[]")
  };

  function saveState() {
    localStorage.setItem("tibyan_students", JSON.stringify(state.students));
    localStorage.setItem("tibyan_evaluations", JSON.stringify(state.evaluations));
  }

  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("tibyan_theme", theme);
    const label = document.getElementById("theme-label");
    if (label) {
      label.textContent = theme === "dark" ? "وضع نهاري" : "وضع ليلي";
    }
  }

  function updateClock() {
    const el = document.getElementById("live-datetime");
    if (!el) return;
    const now = new Date();
    el.textContent = now.toLocaleString("ar-EG", {
      weekday: "long",
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  function switchTab(tabName) {
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      const active = btn.dataset.tab === tabName;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll(".tab-panel").forEach((panel) => {
      panel.classList.toggle("active", panel.id === `tab-${tabName}`);
    });
    enforceCopyright();
  }

  function renderRoster() {
    const container = document.getElementById("roster-list");
    const summary = document.getElementById("attendance-summary");
    if (!container || !summary) return;

    const presentCount = state.students.filter((s) => s.present).length;
    summary.textContent = `حاضر: ${presentCount} / ${state.students.length}`;

    container.innerHTML = state.students
      .map(
        (s) => `
        <div class="student-card">
          <div class="student-meta">
            <h3>${s.name}</h3>
            <p>الورد: ${s.assignment || "غير محدد"}</p>
          </div>
          <button type="button" class="status-chip ${s.present ? "present" : "absent"}" data-toggle-present="${s.id}">
            ${s.present ? "حاضر" : "غائب"}
          </button>
        </div>`
      )
      .join("");

    container.querySelectorAll("[data-toggle-present]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = Number(btn.getAttribute("data-toggle-present"));
        const student = state.students.find((item) => item.id === id);
        if (student) {
          student.present = !student.present;
          saveState();
          renderRoster();
        }
      });
    });
  }

  function renderRecitationTab() {
    const select = document.getElementById("eval-student-select");
    const historyEl = document.getElementById("eval-history-list");
    if (select) {
      select.innerHTML = state.students
        .map((s) => `<option value="${s.name}">${s.name}</option>`)
        .join("");
    }
    if (historyEl) {
      historyEl.innerHTML = state.evaluations
        .slice()
        .reverse()
        .map(
          (ev) => `
          <div class="student-card">
            <div class="student-meta">
              <h3>${ev.student} — ${ev.grade}</h3>
              <p>${ev.surah || "تسميع يومي"} · ${ev.date}</p>
            </div>
          </div>`
        )
        .join("");
    }
  }

  function renderSubscriptions() {
    const container = document.getElementById("subscriptions-list");
    const summary = document.getElementById("paid-summary");
    if (!container || !summary) return;

    const paidCount = state.students.filter((s) => s.paid).length;
    summary.textContent = `مدفوع: ${paidCount} / ${state.students.length}`;

    container.innerHTML = state.students
      .map(
        (s) => `
        <div class="student-card">
          <div class="student-meta">
            <h3>${s.name}</h3>
            <p>اشتراك الشهر الحالي</p>
          </div>
          <button type="button" class="status-chip ${s.paid ? "paid" : "unpaid"}" data-toggle-paid="${s.id}">
            ${s.paid ? "مدفوع" : "مستحق"}
          </button>
        </div>`
      )
      .join("");

    container.querySelectorAll("[data-toggle-paid]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = Number(btn.getAttribute("data-toggle-paid"));
        const student = state.students.find((item) => item.id === id);
        if (student) {
          student.paid = !student.paid;
          saveState();
          renderSubscriptions();
        }
      });
    });
  }

  // Dynamic year + DOM tampering protection for copyright notice
  function getExpectedCopyrightHTML() {
    const year = new Date().getFullYear();
    return `© <span id="dynamic-year">${year}</span> ${OWNER_LINE}`;
  }

  function enforceCopyright() {
    let lockEl = document.getElementById(LOCK_ID);
    if (!lockEl) {
      lockEl = document.createElement("footer");
      lockEl.id = LOCK_ID;
      lockEl.setAttribute("dir", "ltr");
      const salawat = document.querySelector(".salawat-box");
      const aboutTab = document.getElementById("tab-about");
      if (salawat && salawat.parentNode) {
        salawat.parentNode.insertBefore(lockEl, salawat.nextSibling);
      } else if (aboutTab) {
        aboutTab.appendChild(lockEl);
      } else {
        document.body.appendChild(lockEl);
      }
    }

    const expected = getExpectedCopyrightHTML();
    if (lockEl.innerHTML.trim() !== expected) {
      lockEl.innerHTML = expected;
    }

    lockEl.style.setProperty("display", "block", "important");
    lockEl.style.setProperty("visibility", "visible", "important");
    lockEl.style.setProperty("opacity", "0.75", "important");
  }

  document.addEventListener("DOMContentLoaded", () => {
    applyTheme(state.theme);
    updateClock();
    setInterval(updateClock, 30000);

    document.getElementById("theme-toggle-btn")?.addEventListener("click", () => {
      applyTheme(state.theme === "dark" ? "light" : "dark");
    });

    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });

    document.getElementById("add-student-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const nameInput = document.getElementById("student-name-input");
      const assignInput = document.getElementById("student-assignment-input");
      const name = nameInput?.value.trim();
      if (!name) return;

      state.students.push({
        id: Date.now(),
        name,
        assignment: assignInput?.value.trim() || "غير محدد",
        present: true,
        paid: false
      });

      nameInput.value = "";
      if (assignInput) assignInput.value = "";
      saveState();
      renderRoster();
      renderRecitationTab();
      renderSubscriptions();
    });

    document.getElementById("save-eval-btn")?.addEventListener("click", () => {
      const student = document.getElementById("eval-student-select")?.value;
      const surah = document.getElementById("eval-surah-input")?.value.trim();
      const grade = document.getElementById("eval-grade-select")?.value;
      if (!student) return;

      state.evaluations.push({
        student,
        surah,
        grade,
        date: new Date().toLocaleDateString("ar-EG")
      });

      const surahInput = document.getElementById("eval-surah-input");
      if (surahInput) surahInput.value = "";
      saveState();
      renderRecitationTab();
    });

    renderRoster();
    renderRecitationTab();
    renderSubscriptions();
    enforceCopyright();

    const observer = new MutationObserver(() => {
      enforceCopyright();
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      characterData: true
    });
  });
})();
