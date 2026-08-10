window.TeacherTabProfile = {
    init(container) {
        this.container = container;
        this.render();
    },

    render() {
        if (!this.container) return;
        const session = window.authManager ? window.authManager.getSession() : {};
        const teachers = window.db ? (window.db.getData('teachers') || []) : [];
        const teacherRec = teachers.find(t => t.email === session.email) || {};

        const esc = s => window.uiUtils?.escapeHtml(s || '') || (s || '');

        this.container.innerHTML = `
            <div style="padding:2rem;color:var(--text-primary);max-width:850px;margin:0 auto;">
                <div style="background:var(--bg-surface);border-radius:18px;border:1px solid var(--border-color);overflow:hidden;box-shadow:var(--shadow-md);margin-bottom:2rem;">
                    <div style="background:linear-gradient(135deg,#7C6FFF 0%,#5B52CC 100%);padding:2.5rem 2rem;display:flex;align-items:center;gap:1.5rem;color:#fff;">
                        ${teacherRec.photo ? `
                            <img src="${teacherRec.photo}" style="width:96px;height:96px;border-radius:50%;object-fit:cover;border:3px solid rgba(255,255,255,0.4);flex-shrink:0;">
                        ` : `
                            <div style="width:96px;height:96px;border-radius:50%;background:rgba(255,255,255,0.2);color:#fff;display:flex;align-items:center;justify-content:center;font-size:2.8rem;font-weight:700;flex-shrink:0;">${(session.name||'T')[0].toUpperCase()}</div>
                        `}
                        <div>
                            <div style="display:inline-flex;align-items:center;gap:6px;background:rgba(255,255,255,0.2);padding:2px 10px;border-radius:99px;font-size:0.75rem;font-weight:700;margin-bottom:6px;">✓ VERIFIED INSTRUCTOR</div>
                            <h2 style="font-size:1.6rem;font-weight:800;margin:0 0 4px;">${esc(session.name)}</h2>
                            <div style="opacity:0.9;font-size:0.9rem;">${esc(session.email)}</div>
                            <div style="opacity:0.75;font-size:0.8rem;margin-top:4px;">Username: @${esc(teacherRec.username || 'N/A')} | Joined: ${esc(teacherRec.joinedDate || 'Recent')}</div>
                        </div>
                    </div>

                    <div style="padding:2rem;">
                        <h3 style="font-size:1.15rem;font-weight:700;margin:0 0 1.25rem;color:var(--text-primary);">Professional Details & Qualifications</h3>

                        <div style="margin-bottom:1.5rem;">
                            <label style="font-size:0.78rem;color:var(--text-muted);font-weight:700;display:block;margin-bottom:6px;text-transform:uppercase;">Career Objective & Summary</label>
                            <div style="background:var(--bg-surface-elevated);padding:1.25rem;border-radius:10px;font-size:0.9rem;line-height:1.65;color:var(--text-primary);border:1px solid var(--border-color);">${esc(teacherRec.summary || 'No professional summary listed.')}</div>
                        </div>

                        <div style="display:grid;grid-template-columns:1fr 1fr;gap:1.25rem;margin-bottom:1.5rem;">
                            <div>
                                <label style="font-size:0.78rem;color:var(--text-muted);font-weight:700;display:block;margin-bottom:6px;text-transform:uppercase;">Technical / Hard Skills</label>
                                <div style="background:var(--bg-surface-elevated);padding:1rem;border-radius:10px;font-size:0.88rem;white-space:pre-line;border:1px solid var(--border-color);">${esc(teacherRec.hardSkills || 'N/A')}</div>
                            </div>
                            <div>
                                <label style="font-size:0.78rem;color:var(--text-muted);font-weight:700;display:block;margin-bottom:6px;text-transform:uppercase;">Soft Skills</label>
                                <div style="background:var(--bg-surface-elevated);padding:1rem;border-radius:10px;font-size:0.88rem;white-space:pre-line;border:1px solid var(--border-color);">${esc(teacherRec.softSkills || 'N/A')}</div>
                            </div>
                        </div>

                        <div style="margin-bottom:1.5rem;">
                            <label style="font-size:0.78rem;color:var(--text-muted);font-weight:700;display:block;margin-bottom:6px;text-transform:uppercase;">Educational Qualifications</label>
                            <div style="background:var(--bg-surface-elevated);padding:1rem 1.25rem;border-radius:10px;border:1px solid var(--border-color);">
                                ${this.renderEduList(teacherRec.education)}
                            </div>
                        </div>

                        <!-- Live Student Card Preview -->
                        <div style="margin-top:2rem;padding-top:1.5rem;border-top:1px solid var(--border-color);">
                            <label style="font-size:0.78rem;color:#7C6FFF;font-weight:700;display:block;margin-bottom:10px;text-transform:uppercase;">👀 Preview: How Students See You in Directory</label>
                            <div style="background:var(--bg-surface-elevated);border-radius:16px;border:1px solid var(--border-color);padding:1.5rem;max-width:400px;box-shadow:var(--shadow-md);">
                                <div style="display:flex;align-items:center;gap:1rem;margin-bottom:1rem;">
                                    ${teacherRec.photo ? `<img src="${teacherRec.photo}" style="width:56px;height:56px;border-radius:50%;object-fit:cover;border:2px solid #7C6FFF;">` : `<div style="width:56px;height:56px;border-radius:50%;background:linear-gradient(135deg,#7C6FFF,#5B52CC);color:#fff;display:flex;align-items:center;justify-content:center;font-size:1.5rem;font-weight:700;">${(session.name||'T')[0]}</div>`}
                                    <div>
                                        <div style="font-weight:700;font-size:1rem;color:var(--text-primary);">${esc(session.name)}</div>
                                        <div style="font-size:0.8rem;color:var(--text-muted);">Verified ICT Instructor</div>
                                        <span style="background:rgba(16,185,129,0.15);color:#10b981;border:1px solid rgba(16,185,129,0.3);border-radius:99px;padding:2px 8px;font-size:0.7rem;font-weight:700;">● Available for 1-on-1</span>
                                    </div>
                                </div>
                                <div style="font-size:0.82rem;color:var(--text-secondary);line-height:1.5;margin-bottom:1rem;">${esc((teacherRec.summary || '').substring(0, 120))}...</div>
                                <div style="display:flex;gap:6px;">
                                    <button style="flex:1;padding:0.5rem;background:linear-gradient(135deg,#7C6FFF,#5B52CC);color:#fff;border:none;border-radius:6px;font-weight:700;font-size:0.75rem;">📅 Book 1-on-1</button>
                                    <button style="flex:1;padding:0.5rem;background:var(--bg-surface);color:var(--text-primary);border:1px solid var(--border-color);border-radius:6px;font-weight:600;font-size:0.75rem;">💬 Chat Direct</button>
                                </div>
                            </div>
                        </div>

                        <div style="padding-top:1.5rem;margin-top:1.5rem;border-top:1px solid var(--border-color);display:flex;justify-content:space-between;align-items:center;">
                            <span style="font-size:0.85rem;color:var(--text-muted);">To request updates to your verified qualification records, please contact the Main Admin.</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    renderEduList(education) {
        if (!education || !Array.isArray(education) || education.length === 0) {
            return `<div style="font-size:0.85rem;color:var(--text-muted);">No education records listed.</div>`;
        }
        const esc = s => window.uiUtils?.escapeHtml(s || '') || (s || '');
        return education.map(e => `
            <div style="margin-bottom:10px;padding-bottom:10px;border-bottom:1px solid var(--border-color);">
                <div style="font-weight:600;font-size:0.9rem;color:var(--text-primary);">${esc(e.qualification)}</div>
                <div style="font-size:0.82rem;color:var(--text-muted);">${esc(e.institution)} (${esc(e.year)})</div>
                ${e.stream ? `<div style="font-size:0.78rem;color:var(--text-muted);margin-top:2px;">Stream: ${esc(e.stream)} | Grade: ${esc(e.grades)}</div>` : ''}
            </div>
        `).join('');
    }
};
