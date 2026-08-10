/**
 * Apex ICT Academy — Student Dashboard Module (js/student.js)
 */

class StudentDashboard {
  constructor() {
    this.activeTab = "home";
    this.quiz = { active: false, id: null, q: 0, score: 0, timer: null };
  }

  init() {
    const session = JSON.parse(localStorage.getItem("apex_session") || "null");
    if (!session) return;
    const users = db.getData("users");
    const user = users.find(u => u.email === session.email);
    if (!user) return;
    gamificationEngine.updateXPUI(user.xp || 0, user.level || 1);
    this.renderHome(user);
    this.switchTab("home");
    document.querySelectorAll(".student-sidebar-link").forEach(link => {
      link.addEventListener("click", () => {
        const tab = link.dataset.tab;
        audioEngine.play("click");
        this.switchTab(tab);
      });
    });
  }

  switchTab(tab) {
    this.activeTab = tab;
    document.querySelectorAll(".student-sidebar-link").forEach(l => l.classList.toggle("active", l.dataset.tab === tab));
    document.querySelectorAll(".student-tab-panel").forEach(p => p.classList.add("d-none"));
    const panel = document.getElementById("student-tab-" + tab);
    if (panel) {
      panel.classList.remove("d-none");
      panel.classList.add("dash-tab-panel");
    }
    if (tab === "courses") this.renderCourses();
    if (tab === "recordings") this.renderRecordings();
    if (tab === "materials") this.renderMaterials();
    if (tab === "quizzes") this.renderQuizList();
    if (tab === "announcements") this.renderAnnouncements();
    if (tab === "slip") this.initSlipForm();
    if (tab === "profile") this.renderProfile();
    if (tab === "leaderboard") gamificationEngine.renderLeaderboard("leaderboard-container");
  }

  renderHome(user) {
    const paidCourses = db.getData("courses").filter(c => user.paidCourses?.includes(c.id));
    const slips = db.getData("slips").filter(s => s.studentEmail === user.email);
    const pending = slips.filter(s => s.status === "pending").length;
    const container = document.getElementById("student-tab-home");
    if (!container) return;
    container.innerHTML = `
      <div style="margin-bottom:32px;">
        <h1 style="font-size:2rem;font-weight:800;margin-bottom:8px;">Welcome back, ${user.name.split(" ")[0]} 👋</h1>
        <p style="color:var(--text-muted);">Continue your learning journey at Apex ICT Academy.</p>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:20px;margin-bottom:32px;">
        ${this._statCard("📚", "Enrolled Courses", paidCourses.length, "var(--color-primary)")}
        ${this._statCard("⭐", "XP Points", user.xp || 0, "var(--color-gold)")}
        ${this._statCard("🏆", "Level", user.level || 1, "var(--color-secondary)")}
        ${this._statCard("⏳", "Pending Slips", pending, "var(--color-pending)")}
      </div>
      <div class="glass-panel" style="padding:24px;margin-bottom:24px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
          <h3 style="font-weight:700;">⚡ XP Progress</h3>
          <span id="xp-label" style="font-size:0.9rem;color:var(--text-muted);">${user.xp || 0} XP</span>
        </div>
        <div class="xp-bar-bg"><div class="xp-bar-fill" id="xp-bar-fill" style="width:${(user.xp || 0) % 100}%"></div></div>
        <p style="margin-top:8px;font-size:0.85rem;color:var(--text-muted);">Level <span id="level-label">${user.level || 1}</span> — Keep attending classes and completing quizzes to level up!</p>
      </div>
      ${paidCourses.length ? `
        <h3 style="font-weight:700;margin-bottom:16px;">📖 My Courses</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:20px;">
          ${paidCourses.map(c => this._courseCard(c)).join("")}
        </div>
      ` : `<div class="glass-panel" style="padding:32px;text-align:center;color:var(--text-muted);">No courses enrolled yet. <a href="#" onclick="studentDash.switchTab('courses')" style="color:var(--color-primary);font-weight:700;">Browse Courses</a></div>`}`;
  }

