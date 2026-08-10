/**
 * Apex ICT Academy — Admin Dashboard Module (js/admin.js)
 * ALL admin tabs: Overview, Slips, Students, Courses, Live Stream, Materials, Notices, Settings
 */

class AdminDashboard {
  constructor() {
    this.activeTab = "overview";
  }

  init() {
    this.switchTab("overview");
    document.querySelectorAll(".admin-sidebar-link").forEach(link => {
      link.addEventListener("click", () => {
        const tab = link.dataset.tab;
        audioEngine.play("click");
        this.switchTab(tab);
      });
    });
  }

  switchTab(tab) {
    this.activeTab = tab;
    document.querySelectorAll(".admin-sidebar-link").forEach(l => l.classList.toggle("active", l.dataset.tab === tab));
    document.querySelectorAll(".admin-tab-panel").forEach(p => p.classList.add("d-none"));
    const panel = document.getElementById("admin-tab-" + tab);
    if (panel) {
      panel.classList.remove("d-none");
      panel.classList.add("dash-tab-panel");
    }
    if (tab === "overview")  this.renderOverview();
    if (tab === "slips")     this.renderSlips();
    if (tab === "students")  this.renderStudents();
    if (tab === "courses")   this.renderCourses();
    if (tab === "stream")    this.renderStream();
    if (tab === "materials") this.renderMaterials();
    if (tab === "notices")   this.renderNotices();
    if (tab === "settings")  this.renderSettings();
  }

  _pendingBadge() {
    const count = db.getData("slips").filter(s => s.status === "pending").length;
    return count ? `<span class="badge badge-pending" style="margin-left:8px;">${count}</span>` : "";
  }

