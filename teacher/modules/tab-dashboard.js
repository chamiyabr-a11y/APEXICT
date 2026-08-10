window.TeacherTabDashboard = {
    init(container) {
        this.container = container;
        this.render();
    },

    render() {
        if (!this.container) return;
        const session = window.authManager ? window.authManager.getSession() : {};
        const teachers = window.db ? (window.db.getData('teachers') || []) : [];
        const teacherRec = teachers.find(t => t.email === session.email) || {};

        const allSessions = window.db ? (window.db.getData('teacherSessions') || []) : [];
        const mySessions = allSessions.filter(s => s.teacherEmail === session.email);
        const pendingSessions = mySessions.filter(s => s.status === 'pending');
        const confirmedSessions = mySessions.filter(s => s.status === 'confirmed');

        const allChats = window.db ? (window.db.getData('teacherChatMessages') || []) : [];
        const myChats = allChats.filter(m => m.receiverId === session.email && !m.read);

        const liveSessions = window.db ? (window.db.getData('liveSessions') || []) : [];
        const myLive = liveSessions.filter(s => s.teacherEmail === session.email || s.teacher === session.name);

        const materials = window.db ? (window.db.getData('materials') || []) : [];

        const esc = s => window.uiUtils?.escapeHtml(s || '') || (s || '');

        this.container.innerHTML = `
            <div style="padding:2rem;color:var(--text-primary);">
                <!-- Hero Welcome Banner -->
                <div style="background:linear-gradient(135deg,#7C6FFF 0%,#5B52CC 60%,#4338CA 100%);border-radius:18px;padding:30px 36px;color:#fff;margin-bottom:2rem;box-shadow:0 12px 35px rgba(124,111,255,0.35);display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1.5rem;position:relative;overflow:hidden;">
                    <div style="position:absolute;right:-20px;bottom:-30px;font-size:12rem;opacity:0.08;pointer-events:none;"><i class="fa-solid fa-chalkboard-user"></i></div>
                    <div style="position:relative;z-index:1;">
                        <div style="display:inline-flex;align-items:center;gap:8px;background:rgba(255,255,255,0.18);backdrop-filter:blur(6px);padding:4px 12px;border-radius:99px;font-size:0.75rem;letter-spacing:1px;text-transform:uppercase;font-weight:700;margin-bottom:10px;">
                            <span style="width:7px;height:7px;border-radius:50%;background:#10b981;box-shadow:0 0 8px #10b981;"></span> Verified Instructor Console
                        </div>
                        <h2 style="font-size:2rem;font-weight:800;margin:0 0 8px;letter-spacing:-0.5px;">Welcome back, ${esc(session.name || 'Instructor')}!</h2>
                        <p style="margin:0;opacity:0.9;font-size:0.95rem;max-width:560px;line-height:1.6;">Manage live Zoom lectures, 1-on-1 student mentoring sessions, study materials, and direct student chats.</p>
                    </div>
                    <div style="display:flex;flex-direction:column;gap:10px;position:relative;z-index:1;">
                        <a href="https://zoom.us/start/videomeeting" target="_blank" style="padding:12px 22px;background:#fff;color:#4338CA;border:none;border-radius:10px;font-weight:800;cursor:pointer;font-size:0.92rem;text-decoration:none;display:inline-flex;align-items:center;gap:8px;box-shadow:0 4px 15px rgba(0,0,0,0.15);transition:transform 0.2s;" onmouseenter="this.style.transform='scale(1.03)'" onmouseleave="this.style.transform='scale(1)'">
                            <i class="fa-solid fa-video" style="color:#2563eb;"></i> Launch Instant Zoom Meeting
                        </a>
                        <div style="display:flex;gap:8px;">
                            <button onclick="if(window.teacherRouter) window.teacherRouter.switchTab('sessions')" style="flex:1;padding:8px 14px;background:rgba(255,255,255,0.2);color:#fff;border:1px solid rgba(255,255,255,0.4);border-radius:8px;font-weight:700;cursor:pointer;font-size:0.8rem;">📅 ${pendingSessions.length} Pending</button>
                            <button onclick="if(window.teacherRouter) window.teacherRouter.switchTab('chat')" style="flex:1;padding:8px 14px;background:rgba(255,255,255,0.2);color:#fff;border:1px solid rgba(255,255,255,0.4);border-radius:8px;font-weight:700;cursor:pointer;font-size:0.8rem;">💬 ${myChats.length} Unread</button>
                        </div>
                    </div>
                </div>

                <!-- Teacher Metrics Row -->
                <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(210px, 1fr));gap:1.25rem;margin-bottom:2rem;">
                    <div style="background:var(--bg-surface);padding:1.25rem 1.5rem;border-radius:14px;border:1px solid var(--border-color);display:flex;align-items:center;gap:1rem;box-shadow:var(--shadow-sm);">
                        <div style="width:52px;height:52px;border-radius:14px;background:rgba(245,158,11,0.15);color:#f59e0b;display:flex;align-items:center;justify-content:center;font-size:1.4rem;flex-shrink:0;"><i class="fa-solid fa-star"></i></div>
                        <div>
                            <div style="font-size:1.6rem;font-weight:800;line-height:1.1;">⭐ 4.9</div>
                            <div style="font-size:0.82rem;color:var(--text-muted);margin-top:2px;">Student Rating</div>
                        </div>
                    </div>
                    <div style="background:var(--bg-surface);padding:1.25rem 1.5rem;border-radius:14px;border:1px solid var(--border-color);display:flex;align-items:center;gap:1rem;box-shadow:var(--shadow-sm);">
                        <div style="width:52px;height:52px;border-radius:14px;background:rgba(16,185,129,0.15);color:#10b981;display:flex;align-items:center;justify-content:center;font-size:1.4rem;flex-shrink:0;"><i class="fa-solid fa-calendar-check"></i></div>
                        <div>
                            <div style="font-size:1.6rem;font-weight:800;line-height:1.1;">${confirmedSessions.length}</div>
                            <div style="font-size:0.82rem;color:var(--text-muted);margin-top:2px;">Booked 1-on-1 Sessions</div>
                        </div>
                    </div>
                    <div style="background:var(--bg-surface);padding:1.25rem 1.5rem;border-radius:14px;border:1px solid var(--border-color);display:flex;align-items:center;gap:1rem;box-shadow:var(--shadow-sm);">
                        <div style="width:52px;height:52px;border-radius:14px;background:rgba(124,111,255,0.15);color:#7C6FFF;display:flex;align-items:center;justify-content:center;font-size:1.4rem;flex-shrink:0;"><i class="fa-solid fa-video"></i></div>
                        <div>
                            <div style="font-size:1.6rem;font-weight:800;line-height:1.1;">${myLive.length}</div>
                            <div style="font-size:0.82rem;color:var(--text-muted);margin-top:2px;">Live Zoom Classes</div>
                        </div>
                    </div>
                    <div style="background:var(--bg-surface);padding:1.25rem 1.5rem;border-radius:14px;border:1px solid var(--border-color);display:flex;align-items:center;gap:1rem;box-shadow:var(--shadow-sm);">
                        <div style="width:52px;height:52px;border-radius:14px;background:rgba(99,102,241,0.15);color:#6366f1;display:flex;align-items:center;justify-content:center;font-size:1.4rem;flex-shrink:0;"><i class="fa-solid fa-file-pdf"></i></div>
                        <div>
                            <div style="font-size:1.6rem;font-weight:800;line-height:1.1;">${materials.length}</div>
                            <div style="font-size:0.82rem;color:var(--text-muted);margin-top:2px;">Study Tutes & Handouts</div>
                        </div>
                    </div>
                </div>

                <!-- Quick Action Shortcuts -->
                <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(180px, 1fr));gap:1rem;margin-bottom:2rem;">
                    <button onclick="if(window.teacherRouter) window.teacherRouter.switchTab('live')" style="padding:1rem;background:var(--bg-surface);border:1px solid var(--border-color);border-radius:12px;cursor:pointer;text-align:left;transition:all 0.2s;display:flex;flex-direction:column;gap:8px;" onmouseenter="this.style.borderColor='#7C6FFF'" onmouseleave="this.style.borderColor='var(--border-color)'">
                        <i class="fa-solid fa-video" style="color:#7C6FFF;font-size:1.4rem;"></i>
                        <span style="font-weight:700;font-size:0.9rem;color:var(--text-primary);">Schedule Live Class</span>
                        <span style="font-size:0.78rem;color:var(--text-muted);">Broadcast Zoom lecture link</span>
                    </button>

                    <button onclick="if(window.teacherRouter) window.teacherRouter.switchTab('materials')" style="padding:1rem;background:var(--bg-surface);border:1px solid var(--border-color);border-radius:12px;cursor:pointer;text-align:left;transition:all 0.2s;display:flex;flex-direction:column;gap:8px;" onmouseenter="this.style.borderColor='#10b981'" onmouseleave="this.style.borderColor='var(--border-color)'">
                        <i class="fa-solid fa-file-arrow-up" style="color:#10b981;font-size:1.4rem;"></i>
                        <span style="font-weight:700;font-size:0.9rem;color:var(--text-primary);">Upload Study Tutes</span>
                        <span style="font-size:0.78rem;color:var(--text-muted);">PDFs, past papers & notes</span>
                    </button>

                    <button onclick="if(window.teacherRouter) window.teacherRouter.switchTab('announcements')" style="padding:1rem;background:var(--bg-surface);border:1px solid var(--border-color);border-radius:12px;cursor:pointer;text-align:left;transition:all 0.2s;display:flex;flex-direction:column;gap:8px;" onmouseenter="this.style.borderColor='#f59e0b'" onmouseleave="this.style.borderColor='var(--border-color)'">
                        <i class="fa-solid fa-bullhorn" style="color:#f59e0b;font-size:1.4rem;"></i>
                        <span style="font-weight:700;font-size:0.9rem;color:var(--text-primary);">Post Announcement</span>
                        <span style="font-size:0.78rem;color:var(--text-muted);">Send notice to student portal</span>
                    </button>

                    <button onclick="if(window.teacherRouter) window.teacherRouter.switchTab('chat')" style="padding:1rem;background:var(--bg-surface);border:1px solid var(--border-color);border-radius:12px;cursor:pointer;text-align:left;transition:all 0.2s;display:flex;flex-direction:column;gap:8px;" onmouseenter="this.style.borderColor='#6366f1'" onmouseleave="this.style.borderColor='var(--border-color)'">
                        <i class="fa-solid fa-comments" style="color:#6366f1;font-size:1.4rem;"></i>
                        <span style="font-weight:700;font-size:0.9rem;color:var(--text-primary);">Student Real-time Chat</span>
                        <span style="font-size:0.78rem;color:var(--text-muted);">Direct message students</span>
                    </button>
                </div>

                <!-- Recent Session Requests -->
                <div style="background:var(--bg-surface);border-radius:14px;border:1px solid var(--border-color);padding:1.5rem;box-shadow:var(--shadow-sm);">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem;">
                        <h3 style="font-size:1.15rem;font-weight:700;margin:0;color:var(--text-primary);">Pending 1-on-1 Session Requests</h3>
                        <button onclick="if(window.teacherRouter) window.teacherRouter.switchTab('sessions')" style="background:none;border:none;color:#7C6FFF;font-weight:700;cursor:pointer;font-size:0.88rem;">View All (${mySessions.length}) →</button>
                    </div>
                    ${this.renderRecentSessions(mySessions.slice(0, 5))}
                </div>
            </div>
        `;
    },

    renderRecentSessions(sessions) {
        if (sessions.length === 0) {
            return `<div style="text-align:center;padding:40px;color:var(--text-muted);font-size:0.9rem;">
                <i class="fa-solid fa-calendar-check" style="font-size:2rem;opacity:0.3;margin-bottom:8px;display:block;"></i>
                No 1-on-1 session requests yet. Students will book sessions with you soon!
            </div>`;
        }
        const esc = s => window.uiUtils?.escapeHtml(s || '') || (s || '');
        const rows = sessions.map(s => {
            const statusColors = { pending:'#f59e0b', confirmed:'#10b981', rejected:'#ef4444', completed:'#6366f1' };
            const sc = statusColors[s.status] || '#6b7280';
            return `
                <tr style="border-bottom:1px solid var(--border-color);">
                    <td style="padding:0.85rem 1rem;font-weight:600;">${esc(s.studentName || s.studentEmail)}</td>
                    <td style="padding:0.85rem 1rem;color:var(--text-muted);">${esc(s.topic || 'ICT Discussion')}</td>
                    <td style="padding:0.85rem 1rem;color:var(--text-muted);">${esc(s.date)} at ${esc(s.time)}</td>
                    <td style="padding:0.85rem 1rem;"><span style="background:${sc}22;color:${sc};border:1px solid ${sc}55;border-radius:99px;padding:3px 10px;font-size:0.75rem;font-weight:700;">${(s.status||'').toUpperCase()}</span></td>
                    <td style="padding:0.85rem 1rem;">
                        <button onclick="if(window.teacherRouter) window.teacherRouter.switchTab('sessions')" style="padding:4px 10px;background:rgba(124,111,255,0.15);color:#7C6FFF;border:1px solid #7C6FFF;border-radius:6px;cursor:pointer;font-size:0.78rem;font-weight:600;">Manage Request</button>
                    </td>
                </tr>
            `;
        }).join('');

        return `
            <div style="overflow-x:auto;">
                <table style="width:100%;border-collapse:collapse;text-align:left;font-size:0.88rem;">
                    <thead>
                        <tr style="background:var(--bg-surface-elevated);color:var(--text-muted);">
                            <th style="padding:0.7rem 1rem;">Student</th>
                            <th style="padding:0.7rem 1rem;">Topic</th>
                            <th style="padding:0.7rem 1rem;">Date & Time</th>
                            <th style="padding:0.7rem 1rem;">Status</th>
                            <th style="padding:0.7rem 1rem;">Action</th>
                        </tr>
                    </thead>
                    <tbody>${rows}</tbody>
                </table>
            </div>
        `;
    }
};
