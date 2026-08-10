window.TeacherTabModules = {
    init(container) {
        this.container = container;
        this.render();
    },

    render() {
        if (!this.container) return;
        const session = window.authManager ? window.authManager.getSession() : {};
        const teacherEmail = session.email;

        // Get all modules assigned to this teacher by admin
        const approvedModules = window.db ? (window.db.getData('teacherApprovedModules') || []) : [];
        const myApproved = approvedModules.filter(am => am.teacherEmail === teacherEmail);

        // Visibility settings
        const visibilityData = window.db ? (window.db.getData('teacherModuleVisibility') || []) : [];

        // Full module details
        const allModules = window.db ? (window.db.getData('courseModules') || []) : [];
        const courses = window.db ? (window.db.getData('courses') || []) : [];

        const myModules = myApproved.map(am => {
            const mod = allModules.find(m => m.id === am.moduleId);
            if (!mod) return null;
            const course = courses.find(c => c.id === mod.courseId);
            const vis = visibilityData.find(v => v.teacherEmail === teacherEmail && v.moduleId === am.moduleId);
            return { ...mod, courseName: course ? course.title : 'Unknown Course', visible: vis ? vis.visible : true };
        }).filter(Boolean);

        const esc = s => window.uiUtils?.escapeHtml(s || '') || (s || '');

        this.container.innerHTML = `
            <div style="padding:2rem;color:var(--text-primary);">
                <!-- Header -->
                <div style="background:linear-gradient(135deg,#7C6FFF 0%,#5B52CC 60%,#4338CA 100%);border-radius:16px;padding:24px 28px;color:#fff;margin-bottom:2rem;box-shadow:0 8px 28px rgba(124,111,255,0.3);position:relative;overflow:hidden;">
                    <div style="position:absolute;right:-20px;bottom:-25px;font-size:9rem;opacity:0.08;pointer-events:none;"><i class="fa-solid fa-layer-group"></i></div>
                    <div style="position:relative;z-index:1;">
                        <div style="display:inline-flex;align-items:center;gap:7px;background:rgba(255,255,255,0.15);backdrop-filter:blur(6px);padding:3px 12px;border-radius:99px;font-size:0.72rem;letter-spacing:1px;text-transform:uppercase;font-weight:700;margin-bottom:8px;">
                            <span style="width:6px;height:6px;border-radius:50%;background:#a5f3fc;"></span> Module Control Panel
                        </div>
                        <h2 style="font-size:1.7rem;font-weight:800;margin:0 0 6px;">My Assigned Modules</h2>
                        <p style="margin:0;opacity:0.85;font-size:0.88rem;max-width:520px;line-height:1.6;">Toggle which admin-assigned modules are visible to YOUR students. Students only see modules you enable.</p>
                    </div>
                </div>

                <!-- Stats Row -->
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:1rem;margin-bottom:2rem;">
                    <div style="background:var(--bg-surface);border-radius:12px;border:1px solid var(--border-color);padding:1.1rem 1.25rem;display:flex;align-items:center;gap:1rem;">
                        <div style="width:44px;height:44px;border-radius:10px;background:rgba(124,111,255,0.15);color:#7C6FFF;display:flex;align-items:center;justify-content:center;font-size:1.2rem;flex-shrink:0;"><i class="fa-solid fa-layer-group"></i></div>
                        <div><div style="font-size:1.5rem;font-weight:800;">${myModules.length}</div><div style="font-size:0.78rem;color:var(--text-muted);">Total Assigned</div></div>
                    </div>
                    <div style="background:var(--bg-surface);border-radius:12px;border:1px solid var(--border-color);padding:1.1rem 1.25rem;display:flex;align-items:center;gap:1rem;">
                        <div style="width:44px;height:44px;border-radius:10px;background:rgba(16,185,129,0.15);color:#10b981;display:flex;align-items:center;justify-content:center;font-size:1.2rem;flex-shrink:0;"><i class="fa-solid fa-eye"></i></div>
                        <div><div style="font-size:1.5rem;font-weight:800;">${myModules.filter(m=>m.visible).length}</div><div style="font-size:0.78rem;color:var(--text-muted);">Visible to Students</div></div>
                    </div>
                    <div style="background:var(--bg-surface);border-radius:12px;border:1px solid var(--border-color);padding:1.1rem 1.25rem;display:flex;align-items:center;gap:1rem;">
                        <div style="width:44px;height:44px;border-radius:10px;background:rgba(239,68,68,0.12);color:#ef4444;display:flex;align-items:center;justify-content:center;font-size:1.2rem;flex-shrink:0;"><i class="fa-solid fa-eye-slash"></i></div>
                        <div><div style="font-size:1.5rem;font-weight:800;">${myModules.filter(m=>!m.visible).length}</div><div style="font-size:0.78rem;color:var(--text-muted);">Hidden from Students</div></div>
                    </div>
                </div>

                <!-- Modules List -->
                <div style="background:var(--bg-surface);border-radius:14px;border:1px solid var(--border-color);overflow:hidden;">
                    ${myModules.length === 0 ? this.renderEmpty() : this.renderModuleList(myModules, esc)}
                </div>
            </div>
        `;
    },

    renderEmpty() {
        return `
            <div style="text-align:center;padding:70px 20px;color:var(--text-muted);">
                <i class="fa-solid fa-layer-group" style="font-size:3.5rem;margin-bottom:18px;opacity:.3;display:block;"></i>
                <div style="font-size:1.1rem;font-weight:700;margin-bottom:8px;">No Modules Assigned Yet</div>
                <p style="font-size:0.875rem;max-width:380px;margin:0 auto;line-height:1.6;">The admin hasn't assigned any modules to you yet. Once they do, you can control which ones your students can see.</p>
            </div>
        `;
    },

    renderModuleList(modules, esc) {
        // Group by course
        const byCourse = {};
        modules.forEach(m => {
            if (!byCourse[m.courseId]) byCourse[m.courseId] = { courseName: m.courseName, modules: [] };
            byCourse[m.courseId].modules.push(m);
        });

        return Object.entries(byCourse).map(([courseId, group]) => `
            <div style="border-bottom:1px solid var(--border-color);">
                <div style="padding:1rem 1.25rem;background:var(--bg-surface-elevated);display:flex;align-items:center;gap:10px;">
                    <i class="fa-solid fa-graduation-cap" style="color:#7C6FFF;font-size:0.9rem;"></i>
                    <span style="font-weight:700;font-size:0.9rem;">${esc(group.courseName)}</span>
                    <span style="font-size:0.75rem;color:var(--text-muted);">(${group.modules.length} modules)</span>
                </div>
                ${group.modules.map(mod => this.renderModuleRow(mod, esc)).join('')}
            </div>
        `).join('');
    },

    renderModuleRow(mod, esc) {
        const visibleBg = mod.visible
            ? 'background:rgba(16,185,129,0.12);border-color:rgba(16,185,129,0.4);'
            : 'background:rgba(239,68,68,0.07);border-color:rgba(239,68,68,0.3);';
        const toggleBg = mod.visible ? '#10b981' : '#6b7280';
        const togglePos = mod.visible ? '20px' : '2px';
        return `
            <div style="padding:1.1rem 1.25rem;border-bottom:1px solid var(--border-color);display:flex;align-items:center;gap:1rem;transition:background 0.2s;" onmouseenter="this.style.background='var(--bg-surface-elevated)'" onmouseleave="this.style.background=''">
                <!-- Module Cover -->
                <div style="width:52px;height:52px;border-radius:10px;background:linear-gradient(135deg,#7C6FFF22,#5B52CC33);display:flex;align-items:center;justify-content:center;flex-shrink:0;border:1px solid var(--border-color);">
                    <i class="fa-solid fa-book-open" style="color:#7C6FFF;font-size:1.2rem;"></i>
                </div>

                <!-- Module Info -->
                <div style="flex:1;min-width:0;">
                    <div style="font-weight:700;font-size:0.92rem;color:var(--text-primary);margin-bottom:3px;">${esc(mod.title)}</div>
                    <div style="font-size:0.78rem;color:var(--text-muted);">${esc(mod.month || '')} &nbsp;•&nbsp; Price: LKR ${esc(String(mod.price || ''))}</div>
                </div>

                <!-- Visibility Badge -->
                <div style="padding:4px 12px;border-radius:99px;border:1px solid;font-size:0.75rem;font-weight:700;flex-shrink:0;${visibleBg}color:${mod.visible ? '#10b981' : '#ef4444'};">
                    ${mod.visible ? '<i class="fa-solid fa-eye" style="margin-right:5px;"></i>Visible' : '<i class="fa-solid fa-eye-slash" style="margin-right:5px;"></i>Hidden'}
                </div>

                <!-- Toggle Switch -->
                <div onclick="window.TeacherTabModules.toggleVisibility('${esc(mod.id)}')" style="cursor:pointer;flex-shrink:0;">
                    <div style="position:relative;width:44px;height:24px;background:${toggleBg};border-radius:99px;transition:background 0.25s;">
                        <div style="position:absolute;top:2px;left:${togglePos};width:20px;height:20px;background:#fff;border-radius:50%;box-shadow:0 2px 4px rgba(0,0,0,0.25);transition:left 0.25s;"></div>
                    </div>
                </div>
            </div>
        `;
    },

    toggleVisibility(moduleId) {
        const session = window.authManager ? window.authManager.getSession() : {};
        const teacherEmail = session.email;

        const visData = window.db.getData('teacherModuleVisibility') || [];
        const existing = visData.find(v => v.teacherEmail === teacherEmail && v.moduleId === moduleId);

        if (existing) {
            existing.visible = !existing.visible;
        } else {
            // Default was visible=true, so first toggle makes it false
            visData.push({ teacherEmail, moduleId, visible: false });
        }

        window.db.setData('teacherModuleVisibility', visData);
        const isNowVisible = existing ? existing.visible : false;
        window.uiUtils?.showToast?.(isNowVisible ? 'Module is now visible to your students.' : 'Module hidden from your students.', isNowVisible ? 'success' : 'info');
        this.render();
    }
};
