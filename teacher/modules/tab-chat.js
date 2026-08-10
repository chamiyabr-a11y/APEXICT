window.TeacherTabChat = {
    activeStudentEmail: null,
    pollInterval: null,
    currentSubTab: 'students', // 'students' | 'admin'

    init(container) {
        this.container = container;
        this.render();
        this.startPolling();
    },

    startPolling() {
        if (this.pollInterval) clearInterval(this.pollInterval);
        this.pollInterval = setInterval(() => {
            if (this.container && document.body.contains(this.container)) {
                if (this.currentSubTab === 'students') {
                    this.renderMessagesOnly();
                    this.renderStudentListOnly();
                } else {
                    this.renderAdminMessagesOnly();
                }
            } else {
                clearInterval(this.pollInterval);
            }
        }, 3000);
    },

    selectChatPartner(email) {
        this.currentSubTab = 'students';
        this.activeStudentEmail = email;
        this.render();
    },

    switchSubTab(tab) {
        this.currentSubTab = tab;
        this.render();
    },

    render() {
        if (!this.container) return;

        if (this.currentSubTab === 'admin') {
            this.renderAdminChat();
        } else {
            this.renderStudentChat();
        }
    },

    // ─── STUDENT CHAT ──────────────────────────────────────────────────────────
    renderStudentChat() {
        const session = window.authManager ? window.authManager.getSession() : {};
        const teacherEmail = session.email;

        const allMsgs = window.db ? (window.db.getData('teacherChatMessages') || []) : [];
        const myMsgs = allMsgs.filter(m => m.senderId === teacherEmail || m.receiverId === teacherEmail);

        const studentEmails = new Set();
        myMsgs.forEach(m => {
            if (m.senderId !== teacherEmail) studentEmails.add(m.senderId);
            if (m.receiverId !== teacherEmail) studentEmails.add(m.receiverId);
        });

        // Also add students from sessions
        const sessions = window.db ? (window.db.getData('teacherSessions') || []) : [];
        sessions.filter(s => s.teacherEmail === teacherEmail).forEach(s => studentEmails.add(s.studentEmail));

        const users = window.db ? (window.db.getData('users') || []) : [];
        const studentList = Array.from(studentEmails).map(email => {
            const user = users.find(u => u.email === email) || {};
            const lastMsg = myMsgs.filter(m => m.senderId === email || m.receiverId === email).pop();
            const unread = myMsgs.filter(m => m.senderId === email && !m.read).length;
            return {
                email,
                name: user.name || email.split('@')[0],
                lastMsg: lastMsg ? lastMsg.message : 'No messages yet',
                lastTime: lastMsg ? new Date(lastMsg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '',
                unread
            };
        });

        if (!this.activeStudentEmail && studentList.length > 0) {
            this.activeStudentEmail = studentList[0].email;
        }

        // Count unread admin messages
        const adminChats = window.db ? (window.db.getData('adminTeacherChats') || []) : [];
        const adminUnread = adminChats.filter(m => m.senderId === 'admin' && m.receiverEmail === teacherEmail && !m.read).length;

        const esc = s => window.uiUtils?.escapeHtml(s || '') || (s || '');

        this.container.innerHTML = `
            <div style="padding:1.5rem;color:var(--text-primary);">
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1.25rem;flex-wrap:wrap;gap:1rem;">
                    <h2 style="font-size:1.75rem;font-weight:700;margin:0;">Chats</h2>
                    <div style="display:flex;gap:0.4rem;background:var(--bg-surface);padding:0.25rem;border-radius:9999px;border:1px solid var(--border-color);">
                        <button onclick="window.TeacherTabChat.switchSubTab('students')" style="padding:0.45rem 1.1rem;border-radius:9999px;border:none;cursor:pointer;font-weight:600;font-size:0.82rem;transition:all 0.2s;background:${this.currentSubTab==='students'?'linear-gradient(135deg,#7C6FFF,#5B52CC)':'transparent'};color:${this.currentSubTab==='students'?'#fff':'var(--text-muted)'};">
                            <i class="fa-solid fa-users"></i> Students (${studentList.length})
                        </button>
                        <button onclick="window.TeacherTabChat.switchSubTab('admin')" style="padding:0.45rem 1.1rem;border-radius:9999px;border:none;cursor:pointer;font-weight:600;font-size:0.82rem;transition:all 0.2s;position:relative;background:${this.currentSubTab==='admin'?'linear-gradient(135deg,#f59e0b,#d97706)':'transparent'};color:${this.currentSubTab==='admin'?'#fff':'var(--text-muted)'};">
                            <i class="fa-solid fa-shield-halved"></i> Admin Chat
                            ${adminUnread > 0 ? `<span style="position:absolute;top:-4px;right:-4px;background:#ef4444;color:#fff;border-radius:99px;padding:1px 6px;font-size:0.65rem;font-weight:700;">${adminUnread}</span>` : ''}
                        </button>
                    </div>
                </div>

                <div style="display:grid;grid-template-columns:280px 1fr;height:calc(100vh - 210px);background:var(--bg-surface);border:1px solid var(--border-color);border-radius:14px;overflow:hidden;">
                    <!-- Student List Sidebar -->
                    <div style="border-right:1px solid var(--border-color);display:flex;flex-direction:column;">
                        <div style="padding:1rem;border-bottom:1px solid var(--border-color);font-weight:700;font-size:0.88rem;background:var(--bg-surface-elevated);display:flex;align-items:center;gap:8px;">
                            <i class="fa-solid fa-comments" style="color:#7C6FFF;"></i> Conversations (${studentList.length})
                        </div>
                        <div id="teacher-student-list-container" style="flex:1;overflow-y:auto;">
                            ${this.renderStudentListHTML(studentList)}
                        </div>
                    </div>

                    <!-- Chat Main Panel -->
                    <div style="display:flex;flex-direction:column;height:100%;">
                        ${this.activeStudentEmail ? `
                            <div style="padding:1rem 1.5rem;border-bottom:1px solid var(--border-color);background:var(--bg-surface-elevated);display:flex;align-items:center;justify-content:space-between;">
                                <div>
                                    <div style="font-weight:700;font-size:1rem;">${esc((users.find(u=>u.email===this.activeStudentEmail)||{}).name || this.activeStudentEmail)}</div>
                                    <div style="font-size:0.78rem;color:var(--text-muted);">${esc(this.activeStudentEmail)}</div>
                                </div>
                                <span style="background:rgba(16,185,129,0.15);color:#10b981;border:1px solid rgba(16,185,129,0.3);border-radius:99px;padding:3px 10px;font-size:0.75rem;font-weight:700;">● Student</span>
                            </div>

                            <div id="teacher-chat-messages-container" style="flex:1;padding:1.5rem;overflow-y:auto;display:flex;flex-direction:column;gap:0.875rem;background:var(--bg-surface);">
                                ${this.renderMessagesHTML()}
                            </div>

                            <div style="padding:1rem;border-top:1px solid var(--border-color);background:var(--bg-surface-elevated);display:flex;gap:0.75rem;">
                                <input type="text" id="teacher-chat-input" placeholder="Type a message to student..." style="flex:1;background:var(--bg-surface);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;padding:0.75rem 1rem;font-size:0.9rem;" onkeydown="if(event.key==='Enter')window.TeacherTabChat.sendMessage()">
                                <button onclick="window.TeacherTabChat.sendMessage()" style="padding:0.75rem 1.25rem;background:linear-gradient(135deg,#7C6FFF,#5B52CC);color:#fff;border:none;border-radius:8px;font-weight:700;cursor:pointer;"><i class="fa-solid fa-paper-plane"></i></button>
                            </div>
                        ` : `
                            <div style="display:flex;align-items:center;justify-content:center;height:100%;color:var(--text-muted);font-size:0.95rem;flex-direction:column;gap:12px;">
                                <i class="fa-solid fa-comments" style="font-size:2.5rem;opacity:0.3;"></i>
                                <span>Select a student from the sidebar to start chatting.</span>
                            </div>
                        `}
                    </div>
                </div>
            </div>
        `;

        this.scrollToBottom();
    },

    // ─── ADMIN CHAT ────────────────────────────────────────────────────────────
    renderAdminChat() {
        const session = window.authManager ? window.authManager.getSession() : {};
        const teacherEmail = session.email;

        const allChats = window.db ? (window.db.getData('adminTeacherChats') || []) : [];
        const myChats = allChats.filter(m => m.teacherEmail === teacherEmail)
            .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

        // Mark admin messages as read
        let updated = false;
        allChats.forEach(m => {
            if (m.teacherEmail === teacherEmail && m.senderId === 'admin' && !m.read) {
                m.read = true;
                updated = true;
            }
        });
        if (updated) window.db.setData('adminTeacherChats', allChats);

        // Count unread student messages
        const allStudentMsgs = window.db ? (window.db.getData('teacherChatMessages') || []) : [];
        const studentUnread = allStudentMsgs.filter(m => m.receiverId === teacherEmail && !m.read).length;

        const esc = s => window.uiUtils?.escapeHtml(s || '') || (s || '');

        this.container.innerHTML = `
            <div style="padding:1.5rem;color:var(--text-primary);">
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1.25rem;flex-wrap:wrap;gap:1rem;">
                    <h2 style="font-size:1.75rem;font-weight:700;margin:0;">Chats</h2>
                    <div style="display:flex;gap:0.4rem;background:var(--bg-surface);padding:0.25rem;border-radius:9999px;border:1px solid var(--border-color);">
                        <button onclick="window.TeacherTabChat.switchSubTab('students')" style="padding:0.45rem 1.1rem;border-radius:9999px;border:none;cursor:pointer;font-weight:600;font-size:0.82rem;transition:all 0.2s;position:relative;background:transparent;color:var(--text-muted);">
                            <i class="fa-solid fa-users"></i> Students
                            ${studentUnread > 0 ? `<span style="position:absolute;top:-4px;right:-4px;background:#ef4444;color:#fff;border-radius:99px;padding:1px 6px;font-size:0.65rem;font-weight:700;">${studentUnread}</span>` : ''}
                        </button>
                        <button onclick="window.TeacherTabChat.switchSubTab('admin')" style="padding:0.45rem 1.1rem;border-radius:9999px;border:none;cursor:pointer;font-weight:600;font-size:0.82rem;transition:all 0.2s;background:linear-gradient(135deg,#f59e0b,#d97706);color:#fff;">
                            <i class="fa-solid fa-shield-halved"></i> Admin Chat
                        </button>
                    </div>
                </div>

                <div style="background:var(--bg-surface);border:1px solid var(--border-color);border-radius:14px;overflow:hidden;height:calc(100vh - 210px);display:flex;flex-direction:column;">
                    <!-- Admin Chat Header -->
                    <div style="padding:1rem 1.5rem;border-bottom:1px solid var(--border-color);background:linear-gradient(135deg,rgba(245,158,11,0.1),rgba(217,119,6,0.05));display:flex;align-items:center;gap:1rem;">
                        <div style="width:44px;height:44px;border-radius:50%;background:linear-gradient(135deg,#f59e0b,#d97706);display:flex;align-items:center;justify-content:center;color:#fff;font-size:1.2rem;flex-shrink:0;"><i class="fa-solid fa-shield-halved"></i></div>
                        <div>
                            <div style="font-weight:700;font-size:1rem;">Academy Admin</div>
                            <div style="font-size:0.78rem;color:var(--text-muted);">Apex ICT Academy Administration</div>
                        </div>
                        <span style="margin-left:auto;background:rgba(245,158,11,0.15);color:#f59e0b;border:1px solid rgba(245,158,11,0.3);border-radius:99px;padding:3px 10px;font-size:0.75rem;font-weight:700;">⚡ Admin</span>
                    </div>

                    <!-- Messages -->
                    <div id="teacher-admin-chat-messages" style="flex:1;padding:1.5rem;overflow-y:auto;display:flex;flex-direction:column;gap:0.875rem;">
                        ${myChats.length === 0 ? `
                            <div style="display:flex;align-items:center;justify-content:center;height:100%;flex-direction:column;gap:12px;color:var(--text-muted);">
                                <i class="fa-solid fa-comments" style="font-size:2.5rem;opacity:0.3;"></i>
                                <span>No messages with admin yet. Start the conversation!</span>
                            </div>
                        ` : myChats.map(m => {
                            const isMe = m.senderId !== 'admin';
                            return `
                                <div style="display:flex;justify-content:${isMe ? 'flex-end' : 'flex-start'};">
                                    <div style="max-width:70%;background:${isMe ? 'linear-gradient(135deg,#f59e0b,#d97706)' : 'var(--bg-surface-elevated)'};color:${isMe ? '#fff' : 'var(--text-primary)'};border-radius:12px;padding:10px 14px;font-size:0.9rem;line-height:1.5;box-shadow:var(--shadow-sm);">
                                        <div>${esc(m.message)}</div>
                                        <div style="font-size:0.68rem;opacity:0.7;margin-top:4px;text-align:right;">${new Date(m.timestamp).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</div>
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>

                    <!-- Input -->
                    <div style="padding:1rem;border-top:1px solid var(--border-color);background:var(--bg-surface-elevated);display:flex;gap:0.75rem;">
                        <input type="text" id="teacher-admin-chat-input" placeholder="Send a message to admin..." style="flex:1;background:var(--bg-surface);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;padding:0.75rem 1rem;font-size:0.9rem;" onkeydown="if(event.key==='Enter')window.TeacherTabChat.sendAdminMessage()">
                        <button onclick="window.TeacherTabChat.sendAdminMessage()" style="padding:0.75rem 1.25rem;background:linear-gradient(135deg,#f59e0b,#d97706);color:#fff;border:none;border-radius:8px;font-weight:700;cursor:pointer;"><i class="fa-solid fa-paper-plane"></i></button>
                    </div>
                </div>
            </div>
        `;

        // Scroll to bottom of admin chat
        setTimeout(() => {
            const el = document.getElementById('teacher-admin-chat-messages');
            if (el) el.scrollTop = el.scrollHeight;
        }, 50);
    },

    sendAdminMessage() {
        const session = window.authManager ? window.authManager.getSession() : {};
        const input = document.getElementById('teacher-admin-chat-input');
        if (!input) return;
        const text = input.value.trim();
        if (!text) return;

        const allChats = window.db.getData('adminTeacherChats') || [];
        allChats.push({
            id: 'atc-' + Date.now(),
            teacherEmail: session.email,
            teacherName: session.name,
            senderId: session.email,
            senderName: session.name,
            receiverEmail: 'admin',
            message: text,
            timestamp: new Date().toISOString(),
            read: false
        });
        window.db.setData('adminTeacherChats', allChats);
        input.value = '';
        this.renderAdminChat();
    },

    renderAdminMessagesOnly() {
        const session = window.authManager ? window.authManager.getSession() : {};
        const teacherEmail = session.email;
        const el = document.getElementById('teacher-admin-chat-messages');
        if (!el) return;

        const allChats = window.db ? (window.db.getData('adminTeacherChats') || []) : [];
        const myChats = allChats.filter(m => m.teacherEmail === teacherEmail)
            .sort((a,b) => new Date(a.timestamp) - new Date(b.timestamp));

        const esc = s => window.uiUtils?.escapeHtml(s || '') || (s || '');
        el.innerHTML = myChats.map(m => {
            const isMe = m.senderId !== 'admin';
            return `
                <div style="display:flex;justify-content:${isMe ? 'flex-end' : 'flex-start'};">
                    <div style="max-width:70%;background:${isMe ? 'linear-gradient(135deg,#f59e0b,#d97706)' : 'var(--bg-surface-elevated)'};color:${isMe ? '#fff' : 'var(--text-primary)'};border-radius:12px;padding:10px 14px;font-size:0.9rem;line-height:1.5;">
                        <div>${esc(m.message)}</div>
                        <div style="font-size:0.68rem;opacity:0.7;margin-top:4px;text-align:right;">${new Date(m.timestamp).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</div>
                    </div>
                </div>
            `;
        }).join('');
        el.scrollTop = el.scrollHeight;
    },

    // ─── STUDENT CHAT HELPERS ──────────────────────────────────────────────────
    renderStudentListHTML(studentList) {
        if (studentList.length === 0) {
            return `<div style="padding:1.5rem;text-align:center;color:var(--text-muted);font-size:0.85rem;">No active student conversations yet.</div>`;
        }
        const esc = s => window.uiUtils?.escapeHtml(s || '') || (s || '');
        return studentList.map(s => `
            <div onclick="window.TeacherTabChat.selectChatPartner('${esc(s.email)}')"
                style="padding:1rem;border-bottom:1px solid var(--border-color);cursor:pointer;transition:background 0.2s;
                background:${this.activeStudentEmail === s.email ? 'var(--bg-surface-elevated)' : 'transparent'};
                border-left:${this.activeStudentEmail === s.email ? '3px solid #7C6FFF' : '3px solid transparent'};"
                onmouseenter="this.style.background='var(--bg-surface-elevated)'" onmouseleave="this.style.background='${this.activeStudentEmail === s.email ? 'var(--bg-surface-elevated)' : 'transparent'}'">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                    <div style="font-weight:600;font-size:0.9rem;color:var(--text-primary);">${esc(s.name)}</div>
                    <div style="font-size:0.72rem;color:var(--text-muted);">${s.lastTime}</div>
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;">
                    <div style="font-size:0.8rem;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:170px;">${esc(s.lastMsg)}</div>
                    ${s.unread > 0 ? `<span style="background:#ef4444;color:#fff;border-radius:99px;padding:2px 7px;font-size:0.7rem;font-weight:700;flex-shrink:0;">${s.unread}</span>` : ''}
                </div>
            </div>
        `).join('');
    },

    renderMessagesHTML() {
        if (!this.activeStudentEmail) return '';
        const session = window.authManager ? window.authManager.getSession() : {};
        const teacherEmail = session.email;

        const allMsgs = window.db ? (window.db.getData('teacherChatMessages') || []) : [];
        const chatMsgs = allMsgs.filter(m =>
            (m.senderId === teacherEmail && m.receiverId === this.activeStudentEmail) ||
            (m.senderId === this.activeStudentEmail && m.receiverId === teacherEmail)
        ).sort((a,b) => new Date(a.timestamp) - new Date(b.timestamp));

        let updated = false;
        allMsgs.forEach(m => {
            if (m.senderId === this.activeStudentEmail && m.receiverId === teacherEmail && !m.read) {
                m.read = true; updated = true;
            }
        });
        if (updated) window.db.setData('teacherChatMessages', allMsgs);

        if (chatMsgs.length === 0) {
            return `<div style="text-align:center;color:var(--text-muted);margin:auto;font-size:0.9rem;">No messages yet. Send a greeting!</div>`;
        }

        const esc = s => window.uiUtils?.escapeHtml(s || '') || (s || '');
        return chatMsgs.map(m => {
            const isMe = m.senderId === teacherEmail;
            return `
                <div style="display:flex;justify-content:${isMe ? 'flex-end' : 'flex-start'};">
                    <div style="max-width:70%;background:${isMe ? 'linear-gradient(135deg,#7C6FFF,#5B52CC)' : 'var(--bg-surface-elevated)'};color:${isMe ? '#fff' : 'var(--text-primary)'};border-radius:12px;padding:10px 14px;font-size:0.9rem;line-height:1.5;box-shadow:var(--shadow-sm);">
                        <div>${esc(m.message)}</div>
                        <div style="font-size:0.68rem;opacity:0.7;margin-top:4px;text-align:right;">${new Date(m.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                    </div>
                </div>
            `;
        }).join('');
    },

    renderMessagesOnly() {
        const container = document.getElementById('teacher-chat-messages-container');
        if (container && this.activeStudentEmail) {
            container.innerHTML = this.renderMessagesHTML();
        }
    },

    renderStudentListOnly() {
        const container = document.getElementById('teacher-student-list-container');
        if (!container) return;
        const session = window.authManager ? window.authManager.getSession() : {};
        const teacherEmail = session.email;
        const allMsgs = window.db ? (window.db.getData('teacherChatMessages') || []) : [];
        const myMsgs = allMsgs.filter(m => m.senderId === teacherEmail || m.receiverId === teacherEmail);
        const studentEmails = new Set();
        myMsgs.forEach(m => {
            if (m.senderId !== teacherEmail) studentEmails.add(m.senderId);
            if (m.receiverId !== teacherEmail) studentEmails.add(m.receiverId);
        });
        const sessions = window.db ? (window.db.getData('teacherSessions') || []) : [];
        sessions.filter(s => s.teacherEmail === teacherEmail).forEach(s => studentEmails.add(s.studentEmail));
        const users = window.db ? (window.db.getData('users') || []) : [];
        const studentList = Array.from(studentEmails).map(email => {
            const user = users.find(u => u.email === email) || {};
            const lastMsg = myMsgs.filter(m => m.senderId === email || m.receiverId === email).pop();
            const unread = myMsgs.filter(m => m.senderId === email && !m.read).length;
            return {
                email,
                name: user.name || email.split('@')[0],
                lastMsg: lastMsg ? lastMsg.message : 'No messages yet',
                lastTime: lastMsg ? new Date(lastMsg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '',
                unread
            };
        });
        container.innerHTML = this.renderStudentListHTML(studentList);
    },

    sendMessage() {
        const input = document.getElementById('teacher-chat-input');
        if (!input) return;
        const text = input.value.trim();
        if (!text || !this.activeStudentEmail) return;

        const session = window.authManager ? window.authManager.getSession() : {};
        const teacherEmail = session.email;

        const allMsgs = window.db ? (window.db.getData('teacherChatMessages') || []) : [];
        allMsgs.push({
            id: 'msg-' + Date.now(),
            senderId: teacherEmail,
            receiverId: this.activeStudentEmail,
            message: text,
            timestamp: new Date().toISOString(),
            read: false
        });
        window.db.setData('teacherChatMessages', allMsgs);
        input.value = '';
        this.renderMessagesOnly();
        this.renderStudentListOnly();
        this.scrollToBottom();
    },

    scrollToBottom() {
        setTimeout(() => {
            const container = document.getElementById('teacher-chat-messages-container');
            if (container) container.scrollTop = container.scrollHeight;
        }, 50);
    }
};