  renderOverview() {
    const students = db.getData("users");
    const slips = db.getData("slips");
    const courses = db.getData("courses");
    const pending = slips.filter(s => s.status === "pending").length;
    const approved = slips.filter(s => s.status === "approved").length;
    const rejected = slips.filter(s => s.status === "rejected").length;
    const revenue = slips.filter(s => s.status === "approved").reduce((t, s) => t + parseInt(s.amount || 0), 0);
    const panel = document.getElementById("admin-tab-overview");
    if (!panel) return;
    panel.innerHTML = `
      <h2 style="font-weight:800;margin-bottom:24px;font-size:1.8rem;">📊 Admin Overview</h2>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:20px;margin-bottom:32px;">
        ${this._adminStatCard("👥", "Total Students", students.length, "var(--color-primary)")}
        ${this._adminStatCard("📚", "Courses", courses.length, "var(--color-secondary)")}
        ${this._adminStatCard("⏳", "Pending Slips", pending, "var(--color-pending)")}
        ${this._adminStatCard("✅", "Approved Slips", approved, "var(--color-success)")}
        ${this._adminStatCard("❌", "Rejected Slips", rejected, "var(--color-error)")}
        ${this._adminStatCard("💰", "Revenue (Rs.)", revenue.toLocaleString(), "var(--color-gold)")}
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;">
        <div class="glass-panel" style="padding:24px;">
          <h3 style="font-weight:700;margin-bottom:16px;">📈 Payment Trend</h3>
          <svg width="100%" height="180" viewBox="0 0 400 180">
            <defs>
              <linearGradient id="chart-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" style="stop-color:#4f46e5;stop-opacity:0.4"/>
                <stop offset="100%" style="stop-color:#4f46e5;stop-opacity:0"/>
              </linearGradient>
            </defs>
            <polyline fill="none" stroke="#4f46e5" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"
              points="0,140 60,110 120,90 180,60 240,80 300,45 360,30 400,35"/>
            <polygon fill="url(#chart-gradient)"
              points="0,140 60,110 120,90 180,60 240,80 300,45 360,30 400,35 400,180 0,180"/>
            <circle cx="60" cy="110" r="4" fill="#4f46e5"/>
            <circle cx="120" cy="90" r="4" fill="#4f46e5"/>
            <circle cx="180" cy="60" r="4" fill="#7c3aed"/>
            <circle cx="240" cy="80" r="4" fill="#4f46e5"/>
            <circle cx="300" cy="45" r="4" fill="#7c3aed"/>
            <circle cx="360" cy="30" r="4" fill="#f97316"/>
          </svg>
        </div>
        <div class="glass-panel" style="padding:24px;">
          <h3 style="font-weight:700;margin-bottom:16px;">📋 Recent Slips</h3>
          ${slips.slice(-5).reverse().map(s => `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--border-glass);">
              <div>
                <div style="font-weight:600;font-size:0.9rem;">${s.studentName}</div>
                <div style="font-size:0.78rem;color:var(--text-muted);">${s.courseTitle?.substring(0, 30)}... • ${s.month}</div>
              </div>
              <span class="badge badge-${s.status}">${s.status}</span>
            </div>`).join("")}
        </div>
      </div>`;
  }

  _adminStatCard(icon, label, value, color) {
    return `
      <div class="glass-panel" style="padding:22px;display:flex;flex-direction:column;gap:8px;">
        <div style="font-size:1.6rem;">${icon}</div>
        <div style="font-size:1.8rem;font-weight:800;color:${color};">${value}</div>
        <div style="font-size:0.85rem;color:var(--text-muted);">${label}</div>
      </div>`;
  }

  renderSlips() {
    const slips = db.getData("slips");
    const panel = document.getElementById("admin-tab-slips");
    if (!panel) return;
    panel.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:24px;flex-wrap:wrap;gap:12px;">
        <h2 style="font-weight:800;font-size:1.8rem;">💳 Fee Slips (${slips.length})</h2>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          ${["all", "pending", "approved", "rejected"].map(f => `
            <button class="outline-btn" style="font-size:0.82rem;padding:8px 14px;" onclick="adminDash.filterSlips('${f}')">
              ${f.charAt(0).toUpperCase() + f.slice(1)}
              ${f === "pending" ? ` (${slips.filter(s => s.status === "pending").length})` : ""}
            </button>`).join("")}
        </div>
      </div>
      <div id="slips-list">
        ${this._renderSlipCards(slips)}
      </div>`;
  }

  filterSlips(filter) {
    audioEngine.play("click");
    const all = db.getData("slips");
    const filtered = filter === "all" ? all : all.filter(s => s.status === filter);
    const container = document.getElementById("slips-list");
    if (container) container.innerHTML = this._renderSlipCards(filtered);
  }

  _renderSlipCards(slips) {
    if (!slips.length) return `<div class="glass-panel" style="padding:48px;text-align:center;color:var(--text-muted);">No slips found.</div>`;
    return `<div style="display:flex;flex-direction:column;gap:14px;">${slips.map(s => `
      <div class="glass-panel" style="padding:24px;" id="slip-card-${s.id}">
        <div style="display:grid;grid-template-columns:1fr auto;gap:16px;align-items:start;">
          <div>
            <div style="display:flex;align-items:center;gap:12px;margin-bottom:8px;">
              <div style="width:40px;height:40px;border-radius:50%;background:linear-gradient(135deg,var(--color-primary),var(--color-secondary));display:flex;align-items:center;justify-content:center;font-weight:800;color:#fff;font-size:0.95rem;">${s.studentName.charAt(0)}</div>
              <div>
                <div style="font-weight:700;">${s.studentName}</div>
                <div style="font-size:0.82rem;color:var(--text-muted);">${s.studentEmail}</div>
              </div>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;">
              <span style="font-size:0.85rem;background:rgba(79,70,229,0.1);border:1px solid rgba(79,70,229,0.2);padding:4px 10px;border-radius:8px;">${s.courseTitle}</span>
              <span style="font-size:0.85rem;background:rgba(16,185,129,0.1);border:1px solid rgba(16,185,129,0.2);padding:4px 10px;border-radius:8px;">${s.month}</span>
              <span style="font-size:0.85rem;background:rgba(234,179,8,0.1);border:1px solid rgba(234,179,8,0.2);padding:4px 10px;border-radius:8px;font-weight:700;">Rs. ${parseInt(s.amount).toLocaleString()}</span>
              ${s.notes ? `<span style="font-size:0.82rem;color:var(--text-muted);padding:4px 10px;">${s.notes}</span>` : ""}
            </div>
          </div>
          <div style="display:flex;flex-direction:column;align-items:flex-end;gap:8px;">
            <span class="badge badge-${s.status}">${s.status}</span>
            <div style="font-size:0.8rem;color:var(--text-muted);">${s.date}</div>
          </div>
        </div>
        ${s.status === "pending" ? `
          <div style="display:flex;gap:10px;margin-top:16px;padding-top:16px;border-top:1px solid var(--border-glass);">
            <button class="glow-btn" style="padding:9px 18px;font-size:0.85rem;" onclick="adminDash.updateSlipStatus('${s.id}','approved')">
              <i class="fa-solid fa-check"></i> Approve
            </button>
            <button class="glow-btn glow-btn-purple" style="padding:9px 18px;font-size:0.85rem;" onclick="adminDash.updateSlipStatus('${s.id}','rejected')">
              <i class="fa-solid fa-xmark"></i> Reject
            </button>
          </div>` : ""}
      </div>`).join("")}</div>`;
  }

  updateSlipStatus(slipId, status) {
    audioEngine.play(status === "approved" ? "success" : "error");
    const slips = db.getData("slips");
    const slip = slips.find(s => s.id === slipId);
    if (!slip) return;
    slip.status = status;
    // Auto-enroll on approval
    if (status === "approved") {
      const users = db.getData("users");
      const idx = users.findIndex(u => u.email === slip.studentEmail);
      if (idx !== -1) {
        if (!users[idx].paidCourses) users[idx].paidCourses = [];
        if (!users[idx].paidCourses.includes(slip.courseId)) {
          users[idx].paidCourses.push(slip.courseId);
        }
        db.setData("users", users);
      }
    }
    db.setData("slips", slips);
    // Update badge
    const badge = document.getElementById("admin-slips-badge");
    const pending = slips.filter(s => s.status === "pending").length;
    if (badge) badge.textContent = pending ? pending : "";
    this.renderSlips();
  }

  renderStudents() {
    const users = db.getData("users");
    const panel = document.getElementById("admin-tab-students");
    if (!panel) return;
    panel.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:24px;">
        <h2 style="font-weight:800;font-size:1.8rem;">👥 Student Records (${users.length})</h2>
        <input type="text" class="form-input" placeholder="🔍 Search students..." style="width:260px;" oninput="adminDash.searchStudents(this.value)">
      </div>
      <div id="students-table-wrap">
        ${this._renderStudentTable(users)}
      </div>`;
  }

  searchStudents(q) {
    const users = db.getData("users").filter(u =>
      u.name.toLowerCase().includes(q.toLowerCase()) || u.email.toLowerCase().includes(q.toLowerCase())
    );
    const wrap = document.getElementById("students-table-wrap");
    if (wrap) wrap.innerHTML = this._renderStudentTable(users);
  }

  _renderStudentTable(users) {
    if (!users.length) return `<div class="glass-panel" style="padding:32px;text-align:center;color:var(--text-muted);">No students found.</div>`;
    return `
      <div class="glass-panel" style="overflow:auto;">
        <table style="width:100%;border-collapse:collapse;">
          <thead>
            <tr style="border-bottom:1px solid var(--border-glass);">
              ${["Student", "Email", "Phone", "Courses", "XP / Level", "Joined"].map(h => `
                <th style="padding:14px 18px;text-align:left;font-weight:700;font-size:0.85rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.5px;">${h}</th>`).join("")}
            </tr>
          </thead>
          <tbody>
            ${users.map((u, i) => `
              <tr style="border-bottom:1px solid var(--border-glass);transition:background 0.15s;" 
                onmouseover="this.style.background='rgba(79,70,229,0.05)'" onmouseout="this.style.background='transparent'">
                <td style="padding:14px 18px;">
                  <div style="display:flex;align-items:center;gap:10px;">
                    <div style="width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,var(--color-primary),var(--color-secondary));display:flex;align-items:center;justify-content:center;font-weight:800;color:#fff;font-size:0.85rem;">${u.name.charAt(0)}</div>
                    <span style="font-weight:600;">${u.name}</span>
                  </div>
                </td>
                <td style="padding:14px 18px;color:var(--text-muted);font-size:0.9rem;">${u.email}</td>
                <td style="padding:14px 18px;color:var(--text-muted);font-size:0.9rem;">${u.phone || "—"}</td>
                <td style="padding:14px 18px;">${(u.paidCourses || []).length} course${(u.paidCourses || []).length !== 1 ? "s" : ""}</td>
                <td style="padding:14px 18px;">
                  <span class="badge badge-gold">⭐ ${u.xp || 0} XP</span>
                  <span style="color:var(--text-muted);font-size:0.82rem;margin-left:6px;">Lv.${u.level || 1}</span>
                </td>
                <td style="padding:14px 18px;color:var(--text-muted);font-size:0.9rem;">${u.joinedDate || "—"}</td>
              </tr>`).join("")}
          </tbody>
        </table>
      </div>`;
  }

  renderCourses() {
    const courses = db.getData("courses");
    const panel = document.getElementById("admin-tab-courses");
    if (!panel) return;
    panel.innerHTML = `
      <h2 style="font-weight:800;margin-bottom:24px;font-size:1.8rem;">📚 Manage Courses</h2>
      <div style="display:flex;flex-direction:column;gap:16px;">
        ${courses.map(c => `
          <div class="glass-panel" style="padding:24px;display:flex;align-items:center;gap:20px;flex-wrap:wrap;">
            <img src="${c.image}" style="width:120px;height:80px;object-fit:cover;border-radius:12px;flex-shrink:0;" alt="${c.title}">
            <div style="flex:1;min-width:200px;">
              <div style="font-weight:700;font-size:1.05rem;margin-bottom:4px;">${c.title}</div>
              <div style="font-size:0.85rem;color:var(--text-muted);margin-bottom:8px;">${c.schedule}</div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                ${c.tags.map(t => `<span class="badge badge-gold">${t}</span>`).join("")}
                <span style="font-weight:700;color:var(--color-accent);">Rs. ${c.price.toLocaleString()}/mo</span>
              </div>
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
              <button class="glow-btn" style="padding:9px 16px;font-size:0.85rem;" onclick="adminDash.toggleZoom('${c.id}')">
                <i class="fa-solid fa-video"></i> ${c.zoomActive ? "Stop" : "Start"} Zoom
              </button>
              <button class="outline-btn" style="padding:9px 16px;font-size:0.85rem;" onclick="adminDash.editCoursePrice('${c.id}')">
                <i class="fa-solid fa-pen"></i> Edit Price
              </button>
            </div>
          </div>`).join("")}
      </div>`;
  }

  toggleZoom(courseId) {
    audioEngine.play("click");
    const courses = db.getData("courses");
    const idx = courses.findIndex(c => c.id === courseId);
    if (idx !== -1) {
      courses[idx].zoomActive = !courses[idx].zoomActive;
      db.setData("courses", courses);
      this.renderCourses();
    }
  }

  editCoursePrice(courseId) {
    const courses = db.getData("courses");
    const course = courses.find(c => c.id === courseId);
    if (!course) return;
    const newPrice = prompt(`Enter new monthly price for "${course.title}" (current: Rs. ${course.price}):`, course.price);
    if (newPrice && !isNaN(newPrice)) {
      course.price = parseInt(newPrice);
      db.setData("courses", courses);
      audioEngine.play("success");
      this.renderCourses();
    }
  }

  renderStream() {
    const courses = db.getData("courses");
    const panel = document.getElementById("admin-tab-stream");
    if (!panel) return;
    panel.innerHTML = `
      <h2 style="font-weight:800;margin-bottom:24px;font-size:1.8rem;">🔴 Live Stream Control</h2>
      <div style="display:flex;flex-direction:column;gap:16px;">
        ${courses.map(c => `
          <div class="glass-panel" style="padding:24px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:16px;">
            <div>
              <div style="font-weight:700;margin-bottom:4px;">${c.title}</div>
              <div style="font-size:0.85rem;color:var(--text-muted);">${c.zoomLink}</div>
            </div>
            <div style="display:flex;align-items:center;gap:12px;">
              <span style="display:flex;align-items:center;gap:6px;font-size:0.9rem;font-weight:600;color:${c.zoomActive ? '#10b981' : 'var(--text-muted)'};">
                <span style="width:10px;height:10px;border-radius:50%;background:${c.zoomActive ? '#10b981' : 'var(--text-muted)'};">${c.zoomActive ? "" : ""}</span>
                ${c.zoomActive ? "LIVE" : "Offline"}
              </span>
              <button class="${c.zoomActive ? 'glow-btn glow-btn-purple' : 'glow-btn'}" onclick="adminDash.toggleZoom('${c.id}');adminDash.switchTab('stream');">
                <i class="fa-solid fa-${c.zoomActive ? 'stop' : 'play'}"></i> ${c.zoomActive ? "Stop Stream" : "Go Live"}
              </button>
              ${c.zoomActive ? `<a href="${c.zoomLink}" target="_blank" class="outline-btn"><i class="fa-solid fa-external-link-alt"></i> Open Zoom</a>` : ""}
            </div>
          </div>`).join("")}
      </div>`;
  }

  renderMaterials() {
    const materials = db.getData("materials");
    const panel = document.getElementById("admin-tab-materials");
    if (!panel) return;
    panel.innerHTML = `
      <h2 style="font-weight:800;margin-bottom:24px;font-size:1.8rem;">📥 Upload Materials</h2>
      <div class="glass-panel" style="padding:32px;margin-bottom:24px;">
        <h3 style="font-weight:700;margin-bottom:20px;">Add New Material</h3>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
          <div>
            <label style="display:block;margin-bottom:6px;font-weight:600;font-size:0.9rem;">Title</label>
            <input type="text" class="form-input" id="mat-title" placeholder="e.g. Python Loops Handout">
          </div>
          <div>
            <label style="display:block;margin-bottom:6px;font-weight:600;font-size:0.9rem;">Category</label>
            <select class="form-input" id="mat-category">
              <option value="tutes">Tutorial / Handout</option>
              <option value="pastpapers">Past Paper</option>
              <option value="modelpapers">Model Paper</option>
            </select>
          </div>
          <div>
            <label style="display:block;margin-bottom:6px;font-weight:600;font-size:0.9rem;">Drive/File Link</label>
            <input type="url" class="form-input" id="mat-link" placeholder="https://drive.google.com/...">
          </div>
          <div>
            <label style="display:block;margin-bottom:6px;font-weight:600;font-size:0.9rem;">Course</label>
            <select class="form-input" id="mat-course">
              ${db.getData("courses").map(c => `<option value="${c.id}">${c.title}</option>`).join("")}
              <option value="all">All Students</option>
            </select>
          </div>
        </div>
        <button class="glow-btn" style="margin-top:20px;" onclick="adminDash.addMaterial()">
          <i class="fa-solid fa-upload"></i> Upload Material
        </button>
      </div>
      <h3 style="font-weight:700;margin-bottom:16px;">Existing Materials (${materials.length})</h3>
      <div style="display:flex;flex-direction:column;gap:10px;">
        ${materials.map(m => `
          <div class="glass-panel" style="padding:16px 20px;display:flex;justify-content:space-between;align-items:center;gap:12px;">
            <div>
              <div style="font-weight:600;">${m.title}</div>
              <div style="font-size:0.82rem;color:var(--text-muted);">${m.course} • ${m.category} • ${m.size}</div>
            </div>
            <button class="outline-btn" style="font-size:0.82rem;padding:7px 12px;color:var(--color-error);border-color:var(--color-error);" onclick="adminDash.deleteMaterial('${m.id}')">
              <i class="fa-solid fa-trash"></i>
            </button>
          </div>`).join("")}
      </div>`;
  }

  addMaterial() {
    const title = document.getElementById("mat-title")?.value;
    const category = document.getElementById("mat-category")?.value;
    const link = document.getElementById("mat-link")?.value;
    const courseId = document.getElementById("mat-course")?.value;
    if (!title || !link) { audioEngine.play("error"); alert("Please fill Title and Link."); return; }
    const courses = db.getData("courses");
    const course = courses.find(c => c.id === courseId);
    const materials = db.getData("materials");
    materials.push({ id: "mat-" + Date.now(), title, category, size: "—", course: course?.title || "All", courseId, link });
    db.setData("materials", materials);
    audioEngine.play("success");
    this.renderMaterials();
  }

  deleteMaterial(id) {
    if (!confirm("Delete this material?")) return;
    const materials = db.getData("materials").filter(m => m.id !== id);
    db.setData("materials", materials);
    audioEngine.play("click");
    this.renderMaterials();
  }

  renderNotices() {
    const anns = db.getData("announcements");
    const panel = document.getElementById("admin-tab-notices");
    if (!panel) return;
    panel.innerHTML = `
      <h2 style="font-weight:800;margin-bottom:24px;font-size:1.8rem;">📢 Post Announcements</h2>
      <div class="glass-panel" style="padding:32px;margin-bottom:24px;">
        <h3 style="font-weight:700;margin-bottom:20px;">New Announcement</h3>
        <div style="display:flex;flex-direction:column;gap:14px;">
          <div>
            <label style="display:block;margin-bottom:6px;font-weight:600;font-size:0.9rem;">Title *</label>
            <input type="text" class="form-input" id="ann-title" placeholder="e.g. Model Paper 03 Released">
          </div>
          <div>
            <label style="display:block;margin-bottom:6px;font-weight:600;font-size:0.9rem;">Body *</label>
            <textarea class="form-input" id="ann-body" rows="4" style="resize:vertical;" placeholder="Announcement message..."></textarea>
          </div>
          <button class="glow-btn" onclick="adminDash.addAnnouncement()"><i class="fa-solid fa-paper-plane"></i> Post Announcement</button>
        </div>
      </div>
      <h3 style="font-weight:700;margin-bottom:16px;">Current Announcements</h3>
      <div style="display:flex;flex-direction:column;gap:12px;">
        ${anns.map(a => `
          <div class="glass-panel" style="padding:20px;display:flex;justify-content:space-between;align-items:start;gap:12px;">
            <div>
              <div style="font-weight:700;margin-bottom:4px;">${a.title}</div>
              <div style="font-size:0.85rem;color:var(--text-muted);">${a.date} — ${a.body.substring(0, 80)}...</div>
            </div>
            <button class="outline-btn" style="font-size:0.8rem;padding:7px 12px;color:var(--color-error);border-color:var(--color-error);flex-shrink:0;" onclick="adminDash.deleteAnnouncement('${a.id}')">
              <i class="fa-solid fa-trash"></i>
            </button>
          </div>`).join("")}
      </div>`;
  }

  addAnnouncement() {
    const title = document.getElementById("ann-title")?.value;
    const body = document.getElementById("ann-body")?.value;
    if (!title || !body) { audioEngine.play("error"); alert("Please fill Title and Body."); return; }
    const anns = db.getData("announcements");
    anns.unshift({ id: "ann-" + Date.now(), title, body, date: new Date().toLocaleDateString("en-LK", { day: "numeric", month: "long", year: "numeric" }) });
    db.setData("announcements", anns);
    audioEngine.play("success");
    this.renderNotices();
  }

  deleteAnnouncement(id) {
    if (!confirm("Delete this announcement?")) return;
    db.setData("announcements", db.getData("announcements").filter(a => a.id !== id));
    audioEngine.play("click");
    this.renderNotices();
  }

  renderSettings() {
    const panel = document.getElementById("admin-tab-settings");
    if (!panel) return;
    panel.innerHTML = `
      <h2 style="font-weight:800;margin-bottom:24px;font-size:1.8rem;">⚙️ System Settings</h2>
      <div class="glass-panel" style="padding:32px;max-width:560px;">
        <h3 style="font-weight:700;margin-bottom:20px;">Admin Account</h3>
        <div style="display:flex;flex-direction:column;gap:14px;">
          <div style="display:flex;justify-content:space-between;padding:12px 0;border-bottom:1px solid var(--border-glass);">
            <span style="font-weight:600;">Email</span><span style="color:var(--text-muted);">admin@apexict.lk</span>
          </div>
          <div style="display:flex;justify-content:space-between;padding:12px 0;border-bottom:1px solid var(--border-glass);">
            <span style="font-weight:600;">Role</span><span class="badge badge-approved">Super Admin</span>
          </div>
          <div style="display:flex;justify-content:space-between;padding:12px 0;border-bottom:1px solid var(--border-glass);">
            <span style="font-weight:600;">Students Count</span><span style="color:var(--text-muted);">${db.getData("users").length}</span>
          </div>
          <div style="display:flex;justify-content:space-between;padding:12px 0;border-bottom:1px solid var(--border-glass);">
            <span style="font-weight:600;">Total Slips</span><span style="color:var(--text-muted);">${db.getData("slips").length}</span>
          </div>
          <div style="display:flex;justify-content:space-between;padding:12px 0;border-bottom:1px solid var(--border-glass);">
            <span style="font-weight:600;">Total Materials</span><span style="color:var(--text-muted);">${db.getData("materials").length}</span>
          </div>
        </div>
        <div style="margin-top:24px;display:flex;gap:12px;flex-wrap:wrap;">
          <button class="glow-btn glow-btn-purple" onclick="if(confirm('Reset all data?')){localStorage.removeItem('apex_v3_init');location.reload();}">
            <i class="fa-solid fa-rotate-right"></i> Reset Demo Data
          </button>
          <button class="outline-btn" onclick="app.logout()">
            <i class="fa-solid fa-arrow-right-from-bracket"></i> Logout
          </button>
        </div>
      </div>`;
  }
}

const adminDash = new AdminDashboard();