  _statCard(icon, label, value, color) {
    return `
      <div class="glass-panel" style="padding:24px;display:flex;align-items:center;gap:16px;">
        <div style="width:52px;height:52px;border-radius:14px;background:${color}22;display:flex;align-items:center;justify-content:center;font-size:1.5rem;color:${color};">${icon}</div>
        <div><div style="font-size:1.8rem;font-weight:800;color:${color};">${value}</div><div style="font-size:0.85rem;color:var(--text-muted);">${label}</div></div>
      </div>`;
  }

  _courseCard(c) {
    return `
      <div class="glass-panel" style="overflow:hidden;cursor:pointer;" onclick="studentDash.switchTab('recordings')">
        <img src="${c.image}" style="width:100%;height:160px;object-fit:cover;border-radius:16px 16px 0 0;" alt="${c.title}">
        <div style="padding:20px;">
          <h4 style="font-weight:700;margin-bottom:8px;">${c.title}</h4>
          <p style="color:var(--text-muted);font-size:0.85rem;margin-bottom:12px;">${c.schedule}</p>
          <button class="glow-btn" style="width:100%;justify-content:center;" onclick="event.stopPropagation();studentDash.joinZoom('${c.id}')">
            <i class="fa-solid fa-video"></i> Join Zoom
          </button>
        </div>
      </div>`;
  }

  renderCourses() {
    const courses = db.getData("courses");
    const session = JSON.parse(localStorage.getItem("apex_session") || "null");
    const user = db.getData("users").find(u => u.email === session?.email);
    const panel = document.getElementById("student-tab-courses");
    if (!panel) return;
    panel.innerHTML = `
      <h2 style="font-weight:800;margin-bottom:24px;font-size:1.8rem;">📚 All Courses</h2>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:24px;">
        ${courses.map(c => {
          const enrolled = user?.paidCourses?.includes(c.id);
          return `
            <div class="glass-panel" style="overflow:hidden;">
              <img src="${c.image}" style="width:100%;height:180px;object-fit:cover;border-radius:16px 16px 0 0;" alt="${c.title}">
              <div style="padding:24px;">
                <div style="display:flex;gap:8px;margin-bottom:12px;">${c.tags.map(t => `<span class="badge badge-gold">${t}</span>`).join("")}</div>
                <h3 style="font-weight:700;margin-bottom:8px;">${c.title}</h3>
                <p style="color:var(--text-muted);font-size:0.88rem;margin-bottom:16px;">${c.description}</p>
                <p style="font-size:0.9rem;margin-bottom:16px;"><i class="fa-regular fa-clock" style="color:var(--color-primary);"></i> ${c.schedule}</p>
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <span style="font-size:1.3rem;font-weight:800;color:var(--color-accent);">Rs. ${c.price.toLocaleString()}/mo</span>
                  ${enrolled ? `<span class="badge badge-approved"><i class="fa-solid fa-check"></i> Enrolled</span>` : `<button class="glow-btn" onclick="studentDash.switchTab('slip')"><i class="fa-solid fa-upload"></i> Upload Slip</button>`}
                </div>
              </div>
            </div>`;
        }).join("")}
      </div>`;
  }

