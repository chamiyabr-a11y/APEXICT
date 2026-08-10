const _StudentTabAssignmentsClass = class StudentTabAssignments {
  constructor(container) {
    this.container = container;
    this.activeTab = 'assignments';
    this.activeQuiz = null;
    this.quizAnswers = {};
    this.quizTimer = null;
    this.timeRemaining = 0;
  }

  render() {
    this.container.innerHTML = `
      <div class="assignments-container" style="display: flex; flex-direction: column; height: 100%; gap: var(--space-md);">
        <header class="assignments-header" style="background: var(--bg-surface); padding: var(--space-md); border-radius: var(--radius-lg); box-shadow: var(--shadow-sm); display: flex; gap: var(--space-md);">
          <button class="tab-btn ${this.activeTab === 'assignments' ? 'active' : ''}" data-tab="assignments" style="padding: var(--space-sm) var(--space-md); background: ${this.activeTab === 'assignments' ? 'var(--color-primary)' : 'var(--bg-surface-elevated)'}; color: ${this.activeTab === 'assignments' ? 'white' : 'var(--text-primary)'}; border: 1px solid var(--border-color); border-radius: var(--radius-md); cursor: pointer; font-weight: 600;">📚 Assignments</button>
          <button class="tab-btn ${this.activeTab === 'quizzes' ? 'active' : ''}" data-tab="quizzes" style="padding: var(--space-sm) var(--space-md); background: ${this.activeTab === 'quizzes' ? 'var(--color-primary)' : 'var(--bg-surface-elevated)'}; color: ${this.activeTab === 'quizzes' ? 'white' : 'var(--text-primary)'}; border: 1px solid var(--border-color); border-radius: var(--radius-md); cursor: pointer; font-weight: 600;">🧠 Online Quizzes</button>
          <button class="tab-btn ${this.activeTab === 'slips' ? 'active' : ''}" data-tab="slips" style="padding: var(--space-sm) var(--space-md); background: ${this.activeTab === 'slips' ? 'var(--color-primary)' : 'var(--bg-surface-elevated)'}; color: ${this.activeTab === 'slips' ? 'white' : 'var(--text-primary)'}; border: 1px solid var(--border-color); border-radius: var(--radius-md); cursor: pointer; font-weight: 600;">💳 Bank Slips & Ledger</button>
        </header>

        <main class="assignments-content" style="flex: 1; background: var(--bg-surface); border-radius: var(--radius-lg); padding: var(--space-lg); box-shadow: var(--shadow-md); overflow-y: auto;">
          <div id="assignments-workspace" style="display: flex; flex-direction: column; gap: var(--space-md); height: 100%;">
          </div>
        </main>
      </div>
    `;

    this.bindEvents();
    this.updateWorkspace();
  }

  bindEvents() {
    const tabs = this.container.querySelectorAll('.tab-btn');
    tabs.forEach(tab => {
      tab.addEventListener('click', (e) => {
        tabs.forEach(t => {
          t.classList.remove('active');
          t.style.background = 'var(--bg-surface-elevated)';
          t.style.color = 'var(--text-primary)';
        });
        e.currentTarget.classList.add('active');
        e.currentTarget.style.background = 'var(--color-primary)';
        e.currentTarget.style.color = 'white';
        
        this.activeTab = e.currentTarget.dataset.tab;
        this.updateWorkspace();
        if (window.audioEngine) window.audioEngine.play('click');
      });
    });
  }

  updateWorkspace() {
    const workspace = this.container.querySelector('#assignments-workspace');
    if (!workspace) return;
    
    if (this.activeTab === 'assignments') {
      this.renderAssignments(workspace);
    } else if (this.activeTab === 'quizzes') {
      this.renderQuizzes(workspace);
    } else if (this.activeTab === 'slips') {
      this.renderSlips(workspace);
    }
  }

  renderAssignments(workspace) {
    workspace.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <h2 style="margin: 0; color: var(--text-primary);">Assignment Portal</h2>
        <div style="display: flex; gap: 10px;">
          <span style="padding: 4px 12px; background: rgba(16, 185, 129, 0.2); color: var(--color-secondary); border-radius: var(--radius-full); font-size: 14px; font-weight: bold;">3 Active</span>
          <span style="padding: 4px 12px; background: rgba(79, 70, 229, 0.2); color: var(--color-primary); border-radius: var(--radius-full); font-size: 14px; font-weight: bold;">2 Submitted</span>
        </div>
      </div>

      <div style="background: var(--bg-surface-elevated); padding: var(--space-md); border-radius: var(--radius-md); border-left: 4px solid var(--color-danger); display: flex; flex-direction: column; gap: var(--space-sm);">
        <div style="display: flex; justify-content: space-between;">
          <h3 style="margin: 0; color: var(--text-primary);">Python Basics - Loops & Arrays Assignment</h3>
          <span style="color: var(--color-danger); font-weight: bold; display: flex; align-items: center; gap: 5px;">
            ⏱️ Due in 2 Days
          </span>
        </div>
        <p style="margin: 0; color: var(--text-secondary); font-size: 14px;">Write a script to reverse an array using a for loop. Submit script file or paste your Python solution.</p>
        
        <div style="display: flex; gap: var(--space-md); margin-top: var(--space-sm);">
          <div style="flex: 1; border: 2px dashed var(--border-color); border-radius: var(--radius-md); padding: var(--space-lg); text-align: center; color: var(--text-muted); cursor: pointer;" onclick="window.uiUtils?.showToast('Select code file to upload', 'info')">
            📁 Click to choose solution file (.py, .txt)
          </div>
          <div style="display: flex; flex-direction: column; gap: var(--space-sm); justify-content: center;">
            <button onclick="window.studentRouter?.switchTab('sandbox')" style="padding: var(--space-sm) var(--space-md); background: var(--color-primary); color: white; border: none; border-radius: var(--radius-md); cursor: pointer; font-weight: bold;">Open Sandbox to Write Code</button>
            <button onclick="window.uiUtils?.showToast('Assignment Submitted Successfully!', 'success')" style="padding: var(--space-sm) var(--space-md); background: var(--color-secondary); color: white; border: none; border-radius: var(--radius-md); cursor: pointer; font-weight: bold;">Submit Solution</button>
          </div>
        </div>
      </div>
    `;
  }

  renderQuizzes(workspace) {
    const quizzes = window.db ? (window.db.getData('quizzes') || []) : [];

    if (this.activeQuiz) {
      this.renderQuizRunner(workspace);
      return;
    }

    workspace.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: var(--space-sm);">
        <h2 style="margin: 0; color: var(--text-primary);">Available Online Quizzes</h2>
        <span class="text-muted" style="font-size: 0.85rem;">Test your ICT knowledge and earn +50 XP per quiz</span>
      </div>

      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: var(--space-md);">
        ${quizzes.map(q => `
          <div style="background: var(--bg-surface-elevated); padding: var(--space-lg); border-radius: var(--radius-md); border: 1px solid var(--border-color); display: flex; flex-direction: column; justify-content: space-between; gap: var(--space-md);">
            <div>
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                <span style="background: var(--color-primary); color: white; padding: 2px 8px; border-radius: 4px; font-size: 0.75rem; font-weight: bold;">${window.uiUtils.escapeHtml(q.subject || 'ICT')}</span>
                <span class="text-muted" style="font-size: 0.8rem;">⏱️ ${Math.floor((q.timeLimit || 1200)/60)} mins</span>
              </div>
              <h3 style="margin: 0; color: var(--text-primary); font-size: 1.1rem; font-weight: 700;">${window.uiUtils.escapeHtml(q.title)}</h3>
              <p style="margin: 4px 0 0 0; color: var(--text-secondary); font-size: 0.85rem;">${(q.questions || []).length} Multiple Choice Questions</p>
            </div>
            
            <button class="start-quiz-btn" data-id="${q.id}" style="width: 100%; padding: var(--space-sm) var(--space-md); background: var(--color-secondary); color: white; border: none; border-radius: var(--radius-md); cursor: pointer; font-weight: bold;">
              🚀 Start Quiz Now
            </button>
          </div>
        `).join('')}
      </div>
    `;

    workspace.querySelectorAll('.start-quiz-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const qid = e.currentTarget.getAttribute('data-id');
        this.activeQuiz = quizzes.find(q => q.id === qid);
        this.quizAnswers = {};
        this.renderQuizzes(workspace);
      });
    });
  }

  renderQuizRunner(workspace) {
    const q = this.activeQuiz;
    const questions = q.questions || [];

    workspace.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <div>
          <button id="btn-exit-quiz" style="background: transparent; border: none; color: var(--text-muted); cursor: pointer; font-weight: bold; font-size: 0.9rem; margin-bottom: 4px;">← Back to Quizzes</button>
          <h2 style="margin: 0; color: var(--text-primary);">${window.uiUtils.escapeHtml(q.title)}</h2>
        </div>
        <span style="background: var(--color-danger); color: white; padding: 6px 14px; border-radius: var(--radius-full); font-weight: bold; font-size: 0.9rem;">
          ${questions.length} Questions
        </span>
      </div>

      <form id="quiz-form" style="display: flex; flex-direction: column; gap: var(--space-lg); margin-top: var(--space-md);">
        ${questions.map((item, idx) => `
          <div style="background: var(--bg-surface-elevated); padding: var(--space-md); border-radius: var(--radius-md); border: 1px solid var(--border-color);">
            <div style="font-weight: 700; color: var(--text-primary); font-size: 1rem; margin-bottom: var(--space-sm);">
              Q${idx + 1}. ${window.uiUtils.escapeHtml(item.q)}
            </div>
            
            <div style="display: flex; flex-direction: column; gap: 8px;">
              ${(item.options || []).map((opt, optIdx) => `
                <label style="padding: 10px 14px; background: var(--bg-main); border: 1px solid var(--border-color); border-radius: var(--radius-sm); cursor: pointer; display: flex; align-items: center; gap: 10px; color: var(--text-primary);">
                  <input type="radio" name="q_${idx}" value="${optIdx}" style="accent-color: var(--color-primary);">
                  ${window.uiUtils.escapeHtml(opt)}
                </label>
              `).join('')}
            </div>
          </div>
        `).join('')}

        <button type="submit" style="padding: var(--space-md); background: var(--color-primary); color: white; border: none; border-radius: var(--radius-md); font-weight: bold; font-size: 1rem; cursor: pointer;">
          Submit Quiz Answers
        </button>
      </form>
    `;

    workspace.querySelector('#btn-exit-quiz').addEventListener('click', () => {
      this.activeQuiz = null;
      this.updateWorkspace();
    });

    workspace.querySelector('#quiz-form').addEventListener('submit', (e) => {
      e.preventDefault();
      
      let score = 0;
      questions.forEach((item, idx) => {
        const selected = e.target.querySelector(`input[name="q_${idx}"]:checked`);
        if (selected && Number(selected.value) === item.ans) {
          score++;
        }
      });

      const scorePct = Math.round((score / questions.length) * 100);
      const session = window.authManager ? window.authManager.getSession() : null;

      // Award XP
      if (window.gamificationEngine) {
        window.gamificationEngine.addXP(50, `Completed Quiz: ${q.title} (${scorePct}%)`);
      }

      // Save Quiz Result
      const results = window.db.getData('quizResults') || [];
      results.unshift({
        id: Date.now(),
        user: session?.email || 'sajith@gmail.com',
        quizTitle: q.title,
        score: scorePct,
        date: new Date().toISOString()
      });
      window.db.setData('quizResults', results);

      if (window.uiUtils) {
        window.uiUtils.showToast(`Quiz Completed! Score: ${scorePct}% (+50 XP)`, 'success');
      }
      if (window.audioEngine) window.audioEngine.play('fanfare');

      this.activeQuiz = null;
      this.updateWorkspace();
    });
  }

  renderSlips(workspace) {
    const session = window.authManager ? window.authManager.getSession() : null;
    const courses = window.db ? (window.db.getData('courses') || []) : [];
    const allSlips = window.db ? (window.db.getData('slips') || []) : [];
    
    // Filter slips for logged in student
    const mySlips = allSlips.filter(s => s.user === (session?.email));

    workspace.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: var(--space-sm);">
        <div>
          <h2 style="margin: 0; color: var(--text-primary);">Bank Slip Upload & Payment Ledger</h2>
          <p class="text-muted" style="margin: 0; font-size: 0.85rem;">Upload monthly course fee slips for admin review and access activation.</p>
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-xl);">
        
        <!-- Upload Form -->
        <div style="background: var(--bg-surface-elevated); padding: var(--space-lg); border-radius: var(--radius-md); border: 1px solid var(--border-color);">
          <h3 style="margin-top: 0; color: var(--text-primary); font-size: 1.1rem; margin-bottom: var(--space-md);">📥 Submit New Payment Slip</h3>
          
          <form id="slip-upload-form" style="display: flex; flex-direction: column; gap: var(--space-md);">
            <div>
              <label style="display: block; color: var(--text-secondary); margin-bottom: 5px; font-size: 0.85rem; font-weight: bold;">Select Course</label>
              <select id="slip-course" style="width: 100%; padding: var(--space-sm); background: var(--bg-main); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: var(--radius-md);" required>
                ${courses.map(c => `<option value="${c.id}">${window.uiUtils.escapeHtml(c.title)}</option>`).join('')}
              </select>
            </div>

            <div>
              <label style="display: block; color: var(--text-secondary); margin-bottom: 5px; font-size: 0.85rem; font-weight: bold;">Select Month Module</label>
              <select id="slip-month" style="width: 100%; padding: var(--space-sm); background: var(--bg-main); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: var(--radius-md);" required>
              </select>
            </div>

            <div>
              <label style="display: block; color: var(--text-secondary); margin-bottom: 5px; font-size: 0.85rem; font-weight: bold;">Amount Paid (LKR)</label>
              <input type="number" id="slip-amount" style="width: 100%; padding: var(--space-sm); background: var(--bg-main); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: var(--radius-md);" required>
            </div>

            <div>
              <label style="display: block; color: var(--text-secondary); margin-bottom: 5px; font-size: 0.85rem; font-weight: bold;">Payment Reference / Depositor Name</label>
              <input type="text" id="slip-notes" placeholder="e.g., Bank of Ceylon Ref #12345" style="width: 100%; padding: var(--space-sm); background: var(--bg-main); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: var(--radius-md);">
            </div>

            <div>
              <label style="display: block; color: var(--text-secondary); margin-bottom: 5px; font-size: 0.85rem; font-weight: bold;">Upload Bank Slip Image / Receipt *</label>
              <input type="file" id="slip-file-input" accept="image/*" style="display: none;">
              <div id="slip-drop-zone" style="border: 2px dashed var(--border-color); border-radius: var(--radius-md); padding: var(--space-md); text-align: center; color: var(--text-muted); cursor: pointer; background: var(--bg-main); transition: all 0.2s;" onclick="document.getElementById('slip-file-input').click()">
                <div id="slip-drop-text">📷 Click to upload or select Bank Slip Image (Receipt)</div>
                <div id="slip-preview-container" style="display: none; margin-top: 8px;">
                  <img id="slip-preview-img" style="max-height: 140px; max-width: 100%; border-radius: 8px; border: 1px solid var(--border-color);">
                  <div style="font-size: 0.75rem; color: var(--color-secondary); margin-top: 4px; font-weight: bold;">✓ Image Selected</div>
                </div>
              </div>
            </div>

            <button type="submit" style="padding: var(--space-sm) var(--space-md); background: linear-gradient(135deg, var(--color-primary), var(--color-purple)); color: white; border: none; border-radius: var(--radius-md); font-weight: bold; cursor: pointer; font-size: 0.95rem;">
              🚀 Submit Slip for Admin Review
            </button>
          </form>
        </div>

        <!-- Ledger -->
        <div style="display: flex; flex-direction: column; gap: var(--space-md);">
          <h3 style="margin: 0; color: var(--text-primary); font-size: 1.1rem;">📜 Your Payment Ledger</h3>
          
          <div style="display: flex; flex-direction: column; gap: var(--space-sm); max-height: 440px; overflow-y: auto;">
            ${mySlips.length > 0 ? mySlips.map(s => {
              const statusColor = s.status === 'approved' ? 'var(--color-secondary)' : (s.status === 'rejected' ? 'var(--color-danger)' : 'var(--color-accent)');
              const statusLabel = s.status === 'approved' ? 'Approved' : (s.status === 'rejected' ? 'Rejected' : 'Pending Review');
              const slipImg = s.imageUrl || 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?auto=format&fit=crop&w=400&q=80';
              const methodBadge = s.paymentMethod === 'Online Gateway' 
                ? `<span style="background:rgba(16,185,129,0.15); color:var(--color-secondary); padding:2px 6px; border-radius:4px; font-size:0.75rem; font-weight:bold;"><i class="fas fa-credit-card"></i> Online Pay</span>`
                : `<span style="background:rgba(79,70,229,0.15); color:#4f46e5; padding:2px 6px; border-radius:4px; font-size:0.75rem; font-weight:bold;"><i class="fas fa-file-invoice"></i> Bank Slip</span>`;

              return `
                <div style="background: var(--bg-surface-elevated); padding: var(--space-md); border-radius: var(--radius-md); border-left: 4px solid ${statusColor}; border: 1px solid var(--border-color); display: flex; justify-content: space-between; align-items: center; gap: 1rem;">
                  <div style="flex: 1;">
                    <div style="display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
                      <strong style="color: var(--text-primary); font-size: 0.95rem;">${window.uiUtils.escapeHtml(s.courseTitle || 'ICT Course')} (${s.month || ''})</strong>
                      <div style="display:flex; gap:0.35rem; align-items:center;">
                        ${methodBadge}
                        <span style="background: ${statusColor}; color: white; padding: 2px 8px; border-radius: 4px; font-size: 0.75rem; font-weight: bold;">${statusLabel}</span>
                      </div>
                    </div>
                    
                    <div style="margin-top: 6px; font-size: 0.85rem; color: var(--text-secondary);">
                       <div>Amount: <strong style="color: var(--color-secondary);">LKR ${(s.amount || 0).toLocaleString()}</strong> • Date: ${s.date || 'Today'}</div>
                       <div style="color: var(--text-muted); font-size: 0.8rem; margin-top: 2px;">Ref: ${window.uiUtils.escapeHtml(s.notes || '-')}</div>
                       ${s.rejectionReason ? `<div style="color: var(--color-danger); font-size: 0.8rem; margin-top: 4px; font-weight: bold;">❌ Rejection Reason: ${window.uiUtils.escapeHtml(s.rejectionReason)}</div>` : ''}
                       ${s.status === 'approved' ? `
                       <div style="margin-top: 6px;">
                          <button type="button" onclick="if(window.studentRouter) window.studentRouter.switchTab('courses'); if(window.StudentTabCourses) window.StudentTabCourses.openUnlockedMonth('${s.courseId}', '${s.month}')" style="background:#4f46e5; color:white; border:none; padding:4px 10px; border-radius:6px; font-size:0.78rem; font-weight:bold; cursor:pointer;">
                            <i class="fas fa-play-circle"></i> Watch Lessons Now
                          </button>
                       </div>` : ''}
                    </div>
                  </div>
                  <div style="text-align: center;">
                    <img src="${slipImg}" alt="Slip Image" style="width: 50px; height: 50px; object-fit: cover; border-radius: 6px; border: 1px solid var(--border-color); cursor: pointer;" onclick="window.StudentTabAssignments.viewFullSlipImage('${s.id}')">
                    <button type="button" onclick="window.StudentTabAssignments.viewFullSlipImage('${s.id}')" style="display: block; margin-top: 4px; background: none; border: none; color: var(--color-primary); font-size: 0.75rem; font-weight: bold; cursor: pointer;">👁️ View</button>
                  </div>
                </div>
              `;
            }).join('') : '<p class="text-muted" style="text-align: center; padding: 2rem;">No payment slips submitted yet.</p>'}
          </div>
        </div>

      </div>
    `;

    // Setup dynamic Month selection and prices based on courseModules
    const courseSelect = workspace.querySelector('#slip-course');
    const monthSelect = workspace.querySelector('#slip-month');
    const amountInput = workspace.querySelector('#slip-amount');

    const fileInput = workspace.querySelector('#slip-file-input');
    const previewContainer = workspace.querySelector('#slip-preview-container');
    const previewImg = workspace.querySelector('#slip-preview-img');
    const dropText = workspace.querySelector('#slip-drop-text');
    let uploadedSlipDataUrl = '';

    if (fileInput) {
      fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = (evt) => {
            uploadedSlipDataUrl = evt.target.result;
            if (previewImg && previewContainer) {
              previewImg.src = uploadedSlipDataUrl;
              previewContainer.style.display = 'block';
              if (dropText) dropText.style.display = 'none';
            }
          };
          reader.readAsDataURL(file);
        }
      });
    }

    const updateMonths = () => {
      if (!courseSelect || !monthSelect) return;
      const courseId = courseSelect.value;
      const modules = window.db ? (window.db.getData('courseModules') || []) : [];
      const courseMods = modules.filter(m => m.courseId === courseId);

      if (courseMods.length > 0) {
        monthSelect.innerHTML = courseMods.map(m => `<option value="${m.month}" data-price="${m.price}">${window.uiUtils.escapeHtml(m.month)} (LKR ${m.price})</option>`).join('');
        amountInput.value = courseMods[0].price;
      } else {
        monthSelect.innerHTML = '<option value="">No Active Modules</option>';
        amountInput.value = '';
      }
    };

    if (courseSelect) {
      courseSelect.addEventListener('change', updateMonths);
      updateMonths();
    }

    if (monthSelect) {
      monthSelect.addEventListener('change', () => {
        const selectedOpt = monthSelect.options[monthSelect.selectedIndex];
        if (selectedOpt) {
          const price = selectedOpt.getAttribute('data-price');
          if (price) amountInput.value = price;
        }
      });
    }

    // Handle slip submit
    const form = workspace.querySelector('#slip-upload-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const courseId = courseSelect.value;
        const courseTitle = courseSelect.options[courseSelect.selectedIndex].text.split(' (')[0];
        const month = monthSelect.value;
        const amount = Number(amountInput.value || 3000);
        const notes = workspace.querySelector('#slip-notes').value;

        if (!month) {
          window.uiUtils?.showToast('Please select a month module.', 'error');
          return;
        }

        const newSlip = {
          id: 's_' + Date.now(),
          user: session?.email || 'sajith@gmail.com',
          studentName: session?.name || 'Sajith Fernando',
          courseId,
          courseTitle,
          month,
          amount,
          notes,
          imageUrl: uploadedSlipDataUrl || 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?auto=format&fit=crop&w=400&q=80',
          date: new Date().toISOString().split('T')[0],
          status: 'pending'
        };

        const slips = window.db.getData('slips') || [];
        slips.unshift(newSlip);
        window.db.setData('slips', slips);

        // Refresh admin badges if available
        if (window.refreshAdminBadges) window.refreshAdminBadges();

        if (window.uiUtils) window.uiUtils.showToast('✅ Bank slip submitted successfully! Admin will review.', 'success');
        if (window.audioEngine) window.audioEngine.play('success');

        this.renderSlips(workspace);
      });
    }
  }
};

