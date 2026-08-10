window.TeacherTabAnnouncements = {
    init(container) {
        this.container = container;
        this.render();
    },

    render() {
        if (!this.container) return;
        const session = window.authManager ? window.authManager.getSession() : {};
        const announcements = window.db ? (window.db.getData('announcements') || []) : [];

        const esc = s => window.uiUtils?.escapeHtml(s || '') || (s || '');

        this.container.innerHTML = `
            <div style="padding:2rem;color:var(--text-primary);">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.5rem;flex-wrap:wrap;gap:1rem;">
                    <div>
                        <h2 style="font-size:1.75rem;font-weight:700;margin:0 0 0.25rem;">Class Noticeboard & Announcements</h2>
                        <p style="color:var(--text-muted);margin:0;font-size:0.875rem;">Post important updates, exam guidelines, and class reminders for students.</p>
                    </div>
                    <button onclick="window.TeacherTabAnnouncements.openPostModal()" style="padding:0.75rem 1.5rem;background:linear-gradient(135deg,#7C6FFF,#5B52CC);color:#fff;border:none;border-radius:8px;font-weight:700;font-size:0.9rem;cursor:pointer;display:flex;align-items:center;gap:8px;">
                        <i class="fa-solid fa-bullhorn"></i> Post New Announcement
                    </button>
                </div>

                <div style="display:flex;flex-direction:column;gap:1rem;">
                    ${this.renderAnnouncementsList(announcements)}
                </div>
            </div>
            <div id="teacher-announcements-modal-root"></div>
        `;
    },

    renderAnnouncementsList(announcements) {
        if (announcements.length === 0) {
            return `
                <div style="background:var(--bg-surface);border-radius:14px;border:1px solid var(--border-color);padding:60px 20px;text-align:center;color:var(--text-muted);">
                    <i class="fas fa-bullhorn" style="font-size:3rem;margin-bottom:16px;opacity:.4;display:block;"></i>
                    <div style="font-size:1.1rem;font-weight:600;">No announcements posted yet</div>
                    <div style="font-size:.875rem;margin-top:6px;">Post your first announcement for students to see on their portal!</div>
                </div>
            `;
        }

        const esc = s => window.uiUtils?.escapeHtml(s || '') || (s || '');

        return announcements.slice().reverse().map(a => `
            <div style="background:var(--bg-surface);border-radius:14px;border:1px solid var(--border-color);padding:1.5rem;box-shadow:var(--shadow-sm);position:relative;">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:8px;">
                    <h3 style="font-size:1.1rem;font-weight:700;margin:0;color:var(--text-primary);">${esc(a.title)}</h3>
                    <span style="font-size:0.78rem;color:var(--text-muted);">${esc(a.date)}</span>
                </div>
                <p style="color:var(--text-secondary);font-size:0.9rem;line-height:1.65;margin:0 0 12px;">${esc(a.body || a.content)}</p>
                <div style="display:flex;justify-content:space-between;align-items:center;padding-top:10px;border-top:1px solid var(--border-color);font-size:0.8rem;color:var(--text-muted);">
                    <span>Posted by: <strong style="color:var(--text-primary);">${esc(a.author || 'Instructor')}</strong></span>
                    <button onclick="window.TeacherTabAnnouncements.deleteAnnouncement('${a.id}')" style="background:none;border:none;color:#ef4444;cursor:pointer;font-weight:600;font-size:0.8rem;">Delete Announcement</button>
                </div>
            </div>
        `).join('');
    },

    openPostModal() {
        const modal = document.getElementById('teacher-announcements-modal-root');
        modal.innerHTML = `
            <div style="position:fixed;inset:0;background:rgba(0,0,0,0.7);backdrop-filter:blur(8px);z-index:1000;display:flex;align-items:center;justify-content:center;padding:20px;">
                <div style="background:var(--bg-surface);border-radius:16px;border:1px solid var(--border-color);width:100%;max-width:500px;overflow:hidden;box-shadow:var(--shadow-xl);">
                    <div style="background:linear-gradient(135deg,#7C6FFF,#5B52CC);padding:20px 24px;display:flex;justify-content:space-between;align-items:center;color:#fff;">
                        <h3 style="margin:0;font-size:1.2rem;font-weight:700;">Post New Announcement</h3>
                        <button onclick="document.getElementById('teacher-announcements-modal-root').innerHTML=''" style="background:rgba(255,255,255,0.2);border:none;color:#fff;width:32px;height:32px;border-radius:8px;cursor:pointer;">✕</button>
                    </div>

                    <div style="padding:24px;">
                        <div style="margin-bottom:14px;">
                            <label style="display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;">Announcement Title *</label>
                            <input type="text" id="anc-title" placeholder="e.g. 📢 Python Assignment 02 & Zoom Class Reminder" style="width:100%;padding:0.75rem 1rem;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;font-size:0.9rem;">
                        </div>

                        <div style="margin-bottom:20px;">
                            <label style="display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;">Announcement Message *</label>
                            <textarea id="anc-body" rows="5" placeholder="Type message for all students..." style="width:100%;padding:0.75rem 1rem;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;font-size:0.9rem;resize:vertical;"></textarea>
                        </div>

                        <button onclick="window.TeacherTabAnnouncements.submitAnnouncement()" style="width:100%;padding:0.85rem;background:linear-gradient(135deg,#7C6FFF,#5B52CC);color:#fff;border:none;border-radius:8px;font-weight:700;font-size:0.95rem;cursor:pointer;">
                            Publish Announcement
                        </button>
                    </div>
                </div>
            </div>
        `;
    },

    submitAnnouncement() {
        const title = document.getElementById('anc-title').value.trim();
        const body = document.getElementById('anc-body').value.trim();

        if (!title || !body) {
            alert('Please fill in announcement title and body.');
            return;
        }

        const session = window.authManager ? window.authManager.getSession() : {};

        const newAnc = {
            id: 'a-' + Date.now(),
            title: title,
            body: body,
            author: session.name || 'Instructor',
            authorEmail: session.email,
            date: new Date().toLocaleDateString('en-US', {month:'short', day:'numeric', year:'numeric'})
        };

        const announcements = window.db ? (window.db.getData('announcements') || []) : [];
        announcements.push(newAnc);
        window.db.setData('announcements', announcements);

        document.getElementById('teacher-announcements-modal-root').innerHTML = '';
        window.uiUtils?.showToast?.('Announcement published to students!', 'success');
        this.render();
    },

    deleteAnnouncement(id) {
        if (!confirm('Delete this announcement?')) return;
        const announcements = (window.db.getData('announcements') || []).filter(a => a.id !== id);
        window.db.setData('announcements', announcements);
        this.render();
    }
};
