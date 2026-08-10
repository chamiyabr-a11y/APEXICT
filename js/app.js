/**
 * Apex ICT Academy — Main App Controller & Router (js/app.js)
 */

class App {
  constructor() {
    this.session = JSON.parse(localStorage.getItem("apex_session") || "null");
    this.currentView = "landing";
  }

  init() {
    db.init();
    this._loadTheme();
    this._bindGlobalEvents();
    if (this.session) {
      if (this.session.isAdmin) this.navigateTo("admin");
      else this.navigateTo("dashboard");
    } else {
      this.navigateTo("landing");
    }
  }

  navigateTo(view) {
    this.currentView = view;
    // Hide ALL primary views
    ["view-landing", "view-dashboard", "view-admin"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.classList.add("d-none");
    });
    const target = document.getElementById("view-" + view);
    if (target) target.classList.remove("d-none");

    if (view === "dashboard") {
      studentDash.init();
      window.scrollTo(0, 0);
    }
    if (view === "admin") {
      adminDash.init();
      const pending = db.getData("slips").filter(s => s.status === "pending").length;
      const badge = document.getElementById("admin-slips-badge");
      if (badge) badge.textContent = pending || "";
      window.scrollTo(0, 0);
    }
  }

  login(e) {
    e?.preventDefault();
    const email = document.getElementById("login-email")?.value?.trim().toLowerCase();
    const pass = document.getElementById("login-pass")?.value;
    const errEl = document.getElementById("login-error");
    if (!email || !pass) {
      if (errEl) { errEl.textContent = "Please enter both email and password."; errEl.classList.remove("d-none"); }
      audioEngine.play("error");
      return;
    }
    if (errEl) errEl.classList.add("d-none");
    // Admin check
    if (email === "admin@apexict.lk" && pass === "admin123") {
      this.session = { email, name: "Administrator", isAdmin: true };
      localStorage.setItem("apex_session", JSON.stringify(this.session));
      audioEngine.play("success");
      this.closeModal("login-modal");
      this.navigateTo("admin");
      return;
    }
    // Student check
    const users = db.getData("users");
    const user = users.find(u => u.email === email && u.password === pass);
    if (user) {
      this.session = { email: user.email, name: user.name, isAdmin: false };
      localStorage.setItem("apex_session", JSON.stringify(this.session));
      audioEngine.play("success");
      this.closeModal("login-modal");
      this.navigateTo("dashboard");
    } else {
      if (errEl) { errEl.textContent = "❌ Invalid email or password."; errEl.classList.remove("d-none"); }
      audioEngine.play("error");
    }
  }

  register(e) {
    e?.preventDefault();
    const name = document.getElementById("reg-name")?.value?.trim();
    const email = document.getElementById("reg-email")?.value?.trim().toLowerCase();
    const phone = document.getElementById("reg-phone")?.value?.trim();
    const pass = document.getElementById("reg-pass")?.value;
    const errEl = document.getElementById("reg-error");
    if (!name || !email || !pass) {
      if (errEl) { errEl.textContent = "Please fill in all required fields."; errEl.classList.remove("d-none"); }
      audioEngine.play("error");
      return;
    }
    const users = db.getData("users");
    if (users.find(u => u.email === email)) {
      if (errEl) { errEl.textContent = "⚠️ This email is already registered."; errEl.classList.remove("d-none"); }
      audioEngine.play("error");
      return;
    }
    users.push({ name, email, phone, password: pass, paidCourses: [], joinedDate: new Date().toLocaleDateString("en-LK", { month: "long", year: "numeric" }), xp: 0, level: 1, streak: 0 });
    db.setData("users", users);
    this.session = { email, name, isAdmin: false };
    localStorage.setItem("apex_session", JSON.stringify(this.session));
    audioEngine.play("success");
    this.closeModal("register-modal");
    this.navigateTo("dashboard");
  }

  logout() {
    if (window.audioEngine) audioEngine.play("click");
    if (window.authManager && typeof window.authManager.logout === "function") {
      window.authManager.logout();
    } else {
      localStorage.removeItem("apex_session");
      localStorage.removeItem("apex_session_token");
      this.session = null;
      this.navigateTo("landing");
    }
  }

  openModal(id) {
    audioEngine.play("click");
    const el = document.getElementById(id);
    if (el) el.classList.remove("d-none");
    document.body.style.overflow = "hidden";
  }

  closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add("d-none");
    document.body.style.overflow = "";
  }

  calculateFee() {
    const months = parseInt(document.getElementById("calc-months")?.value || 1);
    const course = document.getElementById("calc-course")?.value;
    const prices = { "al": 3000, "ol": 2000 };
    const courseNames = { "al": "A/L ICT (Grade 12/13)", "ol": "O/L ICT (Grade 10/11)" };
    const base = prices[course] || 3000;
    const total = base * months;
    const discount = months >= 6 ? Math.round(total * 0.05) : months >= 3 ? Math.round(total * 0.02) : 0;
    const finalTotal = total - discount;
    const resultEl = document.getElementById("calc-result");
    if (resultEl) {
      resultEl.innerHTML = `
        <div style="display:flex;flex-direction:column;gap:12px;">
          <div style="display:flex;justify-content:space-between;"><span>Course</span><strong>${courseNames[course]}</strong></div>
          <div style="display:flex;justify-content:space-between;"><span>Duration</span><strong>${months} month${months > 1 ? "s" : ""}</strong></div>
          <div style="display:flex;justify-content:space-between;"><span>Monthly Fee</span><strong>Rs. ${base.toLocaleString()}</strong></div>
          ${discount ? `<div style="display:flex;justify-content:space-between;color:var(--color-success);"><span>Discount (${months >= 6 ? "5%" : "2%"})</span><strong>- Rs. ${discount.toLocaleString()}</strong></div>` : ""}
          <div style="display:flex;justify-content:space-between;font-size:1.3rem;font-weight:800;border-top:1px solid var(--border-glass);padding-top:12px;color:var(--color-primary);">
            <span>Total</span><span>Rs. ${finalTotal.toLocaleString()}</span>
          </div>
        </div>`;
      resultEl.classList.remove("d-none");
    }
    audioEngine.play("success");
  }

  _loadTheme() {
    const saved = localStorage.getItem("apex_theme") || "dark";
    document.body.dataset.theme = saved;
    const btn = document.getElementById("theme-toggle-btn");
    if (btn) btn.innerHTML = saved === "dark" ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
  }

  toggleTheme() {
    const current = document.body.dataset.theme || "dark";
    const next = current === "dark" ? "light" : "dark";
    document.body.dataset.theme = next;
    localStorage.setItem("apex_theme", next);
    const btn = document.getElementById("theme-toggle-btn");
    if (btn) btn.innerHTML = next === "dark" ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
    audioEngine.play("click");
  }

  toggleQuickHub() {
    audioEngine.play("click");
    document.getElementById("quick-hub-menu")?.classList.toggle("active");
  }

  _bindGlobalEvents() {
    // Close modals on overlay click
    document.querySelectorAll(".modal-overlay").forEach(overlay => {
      overlay.addEventListener("click", (e) => {
        if (e.target === overlay) this.closeModal(overlay.id);
      });
    });
    // Keyboard ESC to close modals
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        document.querySelectorAll(".modal-overlay:not(.d-none)").forEach(m => this.closeModal(m.id));
      }
    });
    // Landing nav smooth scroll
    document.querySelectorAll('a[href^="#"]').forEach(a => {
      a.addEventListener("click", (e) => {
        const target = document.querySelector(a.getAttribute("href"));
        if (target) { e.preventDefault(); target.scrollIntoView({ behavior: "smooth" }); }
      });
    });
  }
}

const app = new App();
window.addEventListener("DOMContentLoaded", () => app.init());