  renderRecordings() {
    const session = JSON.parse(localStorage.getItem("apex_session") || "null");
    const user = db.getData("users").find(u => u.email === session?.email);
    const allRecs = db.getData("recordings");
    const accessible = allRecs.filter(r => user?.paidCourses?.includes(r.courseId));
    const panel = document.getElementById("student-tab-recordings");
    if (!panel) return;
    if (!accessible.length) {
      panel.innerHTML = `<div class="glass-panel" style="padding:48px;text-align:center;color:var(--text-muted);">No recordings available yet. Enroll in a course to access recordings.</div>`;
      return;
    }
    panel.innerHTML = `
      <h2 style="font-weight:800;margin-bottom:24px;font-size:1.8rem;">🎬 Class Recordings</h2>
      <div id="player-container" class="d-none glass-panel" style="margin-bottom:24px;overflow:hidden;border-radius:20px;">
        <iframe id="recording-iframe" src="" frameborder="0" allowfullscreen
          style="width:100%;height:420px;display:block;border-radius:20px 20px 0 0;"></iframe>
        <div style="padding:20px;"><div id="player-title" style="font-weight:700;font-size:1.1rem;"></div><div id="player-desc" style="color:var(--text-muted);font-size:0.9rem;margin-top:6px;"></div></div>
      </div>
      <div style="display:flex;flex-direction:column;gap:14px;">
        ${accessible.map(r => `
          <div class="glass-panel" style="padding:20px;display:flex;align-items:center;gap:16px;cursor:pointer;"
            onclick="studentDash.playRecording('${r.id}')" id="rec-card-${r.id}">
            <div style="width:50px;height:50px;border-radius:14px;background:rgba(79,70,229,0.15);display:flex;align-items:center;justify-content:center;color:var(--color-primary);font-size:1.4rem;flex-shrink:0;">
              <i class="fa-solid fa-circle-play"></i>
            </div>
            <div style="flex:1;min-width:0;">
              <div style="font-weight:700;margin-bottom:4px;">${r.title}</div>
              <div style="font-size:0.85rem;color:var(--text-muted);">${r.description.substring(0, 80)}...</div>
            </div>
            <div style="text-align:right;flex-shrink:0;">
              <div style="font-size:0.85rem;font-weight:600;color:var(--color-primary);margin-bottom:8px;">${r.duration}</div>
              ${r.handout ? `<button class="outline-btn" style="font-size:0.78rem;padding:6px 12px;" onclick="event.stopPropagation();studentDash.viewHandout('${r.handout}')"><i class="fa-solid fa-file-pdf"></i> Notes</button>` : ""}
            </div>
          </div>`).join("")}
      </div>`;
  }

  playRecording(id) {
    const recs = db.getData("recordings");
    const rec = recs.find(r => r.id === id);
    if (!rec) return;
    audioEngine.play("click");
    gamificationEngine.addXP(30, "Watched Recording");
    const iframe = document.getElementById("recording-iframe");
    const titleEl = document.getElementById("player-title");
    const descEl = document.getElementById("player-desc");
    const container = document.getElementById("player-container");
    if (iframe) iframe.src = rec.url;
    if (titleEl) titleEl.textContent = rec.title;
    if (descEl) descEl.textContent = rec.description;
    if (container) container.classList.remove("d-none");
    container?.scrollIntoView({ behavior: "smooth" });
  }

  viewHandout(filename) {
    audioEngine.play("click");
    const modal = document.getElementById("pdf-viewer-modal");
    const frame = document.getElementById("pdf-viewer-frame");
    const titleEl = document.getElementById("pdf-viewer-title");
    if (modal) modal.classList.remove("d-none");
    if (titleEl) titleEl.textContent = filename;
    if (frame) frame.src = "https://drive.google.com/viewerng/viewer?embedded=true&url=https://www.w3.org/WAI/WCAG21/Techniques/pdf/pd-sample.pdf";
  }