window.StudentTabAssignments = {
  render(container) {
    if (!container) return;
    const inst = new _StudentTabAssignmentsClass(container);
    inst.render();
  },
  init(container) { this.render(container); },
  viewFullSlipImage(id) {
    const slips = window.db ? (window.db.getData('slips') || []) : [];
    const slip = slips.find(s => s.id == id);
    if (!slip) return;
    const imgUrl = slip.imageUrl || 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?auto=format&fit=crop&w=400&q=80';
    
    const modalHtml = `
      <div id="student-slip-modal-overlay" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.85); backdrop-filter: blur(4px); z-index: 99999; display: flex; align-items: center; justify-content: center; padding: 1.5rem; box-sizing: border-box;">
        <div style="background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: 16px; width: 100%; max-width: 520px; overflow: hidden; color: var(--text-primary); box-shadow: var(--shadow-lg);">
          <div style="padding: 1rem 1.5rem; background: var(--bg-surface-elevated); border-bottom: 1px solid var(--border-color); display: flex; justify-content: space-between; align-items: center;">
            <h3 style="margin: 0; font-size: 1.1rem; font-weight: 700;">🧾 Uploaded Bank Slip</h3>
            <button onclick="document.getElementById('student-slip-modal-overlay').remove()" style="background: none; border: none; color: var(--text-muted); font-size: 1.5rem; cursor: pointer;">&times;</button>
          </div>
          <div style="padding: 1.5rem; text-align: center;">
            <img src="${imgUrl}" alt="Bank Slip Image" style="max-width: 100%; max-height: 380px; object-fit: contain; border-radius: 8px; border: 1px solid var(--border-color); box-shadow: var(--shadow-md);">
            <div style="margin-top: 1rem; text-align: left; background: var(--bg-surface-elevated); padding: 1rem; border-radius: 8px; font-size: 0.85rem;">
              <div><strong>Course:</strong> ${window.uiUtils.escapeHtml(slip.courseTitle || 'ICT Course')} (${slip.month || ''})</div>
              <div><strong>Amount Paid:</strong> LKR ${(slip.amount || 0).toLocaleString()}</div>
              <div><strong>Bank Reference:</strong> ${window.uiUtils.escapeHtml(slip.notes || '-')}</div>
              <div><strong>Status:</strong> <span style="font-weight: bold; text-transform: uppercase;">${slip.status}</span></div>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHtml);
  }
};
