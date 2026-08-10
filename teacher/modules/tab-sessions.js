window.TeacherTabSessions = {
    init(container) {
        this.container = container;
        this.render();
    },

    render() {
        if (!this.container) return;
        const session = window.authManager ? window.authManager.getSession() : {};
        const allSessions = window.db ? (window.db.getData('teacherSessions') || []) : [];
        const mySessions = allSessions.filter(s => s.teacherEmail === session.email);

        this.container.innerHTML = `
            <div style="padding:2rem;color:var(--text-primary);">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.5rem;flex-wrap:wrap;gap:1rem;">
                    <div>
                        <h2 style="font-size:1.75rem;font-weight:700;margin:0 0 0.25rem;">My 1-on-1 Sessions</h2>
                        <p style="color:var(--text-muted);margin:0;font-size:0.875rem;">Manage session requests, confirm times, or book sessions for your students.</p>
                    </div>
                    <button onclick="window.TeacherTabSessions.openBookModal()" style="padding:0.75rem 1.5rem;background:linear-gradient(135deg,#7C6FFF,#5B52CC);color:#fff;border:none;border-radius:8px;font-weight:700;font-size:0.9rem;cursor:pointer;display:flex;align-items:center;gap:8px;box-shadow:0 4px 15px rgba(124,111,255,0.3);">
                        <i class="fa-solid fa-calendar-plus"></i> Book Session for Student
                    </button>
                </div>

                <div style="background:var(--bg-surface);border-radius:14px;border:1px solid var(--border-color);overflow:hidden;">
                    ${this.renderSessionTable(mySessions)}
                </div>
            </div>
            <div id="teacher-session-modal-root"></div>
        `;
    },

    renderSessionTable(sessions) {
        if (sessions.length === 0) {
            return `<div style="text-align:center;padding:60px 20px;color:var(--text-muted);">
                <i class="fas fa-calendar-times" style="font-size:3rem;margin-bottom:16px;opacity:.4;display:block;"></i>
                <div style="font-size:1.1rem;font-weight:600;">No session bookings yet</div>
                <div style="font-size:.875rem;margin-top:6px;">Book a session for a student or wait for student bookings to appear here.</div>
                <button onclick="window.TeacherTabSessions.openBookModal()" style="margin-top:1rem;padding:0.6rem 1.4rem;background:linear-gradient(135deg,#7C6FFF,#5B52CC);color:#fff;border:none;border-radius:8px;font-weight:700;cursor:pointer;"><i class="fa-solid fa-calendar-plus"></i> Book First Session</button>
            </div>`;
        }

        const esc = s => window.uiUtils?.escapeHtml(s || '') || (s || '');
        const statusColors = { pending:'#f59e0b', confirmed:'#10b981', rejected:'#ef4444', completed:'#6366f1' };

        const rows = sessions.slice().reverse().map(s => {
            const sc = statusColors[s.status] || '#6b7280';
            const bookedBadge = s.bookedByTeacher
                ? '<span style="background:rgba(124,111,255,0.15);color:#7C6FFF;border:1px solid #7C6FFF55;border-radius:6px;padding:2px 7px;font-size:0.72rem;font-weight:700;margin-left:6px;">📋 Teacher Booked</span>'
                : '';

            // Check homework submission status for this session
            const hwSubs = window.db ? (window.db.getData('homeworkSubmissions') || []) : [];
            const hwSub = hwSubs.find(h => h.sessionId === s.id);
            const hwBadge = (s.status === 'completed' && s.homeworkAssigned)
                ? (hwSub
                    ? (hwSub.grade
                        ? `<span style="background:rgba(16,185,129,.14);color:#10b981;border:1px solid #10b98144;border-radius:6px;padding:2px 7px;font-size:.72rem;font-weight:700;margin-left:5px;">✅ Graded</span>`
                        : `<span style="background:rgba(245,158,11,.14);color:#f59e0b;border:1px solid #f59e0b44;border-radius:6px;padding:2px 7px;font-size:.72rem;font-weight:700;margin-left:5px;">📬 Submitted</span>`)
                    : `<span style="background:rgba(239,68,68,.1);color:#ef4444;border:1px solid #ef444444;border-radius:6px;padding:2px 7px;font-size:.72rem;font-weight:700;margin-left:5px;">⏳ Not Submitted</span>`)
                : '';

            return `
                <tr style="border-bottom:1px solid var(--border-color);">
                    <td style="padding:1rem;font-weight:600;font-size:.88rem;">${esc(s.studentName || s.studentEmail)}${bookedBadge}</td>
                    <td style="padding:1rem;font-size:.85rem;color:var(--text-muted);">${esc(s.studentEmail)}</td>
                    <td style="padding:1rem;font-size:.85rem;">${esc(s.topic || 'General ICT')}${hwBadge}</td>
                    <td style="padding:1rem;font-size:.85rem;color:var(--text-muted);">${esc(s.date)} ${esc(s.time)}</td>
                    <td style="padding:1rem;"><span style="background:${sc}22;color:${sc};border:1px solid ${sc}55;border-radius:99px;padding:3px 10px;font-size:.78rem;font-weight:700;">${(s.status||'').toUpperCase()}</span></td>
                    <td style="padding:1rem;white-space:nowrap;">
                        ${s.status === 'pending' ? `
                            <button onclick="window.TeacherTabSessions.updateStatus('${s.id}', 'confirmed')" style="padding:.4rem .8rem;background:rgba(16,185,129,.15);color:#10b981;border:1px solid #10b981;border-radius:6px;cursor:pointer;margin-right:4px;font-size:.8rem;font-weight:600;">✓ Confirm</button>
                            <button onclick="window.TeacherTabSessions.updateStatus('${s.id}', 'rejected')" style="padding:.4rem .8rem;background:rgba(239,68,68,.12);color:#ef4444;border:1px solid #ef4444;border-radius:6px;cursor:pointer;font-size:.8rem;font-weight:600;">✕ Reject</button>
                        ` : ''}
                        ${s.status === 'confirmed' ? `
                            <button onclick="window.TeacherTabSessions.updateStatus('${s.id}', 'completed')" style="padding:.4rem .8rem;background:rgba(99,102,241,.15);color:#6366f1;border:1px solid #6366f1;border-radius:6px;cursor:pointer;font-size:.8rem;font-weight:600;">✓ Complete</button>
                        ` : ''}
                        ${(s.status === 'completed' && hwSub && !hwSub.grade) ? `
                            <button onclick="window.TeacherTabSessions.openGradeModal('${s.id}')" style="padding:.4rem .8rem;background:rgba(245,158,11,.15);color:#f59e0b;border:1px solid #f59e0b;border-radius:6px;cursor:pointer;font-size:.8rem;font-weight:600;">📝 Grade HW</button>
                        ` : ''}
                        ${s.status === 'completed' ? `
                            <button onclick="window.TeacherTabSessions.openIssueCertModal('${s.id}')" style="padding:.4rem .8rem;background:rgba(245,158,11,.1);color:#f59e0b;border:1px solid #f59e0b44;border-radius:6px;cursor:pointer;font-size:.8rem;margin-left:3px;" title="Issue Certificate">🏆</button>
                        ` : ''}
                        <button onclick="window.TeacherTabSessions.startChatWithStudent('${esc(s.studentEmail)}')" style="padding:.4rem .8rem;background:rgba(124,111,255,.15);color:#7C6FFF;border:1px solid #7C6FFF;border-radius:6px;cursor:pointer;margin-left:3px;font-size:.8rem;font-weight:600;">💬 Chat</button>
                        <button onclick="window.TeacherTabSessions.deleteSession('${s.id}')" style="padding:.4rem .8rem;background:rgba(239,68,68,.12);color:#ef4444;border:1px solid #ef4444;border-radius:6px;cursor:pointer;margin-left:3px;font-size:.8rem;">🗑️</button>
                    </td>
                </tr>
            `;
        }).join('');

        return `
            <div style="overflow-x:auto;">
                <table style="width:100%;border-collapse:collapse;font-size:.9rem;text-align:left;">
                    <thead>
                        <tr style="background:var(--bg-surface-elevated);color:var(--text-muted);">
                            <th style="padding:.875rem 1rem;">Student Name</th>
                            <th style="padding:.875rem 1rem;">Email</th>
                            <th style="padding:.875rem 1rem;">Topic</th>
                            <th style="padding:.875rem 1rem;">Date &amp; Time</th>
                            <th style="padding:.875rem 1rem;">Status</th>
                            <th style="padding:.875rem 1rem;">Actions</th>
                        </tr>
                    </thead>
                    <tbody>${rows}</tbody>
                </table>
            </div>
        `;
    },

    openBookModal() {
        const session = window.authManager ? window.authManager.getSession() : {};
        const users = window.db ? (window.db.getData('users') || []) : [];
        const myStudents = users.filter(u => u.role === 'student' && u.selectedTeacherEmail === session.email);
        const esc = s => window.uiUtils?.escapeHtml(s || '') || (s || '');

        const studentOptions = myStudents.length > 0
            ? myStudents.map(u => `<option value="${esc(u.email)}">${esc(u.name)} — ${esc(u.email)}</option>`).join('')
            : `<option value="">-- No students assigned to you yet --</option>`;

        const today = new Date().toISOString().split('T')[0];

        const root = document.getElementById('teacher-session-modal-root');
        if (!root) return;
        root.innerHTML = `
        <div id="book-session-overlay" style="position:fixed;inset:0;background:rgba(0,0,0,0.72);z-index:9999;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(5px);" onclick="if(event.target===this)window.TeacherTabSessions.closeBookModal()">
            <div style="background:var(--bg-surface);border-radius:18px;padding:2rem;width:100%;max-width:520px;border:1px solid var(--border-color);box-shadow:0 24px 60px rgba(0,0,0,0.5);animation:slideUp .25s ease;">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:1.5rem;">
                    <div>
                        <h3 style="margin:0;font-size:1.3rem;font-weight:800;"><i class="fa-solid fa-calendar-plus" style="color:#7C6FFF;margin-right:8px;"></i>Book Session for Student</h3>
                        <p style="margin:6px 0 0;color:var(--text-muted);font-size:0.82rem;">Create a confirmed session on behalf of your student</p>
                    </div>
                    <button onclick="window.TeacherTabSessions.closeBookModal()" style="background:var(--bg-surface-elevated);border:1px solid var(--border-color);color:var(--text-muted);font-size:1rem;cursor:pointer;width:32px;height:32px;border-radius:8px;display:flex;align-items:center;justify-content:center;">✕</button>
                </div>

                <div style="display:flex;flex-direction:column;gap:1rem;">
                    <div>
                        <label style="font-size:0.82rem;font-weight:700;color:var(--text-muted);display:block;margin-bottom:6px;text-transform:uppercase;letter-spacing:0.5px;">Select Student *</label>
                        <select id="book-student-select" style="width:100%;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;padding:0.75rem;font-size:0.9rem;">
                            ${studentOptions}
                        </select>
                        ${myStudents.length === 0 ? '<p style="color:#ef4444;font-size:0.8rem;margin:4px 0 0;">Students must select you as their teacher first.</p>' : ''}
                    </div>
                    <div>
                        <label style="font-size:0.82rem;font-weight:700;color:var(--text-muted);display:block;margin-bottom:6px;text-transform:uppercase;letter-spacing:0.5px;">Session Topic *</label>
                        <input type="text" id="book-topic" placeholder="e.g., Python Loops Review, SQL Practice" style="width:100%;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;padding:0.75rem;font-size:0.9rem;box-sizing:border-box;">
                    </div>
                    <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;">
                        <div>
                            <label style="font-size:0.82rem;font-weight:700;color:var(--text-muted);display:block;margin-bottom:6px;text-transform:uppercase;letter-spacing:0.5px;">Date *</label>
                            <input type="date" id="book-date" value="${today}" min="${today}" style="width:100%;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;padding:0.75rem;font-size:0.9rem;box-sizing:border-box;">
                        </div>
                        <div>
                            <label style="font-size:0.82rem;font-weight:700;color:var(--text-muted);display:block;margin-bottom:6px;text-transform:uppercase;letter-spacing:0.5px;">Time *</label>
                            <input type="time" id="book-time" value="09:00" style="width:100%;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;padding:0.75rem;font-size:0.9rem;box-sizing:border-box;">
                        </div>
                    </div>
                    <div>
                        <label style="font-size:0.82rem;font-weight:700;color:var(--text-muted);display:block;margin-bottom:6px;text-transform:uppercase;letter-spacing:0.5px;">Notes (Optional)</label>
                        <textarea id="book-notes" placeholder="Any notes for the student..." rows="2" style="width:100%;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;padding:0.75rem;font-size:0.9rem;box-sizing:border-box;resize:vertical;"></textarea>
                    </div>
                </div>

                <div style="display:flex;gap:0.75rem;margin-top:1.75rem;">
                    <button onclick="window.TeacherTabSessions.closeBookModal()" style="flex:1;padding:0.75rem;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;font-weight:600;cursor:pointer;">Cancel</button>
                    <button onclick="window.TeacherTabSessions.submitBooking()" style="flex:2;padding:0.75rem;background:linear-gradient(135deg,#7C6FFF,#5B52CC);color:#fff;border:none;border-radius:8px;font-weight:700;cursor:pointer;box-shadow:0 4px 14px rgba(124,111,255,0.4);"><i class="fa-solid fa-check"></i> Confirm Booking</button>
                </div>
            </div>
        </div>`;
    },

    closeBookModal() {
        const root = document.getElementById('teacher-session-modal-root');
        if (root) root.innerHTML = '';
    },

    submitBooking() {
        const session = window.authManager ? window.authManager.getSession() : {};
        const studentEmail = document.getElementById('book-student-select')?.value || '';
        const topic = (document.getElementById('book-topic')?.value || '').trim();
        const date = document.getElementById('book-date')?.value || '';
        const time = document.getElementById('book-time')?.value || '';
        const notes = document.getElementById('book-notes')?.value || '';

        if (!studentEmail) { window.uiUtils?.showToast?.('Please select a student.', 'error'); return; }
        if (!topic) { window.uiUtils?.showToast?.('Please enter a session topic.', 'error'); return; }
        if (!date || !time) { window.uiUtils?.showToast?.('Please select date and time.', 'error'); return; }

        const users = window.db.getData('users') || [];
        const studentUser = users.find(u => u.email === studentEmail);

        const sessions = window.db.getData('teacherSessions') || [];
        sessions.push({
            id: 'ts-' + Date.now(),
            teacherEmail: session.email,
            teacherName: session.name,
            studentEmail,
            studentName: studentUser ? studentUser.name : studentEmail.split('@')[0],
            topic, date, time, notes,
            status: 'confirmed',
            bookedByTeacher: true,
            createdAt: new Date().toISOString()
        });
        window.db.setData('teacherSessions', sessions);
        window.uiUtils?.showToast?.('Session booked for ' + (studentUser?.name || studentEmail) + '!', 'success');
        this.closeBookModal();
        this.render();
    },

    updateStatus(sessionId, newStatus) {
        if (newStatus === 'completed') {
            this.openCompleteModal(sessionId);
            return;
        }
        const sessions = window.db.getData('teacherSessions') || [];
        const s = sessions.find(x => x.id === sessionId);
        if (s) {
            s.status = newStatus;
            window.db.setData('teacherSessions', sessions);
            window.uiUtils?.showToast?.(`Session updated to ${newStatus}.`, 'success');
            this.render();
        }
    },

    openCompleteModal(sessionId) {
        const sessions = window.db.getData('teacherSessions') || [];
        const s = sessions.find(x => x.id === sessionId);
        if (!s) return;
        const esc = s => window.uiUtils?.escapeHtml(s || '') || (s || '');

        const root = document.getElementById('teacher-session-modal-root');
        if (!root) return;
        root.innerHTML = `
        <div id="complete-session-overlay" style="position:fixed;inset:0;background:rgba(0,0,0,0.72);z-index:9999;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(5px);" onclick="if(event.target===this)window.TeacherTabSessions.closeBookModal()">
            <div style="background:var(--bg-surface);border-radius:18px;padding:2rem;width:100%;max-width:540px;border:1px solid var(--border-color);box-shadow:0 24px 60px rgba(0,0,0,0.5);">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:1.25rem;">
                    <div>
                        <h3 style="margin:0;font-size:1.3rem;font-weight:800;color:#6366f1;"><i class="fa-solid fa-clipboard-check" style="margin-right:8px;"></i>Complete Session &amp; Add Notes</h3>
                        <p style="margin:4px 0 0;color:var(--text-muted);font-size:0.82rem;">Student: <strong>${esc(s.studentName || s.studentEmail)}</strong> (${esc(s.topic || 'General')})</p>
                    </div>
                    <button onclick="window.TeacherTabSessions.closeBookModal()" style="background:var(--bg-surface-elevated);border:1px solid var(--border-color);color:var(--text-muted);font-size:1rem;cursor:pointer;width:32px;height:32px;border-radius:8px;display:flex;align-items:center;justify-content:center;">✕</button>
                </div>

                <div style="display:flex;flex-direction:column;gap:1rem;">
                    <div>
                        <label style="font-size:0.82rem;font-weight:700;color:var(--text-muted);display:block;margin-bottom:6px;text-transform:uppercase;letter-spacing:0.5px;">Session Notes / Covered Topics *</label>
                        <textarea id="comp-notes" placeholder="Summarize key topics covered and student performance..." rows="3" style="width:100%;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;padding:0.75rem;font-size:0.9rem;box-sizing:border-box;resize:vertical;">${esc(s.sessionNotes || '')}</textarea>
                    </div>
                    <div>
                        <label style="font-size:0.82rem;font-weight:700;color:var(--text-muted);display:block;margin-bottom:6px;text-transform:uppercase;letter-spacing:0.5px;">Recommended Homework / Action Items</label>
                        <input type="text" id="comp-hw" placeholder="e.g., Practice Tute 02 Questions 1-5, Revise Logic Gates" value="${esc(s.homeworkAssigned || '')}" style="width:100%;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;padding:0.75rem;font-size:0.9rem;box-sizing:border-box;">
                    </div>
                    <div>
                        <label style="font-size:0.82rem;font-weight:700;color:var(--text-muted);display:block;margin-bottom:6px;text-transform:uppercase;letter-spacing:0.5px;">Teacher Remarks &amp; Feedback</label>
                        <input type="text" id="comp-feedback" placeholder="e.g., Excellent grasp of loops, keep practicing!" value="${esc(s.teacherFeedback || '')}" style="width:100%;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;padding:0.75rem;font-size:0.9rem;box-sizing:border-box;">
                    </div>
                </div>

                <div style="display:flex;gap:0.75rem;margin-top:1.5rem;">
                    <button onclick="window.TeacherTabSessions.closeBookModal()" style="flex:1;padding:0.75rem;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;font-weight:600;cursor:pointer;">Cancel</button>
                    <button onclick="window.TeacherTabSessions.submitComplete('${esc(s.id)}')" style="flex:2;padding:0.75rem;background:linear-gradient(135deg,#6366f1,#4f46e5);color:#fff;border:none;border-radius:8px;font-weight:700;cursor:pointer;box-shadow:0 4px 14px rgba(99,102,241,0.35);"><i class="fa-solid fa-check-double"></i> Save &amp; Complete Session</button>
                </div>
            </div>
        </div>`;
    },

    submitComplete(sessionId) {
        const notes = (document.getElementById('comp-notes')?.value || '').trim();
        const hw = (document.getElementById('comp-hw')?.value || '').trim();
        const feedback = (document.getElementById('comp-feedback')?.value || '').trim();

        if (!notes) {
            window.uiUtils?.showToast?.('Please enter session notes.', 'error');
            return;
        }

        const sessions = window.db.getData('teacherSessions') || [];
        const s = sessions.find(x => x.id === sessionId);
        if (s) {
            s.status = 'completed';
            s.sessionNotes = notes;
            s.homeworkAssigned = hw;
            s.teacherFeedback = feedback;
            s.completedAt = new Date().toISOString();
            window.db.setData('teacherSessions', sessions);
            window.uiUtils?.showToast?.('Session completed & notes saved for student!', 'success');
            this.closeBookModal();
            this.render();
        }
    },

    deleteSession(sessionId) {
        if (!confirm('Delete this session?')) return;
        let sessions = window.db.getData('teacherSessions') || [];
        sessions = sessions.filter(s => s.id !== sessionId);
        window.db.setData('teacherSessions', sessions);
        window.uiUtils?.showToast?.('Session deleted.', 'success');
        this.render();
    },

    startChatWithStudent(studentEmail) {
        if (window.teacherRouter) {
            window.teacherRouter.switchTab('chat');
            setTimeout(() => {
                if (window.TeacherTabChat && window.TeacherTabChat.selectChatPartner) {
                    window.TeacherTabChat.selectChatPartner(studentEmail);
                }
            }, 100);
        }
    },

    // ─── GRADE HOMEWORK ────────────────────────────────────────────────────
    openGradeModal(sessionId) {
        const sessions = window.db ? (window.db.getData('teacherSessions') || []) : [];
        const s = sessions.find(x => x.id === sessionId);
        const hwSubs = window.db ? (window.db.getData('homeworkSubmissions') || []) : [];
        const sub = hwSubs.find(h => h.sessionId === sessionId);
        if (!s || !sub) return;
        const esc = v => window.uiUtils?.escapeHtml(v||'') || (v||'');
        const root = document.getElementById('teacher-session-modal-root');
        if (!root) return;
        root.innerHTML = `
        <div id="grade-hw-overlay" style="position:fixed;inset:0;background:rgba(0,0,0,0.72);z-index:9999;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(5px);padding:20px;">
            <div style="background:var(--bg-surface);border-radius:18px;padding:2rem;width:100%;max-width:520px;border:1px solid var(--border-color);box-shadow:0 24px 60px rgba(0,0,0,0.5);">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:1.25rem;">
                    <div>
                        <h3 style="margin:0;font-size:1.2rem;font-weight:800;color:#f59e0b;">📝 Grade Homework</h3>
                        <p style="margin:5px 0 0;color:var(--text-muted);font-size:.83rem;"><strong>Student:</strong> ${esc(sub.studentName||sub.studentEmail)} &nbsp;|&nbsp; <strong>Topic:</strong> ${esc(s.topic)}</p>
                    </div>
                    <button onclick="window.TeacherTabSessions.closeBookModal()" style="background:var(--bg-surface-elevated);border:1px solid var(--border-color);color:var(--text-muted);cursor:pointer;width:32px;height:32px;border-radius:8px;">✕</button>
                </div>

                <div style="background:var(--bg-surface-elevated);border-radius:10px;padding:14px;margin-bottom:14px;border:1px solid var(--border-color);">
                    <div style="font-size:.72rem;color:#7C6FFF;font-weight:700;text-transform:uppercase;margin-bottom:6px;">📬 Student Submission</div>
                    <div style="font-size:.88rem;line-height:1.6;color:var(--text-primary);white-space:pre-wrap;max-height:150px;overflow-y:auto;">${esc(sub.submission)}</div>
                </div>

                <div style="display:flex;flex-direction:column;gap:.85rem;">
                    <div>
                        <label style="font-size:.82rem;font-weight:700;color:var(--text-muted);display:block;margin-bottom:6px;text-transform:uppercase;letter-spacing:.5px;">Grade *</label>
                        <select id="hw-grade-select" style="width:100%;padding:.72rem;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;font-size:.9rem;">
                            <option value="">-- Select Grade --</option>
                            <option value="A+">A+ (Excellent)</option>
                            <option value="A">A (Very Good)</option>
                            <option value="B+">B+ (Good)</option>
                            <option value="B">B (Above Average)</option>
                            <option value="C">C (Average)</option>
                            <option value="Needs Improvement">Needs Improvement</option>
                        </select>
                    </div>
                    <div>
                        <label style="font-size:.82rem;font-weight:700;color:var(--text-muted);display:block;margin-bottom:6px;text-transform:uppercase;letter-spacing:.5px;">Feedback / Comments</label>
                        <textarea id="hw-grade-note" placeholder="Great work on the loops section! Try to improve your explanation of..." rows="3" style="width:100%;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;padding:.75rem;font-size:.9rem;box-sizing:border-box;resize:vertical;"></textarea>
                    </div>
                </div>

                <div style="display:flex;gap:.75rem;margin-top:1.5rem;">
                    <button onclick="window.TeacherTabSessions.closeBookModal()" style="flex:1;padding:.75rem;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;font-weight:600;cursor:pointer;">Cancel</button>
                    <button onclick="window.TeacherTabSessions.submitGrade('${sub.id}')" style="flex:2;padding:.75rem;background:linear-gradient(135deg,#f59e0b,#d97706);color:#fff;border:none;border-radius:8px;font-weight:700;cursor:pointer;box-shadow:0 4px 14px rgba(245,158,11,.35);">✅ Save Grade</button>
                </div>
            </div>
        </div>`;
    },

    submitGrade(subId) {
        const grade = document.getElementById('hw-grade-select')?.value;
        const note = (document.getElementById('hw-grade-note')?.value || '').trim();
        if (!grade) { window.uiUtils?.showToast?.('Please select a grade.', 'error'); return; }
        const subs = window.db.getData('homeworkSubmissions') || [];
        const sub = subs.find(h => h.id === subId);
        if (sub) {
            sub.grade = grade;
            sub.gradeNote = note;
            sub.gradedAt = new Date().toISOString();
            window.db.setData('homeworkSubmissions', subs);
            window.uiUtils?.showToast?.('Homework graded! Student will see their grade.', 'success');
            this.closeBookModal();
            this.render();
        }
    },

    // ─── ISSUE CERTIFICATE ───────────────────────────────────────────────────
    openIssueCertModal(sessionId) {
        const sessions = window.db ? (window.db.getData('teacherSessions') || []) : [];
        const s = sessions.find(x => x.id === sessionId);
        if (!s) return;
        const teacherSession = window.authManager ? window.authManager.getSession() : {};
        const esc = v => window.uiUtils?.escapeHtml(v||'') || (v||'');
        const root = document.getElementById('teacher-session-modal-root');
        if (!root) return;
        root.innerHTML = `
        <div style="position:fixed;inset:0;background:rgba(0,0,0,0.72);z-index:9999;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(5px);padding:20px;">
            <div style="background:var(--bg-surface);border-radius:18px;padding:2rem;width:100%;max-width:480px;border:1px solid var(--border-color);box-shadow:0 24px 60px rgba(0,0,0,0.5);">
                <div style="text-align:center;margin-bottom:1.25rem;">
                    <div style="font-size:3rem;margin-bottom:8px;">🏆</div>
                    <h3 style="margin:0;font-size:1.2rem;font-weight:800;color:#f59e0b;">Issue Certificate</h3>
                    <p style="margin:5px 0 0;color:var(--text-muted);font-size:.83rem;">For <strong>${esc(s.studentName||s.studentEmail)}</strong></p>
                </div>
                <div style="display:flex;flex-direction:column;gap:.85rem;">
                    <div>
                        <label style="font-size:.82rem;font-weight:700;color:var(--text-muted);display:block;margin-bottom:6px;text-transform:uppercase;letter-spacing:.5px;">Certificate Type</label>
                        <select id="cert-type-select" style="width:100%;padding:.72rem;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;font-size:.9rem;">
                            <option value="Session Excellence">Session Excellence</option>
                            <option value="Course Completion">Course Completion</option>
                            <option value="Module Mastery">Module Mastery</option>
                            <option value="Top Performer">Top Performer</option>
                            <option value="Special Achievement">Special Achievement</option>
                        </select>
                    </div>
                    <div>
                        <label style="font-size:.82rem;font-weight:700;color:var(--text-muted);display:block;margin-bottom:6px;text-transform:uppercase;letter-spacing:.5px;">Note (Optional)</label>
                        <input type="text" id="cert-note-input" placeholder="e.g., Excellent performance in the ${esc(s.topic||'ICT')} session" style="width:100%;padding:.72rem;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;font-size:.9rem;box-sizing:border-box;">
                    </div>
                </div>
                <div style="display:flex;gap:.75rem;margin-top:1.5rem;">
                    <button onclick="window.TeacherTabSessions.closeBookModal()" style="flex:1;padding:.75rem;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;font-weight:600;cursor:pointer;">Cancel</button>
                    <button onclick="window.TeacherTabSessions.submitCert('${s.studentEmail}','${esc(s.studentName||s.studentEmail)}','${s.id}')" style="flex:2;padding:.75rem;background:linear-gradient(135deg,#f59e0b,#d97706);color:#fff;border:none;border-radius:8px;font-weight:700;cursor:pointer;box-shadow:0 4px 14px rgba(245,158,11,.35);">🏆 Issue Certificate</button>
                </div>
            </div>
        </div>`;
    },

    submitCert(studentEmail, studentName, sessionId) {
        const type = document.getElementById('cert-type-select')?.value || 'Session Excellence';
        const note = (document.getElementById('cert-note-input')?.value || '').trim();
        const teacherSession = window.authManager ? window.authManager.getSession() : {};
        const certs = window.db.getData('studentCertificates') || [];
        certs.push({
            id: 'cert-' + Date.now(),
            studentEmail,
            studentName,
            type, note,
            sessionId,
            issuedBy: teacherSession.name || 'Teacher',
            issuedByEmail: teacherSession.email || '',
            issuedAt: new Date().toISOString()
        });
        window.db.setData('studentCertificates', certs);
        window.uiUtils?.showToast?.('🏆 Certificate issued to ' + studentName + '!', 'success');
        this.closeBookModal();
        this.render();
    }
};
