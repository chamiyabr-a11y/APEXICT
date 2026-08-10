window.AdminTabTeachers = {
    currentSubTab: 'applications',
    container: null,

    init(container) {
        this.container = container;
        this.render();
    },

    switchSubTab(tab) {
        this.currentSubTab = tab;
        this.render();
    },

    render() {
        if (!this.container) return;
        const tabs = [
            { id: 'applications', label: '📋 Applications' },
            { id: 'teachers',     label: '👨‍🏫 Teachers' },
            { id: 'sessions',     label: '📅 Sessions' },
            { id: 'notes',        label: '📝 Notes & Homework' },
            { id: 'certificates', label: '🏆 Certificates' },
            { id: 'chats',        label: '💬 Chats' },
        ];
        const tabBtns = tabs.map(t => `
            <button onclick="window.AdminTabTeachers.switchSubTab('${t.id}')"
                style="padding:0.5rem 1.1rem;border-radius:9999px;border:none;cursor:pointer;font-weight:600;font-size:0.82rem;transition:all 0.2s;
                background:${this.currentSubTab === t.id ? 'var(--color-primary)' : 'transparent'};
                color:${this.currentSubTab === t.id ? 'white' : 'var(--text-muted)'};"> ${t.label}</button>
        `).join('');

        this.container.innerHTML = `
            <div style="padding:2rem;color:var(--text-primary);">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.5rem;flex-wrap:wrap;gap:1rem;">
                    <div>
                        <h2 style="font-size:1.75rem;font-weight:700;margin:0 0 0.25rem;">Teacher Management</h2>
                        <p style="color:var(--text-muted);margin:0;font-size:0.875rem;">Review applications, manage teacher accounts, monitor sessions & chats.</p>
                    </div>
                    <div style="display:flex;gap:0.4rem;background:var(--bg-surface);padding:0.25rem;border-radius:9999px;border:1px solid var(--border-color);flex-wrap:wrap;">
                        ${tabBtns}
                    </div>
                </div>
                <div id="admin-teachers-content">${this.renderSubTab()}</div>
            </div>
            <div id="teachers-modal-root"></div>
        `;
    },

    renderSubTab() {
        if (this.currentSubTab === 'applications') return this.renderApplications();
        if (this.currentSubTab === 'teachers')     return this.renderTeachers();
        if (this.currentSubTab === 'sessions')     return this.renderSessions();
        if (this.currentSubTab === 'notes')        return this.renderNotes();
        if (this.currentSubTab === 'certificates') return this.renderCertificates();
        if (this.currentSubTab === 'chats')        return this.renderChats();
        return '';
    },

    // ─── APPLICATIONS ───────────────────────────────────────────────────────────
    renderApplications() {
        const apps = window.db.getData('teacherApplications') || [];
        if (apps.length === 0) {
            return `<div style="text-align:center;padding:60px 20px;color:var(--text-muted);">
                <i class="fas fa-inbox" style="font-size:3rem;margin-bottom:16px;opacity:.4;display:block;"></i>
                <div style="font-size:1.1rem;font-weight:600;">No teacher applications yet</div>
                <div style="font-size:.875rem;margin-top:6px;">Applications from the home page will appear here.</div>
            </div>`;
        }
        const rows = apps.slice().reverse().map(app => {
            const statusColors = { pending:'#f59e0b', approved:'#10b981', rejected:'#ef4444' };
            const color = statusColors[app.status] || '#6b7280';
            const photo = app.personal?.photoBase64
                ? `<img src="${app.personal.photoBase64}" style="width:38px;height:38px;border-radius:50%;object-fit:cover;border:2px solid var(--border-color);">`
                : `<div style="width:38px;height:38px;border-radius:50%;background:linear-gradient(135deg,#7C6FFF,#5B52CC);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:1rem;">${(app.personal?.fullName||'?')[0].toUpperCase()}</div>`;
            return `
                <tr style="border-bottom:1px solid var(--border-color);">
                    <td style="padding:1rem;">${photo}</td>
                    <td style="padding:1rem;font-weight:600;">${window.uiUtils?.escapeHtml(app.personal?.fullName||'Unknown')}</td>
                    <td style="padding:1rem;color:var(--text-muted);font-size:.85rem;">${window.uiUtils?.escapeHtml(app.personal?.email||'-')}</td>
                    <td style="padding:1rem;color:var(--text-muted);font-size:.85rem;">${window.uiUtils?.escapeHtml(app.personal?.phone||'-')}</td>
                    <td style="padding:1rem;"><span style="background:${color}22;color:${color};border:1px solid ${color}55;border-radius:99px;padding:3px 10px;font-size:.78rem;font-weight:700;">${(app.status||'pending').toUpperCase()}</span></td>
                    <td style="padding:1rem;color:var(--text-muted);font-size:.8rem;">${new Date(app.submittedAt).toLocaleDateString()}</td>
                    <td style="padding:1rem;white-space:nowrap;">
                        <button onclick="window.AdminTabTeachers.viewApplication('${app.id}')" style="padding:.4rem .8rem;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:6px;cursor:pointer;margin-right:4px;font-size:.8rem;font-weight:600;">👁 View</button>
                        ${app.status==='pending' ? `
                        <button onclick="window.AdminTabTeachers.approveApplication('${app.id}')" style="padding:.4rem .8rem;background:rgba(16,185,129,.15);color:#10b981;border:1px solid #10b981;border-radius:6px;cursor:pointer;margin-right:4px;font-size:.8rem;font-weight:600;">✓ Approve</button>
                        <button onclick="window.AdminTabTeachers.rejectApplication('${app.id}')" style="padding:.4rem .8rem;background:rgba(239,68,68,.12);color:#ef4444;border:1px solid #ef4444;border-radius:6px;cursor:pointer;font-size:.8rem;font-weight:600;">✕ Reject</button>
                        ` : ''}
                    </td>
                </tr>`;
        }).join('');
        return `
            <div style="background:var(--bg-surface);border-radius:14px;border:1px solid var(--border-color);overflow:hidden;">
                <div style="overflow-x:auto;">
                    <table style="width:100%;border-collapse:collapse;font-size:.9rem;text-align:left;">
                        <thead><tr style="background:var(--bg-surface-elevated);color:var(--text-muted);">
                            <th style="padding:.875rem 1rem;">Photo</th><th style="padding:.875rem 1rem;">Name</th><th style="padding:.875rem 1rem;">Email</th>
                            <th style="padding:.875rem 1rem;">Phone</th><th style="padding:.875rem 1rem;">Status</th><th style="padding:.875rem 1rem;">Submitted</th><th style="padding:.875rem 1rem;">Actions</th>
                        </tr></thead>
                        <tbody>${rows}</tbody>
                    </table>
                </div>
            </div>`;
    },

    viewApplication(appId) {
        const apps = window.db.getData('teacherApplications') || [];
        const app = apps.find(a => a.id === appId);
        if (!app) return;
        const p = app.personal || {};
        const esc = s => window.uiUtils?.escapeHtml(s||'—') || (s||'—');
        const section = (title, html) => `<div style="margin-bottom:24px;"><div style="font-size:.72rem;color:#7C6FFF;letter-spacing:.06em;text-transform:uppercase;font-weight:700;margin-bottom:10px;">${title}</div>${html}</div>`;
        const field = (label, val) => `<div style="margin-bottom:10px;"><span style="font-size:.78rem;color:var(--text-muted);">${label}</span><div style="font-weight:600;margin-top:2px;">${esc(val)}</div></div>`;
        const grid2 = (fields) => `<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">${fields.map(([l,v])=>field(l,v)).join('')}</div>`;
        const photoHtml = p.photoBase64
            ? `<div style="text-align:center;margin-bottom:20px;"><img src="${p.photoBase64}" style="width:90px;height:90px;border-radius:50%;object-fit:cover;border:3px solid #7C6FFF;"></div>` : '';

        const eduRows = (app.education||[]).map(e=>`<div style="background:var(--bg-surface-elevated);border-radius:8px;padding:12px;margin-bottom:8px;">${grid2([['Qualification',e.qualification],['Institution',e.institution],['Year',e.year],['Stream',e.stream],['Grades/GPA',e.grades]])}</div>`).join('') || '<div style="color:var(--text-muted);">None provided</div>';
        const projRows = (app.projects||[]).map(e=>`<div style="background:var(--bg-surface-elevated);border-radius:8px;padding:12px;margin-bottom:8px;">${grid2([['Title',e.title],['Role',e.role]])}<div style="margin-top:8px;">${field('Technologies',e.technologies)}${field('Contributions',e.contributions)}</div></div>`).join('') || '<div style="color:var(--text-muted);">None provided</div>';
        const workRows = (app.workExperience||[]).map(e=>`<div style="background:var(--bg-surface-elevated);border-radius:8px;padding:12px;margin-bottom:8px;">${grid2([['Position',e.title],['Organization',e.organization],['Start',e.startDate],['End',e.endDate]])}${field('Responsibilities',e.responsibilities)}</div>`).join('') || '<div style="color:var(--text-muted);">None applicable</div>';
        const certRows = (app.certifications||[]).map(e=>`<div style="background:var(--bg-surface-elevated);border-radius:8px;padding:12px;margin-bottom:8px;">${grid2([['Certificate',e.name],['Organization',e.organization],['Year',e.year]])}</div>`).join('') || '<div style="color:var(--text-muted);">None provided</div>';
        const ref1 = app.references?.ref1||{}; const ref2 = app.references?.ref2||{};

        const modal = document.getElementById('teachers-modal-root');
        modal.innerHTML = `
        <div style="position:fixed;inset:0;background:rgba(0,0,0,.7);backdrop-filter:blur(8px);z-index:1000;display:flex;align-items:flex-start;justify-content:center;padding:20px;overflow-y:auto;">
          <div style="background:var(--bg-surface);border-radius:16px;border:1px solid var(--border-color);width:100%;max-width:720px;margin:auto;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.4);">
            <div style="background:linear-gradient(135deg,#7C6FFF,#5B52CC);padding:24px 28px;display:flex;justify-content:space-between;align-items:center;">
              <div><h3 style="color:#fff;margin:0;font-size:1.2rem;font-weight:700;">Teacher Application — ${esc(p.fullName)}</h3><div style="color:rgba(255,255,255,.7);font-size:.83rem;margin-top:3px;">Submitted: ${new Date(app.submittedAt).toLocaleString()}</div></div>
              <button onclick="document.getElementById('teachers-modal-root').innerHTML=''" style="background:rgba(255,255,255,.15);border:none;color:#fff;width:34px;height:34px;border-radius:8px;cursor:pointer;font-size:1rem;">✕</button>
            </div>
            <div style="padding:28px;max-height:75vh;overflow-y:auto;">
              ${photoHtml}
              ${section('§01 Personal Information', grid2([['Full Name',p.fullName],['Name with Initials',p.nameWithInitials],['Date of Birth',p.dob],['Gender',p.gender],['NIC / Passport',p.nic],['Address',p.address],['Mobile',p.phone],['Email',p.email],['LinkedIn',p.linkedin],['GitHub/Portfolio',p.github]]))}
              ${section('§02 Professional Summary', `<div style="background:var(--bg-surface-elevated);border-radius:8px;padding:14px;line-height:1.7;font-size:.9rem;color:var(--text-primary);">${esc(app.summary)}</div>`)}
              ${section('§03 Education', eduRows)}
              ${section('§04 Technical Skills', grid2([['Hard Skills',app.hardSkills],['Soft Skills',app.softSkills]]))}
              ${section('§05 Projects', projRows)}
              ${section('§06 Work Experience', workRows)}
              ${section('§07 Certifications', certRows)}
              ${section('§08 Languages', `<div style="background:var(--bg-surface-elevated);border-radius:8px;padding:12px;white-space:pre-line;">${esc(app.languages)}</div>`)}
              ${section('§09 References', `<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
                <div style="background:var(--bg-surface-elevated);border-radius:8px;padding:12px;">${field('Name',ref1.name)}${field('Title',ref1.title)}${field('Org',ref1.org)}${field('Phone',ref1.phone)}${field('Email',ref1.email)}</div>
                <div style="background:var(--bg-surface-elevated);border-radius:8px;padding:12px;">${field('Name',ref2.name)}${field('Title',ref2.title)}${field('Org',ref2.org)}${field('Phone',ref2.phone)}${field('Email',ref2.email)}</div>
              </div>`)}
              ${section('§10 Declaration', `<div style="background:var(--bg-surface-elevated);border-radius:8px;padding:12px;">${grid2([['Signature',app.declaration?.signature],['Date',app.declaration?.date],['Agreed',app.declaration?.agreed?'Yes':'No']])}</div>`)}
            </div>
            <div style="padding:18px 28px;border-top:1px solid var(--border-color);display:flex;gap:10px;justify-content:flex-end;">
              <button onclick="document.getElementById('teachers-modal-root').innerHTML=''" style="padding:10px 22px;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;cursor:pointer;font-weight:600;">Close</button>
              ${app.status==='pending'?`
              <button onclick="window.AdminTabTeachers.approveApplication('${app.id}');document.getElementById('teachers-modal-root').innerHTML=''" style="padding:10px 22px;background:linear-gradient(135deg,#10b981,#059669);color:#fff;border:none;border-radius:8px;cursor:pointer;font-weight:700;">✓ Approve & Create Account</button>
              <button onclick="window.AdminTabTeachers.rejectApplication('${app.id}');document.getElementById('teachers-modal-root').innerHTML=''" style="padding:10px 22px;background:rgba(239,68,68,.15);color:#ef4444;border:1px solid #ef4444;border-radius:8px;cursor:pointer;font-weight:700;">✕ Reject</button>
              `:''} 
            </div>
          </div>
        </div>`;
    },

    approveApplication(appId) {
        const apps = window.db.getData('teacherApplications') || [];
        const app = apps.find(a => a.id === appId);
        if (!app) return;
        app.status = 'approved';
        app.approvedAt = new Date().toISOString();

        // Generate credentials
        const creds = window.authManager?.generateTeacherCredentials(app.personal.fullName, app.personal.email) || { username: 'T'+Date.now(), password: 'Pass@1234' };
        app.credentials = creds;

        // Create teacher record
        const teachers = window.db.getData('teachers') || [];
        teachers.push({
            id: 'teacher-' + Date.now(),
            applicationId: app.id,
            name: app.personal.fullName,
            email: app.personal.email,
            phone: app.personal.phone,
            photo: app.personal.photoBase64,
            summary: app.summary,
            hardSkills: app.hardSkills,
            softSkills: app.softSkills,
            education: app.education,
            username: creds.username,
            status: 'active',
            joinedDate: new Date().toLocaleDateString('en-US', {month:'short', year:'numeric'})
        });
        window.db.setData('teachers', teachers);

        // Create user account
        const users = window.db.getData('users') || [];
        users.push({
            email: app.personal.email,
            pass: creds.password,
            name: app.personal.fullName,
            phone: app.personal.phone,
            role: 'teacher',
            username: creds.username,
            joinedDate: new Date().toLocaleDateString('en-US', {month:'short', year:'numeric'}),
            status: 'active'
        });
        window.db.setData('users', users);
        window.db.setData('teacherApplications', apps);

        if (window.refreshAdminBadges) window.refreshAdminBadges();

        // Show credentials modal
        this.showCredentialsModal(app.personal.fullName, app.personal.email, creds.username, creds.password);
        this.render();
    },

    showCredentialsModal(name, email, username, password) {
        const loginUrl = `${window.location.origin}${window.location.pathname.replace('admin/index.html','').replace('admin/','').replace(/\/$/, '')}/teacher/index.html`;
        const emailSubject = `Welcome to Apex ICT Academy — Your Teacher Account Details`;
        const fullEmailTemplate = `Subject: ${emailSubject}

Dear ${name},

Congratulations! Your application to become an instructor at Apex ICT Academy has been reviewed and approved.

Here are your official account credentials to access the Teacher Portal:

--------------------------------------------------
Login Email: ${email}
Username: ${username}
Password: ${password}
Teacher Portal URL: ${loginUrl}
--------------------------------------------------

Instructions:
1. Open the Teacher Portal link: ${loginUrl}
2. Sign in using your Login Email / Username and Password.
3. Access your Teacher Dashboard to manage student 1-on-1 sessions, answer student queries via real-time chat, and review your profile.

අපගේ Apex ICT Academy හි ගුරු මණ්ඩලයට ඔබව සාදරයෙන් පිළිගනිමු! 

If you have any questions, please contact the Main Admin.

Best regards,
Administration Team
Apex ICT Academy`;

        const modal = document.getElementById('teachers-modal-root');
        modal.innerHTML = `
        <div style="position:fixed;inset:0;background:rgba(0,0,0,.75);backdrop-filter:blur(8px);z-index:1000;display:flex;align-items:center;justify-content:center;padding:20px;overflow-y:auto;">
          <div style="background:var(--bg-surface);border-radius:16px;border:1px solid var(--border-color);width:100%;max-width:540px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.4);">
            <div style="background:linear-gradient(135deg,#10b981,#059669);padding:22px 28px;">
              <div style="font-size:2rem;margin-bottom:4px;">🎉</div>
              <h3 style="color:#fff;margin:0;font-size:1.2rem;font-weight:700;">Teacher Account Credentials</h3>
              <p style="color:rgba(255,255,255,.85);font-size:.84rem;margin:4px 0 0;">Account for <strong>${window.uiUtils?.escapeHtml(name)||name}</strong> is active.</p>
            </div>
            <div style="padding:22px 28px;max-height:70vh;overflow-y:auto;">
              <div style="background:var(--bg-surface-elevated);border-radius:10px;border:1px solid var(--border-color);padding:16px;font-family:monospace;margin-bottom:16px;">
                <div style="margin-bottom:10px;"><div style="font-size:.7rem;color:var(--text-muted);">LOGIN EMAIL</div><div style="font-weight:700;font-size:.95rem;color:var(--text-primary);">${window.uiUtils?.escapeHtml(email)||email}</div></div>
                <div style="margin-bottom:10px;"><div style="font-size:.7rem;color:var(--text-muted);">USERNAME</div><div style="font-weight:700;font-size:.95rem;color:#7C6FFF;">${username}</div></div>
                <div style="margin-bottom:10px;"><div style="font-size:.7rem;color:var(--text-muted);">PASSWORD</div><div style="font-weight:700;font-size:.95rem;color:#f59e0b;">${password}</div></div>
                <div><div style="font-size:.7rem;color:var(--text-muted);">TEACHER PORTAL URL</div><div style="font-weight:600;font-size:.85rem;color:#10b981;word-break:break-all;">${loginUrl}</div></div>
              </div>

              <div style="margin-bottom:14px;">
                <label style="font-size:.78rem;font-weight:700;color:var(--text-muted);display:block;margin-bottom:6px;">PREVIEW OF EMAIL TO SEND TO TEACHER:</label>
                <textarea id="full-email-template-text" readonly style="width:100%;height:140px;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;padding:10px;font-size:.8rem;font-family:monospace;resize:vertical;">${fullEmailTemplate}</textarea>
              </div>

              <div style="display:flex;flex-direction:column;gap:8px;">
                <button id="copy-email-btn" onclick="
                  const txt = document.getElementById('full-email-template-text').value;
                  navigator.clipboard.writeText(txt).then(()=>{this.innerHTML='✓ Email Template Copied!';this.style.background='#10b981';setTimeout(()=>{this.innerHTML='📧 Copy Full Email Template (ඊමේල් පණිවිඩය කොපි කරන්න)';this.style.background='linear-gradient(135deg,#7C6FFF,#5B52CC)';},3000);});
                " style="width:100%;padding:12px;background:linear-gradient(135deg,#7C6FFF,#5B52CC);color:#fff;border:none;border-radius:8px;cursor:pointer;font-weight:700;font-size:.9rem;display:flex;align-items:center;justify-content:center;gap:8px;">
                  📧 Copy Full Email Template (ඊමේල් පණිවිඩය කොපි කරන්න)
                </button>

                <button onclick="
                  const credsTxt = 'Username: ${username}\\nPassword: ${password}\\nPortal: ${loginUrl}';
                  navigator.clipboard.writeText(credsTxt).then(()=>{window.uiUtils?.showToast?.('Username & Password copied!','success');});
                " style="width:100%;padding:10px;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;cursor:pointer;font-weight:600;font-size:.85rem;">
                  🔑 Copy Username & Password Only
                </button>
              </div>
            </div>
            <div style="padding:14px 28px 18px;border-top:1px solid var(--border-color);">
              <button onclick="document.getElementById('teachers-modal-root').innerHTML=''" style="width:100%;padding:10px;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;cursor:pointer;font-weight:600;">Close</button>
            </div>
          </div>
        </div>`;
    },

    rejectApplication(appId) {
        const reason = prompt('Reason for rejection (optional):') || '';
        const apps = window.db.getData('teacherApplications') || [];
        const app = apps.find(a => a.id === appId);
        if (!app) return;
        app.status = 'rejected';
        app.rejectedAt = new Date().toISOString();
        app.rejectionReason = reason;
        window.db.setData('teacherApplications', apps);
        if (window.refreshAdminBadges) window.refreshAdminBadges();
        window.uiUtils?.showToast?.('Application rejected.', 'warning');
        this.render();
    },

    // ─── TEACHERS LIST ───────────────────────────────────────────────────────────
    renderTeachers() {
        const teachers = window.db.getData('teachers') || [];
        if (teachers.length === 0) {
            return `<div style="text-align:center;padding:60px 20px;color:var(--text-muted);">
                <i class="fas fa-chalkboard-user" style="font-size:3rem;margin-bottom:16px;opacity:.4;display:block;"></i>
                <div style="font-size:1.1rem;font-weight:600;">No teachers yet</div>
                <div style="font-size:.875rem;margin-top:6px;">Approved applications will appear here.</div>
            </div>`;
        }
        const rows = teachers.map(t => {
            const photo = t.photo
                ? `<img src="${t.photo}" style="width:38px;height:38px;border-radius:50%;object-fit:cover;border:2px solid var(--border-color);">`
                : `<div style="width:38px;height:38px;border-radius:50%;background:linear-gradient(135deg,#7C6FFF,#5B52CC);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:1rem;">${(t.name||'?')[0]}</div>`;
            const isActive = t.status !== 'disabled';
            return `
                <tr style="border-bottom:1px solid var(--border-color);">
                    <td style="padding:1rem;">${photo}</td>
                    <td style="padding:1rem;font-weight:600;">${window.uiUtils?.escapeHtml(t.name||'')}</td>
                    <td style="padding:1rem;color:var(--text-muted);font-size:.85rem;">${window.uiUtils?.escapeHtml(t.email||'')}</td>
                    <td style="padding:1rem;color:var(--text-muted);font-size:.85rem;">${window.uiUtils?.escapeHtml(t.username||'')}</td>
                    <td style="padding:1rem;"><span style="background:${isActive?'rgba(16,185,129,.15)':'rgba(239,68,68,.12)'};color:${isActive?'#10b981':'#ef4444'};border:1px solid ${isActive?'#10b98155':'#ef444455'};border-radius:99px;padding:3px 10px;font-size:.78rem;font-weight:700;">${isActive?'ACTIVE':'DISABLED'}</span></td>
                    <td style="padding:1rem;color:var(--text-muted);font-size:.8rem;">${t.joinedDate||''}</td>
                    <td style="padding:1rem;white-space:nowrap;">
                        <button onclick="window.AdminTabTeachers.viewTeacherProfile('${t.id}')" style="padding:.4rem .8rem;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:6px;cursor:pointer;margin-right:4px;font-size:.8rem;font-weight:600;">👁 View</button>
                        <button onclick="window.AdminTabTeachers.showTeacherCreds('${t.email}')" style="padding:.4rem .8rem;background:rgba(124,111,255,.15);color:#7C6FFF;border:1px solid #7C6FFF;border-radius:6px;cursor:pointer;margin-right:4px;font-size:.8rem;font-weight:600;">🔑 Credentials</button>
                        <button onclick="window.AdminTabTeachers.toggleTeacherStatus('${t.id}')" style="padding:.4rem .8rem;background:${isActive?'rgba(239,68,68,.12)':'rgba(16,185,129,.15)'};color:${isActive?'#ef4444':'#10b981'};border:1px solid ${isActive?'#ef4444':'#10b981'};border-radius:6px;cursor:pointer;font-size:.8rem;font-weight:600;">${isActive?'Disable':'Enable'}</button>
                    </td>
                </tr>`;
        }).join('');
        return `
            <div style="background:var(--bg-surface);border-radius:14px;border:1px solid var(--border-color);overflow:hidden;">
                <div style="overflow-x:auto;">
                    <table style="width:100%;border-collapse:collapse;font-size:.9rem;text-align:left;">
                        <thead><tr style="background:var(--bg-surface-elevated);color:var(--text-muted);">
                            <th style="padding:.875rem 1rem;">Photo</th><th style="padding:.875rem 1rem;">Name</th>
                            <th style="padding:.875rem 1rem;">Email</th><th style="padding:.875rem 1rem;">Username</th>
                            <th style="padding:.875rem 1rem;">Status</th><th style="padding:.875rem 1rem;">Joined</th><th style="padding:.875rem 1rem;">Actions</th>
                        </tr></thead>
                        <tbody>${rows}</tbody>
                    </table>
                </div>
            </div>`;
    },

    showTeacherCreds(email) {
        const users = window.db.getData('users') || [];
        const user = users.find(u => u.email === email && u.role === 'teacher');
        const teachers = window.db.getData('teachers') || [];
        const teacher = teachers.find(t => t.email === email);
        if (!user && !teacher) {
            window.uiUtils?.showToast?.('Teacher user account not found.', 'error');
            return;
        }
        const name = (user && user.name) || (teacher && teacher.name) || 'Teacher';
        const username = (user && user.username) || (teacher && teacher.username) || 'N/A';
        const password = (user && (user.pass || user.password)) || 'Pass@1234';
        this.showCredentialsModal(name, email, username, password);
    },

    viewTeacherProfile(teacherId) {
        const teachers = window.db.getData('teachers') || [];
        const t = teachers.find(x => x.id === teacherId);
        if (!t) return;
        const esc = s => window.uiUtils?.escapeHtml(s||'—')||(s||'—');
        const apps = window.db.getData('teacherApplications') || [];
        const app = apps.find(a => a.id === t.applicationId) || {};
        const modal = document.getElementById('teachers-modal-root');
        modal.innerHTML = `
        <div style="position:fixed;inset:0;background:rgba(0,0,0,.7);backdrop-filter:blur(8px);z-index:1000;display:flex;align-items:center;justify-content:center;padding:20px;overflow-y:auto;">
          <div style="background:var(--bg-surface);border-radius:16px;border:1px solid var(--border-color);width:100%;max-width:560px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.4);">
            <div style="background:linear-gradient(135deg,#7C6FFF,#5B52CC);padding:24px 28px;display:flex;gap:18px;align-items:center;">
              ${t.photo?`<img src="${t.photo}" style="width:72px;height:72px;border-radius:50%;object-fit:cover;border:3px solid rgba(255,255,255,.4);">`:`<div style="width:72px;height:72px;border-radius:50%;background:rgba(255,255,255,.2);color:#fff;display:flex;align-items:center;justify-content:center;font-size:2rem;font-weight:700;">${(t.name||'?')[0]}</div>`}
              <div><h3 style="color:#fff;margin:0;font-size:1.2rem;font-weight:700;">${esc(t.name)}</h3><div style="color:rgba(255,255,255,.7);font-size:.84rem;margin-top:2px;">${esc(t.email)}</div><div style="color:rgba(255,255,255,.6);font-size:.78rem;margin-top:2px;">@${esc(t.username)} · Joined ${esc(t.joinedDate)}</div></div>
              <button onclick="document.getElementById('teachers-modal-root').innerHTML=''" style="margin-left:auto;background:rgba(255,255,255,.15);border:none;color:#fff;width:34px;height:34px;border-radius:8px;cursor:pointer;font-size:1rem;">✕</button>
            </div>
            <div style="padding:24px 28px;">
              <div style="font-size:.72rem;color:#7C6FFF;font-weight:700;text-transform:uppercase;margin-bottom:8px;">Professional Summary</div>
              <p style="color:var(--text-primary);line-height:1.7;font-size:.9rem;background:var(--bg-surface-elevated);border-radius:8px;padding:12px;">${esc(t.summary||app.summary)}</p>
              <div style="font-size:.72rem;color:#7C6FFF;font-weight:700;text-transform:uppercase;margin:16px 0 8px;">Skills</div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                <div style="background:var(--bg-surface-elevated);border-radius:8px;padding:12px;"><div style="font-size:.72rem;color:var(--text-muted);margin-bottom:4px;">Technical</div><div style="font-size:.88rem;white-space:pre-line;">${esc(t.hardSkills)}</div></div>
                <div style="background:var(--bg-surface-elevated);border-radius:8px;padding:12px;"><div style="font-size:.72rem;color:var(--text-muted);margin-bottom:4px;">Soft Skills</div><div style="font-size:.88rem;white-space:pre-line;">${esc(t.softSkills)}</div></div>
              </div>
            </div>
            <div style="padding:14px 28px 20px;border-top:1px solid var(--border-color);">
              <button onclick="document.getElementById('teachers-modal-root').innerHTML=''" style="width:100%;padding:10px;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;cursor:pointer;font-weight:600;">Close</button>
            </div>
          </div>
        </div>`;
    },

    toggleTeacherStatus(teacherId) {
        const teachers = window.db.getData('teachers') || [];
        const t = teachers.find(x => x.id === teacherId);
        if (!t) return;
        const users = window.db.getData('users') || [];
        const user = users.find(u => u.email === t.email);
        if (t.status === 'disabled') {
            t.status = 'active';
            if (user) user.status = 'active';
            window.uiUtils?.showToast?.('Teacher account enabled.', 'success');
        } else {
            t.status = 'disabled';
            if (user) user.status = 'disabled';
            window.uiUtils?.showToast?.('Teacher account disabled.', 'warning');
        }
        window.db.setData('teachers', teachers);
        window.db.setData('users', users);
        this.render();
    },

    // ─── SESSIONS ───────────────────────────────────────────────────────────────
    renderSessions() {
        const sessions = window.db.getData('teacherSessions') || [];
        if (sessions.length === 0) {
            return `<div style="text-align:center;padding:60px 20px;color:var(--text-muted);">
                <i class="fas fa-calendar-times" style="font-size:3rem;margin-bottom:16px;opacity:.4;display:block;"></i>
                <div style="font-size:1.1rem;font-weight:600;">No sessions booked yet</div>
                <div style="font-size:.875rem;margin-top:6px;">Student bookings will appear here.</div>
            </div>`;
        }
        const statusColors = { pending:'#f59e0b', confirmed:'#10b981', rejected:'#ef4444', completed:'#6366f1' };
        const rows = sessions.slice().reverse().map(s => {
            const sc = statusColors[s.status]||'#6b7280';
            const hasNotes = s.status === 'completed' && (s.sessionNotes || s.homeworkAssigned || s.teacherFeedback);
            const hwSubs = window.db.getData('homeworkSubmissions') || [];
            const sub = hwSubs.find(h => h.sessionId === s.id);
            return `
                <tr style="border-bottom:1px solid var(--border-color);">
                    <td style="padding:.875rem 1rem;font-weight:600;font-size:.88rem;">${window.uiUtils?.escapeHtml(s.studentName||s.studentEmail||'')}</td>
                    <td style="padding:.875rem 1rem;font-size:.88rem;">${window.uiUtils?.escapeHtml(s.teacherName||s.teacherEmail||'')}</td>
                    <td style="padding:.875rem 1rem;font-size:.85rem;">${window.uiUtils?.escapeHtml(s.topic||'General')}</td>
                    <td style="padding:.875rem 1rem;font-size:.85rem;color:var(--text-muted);">${s.date||''} ${s.time||''}</td>
                    <td style="padding:.875rem 1rem;">
                        <span style="background:${sc}22;color:${sc};border:1px solid ${sc}55;border-radius:99px;padding:3px 10px;font-size:.78rem;font-weight:700;">${(s.status||'').toUpperCase()}</span>
                        ${sub ? `<span style="background:rgba(124,111,255,.15);color:#7C6FFF;border:1px solid #7C6FFF44;border-radius:6px;padding:2px 7px;font-size:.72rem;font-weight:700;margin-left:5px;">📬 HW ${sub.grade||'Pending'}</span>` : ''}
                    </td>
                    <td style="padding:.875rem 1rem;white-space:nowrap;">
                        <select onchange="window.AdminTabTeachers.updateSessionStatus('${s.id}', this.value)" style="padding:4px 8px;border-radius:6px;border:1px solid var(--border-color);background:var(--bg-surface-elevated);color:var(--text-primary);font-size:.8rem;cursor:pointer;">
                            ${['pending','confirmed','rejected','completed'].map(st=>`<option value="${st}" ${s.status===st?'selected':''}>${st.charAt(0).toUpperCase()+st.slice(1)}</option>`).join('')}
                        </select>
                        ${hasNotes ? `<button onclick="window.AdminTabTeachers.viewSessionNotes('${s.id}')" style="margin-left:5px;padding:.35rem .65rem;background:rgba(99,102,241,.14);color:#6366f1;border:1px solid #6366f144;border-radius:6px;cursor:pointer;font-size:.75rem;font-weight:600;">📝 Notes</button>` : ''}
                        <button onclick="window.AdminTabTeachers.deleteSession('${s.id}')" style="margin-left:4px;padding:.35rem .6rem;background:rgba(239,68,68,.12);color:#ef4444;border:1px solid #ef4444;border-radius:6px;cursor:pointer;font-size:.75rem;">🗑</button>
                    </td>
                </tr>`;
        }).join('');
        return `
            <div style="background:var(--bg-surface);border-radius:14px;border:1px solid var(--border-color);overflow:hidden;">
                <div style="overflow-x:auto;">
                    <table style="width:100%;border-collapse:collapse;font-size:.9rem;text-align:left;">
                        <thead><tr style="background:var(--bg-surface-elevated);color:var(--text-muted);">
                            <th style="padding:.875rem 1rem;">Student</th><th style="padding:.875rem 1rem;">Teacher</th>
                            <th style="padding:.875rem 1rem;">Topic</th><th style="padding:.875rem 1rem;">Date & Time</th>
                            <th style="padding:.875rem 1rem;">Status</th><th style="padding:.875rem 1rem;">Control</th>
                        </tr></thead>
                        <tbody>${rows}</tbody>
                    </table>
                </div>
            </div>`;
    },

    updateSessionStatus(sessionId, status) {
        const sessions = window.db.getData('teacherSessions') || [];
        const s = sessions.find(x => x.id === sessionId);
        if (s) { s.status = status; window.db.setData('teacherSessions', sessions); }
    },

    deleteSession(sessionId) {
        if (!confirm('Delete this session?')) return;
        const sessions = (window.db.getData('teacherSessions') || []).filter(s => s.id !== sessionId);
        window.db.setData('teacherSessions', sessions);
        this.render();
    },

    viewSessionNotes(sessionId) {
        const sessions = window.db.getData('teacherSessions') || [];
        const s = sessions.find(x => x.id === sessionId);
        if (!s) return;
        const esc = v => window.uiUtils?.escapeHtml(v||'') || (v||'');
        const hwSubs = window.db.getData('homeworkSubmissions') || [];
        const sub = hwSubs.find(h => h.sessionId === sessionId);
        const modal = document.getElementById('teachers-modal-root');
        modal.innerHTML = `
        <div style="position:fixed;inset:0;background:rgba(0,0,0,.72);backdrop-filter:blur(8px);z-index:1000;display:flex;align-items:center;justify-content:center;padding:20px;overflow-y:auto;">
          <div style="background:var(--bg-surface);border-radius:16px;border:1px solid var(--border-color);width:100%;max-width:580px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.4);">
            <div style="background:linear-gradient(135deg,#6366f1,#4f46e5);padding:20px 26px;display:flex;justify-content:space-between;align-items:center;">
              <div>
                <div style="color:#fff;font-weight:800;font-size:1.1rem;">📝 Session Notes & Feedback</div>
                <div style="color:rgba(255,255,255,.7);font-size:.82rem;margin-top:3px;">${esc(s.studentName||s.studentEmail)} · ${esc(s.topic||'General')} · ${esc(s.date)}</div>
              </div>
              <button onclick="document.getElementById('teachers-modal-root').innerHTML=''" style="background:rgba(255,255,255,.15);border:none;color:#fff;width:32px;height:32px;border-radius:8px;cursor:pointer;">✕</button>
            </div>
            <div style="padding:22px 26px;display:flex;flex-direction:column;gap:14px;">
              <div style="background:var(--bg-surface-elevated);border-radius:10px;padding:14px 16px;border:1px solid var(--border-color);">
                <div style="font-size:.7rem;color:#6366f1;font-weight:700;text-transform:uppercase;margin-bottom:6px;">📖 Topics Covered</div>
                <div style="font-size:.9rem;line-height:1.6;color:var(--text-primary);">${esc(s.sessionNotes||'—')}</div>
              </div>
              ${s.homeworkAssigned ? `
              <div style="background:var(--bg-surface-elevated);border-radius:10px;padding:14px 16px;border:1px solid var(--border-color);">
                <div style="font-size:.7rem;color:#f59e0b;font-weight:700;text-transform:uppercase;margin-bottom:6px;">🎯 Homework Assigned</div>
                <div style="font-size:.9rem;line-height:1.6;color:var(--text-primary);">${esc(s.homeworkAssigned)}</div>
              </div>` : ''}
              ${s.teacherFeedback ? `
              <div style="background:var(--bg-surface-elevated);border-radius:10px;padding:14px 16px;border:1px solid var(--border-color);">
                <div style="font-size:.7rem;color:#10b981;font-weight:700;text-transform:uppercase;margin-bottom:6px;">💬 Teacher Remarks</div>
                <div style="font-size:.9rem;line-height:1.6;color:var(--text-primary);">${esc(s.teacherFeedback)}</div>
              </div>` : ''}
              ${sub ? `
              <div style="background:var(--bg-surface-elevated);border-radius:10px;padding:14px 16px;border:1px solid rgba(124,111,255,.3);">
                <div style="font-size:.7rem;color:#7C6FFF;font-weight:700;text-transform:uppercase;margin-bottom:6px;">📬 Student Homework Submission</div>
                <div style="font-size:.88rem;line-height:1.6;color:var(--text-primary);white-space:pre-wrap;">${esc(sub.submission)}</div>
                <div style="margin-top:8px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                  <span style="font-size:.78rem;color:var(--text-muted);">Submitted: ${new Date(sub.submittedAt).toLocaleString()}</span>
                  ${sub.grade ? `<span style="background:rgba(16,185,129,.15);color:#10b981;border:1px solid #10b98144;border-radius:6px;padding:2px 9px;font-size:.78rem;font-weight:700;">Grade: ${esc(sub.grade)}</span>` : '<span style="color:#f59e0b;font-size:.78rem;font-weight:600;">⏳ Awaiting Grade</span>'}
                </div>
              </div>` : (s.homeworkAssigned ? `<div style="background:var(--bg-surface-elevated);border-radius:10px;padding:12px 16px;border:1px dashed var(--border-color);text-align:center;color:var(--text-muted);font-size:.85rem;">📭 No homework submission yet</div>` : '')}
            </div>
            <div style="padding:12px 26px 20px;border-top:1px solid var(--border-color);">
              <button onclick="document.getElementById('teachers-modal-root').innerHTML=''" style="width:100%;padding:10px;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;cursor:pointer;font-weight:600;">Close</button>
            </div>
          </div>
        </div>`;
    },

    // ─── NOTES & HOMEWORK ────────────────────────────────────────────────────────
    renderNotes() {
        const sessions = (window.db.getData('teacherSessions') || []).filter(s => s.status === 'completed');
        const hwSubs = window.db.getData('homeworkSubmissions') || [];
        const esc = v => window.uiUtils?.escapeHtml(v||'') || (v||'');

        if (sessions.length === 0) {
            return `<div style="text-align:center;padding:60px 20px;color:var(--text-muted);">
                <i class="fas fa-clipboard-list" style="font-size:3rem;margin-bottom:16px;opacity:.4;display:block;"></i>
                <div style="font-size:1.1rem;font-weight:600;">No completed sessions yet</div>
                <div style="font-size:.875rem;margin-top:6px;">Session notes will appear here once teachers complete sessions.</div>
            </div>`;
        }

        // Stats strip
        const withHW = sessions.filter(s => s.homeworkAssigned).length;
        const submitted = hwSubs.length;
        const graded = hwSubs.filter(h => h.grade).length;
        const statsHtml = `
            <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:20px;">
                ${[['📋','Completed Sessions', sessions.length,'#6366f1'],['📝','With Homework',withHW,'#f59e0b'],['📬','Submitted',submitted,'#7C6FFF'],['✅','Graded',graded,'#10b981']].map(([ic,lb,val,col])=>`
                <div style="background:var(--bg-surface);border-radius:12px;border:1px solid var(--border-color);padding:16px;text-align:center;">
                    <div style="font-size:1.6rem;margin-bottom:4px;">${ic}</div>
                    <div style="font-size:1.5rem;font-weight:800;color:${col};">${val}</div>
                    <div style="font-size:.75rem;color:var(--text-muted);margin-top:2px;">${lb}</div>
                </div>`).join('')}
            </div>`;

        const cards = sessions.slice().reverse().map(s => {
            const sub = hwSubs.find(h => h.sessionId === s.id);
            const hwBadge = s.homeworkAssigned
                ? (sub
                    ? (sub.grade
                        ? `<span style="background:rgba(16,185,129,.14);color:#10b981;border:1px solid #10b98144;border-radius:6px;padding:2px 8px;font-size:.72rem;font-weight:700;">✅ Graded: ${esc(sub.grade)}</span>`
                        : `<span style="background:rgba(245,158,11,.14);color:#f59e0b;border:1px solid #f59e0b44;border-radius:6px;padding:2px 8px;font-size:.72rem;font-weight:700;">📬 Submitted — Awaiting Grade</span>`)
                    : `<span style="background:rgba(239,68,68,.12);color:#ef4444;border:1px solid #ef444444;border-radius:6px;padding:2px 8px;font-size:.72rem;font-weight:700;">⏳ Not Submitted</span>`)
                : '<span style="color:var(--text-muted);font-size:.78rem;">No homework assigned</span>';
            return `
            <div style="background:var(--bg-surface);border-radius:12px;border:1px solid var(--border-color);padding:16px 20px;margin-bottom:12px;">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:8px;">
                    <div>
                        <div style="font-weight:700;font-size:.95rem;">👨‍🎓 ${esc(s.studentName||s.studentEmail)} <span style="color:var(--text-muted);font-weight:400;">with</span> 👩‍🏫 ${esc(s.teacherName||s.teacherEmail)}</div>
                        <div style="font-size:.82rem;color:var(--text-muted);margin-top:2px;">📚 ${esc(s.topic||'General')} · ${esc(s.date)} · Completed ${s.completedAt ? new Date(s.completedAt).toLocaleDateString() : ''}</div>
                    </div>
                    <button onclick="window.AdminTabTeachers.viewSessionNotes('${s.id}')" style="padding:.4rem .9rem;background:rgba(99,102,241,.14);color:#6366f1;border:1px solid #6366f144;border-radius:7px;cursor:pointer;font-size:.8rem;font-weight:600;">📋 Full View</button>
                </div>
                <div style="margin-top:10px;padding:10px 12px;background:var(--bg-surface-elevated);border-radius:8px;font-size:.83rem;color:var(--text-secondary);line-height:1.5;">
                    <strong>Notes:</strong> ${esc(s.sessionNotes||'—')}
                </div>
                <div style="margin-top:8px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                    <span style="font-size:.8rem;">🎯 Homework: <strong>${esc(s.homeworkAssigned||'None')}</strong></span>
                    ${hwBadge}
                </div>
                ${s.teacherFeedback ? `<div style="margin-top:6px;font-size:.8rem;color:#10b981;">💬 <strong>Feedback:</strong> ${esc(s.teacherFeedback)}</div>` : ''}
            </div>`;
        }).join('');

        return `${statsHtml}<div>${cards}</div>`;
    },

    // ─── CERTIFICATES ────────────────────────────────────────────────────────────
    renderCertificates() {
        const certs = window.db.getData('studentCertificates') || [];
        const esc = v => window.uiUtils?.escapeHtml(v||'') || (v||'');

        // Stats
        const issued = certs.length;
        const teachers = [...new Set(certs.map(c => c.issuedByEmail))].length;
        const students = [...new Set(certs.map(c => c.studentEmail))].length;

        const statsHtml = `
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-bottom:20px;">
                ${[['🏆','Total Issued',issued,'#f59e0b'],['👨‍🎓','Students Certified',students,'#10b981'],['👩‍🏫','Issuing Teachers',teachers,'#7C6FFF']].map(([ic,lb,val,col])=>`
                <div style="background:var(--bg-surface);border-radius:12px;border:1px solid var(--border-color);padding:16px;text-align:center;">
                    <div style="font-size:1.6rem;margin-bottom:4px;">${ic}</div>
                    <div style="font-size:1.5rem;font-weight:800;color:${col};">${val}</div>
                    <div style="font-size:.75rem;color:var(--text-muted);margin-top:2px;">${lb}</div>
                </div>`).join('')}
            </div>`;

        // Issue new certificate section
        const users = window.db.getData('users') || [];
        const teachers_list = window.db.getData('teachers') || [];
        const studentOpts = users.filter(u => u.role === 'student').map(u => `<option value="${esc(u.email)}">${esc(u.name)} (${esc(u.email)})</option>`).join('');
        const teacherOpts = teachers_list.map(t => `<option value="${esc(t.email)}">${esc(t.name)}</option>`).join('');

        const issueForm = `
            <div style="background:var(--bg-surface);border-radius:14px;border:1px solid var(--border-color);padding:22px;margin-bottom:20px;">
                <div style="font-weight:700;font-size:1rem;margin-bottom:16px;">🏅 Issue New Certificate (Admin)</div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
                    <div>
                        <label style="font-size:.78rem;color:var(--text-muted);font-weight:700;text-transform:uppercase;display:block;margin-bottom:5px;">Student</label>
                        <select id="admin-cert-student" style="width:100%;padding:.65rem;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;font-size:.88rem;">
                            <option value="">-- Select Student --</option>${studentOpts}
                        </select>
                    </div>
                    <div>
                        <label style="font-size:.78rem;color:var(--text-muted);font-weight:700;text-transform:uppercase;display:block;margin-bottom:5px;">Certificate Type</label>
                        <select id="admin-cert-type" style="width:100%;padding:.65rem;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;font-size:.88rem;">
                            <option value="Course Completion">Course Completion</option>
                            <option value="Session Excellence">Session Excellence</option>
                            <option value="Top Performer">Top Performer</option>
                            <option value="Module Mastery">Module Mastery</option>
                            <option value="Special Achievement">Special Achievement</option>
                        </select>
                    </div>
                    <div style="grid-column:1/-1;">
                        <label style="font-size:.78rem;color:var(--text-muted);font-weight:700;text-transform:uppercase;display:block;margin-bottom:5px;">Additional Note (Optional)</label>
                        <input type="text" id="admin-cert-note" placeholder="e.g., For outstanding performance in G.C.E. A/L ICT" style="width:100%;padding:.65rem;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;font-size:.88rem;box-sizing:border-box;">
                    </div>
                </div>
                <button onclick="window.AdminTabTeachers.issueCertificate()" style="margin-top:14px;padding:.7rem 1.5rem;background:linear-gradient(135deg,#f59e0b,#d97706);color:#fff;border:none;border-radius:8px;font-weight:700;cursor:pointer;box-shadow:0 4px 14px rgba(245,158,11,.35);">🏆 Issue Certificate</button>
            </div>`;

        if (certs.length === 0) {
            return `${statsHtml}${issueForm}<div style="text-align:center;padding:40px 20px;color:var(--text-muted);background:var(--bg-surface);border-radius:14px;border:1px solid var(--border-color);">
                <i class="fas fa-award" style="font-size:3rem;margin-bottom:16px;opacity:.4;display:block;"></i>
                <div style="font-size:1.1rem;font-weight:600;">No certificates issued yet</div>
                <div style="font-size:.875rem;margin-top:6px;">Use the form above to issue the first certificate.</div>
            </div>`;
        }

        const rows = certs.slice().reverse().map(c => `
            <tr style="border-bottom:1px solid var(--border-color);">
                <td style="padding:.875rem 1rem;font-weight:600;font-size:.88rem;">${esc(c.studentName||c.studentEmail)}</td>
                <td style="padding:.875rem 1rem;font-size:.85rem;color:var(--text-muted);">${esc(c.studentEmail)}</td>
                <td style="padding:.875rem 1rem;">
                    <span style="background:rgba(245,158,11,.15);color:#f59e0b;border:1px solid #f59e0b44;border-radius:6px;padding:3px 10px;font-size:.8rem;font-weight:700;">🏆 ${esc(c.type)}</span>
                </td>
                <td style="padding:.875rem 1rem;font-size:.82rem;color:var(--text-muted);">${esc(c.issuedBy||'Admin')}</td>
                <td style="padding:.875rem 1rem;font-size:.82rem;color:var(--text-muted);">${new Date(c.issuedAt).toLocaleDateString()}</td>
                <td style="padding:.875rem 1rem;font-size:.82rem;">${esc(c.note||'—')}</td>
                <td style="padding:.875rem 1rem;white-space:nowrap;">
                    <button onclick="window.AdminTabTeachers.revokeCertificate('${c.id}')" style="padding:.35rem .7rem;background:rgba(239,68,68,.12);color:#ef4444;border:1px solid #ef444444;border-radius:6px;cursor:pointer;font-size:.78rem;font-weight:600;">🗑 Revoke</button>
                </td>
            </tr>`);

        return `${statsHtml}${issueForm}
            <div style="background:var(--bg-surface);border-radius:14px;border:1px solid var(--border-color);overflow:hidden;">
                <div style="overflow-x:auto;">
                    <table style="width:100%;border-collapse:collapse;font-size:.9rem;text-align:left;">
                        <thead><tr style="background:var(--bg-surface-elevated);color:var(--text-muted);">
                            <th style="padding:.875rem 1rem;">Student</th><th style="padding:.875rem 1rem;">Email</th>
                            <th style="padding:.875rem 1rem;">Certificate Type</th><th style="padding:.875rem 1rem;">Issued By</th>
                            <th style="padding:.875rem 1rem;">Date</th><th style="padding:.875rem 1rem;">Note</th><th style="padding:.875rem 1rem;">Action</th>
                        </tr></thead>
                        <tbody>${rows.join('')}</tbody>
                    </table>
                </div>
            </div>`;
    },

    issueCertificate() {
        const studentEmail = document.getElementById('admin-cert-student')?.value;
        const type = document.getElementById('admin-cert-type')?.value;
        const note = (document.getElementById('admin-cert-note')?.value || '').trim();
        if (!studentEmail) { window.uiUtils?.showToast?.('Please select a student.', 'error'); return; }
        const users = window.db.getData('users') || [];
        const student = users.find(u => u.email === studentEmail);
        const certs = window.db.getData('studentCertificates') || [];
        certs.push({
            id: 'cert-' + Date.now(),
            studentEmail,
            studentName: student?.name || studentEmail,
            type, note,
            issuedBy: 'Admin',
            issuedByEmail: 'admin',
            issuedAt: new Date().toISOString()
        });
        window.db.setData('studentCertificates', certs);
        window.uiUtils?.showToast?.('Certificate issued to ' + (student?.name || studentEmail) + '!', 'success');
        this.render();
        this.switchSubTab('certificates');
    },

    revokeCertificate(certId) {
        if (!confirm('Revoke this certificate? This action cannot be undone.')) return;
        const certs = (window.db.getData('studentCertificates') || []).filter(c => c.id !== certId);
        window.db.setData('studentCertificates', certs);
        window.uiUtils?.showToast?.('Certificate revoked.', 'warning');
        this.render();
        this.switchSubTab('certificates');
    },

    // ─── CHATS ───────────────────────────────────────────────────────────────────
    renderChats() {
        const msgs = window.db.getData('teacherChatMessages') || [];
        if (msgs.length === 0) {
            return `<div style="text-align:center;padding:60px 20px;color:var(--text-muted);">
                <i class="fas fa-comments" style="font-size:3rem;margin-bottom:16px;opacity:.4;display:block;"></i>
                <div style="font-size:1.1rem;font-weight:600;">No chats yet</div>
                <div style="font-size:.875rem;margin-top:6px;">Student-teacher conversations will appear here.</div>
            </div>`;
        }
        // Group by conversation pair
        const pairs = {};
        msgs.forEach(m => {
            const key = [m.senderId, m.receiverId].sort().join('||');
            if (!pairs[key]) pairs[key] = { ids: [m.senderId, m.receiverId].sort(), msgs: [] };
            pairs[key].msgs.push(m);
        });
        const cards = Object.values(pairs).map(p => {
            const last = p.msgs[p.msgs.length - 1];
            const unread = p.msgs.filter(m => !m.read).length;
            return `
                <div style="background:var(--bg-surface-elevated);border-radius:10px;border:1px solid var(--border-color);padding:14px 18px;display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;cursor:pointer;" onclick="window.AdminTabTeachers.viewConversation(${JSON.stringify(p.ids).replace(/"/g,"'")})">
                    <div>
                        <div style="font-weight:600;font-size:.9rem;">${window.uiUtils?.escapeHtml(p.ids[0])} ↔ ${window.uiUtils?.escapeHtml(p.ids[1])}</div>
                        <div style="font-size:.8rem;color:var(--text-muted);margin-top:2px;">${window.uiUtils?.escapeHtml(last.message?.substring(0,60)||'')}${(last.message?.length||0)>60?'...':''}</div>
                    </div>
                    <div style="text-align:right;flex-shrink:0;margin-left:16px;">
                        ${unread>0?`<span style="background:#ef4444;color:#fff;border-radius:99px;padding:2px 8px;font-size:.72rem;font-weight:700;">${unread} new</span>`:''}
                        <div style="font-size:.75rem;color:var(--text-muted);margin-top:4px;">${new Date(last.timestamp).toLocaleDateString()}</div>
                    </div>
                </div>`;
        }).join('');
        return `<div>${cards}</div>`;
    },

    viewConversation(ids) {
        const msgs = window.db.getData('teacherChatMessages') || [];
        const conv = msgs.filter(m => ids.includes(m.senderId) && ids.includes(m.receiverId)).sort((a,b) => new Date(a.timestamp)-new Date(b.timestamp));
        const bubbles = conv.map(m => {
            const isLeft = m.senderId === ids[0];
            return `<div style="display:flex;justify-content:${isLeft?'flex-start':'flex-end'};margin-bottom:10px;">
                <div style="max-width:72%;background:${isLeft?'var(--bg-surface-elevated)':'linear-gradient(135deg,#7C6FFF,#5B52CC)'};color:${isLeft?'var(--text-primary)':'#fff'};border-radius:12px;padding:10px 14px;font-size:.88rem;line-height:1.55;">
                    <div style="font-size:.7rem;opacity:.6;margin-bottom:4px;">${window.uiUtils?.escapeHtml(m.senderId)}</div>
                    ${window.uiUtils?.escapeHtml(m.message||'')}
                    <div style="font-size:.68rem;opacity:.5;margin-top:5px;text-align:right;">${new Date(m.timestamp).toLocaleTimeString()}</div>
                </div>
            </div>`;
        }).join('');
        const modal = document.getElementById('teachers-modal-root');
        modal.innerHTML = `
        <div style="position:fixed;inset:0;background:rgba(0,0,0,.7);backdrop-filter:blur(8px);z-index:1000;display:flex;align-items:center;justify-content:center;padding:20px;">
          <div style="background:var(--bg-surface);border-radius:16px;border:1px solid var(--border-color);width:100%;max-width:560px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.4);">
            <div style="background:linear-gradient(135deg,#7C6FFF,#5B52CC);padding:18px 24px;display:flex;justify-content:space-between;align-items:center;">
              <div style="color:#fff;font-weight:700;">${window.uiUtils?.escapeHtml(ids[0])} ↔ ${window.uiUtils?.escapeHtml(ids[1])}</div>
              <button onclick="document.getElementById('teachers-modal-root').innerHTML=''" style="background:rgba(255,255,255,.15);border:none;color:#fff;width:32px;height:32px;border-radius:8px;cursor:pointer;">✕</button>
            </div>
            <div style="padding:20px;max-height:60vh;overflow-y:auto;background:var(--bg-surface);">${bubbles||'<div style="text-align:center;color:var(--text-muted);padding:20px;">No messages</div>'}</div>
            <div style="padding:14px 20px 18px;border-top:1px solid var(--border-color);">
              <button onclick="document.getElementById('teachers-modal-root').innerHTML=''" style="width:100%;padding:10px;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;cursor:pointer;font-weight:600;">Close</button>
            </div>
          </div>
        </div>`;
    }
};