  renderMaterials() {
    const materials = db.getData("materials");
    const panel = document.getElementById("student-tab-materials");
    if (!panel) return;
    const categories = [
      { key: "tutes", label: "📄 Tutorials & Handouts", icon: "fa-book-open" },
      { key: "pastpapers", label: "📋 Past Papers", icon: "fa-file-lines" },
      { key: "modelpapers", label: "📝 Model Papers", icon: "fa-clipboard-list" }
    ];
    panel.innerHTML = `<h2 style="font-weight:800;margin-bottom:24px;font-size:1.8rem;">📥 Study Materials</h2>`;
    categories.forEach(cat => {
      const items = materials.filter(m => m.category === cat.key);
      if (!items.length) return;
      panel.innerHTML += `
        <h3 style="font-weight:700;margin:24px 0 12px;">${cat.label}</h3>
        <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:24px;">
          ${items.map(m => `
            <div class="glass-panel" style="padding:16px 20px;display:flex;justify-content:space-between;align-items:center;gap:16px;">
              <div style="display:flex;align-items:center;gap:12px;">
                <i class="fa-solid ${cat.icon}" style="color:var(--color-primary);font-size:1.2rem;"></i>
                <div>
                  <div style="font-weight:600;">${m.title}</div>
                  <div style="font-size:0.8rem;color:var(--text-muted);">${m.course} • ${m.size}</div>
                </div>
              </div>
              <a href="${m.link}" target="_blank" class="glow-btn" style="white-space:nowrap;"><i class="fa-solid fa-download"></i> Download</a>
            </div>`).join("")}
        </div>`;
    });
  }

  renderQuizList() {
    const quizzes = db.getData("quizzes");
    const panel = document.getElementById("student-tab-quizzes");
    if (!panel) return;
    panel.innerHTML = `
      <h2 style="font-weight:800;margin-bottom:24px;font-size:1.8rem;">🧠 Practice Quizzes</h2>
      <div id="quiz-runner-area"></div>
      <div id="quiz-list-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:20px;">
        ${quizzes.map(q => `
          <div class="glass-panel" style="padding:24px;">
            <div style="font-size:2rem;margin-bottom:12px;">🧩</div>
            <h3 style="font-weight:700;margin-bottom:8px;">${q.title}</h3>
            <p style="color:var(--text-muted);font-size:0.88rem;margin-bottom:8px;">${q.subject}</p>
            <p style="font-size:0.85rem;margin-bottom:16px;color:var(--text-muted);">${q.questions.length} Questions • ${Math.floor(q.timeLimit / 60)} min</p>
            <button class="glow-btn" style="width:100%;justify-content:center;" onclick="studentDash.startQuiz('${q.id}')">
              <i class="fa-solid fa-play"></i> Start Quiz
            </button>
          </div>`).join("")}
      </div>`;
  }

  startQuiz(quizId) {
    audioEngine.play("click");
    const quizzes = db.getData("quizzes");
    const quiz = quizzes.find(q => q.id === quizId);
    if (!quiz) return;
    this.quiz = { active: true, data: quiz, q: 0, score: 0, timer: null, timeLeft: quiz.timeLimit, answers: [] };
    document.getElementById("quiz-list-grid")?.style && (document.getElementById("quiz-list-grid").style.display = "none");
    this._renderQuestion();
    this._startTimer();
  }

  _renderQuestion() {
    const { data, q } = this.quiz;
    const question = data.questions[q];
    const container = document.getElementById("quiz-runner-area");
    if (!container) return;
    const pct = Math.round((q / data.questions.length) * 100);
    container.innerHTML = `
      <div class="glass-panel" style="padding:32px;margin-bottom:24px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;">
          <span style="font-weight:700;color:var(--color-primary);">Q${q + 1} / ${data.questions.length}</span>
          <span id="quiz-timer" style="font-weight:700;color:var(--color-accent);font-size:1.1rem;">⏱ ${Math.floor(this.quiz.timeLeft / 60)}:${String(this.quiz.timeLeft % 60).padStart(2, "0")}</span>
        </div>
        <div style="width:100%;height:6px;background:rgba(255,255,255,0.1);border-radius:10px;margin-bottom:24px;">
          <div style="width:${pct}%;height:100%;background:linear-gradient(90deg,var(--color-primary),var(--color-accent));border-radius:10px;transition:width 0.3s;"></div>
        </div>
        <h3 style="font-weight:700;font-size:1.15rem;margin-bottom:24px;line-height:1.5;">${question.question}</h3>
        <div style="display:flex;flex-direction:column;gap:12px;">
          ${question.options.map((opt, i) => `
            <button style="padding:14px 18px;border-radius:12px;background:var(--bg-secondary);border:1.5px solid var(--border-glass);
              color:var(--text-main);text-align:left;cursor:pointer;font-size:0.95rem;font-weight:500;font-family:inherit;
              transition:all 0.2s;" id="quiz-opt-${i}"
              onmouseover="this.style.borderColor='var(--color-primary)';this.style.background='rgba(79,70,229,0.1)'"
              onmouseout="this.style.borderColor='var(--border-glass)';this.style.background='var(--bg-secondary)'"
              onclick="studentDash.answerQuiz(${i})">
              <span style="display:inline-flex;width:28px;height:28px;background:rgba(79,70,229,0.15);border-radius:50%;align-items:center;justify-content:center;font-weight:700;font-size:0.85rem;margin-right:12px;">${String.fromCharCode(65 + i)}</span>
              ${opt}
            </button>`).join("")}
        </div>
      </div>`;
  }

