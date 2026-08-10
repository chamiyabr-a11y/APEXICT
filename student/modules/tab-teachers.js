window.StudentTabTeachers = {
    currentSubTab: 'directory', // 'directory', 'mysessions'
    activeChatTeacherEmail: null,
    chatPollInterval: null,

    init(container) {
        this.container = container;
        this.render();
    },

    switchSubTab(sub) {
        this.currentSubTab = sub;
        this.render();
    },

    render() {
        if (!this.container) return;

        this.container.innerHTML = `
            <div style="padding:2rem;color:var(--text-primary);">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.5rem;flex-wrap:wrap;gap:1rem;">
                    <div>
                        <h2 style="font-size:1.75rem;font-weight:700;margin:0 0 0.25rem;">Our Instructors & 1-on-1 Support</h2>
                        <p style="color:var(--text-muted);margin:0;font-size:0.875rem;">Connect directly with expert ICT instructors for guidance, session bookings & direct messaging.</p>
                    </div>
                    <div style="display:flex;gap:0.4rem;background:var(--bg-surface);padding:0.25rem;border-radius:9999px;border:1px solid var(--border-color);">
                        <button onclick="window.StudentTabTeachers.switchSubTab('directory')" style="padding:0.5rem 1.2rem;border-radius:9999px;border:none;cursor:pointer;font-weight:600;font-size:0.85rem;transition:all 0.2s;background:${this.currentSubTab === 'directory' ? 'var(--color-primary)' : 'transparent'};color:${this.currentSubTab === 'directory' ? 'white' : 'var(--text-muted)'};">👨‍🏫 Instructor Directory</button>
                        <button onclick="window.StudentTabTeachers.switchSubTab('mysessions')" style="padding:0.5rem 1.2rem;border-radius:9999px;border:none;cursor:pointer;font-weight:600;font-size:0.85rem;transition:all 0.2s;background:${this.currentSubTab === 'mysessions' ? 'var(--color-primary)' : 'transparent'};color:${this.currentSubTab === 'mysessions' ? 'white' : 'var(--text-muted)'};">📅 My Booked Sessions</button>
                    </div>
                </div>

                <div id="student-teachers-content-area">
                    ${this.currentSubTab === 'directory' ? this.renderDirectory() : this.renderMySessions()}
                </div>
            </div>
            <div id="student-teacher-modal-root"></div>
        `;
    },

    // ─── TEACHER DIRECTORY ───────────────────────────────────────────────────────
    renderDirectory() {
        const teachers = window.db ? (window.db.getData('teachers') || []) : [];
        const activeTeachers = teachers.filter(t => t.status !== 'disabled');
        const session = window.authManager ? window.authManager.getSession() : null;
        const users = window.db ? (window.db.getData('users') || []) : [];
        const currentUser = session ? users.find(u => u.email === session.email) : null;
        const selectedEmail = currentUser ? currentUser.selectedTeacherEmail : null;

        if (activeTeachers.length === 0) {
            return `
                <div style="background:var(--bg-surface);border-radius:14px;border:1px solid var(--border-color);padding:60px 20px;text-align:center;color:var(--text-muted);">
                    <i class="fas fa-chalkboard-user" style="font-size:3rem;margin-bottom:16px;opacity:.4;display:block;"></i>
                    <div style="font-size:1.1rem;font-weight:600;">No teachers available right now</div>
                    <div style="font-size:.875rem;margin-top:6px;">Check back soon as new instructors are verified!</div>
                </div>
            `;
        }

        const esc = s => window.uiUtils?.escapeHtml(s || '') || (s || '');

        const cards = activeTeachers.map(t => {
            const isSelected = selectedEmail === t.email;
            return `
            <div style="background:var(--bg-surface);border-radius:16px;border:${isSelected ? '2px solid #10b981' : '1px solid var(--border-color)'};overflow:hidden;box-shadow:var(--shadow-sm);transition:all 0.25s ease;display:flex;flex-direction:column;position:relative;" onmouseenter="this.style.transform='translateY(-4px)';" onmouseleave="this.style.transform='';">
                ${isSelected ? `<div style="background:#10b981;color:#fff;font-size:0.72rem;font-weight:800;padding:4px 12px;text-align:center;letter-spacing:0.5px;">✓ YOUR PRIMARY INSTRUCTOR</div>` : ''}
                <div style="padding:1.5rem;background:linear-gradient(135deg, rgba(124,111,255,0.1), rgba(91,82,204,0.05));border-bottom:1px solid var(--border-color);display:flex;align-items:center;gap:1rem;">
                    ${t.photo ? `
                        <img src="${t.photo}" style="width:64px;height:64px;border-radius:50%;object-fit:cover;border:2px solid #7C6FFF;flex-shrink:0;">
                    ` : `
                        <div style="width:64px;height:64px;border-radius:50%;background:linear-gradient(135deg,#7C6FFF,#5B52CC);color:#fff;display:flex;align-items:center;justify-content:center;font-size:1.8rem;font-weight:700;flex-shrink:0;">${(t.name||'T')[0]}</div>
                    `}
                    <div style="overflow:hidden;">
                        <h3 style="font-size:1.1rem;font-weight:700;margin:0 0 4px;color:var(--text-primary);" class="truncate">${esc(t.name)}</h3>
                        <div style="font-size:0.8rem;color:var(--text-muted);margin-bottom:4px;">Verified ICT Instructor</div>
                        <span style="background:rgba(16,185,129,0.15);color:#10b981;border:1px solid rgba(16,185,129,0.3);border-radius:99px;padding:2px 8px;font-size:0.72rem;font-weight:700;">● Available for 1-on-1</span>
                    </div>
                </div>

                <div style="padding:1.25rem;flex:1;display:flex;flex-direction:column;">
                    <div style="font-size:0.85rem;color:var(--text-secondary);line-height:1.6;margin-bottom:1rem;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;">
                        ${esc(t.summary || 'Expert ICT teacher providing customized student guidance, exam revision, and code support.')}
                    </div>

                    ${t.hardSkills ? `
                        <div style="margin-bottom:1rem;">
                            <div style="font-size:0.72rem;color:var(--text-muted);font-weight:600;margin-bottom:4px;text-transform:uppercase;">Specialties</div>
                            <div style="display:flex;gap:4px;flex-wrap:wrap;">
                                ${t.hardSkills.split(/,|\n/).filter(Boolean).slice(0,4).map(s => `<span style="background:var(--bg-surface-elevated);border:1px solid var(--border-color);padding:2px 8px;border-radius:6px;font-size:0.75rem;color:var(--text-primary);">${esc(s.trim())}</span>`).join('')}
                            </div>
                        </div>
                    ` : ''}

                    <div style="margin-top:auto;padding-top:1rem;border-top:1px solid var(--border-color);display:flex;flex-direction:column;gap:8px;">
                        ${!isSelected ? `
                            <button onclick="window.StudentTabTeachers.selectPrimaryTeacher('${t.email}', '${esc(t.name)}')" style="width:100%;padding:0.6rem;background:linear-gradient(135deg,#10b981,#059669);color:#fff;border:none;border-radius:8px;cursor:pointer;font-weight:700;font-size:0.8rem;display:flex;align-items:center;justify-content:center;gap:6px;">
                                ⭐ Select as My Primary Instructor
                            </button>
                        ` : ''}
                        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                            <button onclick="window.StudentTabTeachers.openBookingModal('${t.email}', '${esc(t.name)}')" style="padding:0.6rem;background:linear-gradient(135deg,#7C6FFF,#5B52CC);color:#fff;border:none;border-radius:8px;cursor:pointer;font-weight:700;font-size:0.8rem;display:flex;align-items:center;justify-content:center;gap:6px;">
                                <i class="fa-solid fa-calendar-plus"></i> Book 1-on-1
                            </button>
                            <button onclick="window.StudentTabTeachers.openChatModal('${t.email}', '${esc(t.name)}')" style="padding:0.6rem;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;cursor:pointer;font-weight:600;font-size:0.8rem;display:flex;align-items:center;justify-content:center;gap:6px;">
                                <i class="fa-solid fa-comments"></i> Chat Direct
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            `;
        }).join('');

        return `
            <div style="display:grid;grid-template-columns:repeat(auto-fill, minmax(320px, 1fr));gap:1.5rem;">
                ${cards}
            </div>
        `;
    },

    selectPrimaryTeacher(teacherEmail, teacherName) {
        const session = window.authManager ? window.authManager.getSession() : null;
        if (!session) return;
        const users = window.db.getData('users') || [];
        const user = users.find(u => u.email === session.email);
        if (user) {
            user.selectedTeacherEmail = teacherEmail;
            user.selectedTeacherName = teacherName;
            window.db.setData('users', users);
            window.uiUtils?.showToast?.(`Selected ${teacherName} as your primary instructor!`, 'success');
            this.render();
        }
    },

        return `
            <div style="display:grid;grid-template-columns:repeat(auto-fill, minmax(320px, 1fr));gap:1.5rem;">
                ${cards}
            </div>
        `;
    },

    // ─── BOOKING MODAL ───────────────────────────────────────────────────────────
    openBookingModal(teacherEmail, teacherName) {
        const session = window.authManager ? window.authManager.getSession() : {};
        const today = new Date().toISOString().split('T')[0];

        const modal = document.getElementById('student-teacher-modal-root');
        modal.innerHTML = `
            <div style="position:fixed;inset:0;background:rgba(0,0,0,0.7);backdrop-filter:blur(8px);z-index:1000;display:flex;align-items:center;justify-content:center;padding:20px;">
                <div style="background:var(--bg-surface);border-radius:16px;border:1px solid var(--border-color);width:100%;max-width:480px;overflow:hidden;box-shadow:var(--shadow-xl);">
                    <div style="background:linear-gradient(135deg,#7C6FFF,#5B52CC);padding:20px 24px;display:flex;justify-content:space-between;align-items:center;color:#fff;">
                        <div>
                            <h3 style="margin:0;font-size:1.2rem;font-weight:700;">Book 1-on-1 Session</h3>
                            <div style="font-size:0.85rem;opacity:0.85;margin-top:2px;">With ${window.uiUtils?.escapeHtml(teacherName)}</div>
                        </div>
                        <button onclick="document.getElementById('student-teacher-modal-root').innerHTML=''" style="background:rgba(255,255,255,0.2);border:none;color:#fff;width:32px;height:32px;border-radius:8px;cursor:pointer;font-size:1rem;">✕</button>
                    </div>

                    <div style="padding:24px;">
                        <div style="margin-bottom:14px;">
                            <label style="display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;">Topic / Discussion Focus *</label>
                            <input type="text" id="book-topic" placeholder="e.g. Python Loops help, Logic Gates revision" style="width:100%;padding:0.75rem 1rem;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;font-size:0.9rem;">
                        </div>

                        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:14px;">
                            <div>
                                <label style="display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;">Preferred Date *</label>
                                <input type="date" id="book-date" min="${today}" value="${today}" style="width:100%;padding:0.75rem 1rem;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;font-size:0.9rem;">
                            </div>
                            <div>
                                <label style="display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;">Preferred Time *</label>
                                <input type="time" id="book-time" value="16:00" style="width:100%;padding:0.75rem 1rem;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;font-size:0.9rem;">
                            </div>
                        </div>

                        <div style="margin-bottom:20px;">
                            <label style="display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;">Additional Notes / Questions</label>
                            <textarea id="book-notes" rows="3" placeholder="Explain what specific questions or problems you need help with..." style="width:100%;padding:0.75rem 1rem;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;font-size:0.9rem;resize:vertical;"></textarea>
                        </div>

                        <div id="book-err" style="color:#ef4444;font-size:0.85rem;margin-bottom:12px;display:none;"></div>

                        <button onclick="window.StudentTabTeachers.submitBooking('${teacherEmail}', '${window.uiUtils?.escapeHtml(teacherName)}')" style="width:100%;padding:0.85rem;background:linear-gradient(135deg,#7C6FFF,#5B52CC);color:#fff;border:none;border-radius:8px;font-weight:700;font-size:0.95rem;cursor:pointer;">
                            Submit Session Request
                        </button>
                    </div>
                </div>
            </div>
        `;
    },

    submitBooking(teacherEmail, teacherName) {
        const topic = document.getElementById('book-topic').value.trim();
        const date = document.getElementById('book-date').value;
        const time = document.getElementById('book-time').value;
        const notes = document.getElementById('book-notes').value.trim();
        const err = document.getElementById('book-err');

        if (!topic || !date || !time) {
            if (err) { err.textContent = 'Please fill in topic, date, and time.'; err.style.display = 'block'; }
            return;
        }

        const session = window.authManager ? window.authManager.getSession() : {};

        const newSession = {
            id: 'session-' + Date.now(),
            studentEmail: session.email,
            studentName: session.name || 'Student',
            teacherEmail: teacherEmail,
            teacherName: teacherName,
            topic: topic,
            date: date,
            time: time,
            notes: notes,
            status: 'pending',
            createdAt: new Date().toISOString()
        };

        const sessions = window.db ? (window.db.getData('teacherSessions') || []) : [];
        sessions.push(newSession);
        window.db.setData('teacherSessions', sessions);

        document.getElementById('student-teacher-modal-root').innerHTML = '';
        window.uiUtils?.showToast?.('Session request submitted successfully!', 'success');
        this.switchSubTab('mysessions');
    },

    // ─── MY SESSIONS TAB ─────────────────────────────────────────────────────────
    renderMySessions() {
        const session = window.authManager ? window.authManager.getSession() : {};
        const sessions = window.db ? (window.db.getData('teacherSessions') || []) : [];
        const mySessions = sessions.filter(s => s.studentEmail === session.email);

        if (mySessions.length === 0) {
            return `
                <div style="background:var(--bg-surface);border-radius:14px;border:1px solid var(--border-color);padding:60px 20px;text-align:center;color:var(--text-muted);">
                    <i class="fas fa-calendar-times" style="font-size:3rem;margin-bottom:16px;opacity:.4;display:block;"></i>
                    <div style="font-size:1.1rem;font-weight:600;">No sessions booked yet</div>
                    <div style="font-size:.875rem;margin-top:6px;">Browse our instructor directory and book your first 1-on-1 session!</div>
                    <button onclick="window.StudentTabTeachers.switchSubTab('directory')" style="margin-top:16px;padding:10px 20px;background:linear-gradient(135deg,#7C6FFF,#5B52CC);color:#fff;border:none;border-radius:8px;font-weight:700;cursor:pointer;">Browse Teachers</button>
                </div>
            `;
        }

        const esc = s => window.uiUtils?.escapeHtml(s || '') || (s || '');
        const statusColors = { pending:'#f59e0b', confirmed:'#10b981', rejected:'#ef4444', completed:'#6366f1' };

        const rows = mySessions.slice().reverse().map(s => {
            const sc = statusColors[s.status] || '#6b7280';
            const hwSubs = window.db ? (window.db.getData('homeworkSubmissions') || []) : [];
            const myHwSub = hwSubs.find(h => h.sessionId === s.id && h.studentEmail === session.email);

            const notesSection = (s.status === 'completed' && (s.sessionNotes || s.homeworkAssigned || s.teacherFeedback)) ? `
                <div style="margin-top:8px;padding:10px 12px;background:var(--bg-surface-elevated);border-radius:8px;border:1px dashed var(--border-color);font-size:0.8rem;line-height:1.5;">
                    ${s.sessionNotes ? `<div style="color:var(--text-primary);"><strong>📝 Covered Topics:</strong> ${esc(s.sessionNotes)}</div>` : ''}
                    ${s.homeworkAssigned ? `<div style="color:#7C6FFF;margin-top:3px;"><strong>🎯 Assigned Homework:</strong> ${esc(s.homeworkAssigned)}</div>` : ''}
                    ${s.teacherFeedback ? `<div style="color:#10b981;margin-top:3px;"><strong>💬 Teacher Feedback:</strong> ${esc(s.teacherFeedback)}</div>` : ''}
                    ${myHwSub ? `<div style="margin-top:6px;padding:6px 10px;background:rgba(124,111,255,.08);border-radius:6px;border:1px solid #7C6FFF33;">
                        <div style="color:#7C6FFF;font-weight:700;font-size:.75rem;text-transform:uppercase;margin-bottom:3px;">📬 My Submission</div>
                        <div style="color:var(--text-secondary);">${esc(myHwSub.submission)}</div>
                        ${myHwSub.grade ? `<div style="margin-top:5px;"><span style="background:rgba(16,185,129,.15);color:#10b981;border:1px solid #10b98144;border-radius:6px;padding:2px 9px;font-size:.78rem;font-weight:700;">✅ Grade: ${esc(myHwSub.grade)}</span>${myHwSub.gradeNote ? ` <span style="color:var(--text-muted);font-size:.78rem;">${esc(myHwSub.gradeNote)}</span>` : ''}</div>` : '<div style="color:#f59e0b;font-size:.75rem;margin-top:4px;">⏳ Awaiting grade from teacher</div>'}
                    </div>` : ''}
                </div>
            ` : '';

            const hwBtn = (s.status === 'completed' && s.homeworkAssigned && !myHwSub)
                ? `<button onclick="window.StudentTabTeachers.openHWModal('${s.id}')" style="padding:.4rem .8rem;background:rgba(124,111,255,.15);color:#7C6FFF;border:1px solid #7C6FFF;border-radius:6px;cursor:pointer;margin-left:4px;font-size:.8rem;font-weight:600;">📬 Submit HW</button>` : '';

            return `
                <tr style="border-bottom:1px solid var(--border-color);">
                    <td style="padding:1rem;font-weight:600;font-size:.88rem;">${esc(s.teacherName || s.teacherEmail)}</td>
                    <td style="padding:1rem;font-size:.85rem;">
                        <div style="font-weight:600;">${esc(s.topic || 'General ICT')}</div>
                        ${notesSection}
                    </td>
                    <td style="padding:1rem;font-size:.85rem;color:var(--text-muted);">${esc(s.date)} at ${esc(s.time)}</td>
                    <td style="padding:1rem;"><span style="background:${sc}22;color:${sc};border:1px solid ${sc}55;border-radius:99px;padding:3px 10px;font-size:.78rem;font-weight:700;">${(s.status||'').toUpperCase()}</span></td>
                    <td style="padding:1rem;white-space:nowrap;">
                        <button onclick="window.StudentTabTeachers.openChatModal('${s.teacherEmail}', '${esc(s.teacherName)}')" style="padding:.4rem .8rem;background:rgba(124,111,255,.15);color:#7C6FFF;border:1px solid #7C6FFF;border-radius:6px;cursor:pointer;font-size:.8rem;font-weight:600;">💬 Chat</button>
                        ${hwBtn}
                    </td>
                </tr>
            `;
        }).join('');

        return `
            <div style="background:var(--bg-surface);border-radius:14px;border:1px solid var(--border-color);overflow:hidden;">
                <div style="overflow-x:auto;">
                    <table style="width:100%;border-collapse:collapse;font-size:.9rem;text-align:left;">
                        <thead>
                            <tr style="background:var(--bg-surface-elevated);color:var(--text-muted);">
                                <th style="padding:.875rem 1rem;">Teacher</th>
                                <th style="padding:.875rem 1rem;">Topic & Notes</th>
                                <th style="padding:.875rem 1rem;">Date & Time</th>
                                <th style="padding:.875rem 1rem;">Status</th>
                                <th style="padding:.875rem 1rem;">Actions</th>
                            </tr>
                        </thead>
                        <tbody>${rows}</tbody>
                    </table>
                </div>
            </div>
        `;
    },

    // ─── CHAT MODAL ──────────────────────────────────────────────────────────────
    openChatModal(teacherEmail, teacherName) {
        this.activeChatTeacherEmail = teacherEmail;
        const modal = document.getElementById('student-teacher-modal-root');
        modal.innerHTML = `
            <div style="position:fixed;inset:0;background:rgba(0,0,0,0.7);backdrop-filter:blur(8px);z-index:1000;display:flex;align-items:center;justify-content:center;padding:20px;">
                <div style="background:var(--bg-surface);border-radius:16px;border:1px solid var(--border-color);width:100%;max-width:560px;height:520px;display:flex;flex-direction:column;overflow:hidden;box-shadow:var(--shadow-xl);">
                    <div style="background:linear-gradient(135deg,#7C6FFF,#5B52CC);padding:16px 20px;display:flex;justify-content:space-between;align-items:center;color:#fff;">
                        <div>
                            <div style="font-weight:700;font-size:1.05rem;">💬 Chat with ${window.uiUtils?.escapeHtml(teacherName)}</div>
                            <div style="font-size:0.78rem;opacity:0.8;">${window.uiUtils?.escapeHtml(teacherEmail)}</div>
                        </div>
                        <button onclick="window.StudentTabTeachers.closeChatModal()" style="background:rgba(255,255,255,0.2);border:none;color:#fff;width:32px;height:32px;border-radius:8px;cursor:pointer;font-size:1rem;">✕</button>
                    </div>

                    <div id="student-chat-msg-container" style="flex:1;padding:1.25rem;overflow-y:auto;display:flex;flex-direction:column;gap:0.85rem;background:var(--bg-surface);">
                        ${this.renderStudentChatMessagesHTML()}
                    </div>

                    <div style="padding:1rem;border-top:1px solid var(--border-color);background:var(--bg-surface-elevated);display:flex;gap:0.75rem;">
                        <input type="text" id="student-chat-input" placeholder="Ask your teacher a question..." style="flex:1;background:var(--bg-surface);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;padding:0.75rem 1rem;font-size:0.9rem;" onkeydown="if(event.key==='Enter')window.StudentTabTeachers.sendChatMessage()">
                        <button onclick="window.StudentTabTeachers.sendChatMessage()" style="padding:0.75rem 1.25rem;background:linear-gradient(135deg,#7C6FFF,#5B52CC);color:#fff;border:none;border-radius:8px;font-weight:700;cursor:pointer;">Send</button>
                    </div>
                </div>
            </div>
        `;

        this.scrollToBottom();
        this.startChatPolling();
    },

    closeChatModal() {
        if (this.chatPollInterval) clearInterval(this.chatPollInterval);
        document.getElementById('student-teacher-modal-root').innerHTML = '';
        this.activeChatTeacherEmail = null;
    },

    startChatPolling() {
        if (this.chatPollInterval) clearInterval(this.chatPollInterval);
        this.chatPollInterval = setInterval(() => {
            const container = document.getElementById('student-chat-msg-container');
            if (container && this.activeChatTeacherEmail) {
                container.innerHTML = this.renderStudentChatMessagesHTML();
            } else {
                clearInterval(this.chatPollInterval);
            }
        }, 3000);
    },

    renderStudentChatMessagesHTML() {
        if (!this.activeChatTeacherEmail) return '';
        const session = window.authManager ? window.authManager.getSession() : {};
        const studentEmail = session.email;

        const allMsgs = window.db ? (window.db.getData('teacherChatMessages') || []) : [];
        const chatMsgs = allMsgs.filter(m => 
            (m.senderId === studentEmail && m.receiverId === this.activeChatTeacherEmail) ||
            (m.senderId === this.activeChatTeacherEmail && m.receiverId === studentEmail)
        ).sort((a,b) => new Date(a.timestamp) - new Date(b.timestamp));

        if (chatMsgs.length === 0) {
            return `<div style="text-align:center;color:var(--text-muted);margin:auto;font-size:0.88rem;">No previous chat history. Send a message to get started!</div>`;
        }

        const esc = s => window.uiUtils?.escapeHtml(s || '') || (s || '');
        return chatMsgs.map(m => {
            const isMe = m.senderId === studentEmail;
            return `
                <div style="display:flex;justify-content:${isMe ? 'flex-end' : 'flex-start'};">
                    <div style="max-width:75%;background:${isMe ? 'linear-gradient(135deg,#7C6FFF,#5B52CC)' : 'var(--bg-surface-elevated)'};color:${isMe ? '#fff' : 'var(--text-primary)'};border-radius:12px;padding:10px 14px;font-size:0.88rem;line-height:1.5;box-shadow:var(--shadow-sm);">
                        <div>${esc(m.message)}</div>
                        <div style="font-size:0.68rem;opacity:0.7;margin-top:4px;text-align:right;">${new Date(m.timestamp).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</div>
                    </div>
                </div>
            `;
        }).join('');
    },

    sendChatMessage() {
        const input = document.getElementById('student-chat-input');
        if (!input) return;
        const text = input.value.trim();
        if (!text || !this.activeChatTeacherEmail) return;

        const session = window.authManager ? window.authManager.getSession() : {};
        const studentEmail = session.email;

        const allMsgs = window.db ? (window.db.getData('teacherChatMessages') || []) : [];
        allMsgs.push({
            id: 'msg-' + Date.now(),
            senderId: studentEmail,
            receiverId: this.activeChatTeacherEmail,
            message: text,
            timestamp: new Date().toISOString(),
            read: false
        });
        window.db.setData('teacherChatMessages', allMsgs);

        input.value = '';
        const container = document.getElementById('student-chat-msg-container');
        if (container) container.innerHTML = this.renderStudentChatMessagesHTML();
        this.scrollToBottom();
    },

    scrollToBottom() {
        setTimeout(() => {
            const container = document.getElementById('student-chat-msg-container');
            if (container) container.scrollTop = container.scrollHeight;
        }, 50);
    }
};
