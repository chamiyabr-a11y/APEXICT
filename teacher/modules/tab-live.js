window.TeacherTabLive = {
    init(container) {
        this.container = container;
        this.render();
    },

    render() {
        if (!this.container) return;
        const session = window.authManager ? window.authManager.getSession() : {};
        const liveSessions = window.db ? (window.db.getData('liveSessions') || []) : [];
        const myLive = liveSessions.filter(s => s.teacherEmail === session.email || s.teacher === session.name);

        const esc = s => window.uiUtils?.escapeHtml(s || '') || (s || '');

        this.container.innerHTML = `
            <div style="padding:2rem;color:var(--text-primary);">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.5rem;flex-wrap:wrap;gap:1rem;">
                    <div>
                        <h2 style="font-size:1.75rem;font-weight:700;margin:0 0 0.25rem;">Live Zoom Classes</h2>
                        <p style="color:var(--text-muted);margin:0;font-size:0.875rem;">Schedule and broadcast live Zoom lectures for your student batches.</p>
                    </div>
                    <button onclick="window.TeacherTabLive.openScheduleModal()" style="padding:0.75rem 1.5rem;background:linear-gradient(135deg,#7C6FFF,#5B52CC);color:#fff;border:none;border-radius:8px;font-weight:700;font-size:0.9rem;cursor:pointer;display:flex;align-items:center;gap:8px;">
                        <i class="fa-solid fa-video"></i> Schedule New Live Class
                    </button>
                </div>

                <div style="background:var(--bg-surface);border-radius:14px;border:1px solid var(--border-color);overflow:hidden;">
                    ${this.renderLiveTable(myLive)}
                </div>
            </div>
            <div id="teacher-live-modal-root"></div>
        `;
    },

    renderLiveTable(sessions) {
        if (sessions.length === 0) {
            return `
                <div style="text-align:center;padding:60px 20px;color:var(--text-muted);">
                    <i class="fas fa-video-slash" style="font-size:3rem;margin-bottom:16px;opacity:.4;display:block;"></i>
                    <div style="font-size:1.1rem;font-weight:600;">No live classes scheduled yet</div>
                    <div style="font-size:.875rem;margin-top:6px;">Schedule a new Zoom lecture for your students to see it on their dashboard!</div>
                </div>
            `;
        }

        const esc = s => window.uiUtils?.escapeHtml(s || '') || (s || '');
        const rows = sessions.slice().reverse().map(s => `
            <tr style="border-bottom:1px solid var(--border-color);">
                <td style="padding:1rem;font-weight:600;font-size:.9rem;">${esc(s.title || s.topic)}</td>
                <td style="padding:1rem;color:var(--text-muted);font-size:.85rem;">${esc(s.courseTitle || s.course || 'All Batches')}</td>
                <td style="padding:1rem;font-size:.85rem;color:var(--text-muted);">${esc(s.schedule || (s.date + ' at ' + s.time))}</td>
                <td style="padding:1rem;">
                    <a href="${esc(s.zoomLink || s.link)}" target="_blank" style="color:#10b981;font-weight:700;text-decoration:none;font-size:.85rem;display:inline-flex;align-items:center;gap:4px;">
                        <i class="fa-solid fa-arrow-up-right-from-square"></i> Open Zoom Link
                    </a>
                </td>
                <td style="padding:1rem;white-space:nowrap;">
                    <button onclick="window.TeacherTabLive.deleteLive('${s.id}')" style="padding:.4rem .8rem;background:rgba(239,68,68,.12);color:#ef4444;border:1px solid #ef4444;border-radius:6px;cursor:pointer;font-size:.8rem;font-weight:600;">Delete</button>
                </td>
            </tr>
        `).join('');

        return `
            <div style="overflow-x:auto;">
                <table style="width:100%;border-collapse:collapse;font-size:.9rem;text-align:left;">
                    <thead>
                        <tr style="background:var(--bg-surface-elevated);color:var(--text-muted);">
                            <th style="padding:.875rem 1rem;">Lecture Title</th>
                            <th style="padding:.875rem 1rem;">Target Batch / Course</th>
                            <th style="padding:.875rem 1rem;">Schedule</th>
                            <th style="padding:.875rem 1rem;">Zoom Link</th>
                            <th style="padding:.875rem 1rem;">Actions</th>
                        </tr>
                    </thead>
                    <tbody>${rows}</tbody>
                </table>
            </div>
        `;
    },

    openScheduleModal() {
        const modal = document.getElementById('teacher-live-modal-root');
        const courses = window.db ? (window.db.getData('courses') || []) : [];
        const courseOptions = courses.map(c => `<option value="${window.uiUtils?.escapeHtml(c.title)}">${window.uiUtils?.escapeHtml(c.title)}</option>`).join('');

        modal.innerHTML = `
            <div style="position:fixed;inset:0;background:rgba(0,0,0,0.7);backdrop-filter:blur(8px);z-index:1000;display:flex;align-items:center;justify-content:center;padding:20px;">
                <div style="background:var(--bg-surface);border-radius:16px;border:1px solid var(--border-color);width:100%;max-width:480px;overflow:hidden;box-shadow:var(--shadow-xl);">
                    <div style="background:linear-gradient(135deg,#7C6FFF,#5B52CC);padding:20px 24px;display:flex;justify-content:space-between;align-items:center;color:#fff;">
                        <h3 style="margin:0;font-size:1.2rem;font-weight:700;">Schedule Live Zoom Lecture</h3>
                        <button onclick="document.getElementById('teacher-live-modal-root').innerHTML=''" style="background:rgba(255,255,255,0.2);border:none;color:#fff;width:32px;height:32px;border-radius:8px;cursor:pointer;">✕</button>
                    </div>

                    <div style="padding:24px;">
                        <div style="margin-bottom:14px;">
                            <label style="display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;">Lecture Title *</label>
                            <input type="text" id="live-title" placeholder="e.g. Python Functions & Loop Control" style="width:100%;padding:0.75rem 1rem;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;font-size:0.9rem;">
                        </div>

                        <div style="margin-bottom:14px;">
                            <label style="display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;">Course / Batch *</label>
                            <select id="live-course" style="width:100%;padding:0.75rem 1rem;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;font-size:0.9rem;">
                                <option value="All Batches">All ICT Batches</option>
                                ${courseOptions}
                            </select>
                        </div>

                        <div style="margin-bottom:14px;">
                            <label style="display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;">Schedule Details (e.g. Sunday 8:00 PM) *</label>
                            <input type="text" id="live-schedule" placeholder="e.g. Every Sunday 8:00 PM - 10:00 PM" style="width:100%;padding:0.75rem 1rem;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;font-size:0.9rem;">
                        </div>

                        <div style="margin-bottom:20px;">
                            <label style="display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;">Zoom Join Link *</label>
                            <input type="url" id="live-link" placeholder="https://zoom.us/j/1234567890" value="https://zoom.us/j/9876543210" style="width:100%;padding:0.75rem 1rem;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;font-size:0.9rem;">
                        </div>

                        <button onclick="window.TeacherTabLive.submitLiveSchedule()" style="width:100%;padding:0.85rem;background:linear-gradient(135deg,#7C6FFF,#5B52CC);color:#fff;border:none;border-radius:8px;font-weight:700;font-size:0.95rem;cursor:pointer;">
                            Publish Live Zoom Class
                        </button>
                    </div>
                </div>
            </div>
        `;
    },

    submitLiveSchedule() {
        const title = document.getElementById('live-title').value.trim();
        const course = document.getElementById('live-course').value;
        const schedule = document.getElementById('live-schedule').value.trim();
        const link = document.getElementById('live-link').value.trim();

        if (!title || !schedule || !link) {
            alert('Please fill in all required fields.');
            return;
        }

        const session = window.authManager ? window.authManager.getSession() : {};

        const newSession = {
            id: 'live-' + Date.now(),
            title: title,
            courseTitle: course,
            schedule: schedule,
            zoomLink: link,
            teacher: session.name || 'Instructor',
            teacherEmail: session.email,
            createdAt: new Date().toISOString()
        };

        const liveSessions = window.db ? (window.db.getData('liveSessions') || []) : [];
        liveSessions.push(newSession);
        window.db.setData('liveSessions', liveSessions);

        document.getElementById('teacher-live-modal-root').innerHTML = '';
        window.uiUtils?.showToast?.('Live class scheduled successfully!', 'success');
        this.render();
    },

    deleteLive(id) {
        if (!confirm('Delete this live class?')) return;
        const liveSessions = (window.db.getData('liveSessions') || []).filter(s => s.id !== id);
        window.db.setData('liveSessions', liveSessions);
        this.render();
    }
};