  answerQuiz(answerIdx) {
    const { data, q } = this.quiz;
    const question = data.questions[q];
    const correct = answerIdx === question.correct;
    if (correct) {
      this.quiz.score++;
      audioEngine.play("success");
    } else {
      audioEngine.play("error");
    }
    // highlight answer
    document.querySelectorAll("[id^='quiz-opt-']").forEach((btn, i) => {
      btn.style.pointerEvents = "none";
      if (i === question.correct) { btn.style.background = "rgba(16,185,129,0.2)"; btn.style.borderColor = "#10b981"; }
      if (i === answerIdx && !correct) { btn.style.background = "rgba(239,68,68,0.2)"; btn.style.borderColor = "#ef4444"; }
    });
    const explanationEl = document.createElement("div");
    explanationEl.style.cssText = "margin-top:16px;padding:14px;background:rgba(79,70,229,0.1);border-radius:12px;border-left:3px solid var(--color-primary);font-size:0.9rem;";
    explanationEl.innerHTML = `<strong>💡 Explanation:</strong> ${question.explanation}`;
    document.getElementById("quiz-runner-area")?.querySelector(".glass-panel")?.appendChild(explanationEl);
    setTimeout(() => {
      this.quiz.q++;
      if (this.quiz.q >= data.questions.length) {
        this._finishQuiz();
      } else {
        this._renderQuestion();
      }
    }, 2200);
  }

  _startTimer() {
    this.quiz.timer = setInterval(() => {
      this.quiz.timeLeft--;
      const el = document.getElementById("quiz-timer");
      if (el) el.textContent = `⏱ ${Math.floor(this.quiz.timeLeft / 60)}:${String(this.quiz.timeLeft % 60).padStart(2, "0")}`;
      if (this.quiz.timeLeft <= 0) { clearInterval(this.quiz.timer); this._finishQuiz(); }
    }, 1000);
  }

  _finishQuiz() {
    clearInterval(this.quiz.timer);
    const { score, data } = this.quiz;
    const total = data.questions.length;
    const pct = Math.round((score / total) * 100);
    const xpEarned = score * 10;
    gamificationEngine.addXP(xpEarned, "Completed Quiz");
    audioEngine.play("fanfare");
    document.getElementById("quiz-runner-area").innerHTML = `
      <div class="glass-panel" style="padding:48px;text-align:center;margin-bottom:24px;">
        <div style="font-size:4rem;margin-bottom:16px;">${pct >= 80 ? "🏆" : pct >= 60 ? "✅" : "📝"}</div>
        <h2 style="font-size:2rem;font-weight:800;margin-bottom:8px;">${pct >= 80 ? "Outstanding!" : pct >= 60 ? "Well Done!" : "Keep Practicing!"}</h2>
        <p style="color:var(--text-muted);margin-bottom:24px;">${data.title}</p>
        <div style="font-size:3rem;font-weight:900;color:var(--color-primary);margin-bottom:8px;">${score}/${total}</div>
        <div style="font-size:1.1rem;margin-bottom:24px;color:var(--text-muted);">Score: ${pct}% • +${xpEarned} XP Earned</div>
        <button class="glow-btn" onclick="studentDash.renderQuizList()"><i class="fa-solid fa-list"></i> Back to Quizzes</button>
      </div>`;
    document.getElementById("quiz-list-grid")?.style && (document.getElementById("quiz-list-grid").style.display = "");
  }

  renderAnnouncements() {
    const anns = db.getData("announcements");
    const panel = document.getElementById("student-tab-announcements");
    if (!panel) return;
    panel.innerHTML = `
      <h2 style="font-weight:800;margin-bottom:24px;font-size:1.8rem;">📢 Announcements</h2>
      <div style="display:flex;flex-direction:column;gap:16px;">
        ${anns.map((a, i) => `
          <div class="glass-panel" style="padding:24px;border-left:4px solid ${i === 0 ? 'var(--color-primary)' : 'var(--border-glass)'};">
            <div style="display:flex;justify-content:space-between;margin-bottom:8px;">
              <h3 style="font-weight:700;">${a.title}</h3>
              <span style="font-size:0.85rem;color:var(--text-muted);">${a.date}</span>
            </div>
            <p style="color:var(--text-muted);font-size:0.95rem;">${a.body}</p>
          </div>`).join("")}
      </div>`;
  }

  initSlipForm() {
    const panel = document.getElementById("student-tab-slip");
    if (!panel || panel.dataset.initialized) return;
    panel.dataset.initialized = "true";
    const courses = db.getData("courses");
    const session = JSON.parse(localStorage.getItem("apex_session") || "null");
    const slips = db.getData("slips").filter(s => s.studentEmail === session?.email);
    panel.innerHTML = `
      <h2 style="font-weight:800;margin-bottom:8px;font-size:1.8rem;">💳 Fee Payment Slip</h2>
      <p style="color:var(--text-muted);margin-bottom:32px;">Upload your bank transfer receipt for fee clearance. Bank: People's Bank | Account: 123-456-789-0</p>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:32px;">
        <div class="glass-panel" style="padding:32px;">
          <h3 style="font-weight:700;margin-bottom:24px;">Submit New Slip</h3>
          <div style="display:flex;flex-direction:column;gap:16px;">
            <div>
              <label style="display:block;margin-bottom:6px;font-weight:600;font-size:0.9rem;">Course *</label>
              <select class="form-input" id="slip-course">
                ${courses.map(c => `<option value="${c.id}">${c.title} — Rs. ${c.price}/mo</option>`).join("")}
              </select>
            </div>
            <div>
              <label style="display:block;margin-bottom:6px;font-weight:600;font-size:0.9rem;">Payment Month *</label>
              <input type="month" class="form-input" id="slip-month" value="${new Date().toISOString().substring(0, 7)}">
            </div>
            <div>
              <label style="display:block;margin-bottom:6px;font-weight:600;font-size:0.9rem;">Amount Paid (Rs.) *</label>
              <input type="number" class="form-input" id="slip-amount" placeholder="e.g. 3000">
            </div>
            <div>
              <label style="display:block;margin-bottom:6px;font-weight:600;font-size:0.9rem;">Notes</label>
              <input type="text" class="form-input" id="slip-notes" placeholder="e.g. Bank of Ceylon transfer">
            </div>
            <button class="glow-btn" onclick="studentDash.submitSlip()" style="justify-content:center;padding:14px;font-size:1rem;">
              <i class="fa-solid fa-paper-plane"></i> Submit Slip
            </button>
          </div>
        </div>
        <div>
          <h3 style="font-weight:700;margin-bottom:16px;">My Slip History</h3>
          <div style="display:flex;flex-direction:column;gap:12px;" id="slip-history-list">
            ${slips.length ? slips.map(s => `
              <div class="glass-panel" style="padding:16px 20px;">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <div>
                    <div style="font-weight:700;">${s.courseTitle}</div>
                    <div style="font-size:0.85rem;color:var(--text-muted);">${s.month} • Rs. ${parseInt(s.amount).toLocaleString()}</div>
                  </div>
                  <span class="badge badge-${s.status}">${s.status}</span>
                </div>
              </div>`).join("") : `<div class="glass-panel" style="padding:24px;text-align:center;color:var(--text-muted);">No slips submitted yet.</div>`}
          </div>
        </div>
      </div>`;
  }

  submitSlip() {
    const session = JSON.parse(localStorage.getItem("apex_session") || "null");
    if (!session) return;
    const courseId = document.getElementById("slip-course")?.value;
    const month = document.getElementById("slip-month")?.value;
    const amount = document.getElementById("slip-amount")?.value;
    const notes = document.getElementById("slip-notes")?.value || "";
    if (!courseId || !month || !amount) {
      audioEngine.play("error");
      alert("Please fill in all required fields.");
      return;
    }
    const courses = db.getData("courses");
    const course = courses.find(c => c.id === courseId);
    const slip = {
      id: "slip-" + Date.now(),
      studentEmail: session.email,
      studentName: session.name,
      courseId, courseTitle: course?.title || courseId,
      month: new Date(month + "-01").toLocaleDateString("en-LK", { month: "long", year: "numeric" }),
      amount, notes,
      date: new Date().toISOString().split("T")[0],
      imageUrl: "",
      status: "pending"
    };
    const slips = db.getData("slips");
    slips.push(slip);
    db.setData("slips", slips);
    gamificationEngine.addXP(15, "Uploaded Slip");
    audioEngine.play("success");
    this.initSlipForm();
    delete document.getElementById("student-tab-slip")?.dataset.initialized;
    this.initSlipForm();
    alert("✅ Slip submitted successfully! Admin will review within 24 hours.");
  }

  renderProfile() {
    const session = JSON.parse(localStorage.getItem("apex_session") || "null");
    if (!session) return;
    const user = db.getData("users").find(u => u.email === session.email);
    if (!user) return;
    const panel = document.getElementById("student-tab-profile");
    if (!panel) return;
    panel.innerHTML = `
      <h2 style="font-weight:800;margin-bottom:24px;font-size:1.8rem;">👤 My Profile</h2>
      <div class="glass-panel" style="padding:36px;max-width:560px;">
        <div style="display:flex;align-items:center;gap:20px;margin-bottom:32px;">
          <div style="width:72px;height:72px;border-radius:50%;background:linear-gradient(135deg,var(--color-primary),var(--color-secondary));display:flex;align-items:center;justify-content:center;font-size:2rem;font-weight:800;color:#fff;">${user.name.charAt(0)}</div>
          <div>
            <div style="font-size:1.3rem;font-weight:800;">${user.name}</div>
            <div style="color:var(--text-muted);">${user.email}</div>
            <div class="xp-display-badge badge badge-gold" style="margin-top:6px;">⭐ ${user.xp || 0} XP</div>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:12px;">
          ${[["📱 Phone", user.phone || "Not set"], ["📅 Joined", user.joinedDate || "—"], ["📚 Courses Enrolled", (user.paidCourses?.length || 0)], ["🏆 Level", user.level || 1], ["⭐ Total XP", user.xp || 0]].map(([l, v]) => `
            <div style="display:flex;justify-content:space-between;padding:12px 0;border-bottom:1px solid var(--border-glass);">
              <span style="font-weight:600;">${l}</span>
              <span style="color:var(--text-muted);">${v}</span>
            </div>`).join("")}
        </div>
      </div>`;
  }

  joinZoom(courseId) {
    const course = db.getData("courses").find(c => c.id === courseId);
    if (!course) return;
    if (course.zoomActive) {
      audioEngine.play("success");
      window.open(course.zoomLink, "_blank");
    } else {
      audioEngine.play("error");
      alert("🔴 Live class is not active right now. Check announcements for the next class schedule.");
    }
  }
}

const studentDash = new StudentDashboard();
