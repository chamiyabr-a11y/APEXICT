window.StudentTabCourses = {
    container: null,
    activeView: 'browse',   // 'browse' | 'unlocked'
    activeCourseFilter: 'all',
    searchQuery: '',

    init(container) {
        this.container = container;
        this.render(container);
    },

    render(container) {
        this.container = container || this.container;
        if (!this.container) return;
        const session = window.authManager ? window.authManager.getSession() : null;
        const users = window.db.getData('users') || [];
        const currentUser = session ? users.find(u => u.email === session.email) : null;
        const unlockedModules = currentUser ? (currentUser.unlockedModules || []) : [];

        this.container.innerHTML = `
        <div class="courses-hub">

            <!-- Page Header -->
            <div class="courses-hero">
                <div>
                    <h1 class="courses-hero-title">📚 Course Modules</h1>
                    <p class="courses-hero-sub">Browse monthly modules &amp; access your unlocked lessons</p>
                </div>
                <div class="courses-hub-tabs">
                    <button id="browse-tab-btn" class="hub-tab-btn ${this.activeView === 'browse' ? 'hub-tab-active' : ''}" onclick="window.StudentTabCourses.switchView('browse')">
                        <i class="fas fa-th-large"></i> Browse Modules
                    </button>
                    <button id="unlocked-tab-btn" class="hub-tab-btn ${this.activeView === 'unlocked' ? 'hub-tab-active' : ''}" onclick="window.StudentTabCourses.switchView('unlocked')">
                        <i class="fas fa-unlock-alt"></i> My Unlocked Content
                        <span class="hub-tab-badge">${unlockedModules.length}</span>
                    </button>
                </div>
            </div>

            ${this.renderStatsBar(unlockedModules)}

            <!-- Content Area -->
            <div id="courses-content-area">
                ${this.activeView === 'browse' ? this.renderBrowseView(unlockedModules) : this.renderUnlockedView(unlockedModules, currentUser)}
            </div>
        </div>`;

        this.bindEvents();
    },

    switchView(view) {
        this.activeView = view;
        this.render();
    },

    // ─── STATS BAR ────────────────────────────────────────────────────────────
    renderStatsBar(unlockedModules) {
        const allModules = window.db.getData('courseModules') || [];
        const totalModules = allModules.length;
        const unlockedCount = unlockedModules.length;
        const lockedCount = Math.max(totalModules - unlockedCount, 0);
        const pct = totalModules > 0 ? Math.round((unlockedCount / totalModules) * 100) : 0;

        if (totalModules === 0) return '';

        return `
        <div class="courses-stats-bar">
            <div class="stat-chip stat-chip-total">
                <i class="fas fa-layer-group"></i>
                <div><span class="stat-chip-num">${totalModules}</span><span class="stat-chip-label">Total Modules</span></div>
            </div>
            <div class="stat-chip stat-chip-unlocked">
                <i class="fas fa-unlock"></i>
                <div><span class="stat-chip-num">${unlockedCount}</span><span class="stat-chip-label">Unlocked</span></div>
            </div>
            <div class="stat-chip stat-chip-locked">
                <i class="fas fa-lock"></i>
                <div><span class="stat-chip-num">${lockedCount}</span><span class="stat-chip-label">Locked</span></div>
            </div>
            <div class="stat-progress-wrap">
                <div class="stat-progress-labels">
                    <span>Your Progress</span>
                    <span>${pct}%</span>
                </div>
                <div class="stat-progress-track">
                    <div class="stat-progress-fill" style="width:${pct}%"></div>
                </div>
            </div>
        </div>`;
    },

    // ─── BROWSE VIEW ──────────────────────────────────────────────────────────
    renderBrowseView(unlockedModules) {
        const courses = window.db.getData('courses') || [];
        const allModules = window.db.getData('courseModules') || [];

        if (courses.length === 0) return `<div class="courses-empty"><i class="fas fa-graduation-cap fa-3x"></i><p>No courses available yet.</p></div>`;

        // Build course filter pills
        const filterPills = `
        <div class="course-filter-row">
            <button class="filter-pill ${this.activeCourseFilter === 'all' ? 'active' : ''}" onclick="window.StudentTabCourses.filterCourse('all')">All Courses</button>
            ${courses.map(c => `
                <button class="filter-pill ${this.activeCourseFilter === c.id ? 'active' : ''}" onclick="window.StudentTabCourses.filterCourse('${c.id}')">
                    ${c.title.split(' — ')[0]}
                </button>
            `).join('')}
        </div>`;

        const searchBar = `
        <div class="module-search-row">
            <div class="module-search-box">
                <i class="fas fa-search"></i>
                <input type="text" id="module-search-input" placeholder="Search modules by name or topic..."
                    value="${this.searchQuery.replace(/"/g, '&quot;')}"
                    oninput="window.StudentTabCourses.onSearchInput(this.value)">
                ${this.searchQuery ? `<button class="module-search-clear" onclick="window.StudentTabCourses.clearSearch()"><i class="fas fa-times"></i></button>` : ''}
            </div>
        </div>`;

        // Filter modules by course
        let filteredModules = this.activeCourseFilter === 'all'
            ? allModules
            : allModules.filter(m => m.courseId === this.activeCourseFilter);

        // Filter modules by teacher approval & visibility if student has a selected teacher
        const session = window.authManager ? window.authManager.getSession() : null;
        const users = window.db.getData('users') || [];
        const currentUser = session ? users.find(u => u.email === session.email) : null;
        if (currentUser && currentUser.selectedTeacherEmail) {
            const approvedModules = window.db.getData('teacherApprovedModules') || [];
            const visibilityData = window.db.getData('teacherModuleVisibility') || [];
            filteredModules = filteredModules.filter(m => {
                const isApproved = approvedModules.some(am => am.teacherEmail === currentUser.selectedTeacherEmail && am.moduleId === m.id);
                if (!isApproved) return false;
                const vis = visibilityData.find(v => v.teacherEmail === currentUser.selectedTeacherEmail && v.moduleId === m.id);
                if (vis && vis.visible === false) return false;
                return true;
            });
        }

        // Filter by search query
        const q = this.searchQuery.trim().toLowerCase();
        if (q) {
            filteredModules = filteredModules.filter(m =>
                (m.title || '').toLowerCase().includes(q) ||
                (m.description || '').toLowerCase().includes(q) ||
                (m.month || '').toLowerCase().includes(q)
            );
        }

        if (filteredModules.length === 0) {
            const emptyMsg = q
                ? `<div class="courses-empty"><i class="fas fa-search fa-3x"></i><p>No modules match "<strong>${this.searchQuery}</strong>".</p>
                     <button class="glow-btn" onclick="window.StudentTabCourses.clearSearch()"><i class="fas fa-undo"></i> Clear Search</button>
                   </div>`
                : `<div class="courses-empty"><i class="fas fa-calendar-times fa-3x"></i><p>No monthly modules for this course yet.</p></div>`;
            return filterPills + searchBar + emptyMsg;
        }

        const moduleCards = filteredModules.map((mod, idx) => {
            const course = courses.find(c => c.id === mod.courseId);
            const isUnlocked = unlockedModules.some(u => u.courseId === mod.courseId && u.month === mod.month);
            return this.renderModuleCard(mod, course, isUnlocked, idx);
        }).join('');

        return filterPills + searchBar + `<div class="modules-grid">${moduleCards}</div>`;
    },

    onSearchInput(value) {
        this.searchQuery = value;
        // Re-render just the content area to avoid losing input focus on every keystroke
        const area = document.getElementById('courses-content-area');
        const session = window.authManager ? window.authManager.getSession() : null;
        const users = window.db.getData('users') || [];
        const currentUser = session ? users.find(u => u.email === session.email) : null;
        const unlockedModules = currentUser ? (currentUser.unlockedModules || []) : [];
        if (area) {
            area.innerHTML = this.renderBrowseView(unlockedModules);
        }
    },

    clearSearch() {
        this.searchQuery = '';
        this.render();
    },

    renderModuleCard(mod, course, isUnlocked, idx = 0) {
        const slips = window.db.getData('slips') || [];
        const session = window.authManager ? window.authManager.getSession() : null;
        const pendingSlip = session ? slips.find(s =>
            s.user === session.email &&
            s.courseId === mod.courseId &&
            s.month === mod.month &&
            s.status === 'pending'
        ) : null;

        const statusBadge = isUnlocked
            ? `<span class="module-status unlocked-status"><i class="fas fa-unlock"></i> Unlocked</span>`
            : pendingSlip
                ? `<span class="module-status pending-status"><i class="fas fa-clock"></i> Payment Pending</span>`
                : `<span class="module-status locked-status"><i class="fas fa-lock"></i> Locked</span>`;

        const actionBtn = isUnlocked
            ? `<button class="mod-watch-btn" onclick="window.StudentTabCourses.openUnlockedMonth('${mod.courseId}', '${mod.month}')">
                    <i class="fas fa-play-circle"></i> Watch Lessons
               </button>`
            : pendingSlip
                ? `<button class="mod-pending-btn" disabled>
                    <i class="fas fa-hourglass-half"></i> Awaiting Approval
                   </button>`
                : `<button class="mod-pay-btn" onclick="window.StudentTabCourses.openPayModal('${mod.courseId}', '${mod.month}', ${mod.price})">
                    <i class="fas fa-credit-card"></i> Apply &amp; Pay — Rs.${mod.price.toLocaleString()}
                   </button>`;

        const recordings = window.db.getData('recordings') || [];
        const materials = window.db.getData('materials') || [];
        const recCount = recordings.filter(r => r.courseId === mod.courseId && r.month === mod.month).length;
        const matCount = materials.filter(m => m.courseId === mod.courseId && m.month === mod.month).length;

        const lockedHint = (!isUnlocked && !pendingSlip)
            ? `<div class="module-locked-hint"><i class="fas fa-lock"></i> Unlock to access all lessons &amp; materials</div>`
            : '';

        const delay = Math.min(idx * 0.05, 0.4).toFixed(2);

        return `
        <div class="module-card ${isUnlocked ? 'module-unlocked' : 'module-locked'}" style="animation-delay:${delay}s">
            <div class="module-card-cover" style="background-image: url('${mod.coverImage}')">
                <div class="module-card-overlay"></div>
                ${statusBadge}
                <div class="module-price-tag">
                    ${isUnlocked ? '<span class="price-tag-free"><i class="fas fa-check"></i> Paid</span>' : `<span class="price-tag-amount">Rs.${mod.price.toLocaleString()}</span>`}
                </div>
                ${lockedHint}
            </div>
            <div class="module-card-body">
                <div class="module-card-course">${course ? course.title.split(' — ')[0] : 'Course'}</div>
                <h3 class="module-card-title">${mod.title}</h3>
                <p class="module-card-desc">${mod.description}</p>
                <div class="module-card-stats">
                    <span><i class="fas fa-video"></i> ${recCount} Recordings</span>
                    <span><i class="fas fa-file-pdf"></i> ${matCount} Materials</span>
                </div>
            </div>
            <div class="module-card-footer">
                ${actionBtn}
            </div>
        </div>`;
    },

    filterCourse(courseId) {
        this.activeCourseFilter = courseId;
        this.render();
    },

    // ─── UNLOCKED CONTENT VIEW ────────────────────────────────────────────────
    renderUnlockedView(unlockedModules, currentUser) {
        if (!currentUser) return `<div class="courses-empty"><i class="fas fa-user-lock fa-3x"></i><p>Please log in to see your content.</p></div>`;
        if (unlockedModules.length === 0) {
            return `
            <div class="unlocked-empty-state">
                <div class="unlocked-empty-icon">🔒</div>
                <h2>No Unlocked Modules Yet</h2>
                <p>Pay for a monthly module to unlock its recordings and study materials.</p>
                <button class="glow-btn" onclick="window.StudentTabCourses.switchView('browse')">
                    <i class="fas fa-search"></i> Browse Available Modules
                </button>
            </div>`;
        }

        const courses = window.db.getData('courses') || [];
        const allModules = window.db.getData('courseModules') || [];
        const recordings = window.db.getData('recordings') || [];
        const materials = window.db.getData('materials') || [];

        const sections = unlockedModules.map((um, idx) => {
            const courseModule = allModules.find(m => m.courseId === um.courseId && m.month === um.month);
            const course = courses.find(c => c.id === um.courseId);
            const selectedTeacherEmail = currentUser ? currentUser.selectedTeacherEmail : null;
            const monthRecs = recordings.filter(r => {
                const matchModule = (r.courseId === um.courseId && r.month === um.month) || (courseModule && r.moduleId === courseModule.id);
                if (!matchModule) return false;
                if (r.teacherEmail && selectedTeacherEmail) {
                    return r.teacherEmail === selectedTeacherEmail;
                }
                return true;
            });
            const monthMats = materials.filter(m => m.courseId === um.courseId && m.month === um.month);
            const delay = Math.min(idx * 0.06, 0.4).toFixed(2);

            return `
            <div class="unlocked-section" style="animation-delay:${delay}s">
                <div class="unlocked-section-header">
                    <div class="unlocked-section-title-group">
                        <span class="unlocked-badge-icon">🔓</span>
                        <div>
                            <h2 class="unlocked-section-title">${courseModule ? courseModule.title : um.month}</h2>
                            <span class="unlocked-section-course">${course ? course.title : um.courseId}</span>
                        </div>
                    </div>
                    <span class="unlocked-content-count">${monthRecs.length} recordings · ${monthMats.length} materials</span>
                </div>

                ${monthRecs.length > 0 ? `
                <div class="unlocked-sub-heading"><i class="fas fa-video"></i> Video Recordings</div>
                <div class="recordings-grid">
                    ${monthRecs.map(rec => this.renderRecordingCard(rec)).join('')}
                </div>` : ''}

                ${monthMats.length > 0 ? `
                <div class="unlocked-sub-heading"><i class="fas fa-file-alt"></i> Study Materials</div>
                <div class="materials-list">
                    ${monthMats.map(mat => this.renderMaterialRow(mat)).join('')}
                </div>` : ''}

                ${monthRecs.length === 0 && monthMats.length === 0 ? `
                <div class="no-content-notice">
                    <i class="fas fa-clock"></i> Content will be uploaded soon. Stay tuned!
                </div>` : ''}
            </div>`;
        }).join('');

        return sections;
    },

    renderRecordingCard(rec) {
        return `
        <div class="rec-card" onclick="window.StudentTabCourses.openVideo('${rec.id}')">
            <div class="rec-card-thumb">
                <img src="${rec.thumb}" alt="${rec.title}" loading="lazy" onerror="this.src='https://via.placeholder.com/320x180/4f46e5/fff?text=Video'">
                <div class="rec-play-overlay"><i class="fas fa-play-circle"></i></div>
                <span class="rec-duration">${rec.duration}</span>
            </div>
            <div class="rec-card-body">
                <h4 class="rec-card-title">${rec.title}</h4>
                <p class="rec-card-desc">${rec.description || ''}</p>
                <div class="rec-card-meta">
                    <span><i class="fas fa-calendar-alt"></i> ${rec.date ? new Date(rec.date).toLocaleDateString('en-GB', {day:'2-digit', month:'short', year:'numeric'}) : ''}</span>
                </div>
            </div>
        </div>`;
    },

    renderMaterialRow(mat) {
        const iconMap = { tutes: 'fa-file-pdf', pastpapers: 'fa-file-alt', modelpapers: 'fa-file-contract' };
        const colorMap = { tutes: '#ef4444', pastpapers: '#f59e0b', modelpapers: '#10b981' };
        const icon = iconMap[mat.category] || 'fa-file';
        const color = colorMap[mat.category] || '#4f46e5';
        return `
        <div class="material-row">
            <div class="material-icon" style="color:${color}"><i class="fas ${icon} fa-lg"></i></div>
            <div class="material-info">
                <div class="material-title">${mat.title}</div>
                <div class="material-meta"><span>${mat.category}</span> · <span>${mat.size}</span></div>
            </div>
            <a href="${mat.link}" target="_blank" class="material-download-btn">
                <i class="fas fa-download"></i> Download
            </a>
        </div>`;
    },

    // ─── VIDEO MODAL ──────────────────────────────────────────────────────────
    openVideo(recId) {
        const recordings = window.db.getData('recordings') || [];
        const rec = recordings.find(r => r.id === recId);
        if (!rec) return;

        // Remove any existing modal
        document.getElementById('video-modal-overlay')?.remove();

        // Award XP for watching
        const session = window.authManager ? window.authManager.getSession() : null;
        if (session) {
            const users = window.db.getData('users') || [];
            const ui = users.findIndex(u => u.email === session.email);
            if (ui !== -1) {
                users[ui].xp = (users[ui].xp || 0) + 10;
                if (!users[ui].activityLogs) users[ui].activityLogs = [];
                users[ui].activityLogs.unshift({ action: `Watched Recording: ${rec.title}`, time: new Date().toISOString() });
                window.db.setData('users', users);
            }
        }

        // Extract YouTube video ID and build embed URL with YouTube IFrame API params
        const extractYTId = (url) => {
            if (!url) return '';
            const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|watch\?v=|shorts\/))([A-Za-z0-9_-]{11})/);
            return m ? m[1] : '';
        };
        const ytId = extractYTId(rec.url);
        const embedBase = ytId
            ? `https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0&modestbranding=1&controls=1&enablejsapi=1&cc_load_policy=0`
            : rec.url;

        // Related videos from same course module
        const related = recordings
            .filter(r => r.courseId === rec.courseId && r.month === rec.month && r.id !== recId)
            .slice(0, 6);

        const relatedHtml = related.length > 0 ? `
            <div id="vp-related-panel" style="width:280px;min-width:240px;background:var(--bg-surface-elevated);border-left:1px solid var(--border-color);display:flex;flex-direction:column;overflow:hidden;">
                <div style="padding:0.875rem 1rem;border-bottom:1px solid var(--border-color);font-weight:700;color:var(--text-primary);font-size:0.85rem;letter-spacing:0.02em;">
                    <i class="fas fa-list-ul" style="color:var(--color-primary);margin-right:0.4rem;"></i> More Lessons
                </div>
                <div style="overflow-y:auto;flex:1;">
                    ${related.map((r, i) => `
                    <div onclick="window.StudentTabCourses.openVideo('${r.id}')" style="display:flex;gap:0.7rem;padding:0.75rem 0.875rem;cursor:pointer;border-bottom:1px solid var(--border-color);transition:background 0.15s;" onmouseover="this.style.background='var(--bg-surface)'" onmouseout="this.style.background='transparent'">
                        <div style="flex-shrink:0;width:80px;height:45px;border-radius:6px;overflow:hidden;background:#111;position:relative;">
                            <img src="${r.thumb}" style="width:100%;height:100%;object-fit:cover;" onerror="this.src='https://via.placeholder.com/80x45/1e1b4b/fff?text=▶'">
                            <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:white;font-size:1rem;background:rgba(0,0,0,0.3);opacity:0;transition:opacity 0.15s;" class="play-ov">▶</div>
                        </div>
                        <div style="flex:1;overflow:hidden;">
                            <div style="font-size:0.78rem;font-weight:600;color:var(--text-primary);line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${r.title}</div>
                            <div style="font-size:0.72rem;color:var(--text-muted);margin-top:0.2rem;">${r.duration || ''}</div>
                        </div>
                    </div>`).join('')}
                </div>
            </div>` : '';

        // Speed options
        const speeds = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

        // Build overlay
        const overlay = document.createElement('div');
        overlay.id = 'video-modal-overlay';
        overlay.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0,0,0,0.92); backdrop-filter: blur(6px);
            z-index: 9999; display: flex; align-items: center; justify-content: center;
            padding: 0; box-sizing: border-box;
            animation: vpFadeIn 0.2s ease;
        `;

        overlay.innerHTML = `
        <style>
            @keyframes vpFadeIn { from { opacity:0; transform:scale(0.97); } to { opacity:1; transform:scale(1); } }
            #vp-wrapper { display:flex; flex-direction:column; width:96vw; max-width:1100px; max-height:96vh; background:var(--bg-surface); border-radius:18px; overflow:hidden; box-shadow:0 40px 80px rgba(0,0,0,0.7); border:1px solid var(--border-color); }
            #vp-body { display:flex; flex:1; overflow:hidden; min-height:0; }
            #vp-main { flex:1; display:flex; flex-direction:column; min-width:0; }
            #vp-iframe-wrap { position:relative; width:100%; padding-bottom:56.25%; background:#000; flex-shrink:0; }
            #vp-iframe-wrap iframe { position:absolute; top:0; left:0; width:100%; height:100%; border:none; }
            #vp-controls-bar { display:flex; align-items:center; gap:0.75rem; padding:0.6rem 1rem; background:var(--bg-surface-elevated); border-top:1px solid var(--border-color); flex-wrap:wrap; }
            #vp-controls-bar select { background:var(--bg-surface); color:var(--text-primary); border:1px solid var(--border-color); border-radius:6px; padding:0.3rem 0.5rem; font-size:0.8rem; cursor:pointer; }
            #vp-controls-bar button { background:var(--bg-surface); color:var(--text-muted); border:1px solid var(--border-color); border-radius:6px; padding:0.3rem 0.65rem; font-size:0.78rem; cursor:pointer; display:flex; align-items:center; gap:0.3rem; transition:all 0.15s; white-space:nowrap; }
            #vp-controls-bar button:hover { border-color:var(--color-primary); color:var(--color-primary); }
            #vp-header { display:flex; align-items:center; justify-content:space-between; padding:0.875rem 1.25rem; border-bottom:1px solid var(--border-color); flex-shrink:0; }
            #vp-title { margin:0; font-size:0.95rem; font-weight:700; color:var(--text-primary); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; flex:1; margin-right:1rem; }
            #vp-close-btn { background:rgba(239,68,68,0.12); border:1px solid rgba(239,68,68,0.3); color:var(--color-danger); width:32px; height:32px; border-radius:8px; cursor:pointer; font-size:1.1rem; display:flex; align-items:center; justify-content:center; flex-shrink:0; transition:all 0.15s; }
            #vp-close-btn:hover { background:var(--color-danger); color:white; }
            #vp-meta { padding:0.625rem 1.25rem; border-top:1px solid var(--border-color); display:flex; gap:1rem; align-items:center; flex-wrap:wrap; flex-shrink:0; }
            #vp-meta span { font-size:0.78rem; color:var(--text-muted); display:flex; align-items:center; gap:0.3rem; }
            #vp-keyboard-hint { font-size:0.7rem; color:var(--text-muted); margin-left:auto; opacity:0.6; }
            .vp-speed-active { background:var(--color-primary) !important; color:white !important; border-color:var(--color-primary) !important; }
        </style>

        <div id="vp-wrapper">
            <!-- Header -->
            <div id="vp-header">
                <h3 id="vp-title">${window.uiUtils?.escapeHtml ? window.uiUtils.escapeHtml(rec.title) : rec.title}</h3>
                <button id="vp-close-btn" onclick="document.getElementById('video-modal-overlay').remove()" title="Close (Esc)">✕</button>
            </div>

            <!-- Body: video + related -->
            <div id="vp-body">
                <div id="vp-main">
                    <!-- Video Embed -->
                    <div id="vp-iframe-wrap">
                        <iframe
                            id="vp-iframe"
                            src="${embedBase}"
                            allowfullscreen
                            allow="autoplay; encrypted-media; picture-in-picture"
                            referrerpolicy="strict-origin-when-cross-origin"
                        ></iframe>
                    </div>

                    <!-- Controls Bar -->
                    <div id="vp-controls-bar">
                        <span style="font-size:0.78rem;color:var(--text-muted);font-weight:600;">
                            <i class="fas fa-tachometer-alt" style="margin-right:0.3rem;"></i>Speed:
                        </span>
                        <div style="display:flex;gap:0.3rem;flex-wrap:wrap;">
                            ${speeds.map(s => `
                            <button onclick="window.StudentTabCourses._setSpeed(${s}, this)" id="vp-speed-${String(s).replace('.','')}" class="${s === 1 ? 'vp-speed-active' : ''}" title="Set playback speed to ${s}x">${s}×</button>
                            `).join('')}
                        </div>
                        <div style="flex:1;"></div>
                        ${ytId ? `
                        <a href="https://www.youtube.com/watch?v=${ytId}" target="_blank" style="text-decoration:none;">
                            <button title="Open in YouTube">
                                <i class="fab fa-youtube" style="color:#ff0000;"></i> YouTube
                            </button>
                        </a>
                        <a href="https://www.youtube.com/watch?v=${ytId}" target="_blank" download style="text-decoration:none;" title="Note: YouTube doesn't allow direct download. Use YouTube Premium or a download tool.">
                            <button><i class="fas fa-external-link-alt"></i> Open Full</button>
                        </a>` : ''}
                        <button onclick="window.StudentTabCourses._toggleTheater()" id="vp-theater-btn" title="Theatre Mode (T)">
                            <i class="fas fa-expand-alt"></i> Theatre
                        </button>
                    </div>

                    <!-- Meta -->
                    <div id="vp-meta">
                        ${rec.date ? `<span><i class="fas fa-calendar-alt"></i> ${new Date(rec.date).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'})}</span>` : ''}
                        ${rec.duration ? `<span><i class="fas fa-clock"></i> ${rec.duration}</span>` : ''}
                        <span><i class="fas fa-bolt" style="color:var(--color-gold);"></i> +10 XP Earned</span>
                        ${rec.description ? `<span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${window.uiUtils?.escapeHtml ? window.uiUtils.escapeHtml(rec.description) : rec.description}</span>` : ''}
                        <span id="vp-keyboard-hint"><i class="fas fa-keyboard"></i> Esc to close</span>
                    </div>
                </div>

                ${relatedHtml}
            </div>
        </div>`;

        document.body.appendChild(overlay);

        // ── Theatre Mode ─────────────────────────────────────────────────────
        this._theatreMode = false;
        this._setSpeed = (speed, btn) => {
            // Re-load iframe with new playback speed using YouTube params
            const iframe = document.getElementById('vp-iframe');
            if (!iframe) return;
            // Update speed buttons
            document.querySelectorAll('[id^="vp-speed-"]').forEach(b => b.classList.remove('vp-speed-active'));
            btn.classList.add('vp-speed-active');
            // YouTube doesn't support speed via URL; use postMessage to YouTube player
            iframe.contentWindow?.postMessage(
                JSON.stringify({ event: 'command', func: 'setPlaybackRate', args: [speed] }),
                '*'
            );
            window.uiUtils?.showToast(`Speed set to ${speed}×`, 'info');
        };

        this._toggleTheater = () => {
            this._theatreMode = !this._theatreMode;
            const wrapper = document.getElementById('vp-wrapper');
            const related = document.getElementById('vp-related-panel');
            const btn = document.getElementById('vp-theater-btn');
            if (this._theatreMode) {
                wrapper.style.cssText = 'display:flex;flex-direction:column;width:100%;max-width:100%;height:100vh;max-height:100vh;border-radius:0;border:none;';
                overlay.style.padding = '0';
                if (related) related.style.display = 'none';
                btn.innerHTML = '<i class="fas fa-compress-alt"></i> Exit Theatre';
            } else {
                wrapper.style.cssText = '';
                overlay.style.padding = '';
                if (related) related.style.display = 'flex';
                btn.innerHTML = '<i class="fas fa-expand-alt"></i> Theatre';
            }
        };

        // Expose for onclick
        window.StudentTabCourses._setSpeed = this._setSpeed;
        window.StudentTabCourses._toggleTheater = this._toggleTheater;

        // ── Click backdrop to close ──────────────────────────────────────────
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) overlay.remove();
        });

        // ── Keyboard shortcuts ───────────────────────────────────────────────
        const escHandler = (e) => {
            if (e.key === 'Escape') {
                overlay.remove();
                document.removeEventListener('keydown', escHandler);
            }
            if (e.key === 't' || e.key === 'T') {
                window.StudentTabCourses._toggleTheater?.();
            }
        };
        document.addEventListener('keydown', escHandler);
    },

    openUnlockedMonth(courseId, month) {
        this.activeView = 'unlocked';
        this.render();
        // Scroll to the matching section
        setTimeout(() => {
            const sections = document.querySelectorAll('.unlocked-section');
            sections.forEach(sec => {
                if (sec.querySelector('.unlocked-section-title')?.textContent.includes(month)) {
                    sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    sec.classList.add('unlocked-section-flash');
                    setTimeout(() => sec.classList.remove('unlocked-section-flash'), 1600);
                }
            });
        }, 100);
    },

    // ─── PAY MODAL ────────────────────────────────────────────────────────────
    openPayModal(courseId, month, price) {
        const courses = window.db.getData('courses') || [];
        const course = courses.find(c => c.id === courseId);
        const courseTitle = course ? course.title : courseId;

        const overlay = document.createElement('div');
        overlay.id = 'pay-modal-overlay';
        overlay.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(15,23,42,0.85);backdrop-filter:blur(8px);z-index:9999;display:flex;align-items:center;justify-content:center;padding:1rem;box-sizing:border-box;animation:fadeIn 0.25s ease;';
        
        overlay.innerHTML = `
        <div class="pay-modal-card" id="pay-modal-card" style="width:100%;max-width:560px;background:var(--bg-surface);border-radius:24px;overflow-y:auto;max-height:90vh;box-shadow:0 25px 60px rgba(0,0,0,0.5);border:1px solid var(--border-color);">
            <!-- Modal Header -->
            <div style="background:linear-gradient(135deg,#4f46e5,#7c3aed);padding:1.5rem 2rem;position:relative;color:#fff;">
                <button onclick="document.getElementById('pay-modal-overlay').remove()" style="position:absolute;top:1rem;right:1rem;background:rgba(255,255,255,0.2);border:none;color:#fff;width:32px;height:32px;border-radius:50%;cursor:pointer;font-size:1.1rem;display:flex;align-items:center;justify-content:center;">&times;</button>
                <div style="font-size:0.8rem;text-transform:uppercase;letter-spacing:1px;font-weight:700;opacity:0.9;margin-bottom:0.25rem;">Module Enrollment</div>
                <h2 style="margin:0 0 0.25rem;color:#fff;font-size:1.35rem;font-weight:800;"><i class="fas fa-unlock-alt"></i> Unlock ${month}</h2>
                <p style="margin:0;color:rgba(255,255,255,0.85);font-size:0.875rem;">${courseTitle}</p>
            </div>

            <!-- Modal Body -->
            <div style="padding:1.5rem 2rem;">
                
                <!-- Summary & Price -->
                <div style="background:var(--bg-surface-elevated);border-radius:14px;padding:1rem 1.25rem;margin-bottom:1.25rem;border:1px solid var(--border-color);display:flex;align-items:center;justify-content:space-between;">
                    <div>
                        <div style="font-weight:700;color:var(--text-primary);font-size:1rem;">${month} Module Access</div>
                        <div style="font-size:0.8rem;color:var(--text-muted);">Includes Live Class, Video Recordings & Tutes</div>
                    </div>
                    <div style="text-align:right;">
                        <div id="modal-display-price" style="font-weight:800;color:#4f46e5;font-size:1.25rem;">Rs.${price.toLocaleString()}</div>
                        <div id="modal-discount-tag" style="font-size:0.75rem;color:var(--color-secondary);display:none;font-weight:bold;">Coupon Applied</div>
                    </div>
                </div>

                <!-- Dual Mode Selector Tabs -->
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.5rem;background:var(--bg-main);padding:0.35rem;border-radius:12px;border:1px solid var(--border-color);margin-bottom:1.25rem;">
                    <button type="button" id="pay-tab-online" onclick="window.StudentTabCourses.switchPayTab('online')" style="padding:0.65rem 1rem;border-radius:9px;border:none;font-weight:700;font-size:0.875rem;cursor:pointer;background:#4f46e5;color:#fff;transition:all 0.2s;display:flex;align-items:center;justify-content:center;gap:0.5rem;">
                        <i class="fas fa-credit-card"></i> Online Pay (Instant)
                    </button>
                    <button type="button" id="pay-tab-slip" onclick="window.StudentTabCourses.switchPayTab('slip')" style="padding:0.65rem 1rem;border-radius:9px;border:none;font-weight:700;font-size:0.875rem;cursor:pointer;background:transparent;color:var(--text-muted);transition:all 0.2s;display:flex;align-items:center;justify-content:center;gap:0.5rem;">
                        <i class="fas fa-file-invoice-dollar"></i> Upload Bank Slip
                    </button>
                </div>

                <!-- Coupon Section -->
                <div style="display:flex;gap:0.5rem;margin-bottom:1.25rem;">
                    <input type="text" id="pay-coupon-code" placeholder="Discount Code (e.g. WELCOME10)" style="flex:1;padding:0.55rem 0.85rem;border-radius:8px;border:1px solid var(--border-color);background:var(--bg-main);color:var(--text-primary);font-size:0.85rem;text-transform:uppercase;">
                    <button type="button" onclick="window.StudentTabCourses.applyCoupon(${price})" style="padding:0.55rem 1rem;border-radius:8px;border:1px solid #4f46e5;background:rgba(79,70,229,0.1);color:#4f46e5;font-size:0.85rem;font-weight:700;cursor:pointer;">Apply</button>
                </div>

                <!-- TAB 1: ONLINE CARD PAYMENT -->
                <div id="pay-panel-online" style="display:block;">
                    <div style="background:var(--bg-main);border-radius:14px;padding:1.25rem;border:1px solid var(--border-color);margin-bottom:1.25rem;">
                        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:0.75rem;">
                            <span style="font-size:0.825rem;font-weight:700;color:var(--text-primary);"><i class="fas fa-shield-alt" style="color:#10b981;"></i> Secure Payment Gateway</span>
                            <div style="display:flex;gap:0.35rem;font-size:1.2rem;color:var(--text-muted);">
                                <i class="fab fa-cc-visa" style="color:#2563eb;"></i>
                                <i class="fab fa-cc-mastercard" style="color:#ea580c;"></i>
                                <i class="fab fa-cc-amex" style="color:#0284c7;"></i>
                            </div>
                        </div>

                        <!-- Card Inputs -->
                        <div style="display:flex;flex-direction:column;gap:0.75rem;">
                            <div>
                                <label style="display:block;font-size:0.75rem;font-weight:700;color:var(--text-muted);margin-bottom:0.25rem;">CARD NUMBER</label>
                                <div style="position:relative;">
                                    <input type="text" id="card-number" placeholder="4532 •••• •••• 8892" maxlength="19" oninput="window.StudentTabCourses.formatCardNumber(this)" style="width:100%;padding:0.6rem 0.85rem;border-radius:8px;border:1px solid var(--border-color);background:var(--bg-surface);color:var(--text-primary);font-size:0.9rem;font-family:monospace;box-sizing:border-box;">
                                    <i class="fas fa-lock" style="position:absolute;right:0.75rem;top:50%;transform:translateY(-50%);color:var(--text-muted);font-size:0.8rem;"></i>
                                </div>
                            </div>
                            <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.75rem;">
                                <div>
                                    <label style="display:block;font-size:0.75rem;font-weight:700;color:var(--text-muted);margin-bottom:0.25rem;">EXPIRY DATE</label>
                                    <input type="text" id="card-expiry" placeholder="MM/YY" maxlength="5" style="width:100%;padding:0.6rem 0.85rem;border-radius:8px;border:1px solid var(--border-color);background:var(--bg-surface);color:var(--text-primary);font-size:0.9rem;font-family:monospace;box-sizing:border-box;">
                                </div>
                                <div>
                                    <label style="display:block;font-size:0.75rem;font-weight:700;color:var(--text-muted);margin-bottom:0.25rem;">CVC / CVV</label>
                                    <input type="password" id="card-cvv" placeholder="•••" maxlength="4" style="width:100%;padding:0.6rem 0.85rem;border-radius:8px;border:1px solid var(--border-color);background:var(--bg-surface);color:var(--text-primary);font-size:0.9rem;font-family:monospace;box-sizing:border-box;">
                                </div>
                            </div>
                            <div>
                                <label style="display:block;font-size:0.75rem;font-weight:700;color:var(--text-muted);margin-bottom:0.25rem;">CARDHOLDER NAME</label>
                                <input type="text" id="card-name" placeholder="Name as printed on card" style="width:100%;padding:0.6rem 0.85rem;border-radius:8px;border:1px solid var(--border-color);background:var(--bg-surface);color:var(--text-primary);font-size:0.85rem;box-sizing:border-box;">
                            </div>
                        </div>
                    </div>

                    <button type="button" onclick="window.StudentTabCourses.submitOnlinePayment('${courseId}', '${month}', ${price})" class="glow-btn" style="width:100%;justify-content:center;font-size:1rem;padding:0.85rem;background:linear-gradient(135deg,#10b981,#059669);box-shadow:0 6px 20px rgba(16,185,129,0.35);">
                        <i class="fas fa-bolt"></i> Pay &amp; Instant Unlock Module
                    </button>
                    <div style="text-align:center;margin-top:0.5rem;font-size:0.75rem;color:var(--text-muted);">
                        ⚡ Instant Access Granted · 256-bit SSL Encrypted
                    </div>
                </div>

                <!-- TAB 2: BANK SLIP UPLOAD -->
                <div id="pay-panel-slip" style="display:none;">
                    <div style="background:linear-gradient(135deg,rgba(245,158,11,0.1),rgba(217,119,6,0.1));border-radius:12px;padding:0.85rem 1rem;margin-bottom:1rem;border:1px solid rgba(245,158,11,0.3);">
                        <div style="font-weight:700;color:#b45309;font-size:0.825rem;margin-bottom:0.35rem;"><i class="fas fa-university"></i> Bank Account Details for Transfer</div>
                        <div style="font-size:0.78rem;color:var(--text-primary);line-height:1.6;">
                            Bank: <strong>Bank of Ceylon (BOC)</strong> · Acc No: <strong>0123456789</strong><br>
                            Account Name: <strong>Apex ICT Academy</strong> · Branch: <strong>Colombo Main</strong>
                        </div>
                    </div>

                    <div style="margin-bottom:1rem;">
                        <label style="display:block;font-size:0.8rem;font-weight:700;color:var(--text-primary);margin-bottom:0.35rem;">📷 Bank Deposit Slip / Receipt Image *</label>
                        <input type="file" id="pay-slip-file" accept="image/*" style="width:100%;padding:0.55rem;border-radius:8px;border:1px solid var(--border-color);background:var(--bg-main);color:var(--text-primary);font-size:0.825rem;box-sizing:border-box;cursor:pointer;">
                        <div id="pay-slip-preview" style="margin-top:0.5rem;display:none;text-align:center;background:var(--bg-surface-elevated);padding:0.5rem;border-radius:8px;border:1px solid var(--border-color);">
                            <img id="pay-slip-preview-img" style="max-height:140px;max-width:100%;border-radius:6px;object-fit:contain;">
                            <div style="font-size:0.75rem;color:var(--color-secondary);margin-top:0.25rem;font-weight:bold;">✓ Receipt Ready to Submit</div>
                        </div>
                    </div>

                    <div style="margin-bottom:1.25rem;">
                        <label style="display:block;font-size:0.8rem;font-weight:700;color:var(--text-primary);margin-bottom:0.35rem;">Payment Reference / Depositor Name</label>
                        <textarea id="pay-notes" rows="2" placeholder="e.g. BOC Transfer Ref #99281 - Sajith Fernando" style="width:100%;padding:0.6rem 0.85rem;border-radius:8px;border:1px solid var(--border-color);background:var(--bg-main);color:var(--text-primary);font-size:0.85rem;resize:none;box-sizing:border-box;"></textarea>
                    </div>

                    <button type="button" onclick="window.StudentTabCourses.submitBankSlip('${courseId}', '${month}', ${price})" class="glow-btn" style="width:100%;justify-content:center;font-size:1rem;padding:0.85rem;">
                        <i class="fas fa-paper-plane"></i> Submit Slip for Admin Approval
                    </button>
                    <div style="text-align:center;margin-top:0.5rem;font-size:0.75rem;color:var(--text-muted);">
                        ⏳ Admin review usually completes within 1-2 hours
                    </div>
                </div>

            </div>
        </div>`;

        let uploadedSlipDataUrl = '';
        const fileInput = overlay.querySelector('#pay-slip-file');
        if (fileInput) {
            fileInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = (evt) => {
                        uploadedSlipDataUrl = evt.target.result;
                        overlay.dataset.slipImage = uploadedSlipDataUrl;
                        const prevDiv = overlay.querySelector('#pay-slip-preview');
                        const prevImg = overlay.querySelector('#pay-slip-preview-img');
                        if (prevDiv && prevImg) {
                            prevImg.src = uploadedSlipDataUrl;
                            prevDiv.style.display = 'block';
                        }
                    };
                    reader.readAsDataURL(file);
                }
            });
        }

        overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
        document.body.appendChild(overlay);
    },

    switchPayTab(tab) {
        const btnOnline = document.getElementById('pay-tab-online');
        const btnSlip = document.getElementById('pay-tab-slip');
        const panelOnline = document.getElementById('pay-panel-online');
        const panelSlip = document.getElementById('pay-panel-slip');

        if (tab === 'online') {
            btnOnline.style.background = '#4f46e5';
            btnOnline.style.color = '#fff';
            btnSlip.style.background = 'transparent';
            btnSlip.style.color = 'var(--text-muted)';
            panelOnline.style.display = 'block';
            panelSlip.style.display = 'none';
        } else {
            btnSlip.style.background = '#4f46e5';
            btnSlip.style.color = '#fff';
            btnOnline.style.background = 'transparent';
            btnOnline.style.color = 'var(--text-muted)';
            panelSlip.style.display = 'block';
            panelOnline.style.display = 'none';
            // Bank Slip tab open වෙනකොට modal ඉහළට scroll කරනවා
            const modalCard = document.getElementById('pay-modal-card');
            if (modalCard) {
                modalCard.scrollTo({ top: 0, behavior: 'smooth' });
            }
        }
    },

    formatCardNumber(input) {
        let v = input.value.replace(/\D/g, '');
        v = v.substring(0, 16);
        let formatted = '';
        for (let i = 0; i < v.length; i++) {
            if (i > 0 && i % 4 === 0) formatted += ' ';
            formatted += v[i];
        }
        input.value = formatted;
    },

    applyCoupon(originalPrice) {
        const codeInput = document.getElementById('pay-coupon-code');
        if (!codeInput) return;
        const code = codeInput.value.trim().toUpperCase();
        if (!code) {
            if (window.uiUtils) window.uiUtils.showToast('Please enter a coupon code.', 'warning');
            return;
        }
        const coupons = window.db.getData('coupons') || [];
        const coupon = coupons.find(c => c.code.toUpperCase() === code);
        if (!coupon) {
            if (window.uiUtils) window.uiUtils.showToast('Invalid coupon code.', 'error');
            return;
        }
        if (new Date(coupon.expiry) < new Date()) {
            if (window.uiUtils) window.uiUtils.showToast('This coupon has expired.', 'error');
            return;
        }
        const discountPct = Number(coupon.discount || 0);
        const discountAmt = Math.round(originalPrice * (discountPct / 100));
        const finalPrice = Math.max(originalPrice - discountAmt, 0);

        const priceEl = document.getElementById('modal-display-price');
        const tagEl = document.getElementById('modal-discount-tag');
        if (priceEl) priceEl.innerHTML = `<span style="text-decoration:line-through;font-size:0.85rem;color:var(--text-muted);margin-right:0.35rem;">Rs.${originalPrice.toLocaleString()}</span> Rs.${finalPrice.toLocaleString()}`;
        if (tagEl) {
            tagEl.textContent = `✓ ${discountPct}% OFF Applied!`;
            tagEl.style.display = 'block';
        }
        document.getElementById('pay-modal-overlay').dataset.appliedDiscount = finalPrice;
        document.getElementById('pay-modal-overlay').dataset.couponCode = code;
        if (window.uiUtils) window.uiUtils.showToast(`Coupon applied! ${discountPct}% discount granted.`, 'success');
    },

    // ─── SUBMIT ONLINE PAYMENT (INSTANT UNLOCK) ─────────────────────────────
    submitOnlinePayment(courseId, month, originalPrice) {
        const session = window.authManager ? window.authManager.getSession() : null;
        if (!session) return;

        const cardNum = document.getElementById('card-number')?.value.trim();
        const cardExp = document.getElementById('card-expiry')?.value.trim();
        const cardCvv = document.getElementById('card-cvv')?.value.trim();

        if (!cardNum || cardNum.replace(/\s/g, '').length < 12) {
            if (window.uiUtils) window.uiUtils.showToast('Please enter a valid card number.', 'warning');
            return;
        }
        if (!cardExp || !cardCvv) {
            if (window.uiUtils) window.uiUtils.showToast('Please enter expiry date and CVV.', 'warning');
            return;
        }

        const overlay = document.getElementById('pay-modal-overlay');
        const finalAmount = overlay?.dataset?.appliedDiscount ? Number(overlay.dataset.appliedDiscount) : originalPrice;
        const couponCode = overlay?.dataset?.couponCode || '';

        // Show Processing Screen inside Modal
        const cardBody = overlay.querySelector('.pay-modal-card');
        if (cardBody) {
            cardBody.innerHTML = `
            <div style="padding:3rem 2rem;text-align:center;">
                <div class="pay-spinner" style="width:60px;height:60px;border:5px solid rgba(79,70,229,0.2);border-top-color:#4f46e5;border-radius:50%;animation:spin 1s linear infinite;margin:0 auto 1.5rem;"></div>
                <h3 style="margin:0 0 0.5rem;color:var(--text-primary);font-size:1.3rem;">Processing Payment...</h3>
                <p style="margin:0;color:var(--text-muted);font-size:0.875rem;">Connecting securely to Payment Gateway</p>
            </div>`;
        }

        setTimeout(() => {
            const users = window.db.getData('users') || [];
            const courses = window.db.getData('courses') || [];
            const course = courses.find(c => c.id === courseId);
            const userIndex = users.findIndex(u => u.email === session.email);
            const currentUser = users[userIndex];
            const last4 = cardNum.replace(/\s/g, '').slice(-4);
            const txnId = 'TXN-' + Math.floor(10000000 + Math.random() * 90000000);

            // Unlock module in user profile
            if (userIndex !== -1) {
                if (!users[userIndex].unlockedModules) users[userIndex].unlockedModules = [];
                const alreadyUnlocked = users[userIndex].unlockedModules.some(m => m.courseId === courseId && m.month === month);
                if (!alreadyUnlocked) {
                    users[userIndex].unlockedModules.push({ courseId, month });
                }
                users[userIndex].xp = (users[userIndex].xp || 0) + 50;
                window.db.setData('users', users);
            }

            // Save slip record as APPROVED
            const slips = window.db.getData('slips') || [];
            const slip = {
                id: 's' + Date.now(),
                user: session.email,
                studentName: currentUser ? currentUser.name : session.email,
                courseId,
                courseTitle: course ? course.title : courseId,
                month,
                amount: finalAmount,
                paymentMethod: 'Online Gateway',
                transactionId: txnId,
                cardLast4: last4,
                appliedCoupon: couponCode,
                notes: `Paid Online via Card (ending in ${last4}) · Ref: ${txnId}`,
                imageUrl: 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?auto=format&fit=crop&w=400&q=80',
                date: new Date().toISOString().split('T')[0],
                status: 'approved'
            };
            slips.unshift(slip);
            window.db.setData('slips', slips);

            // Log activity
            const logs = window.db.getData('activityLogs') || [];
            logs.unshift({
                id: Date.now(),
                user: session.email,
                action: 'Online Payment Completed',
                details: `Paid LKR ${finalAmount.toLocaleString()} via Card — ${month} module unlocked!`,
                timestamp: new Date().toISOString()
            });
            window.db.setData('activityLogs', logs);

            // Render Success Celebration Modal Screen
            if (cardBody) {
                cardBody.innerHTML = `
                <div style="padding:2.5rem 2rem;text-align:center;animation:fadeIn 0.3s ease;">
                    <div style="width:70px;height:70px;background:linear-gradient(135deg,#10b981,#059669);border-radius:50%;color:white;display:flex;align-items:center;justify-content:center;font-size:2rem;margin:0 auto 1.25rem;box-shadow:0 10px 25px rgba(16,185,129,0.4);">
                        ✓
                    </div>
                    <h2 style="margin:0 0 0.5rem;color:var(--text-primary);font-size:1.4rem;">Payment Successful! 🎉</h2>
                    <p style="margin:0 0 1rem;color:var(--text-muted);font-size:0.9rem;">Your module <strong>${month}</strong> has been instantly unlocked!</p>
                    <div style="background:var(--bg-main);border-radius:12px;padding:0.85rem;margin-bottom:1.5rem;border:1px solid var(--border-color);font-size:0.825rem;color:var(--text-primary);display:flex;justify-content:space-around;">
                        <span>Ref: <strong>${txnId}</strong></span>
                        <span>Amount: <strong>LKR ${finalAmount.toLocaleString()}</strong></span>
                    </div>
                    <button onclick="document.getElementById('pay-modal-overlay').remove(); window.StudentTabCourses.openUnlockedMonth('${courseId}', '${month}')" class="glow-btn" style="width:100%;justify-content:center;font-size:1rem;padding:0.85rem;">
                        <i class="fas fa-play-circle"></i> Start Watching Lessons Now
                    </button>
                </div>`;
            }

            if (window.audioEngine) window.audioEngine.play('fanfare');
            if (window.uiUtils) window.uiUtils.showToast(`🎉 Payment successful! ${month} module unlocked (+50 XP)`, 'success');
            this.render();

        }, 1200);
    },

    // ─── SUBMIT BANK SLIP ───────────────────────────────────────────────────
    submitBankSlip(courseId, month, originalPrice) {
        const session = window.authManager ? window.authManager.getSession() : null;
        if (!session) return;
        const users = window.db.getData('users') || [];
        const courses = window.db.getData('courses') || [];
        const course = courses.find(c => c.id === courseId);
        const currentUser = users.find(u => u.email === session.email);
        const notes = document.getElementById('pay-notes')?.value || '';
        const overlay = document.getElementById('pay-modal-overlay');
        const imageUrl = overlay?.dataset?.slipImage || 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?auto=format&fit=crop&w=400&q=80';
        const finalAmount = overlay?.dataset?.appliedDiscount ? Number(overlay.dataset.appliedDiscount) : originalPrice;

        const slips = window.db.getData('slips') || [];
        const exists = slips.some(s => s.user === session.email && s.courseId === courseId && s.month === month && s.status !== 'rejected');
        if (exists) {
            if (window.uiUtils) window.uiUtils.showToast('You have already submitted a payment request for this module.', 'warning');
            document.getElementById('pay-modal-overlay')?.remove();
            return;
        }

        const slip = {
            id: 's' + Date.now(),
            user: session.email,
            studentName: currentUser ? currentUser.name : session.email,
            courseId,
            courseTitle: course ? course.title : courseId,
            month,
            amount: finalAmount,
            paymentMethod: 'Bank Transfer',
            notes: notes || 'Bank Deposit Slip uploaded by student',
            imageUrl,
            date: new Date().toISOString().split('T')[0],
            status: 'pending'
        };
        slips.unshift(slip);
        window.db.setData('slips', slips);
        document.getElementById('pay-modal-overlay')?.remove();
        if (window.uiUtils) window.uiUtils.showToast('✅ Payment slip submitted! Admin will review and approve your access.', 'success');
        if (window.audioEngine) window.audioEngine.play('success');
        this.render();
    },

    bindEvents() {
        // Any extra event binding if needed
    }
};

/* ── COURSES TAB STYLES ──────────────────────────────────────────────────── */
(function injectCoursesStyles() {
    const style = document.getElementById('courses-tab-styles') || document.createElement('style');
    style.id = 'courses-tab-styles';
    style.textContent = `
    /* Page Hero */
    .courses-hub { padding: 0; }
    .courses-hero {
        display: flex; align-items: flex-start; justify-content: space-between; flex-wrap: wrap; gap: 1.25rem;
        padding: 0 0 1.75rem;
        margin-bottom: 1.5rem;
        border-bottom: 1px solid var(--border-color);
    }
    .courses-hero-title {
        margin: 0 0 0.25rem; font-size: 1.6rem; font-weight: 800;
        background: linear-gradient(135deg, var(--text-primary), #7c3aed);
        -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent;
    }
    .courses-hero-sub { margin: 0; color: var(--text-muted); font-size: 0.925rem; }

    /* Hub Tabs */
    .courses-hub-tabs { display: flex; gap: 0.5rem; flex-shrink: 0; }
    .hub-tab-btn {
        display: inline-flex; align-items: center; gap: 0.5rem;
        padding: 0.55rem 1.1rem; border-radius: 50px; font-size: 0.875rem; font-weight: 600;
        border: 2px solid var(--border-color); background: transparent; color: var(--text-muted);
        cursor: pointer; transition: all 0.2s; white-space: nowrap;
    }
    .hub-tab-btn:hover { border-color: #4f46e5; color: #4f46e5; transform: translateY(-1px); }
    .hub-tab-active { background: #4f46e5 !important; color: #fff !important; border-color: #4f46e5 !important; box-shadow: 0 6px 18px rgba(79,70,229,0.35); }
    .hub-tab-badge {
        background: rgba(255,255,255,0.2); border-radius: 50px; padding: 0.1rem 0.5rem;
        font-size: 0.75rem; font-weight: 700; min-width: 1.25rem; text-align: center;
    }
    .hub-tab-active .hub-tab-badge { background: rgba(255,255,255,0.3); }

    /* Stats Bar */
    .courses-stats-bar {
        display: flex; flex-wrap: wrap; align-items: stretch; gap: 1rem;
        margin-bottom: 1.75rem;
    }
    .stat-chip {
        display: flex; align-items: center; gap: 0.75rem;
        background: var(--bg-surface); border: 1px solid var(--border-color);
        border-radius: 14px; padding: 0.85rem 1.25rem; flex: 1; min-width: 140px;
    }
    .stat-chip i { font-size: 1.3rem; opacity: 0.85; }
    .stat-chip-total i { color: #4f46e5; }
    .stat-chip-unlocked i { color: #10b981; }
    .stat-chip-locked i { color: #ef4444; }
    .stat-chip div { display: flex; flex-direction: column; }
    .stat-chip-num { font-size: 1.25rem; font-weight: 800; color: var(--text-primary); line-height: 1.1; }
    .stat-chip-label { font-size: 0.72rem; color: var(--text-muted); font-weight: 600; text-transform: uppercase; letter-spacing: 0.04em; }

    .stat-progress-wrap {
        flex: 2; min-width: 220px;
        background: var(--bg-surface); border: 1px solid var(--border-color);
        border-radius: 14px; padding: 0.85rem 1.25rem;
        display: flex; flex-direction: column; justify-content: center; gap: 0.5rem;
    }
    .stat-progress-labels { display: flex; justify-content: space-between; font-size: 0.78rem; font-weight: 700; color: var(--text-primary); }
    .stat-progress-track { height: 8px; border-radius: 50px; background: var(--bg-surface-elevated); overflow: hidden; }
    .stat-progress-fill { height: 100%; border-radius: 50px; background: linear-gradient(90deg, #4f46e5, #10b981); transition: width 0.4s ease; }

    /* Search */
    .module-search-row { margin-bottom: 1.25rem; }
    .module-search-box {
        position: relative; display: flex; align-items: center; max-width: 420px;
        background: var(--bg-surface); border: 1.5px solid var(--border-color); border-radius: 12px;
        padding: 0.15rem 0.85rem; transition: border-color 0.2s;
    }
    .module-search-box:focus-within { border-color: #4f46e5; }
    .module-search-box i.fa-search { color: var(--text-muted); margin-right: 0.6rem; font-size: 0.875rem; }
    .module-search-box input {
        flex: 1; border: none; background: transparent; outline: none;
        padding: 0.6rem 0; font-size: 0.875rem; color: var(--text-primary);
    }
    .module-search-clear {
        border: none; background: none; color: var(--text-muted); cursor: pointer;
        font-size: 0.8rem; padding: 0.35rem;
    }
    .module-search-clear:hover { color: #ef4444; }

    /* Course Filter Pills */
    .course-filter-row { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 1rem; }
    .filter-pill {
        padding: 0.4rem 1rem; border-radius: 50px; font-size: 0.8rem; font-weight: 600;
        border: 1.5px solid var(--border-color); background: transparent; color: var(--text-muted);
        cursor: pointer; transition: all 0.2s;
    }
    .filter-pill:hover { border-color: #4f46e5; color: #4f46e5; }
    .filter-pill.active { background: linear-gradient(135deg, #4f46e5, #7c3aed); color: #fff; border-color: transparent; }

    /* Modules Grid */
    .modules-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 1.5rem; }

    @keyframes moduleCardIn {
        from { opacity: 0; transform: translateY(14px); }
        to { opacity: 1; transform: translateY(0); }
    }

    /* Module Card */
    .module-card {
        border-radius: 20px; overflow: hidden;
        background: var(--bg-surface);
        border: 1px solid var(--border-color);
        transition: transform 0.25s, box-shadow 0.25s;
        display: flex; flex-direction: column;
        animation: moduleCardIn 0.45s ease both;
    }
    .module-card:hover { transform: translateY(-5px); box-shadow: 0 20px 50px rgba(0,0,0,0.3); }
    .module-unlocked { border-color: rgba(16, 185, 129, 0.3); }

    .module-card-cover {
        position: relative; height: 180px;
        background-size: cover; background-position: center;
        flex-shrink: 0;
    }
    .module-card-overlay {
        position: absolute; inset: 0;
        background: linear-gradient(to bottom, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.6) 100%);
    }
    .module-status {
        position: absolute; top: 0.75rem; left: 0.75rem;
        padding: 0.25rem 0.7rem; border-radius: 50px; font-size: 0.72rem; font-weight: 700;
        display: flex; align-items: center; gap: 0.3rem;
    }
    .unlocked-status { background: rgba(16,185,129,0.9); color: #fff; }
    .locked-status { background: rgba(0,0,0,0.65); color: rgba(255,255,255,0.85); backdrop-filter: blur(4px); }
    .pending-status { background: rgba(245,158,11,0.9); color: #fff; animation: pulseBadge 1.8s infinite; }
    @keyframes pulseBadge { 0%,100% { opacity: 1; } 50% { opacity: 0.6; } }

    .module-price-tag {
        position: absolute; bottom: 0.75rem; right: 0.75rem;
    }
    .price-tag-amount {
        background: rgba(239,68,68,0.9); color: #fff; padding: 0.3rem 0.75rem;
        border-radius: 50px; font-size: 0.8rem; font-weight: 800; backdrop-filter: blur(4px);
    }
    .price-tag-free {
        background: rgba(16,185,129,0.9); color: #fff; padding: 0.3rem 0.75rem;
        border-radius: 50px; font-size: 0.8rem; font-weight: 700;
    }
    .module-locked-hint {
        position: absolute; bottom: 0.75rem; left: 0.75rem;
        font-size: 0.68rem; color: rgba(255,255,255,0.85); background: rgba(0,0,0,0.55);
        padding: 0.25rem 0.6rem; border-radius: 50px; display: flex; align-items: center; gap: 0.3rem;
        max-width: 60%;
    }

    .module-card-body { padding: 1.25rem 1.25rem 0.75rem; flex: 1; }
    .module-card-course { font-size: 0.72rem; font-weight: 700; color: #7c3aed; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.35rem; }
    .module-card-title { margin: 0 0 0.6rem; font-size: 1rem; font-weight: 700; color: var(--text-primary); line-height: 1.35; }
    .module-card-desc { margin: 0 0 0.75rem; font-size: 0.8rem; color: var(--text-muted); line-height: 1.55; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
    .module-card-stats { display: flex; gap: 1rem; font-size: 0.78rem; color: var(--text-muted); }
    .module-card-stats span { display: flex; align-items: center; gap: 0.35rem; }
    .module-card-stats i { color: #7c3aed; }

    .module-card-footer { padding: 0 1.25rem 1.25rem; }
    .mod-watch-btn {
        display: flex; align-items: center; justify-content: center; gap: 0.5rem; width: 100%;
        padding: 0.7rem; border-radius: 10px; font-size: 0.875rem; font-weight: 700;
        background: linear-gradient(135deg, #10b981, #059669); color: #fff;
        border: none; cursor: pointer; transition: all 0.2s;
    }
    .mod-watch-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(16,185,129,0.4); }
    .mod-pay-btn {
        display: flex; align-items: center; justify-content: center; gap: 0.5rem; width: 100%;
        padding: 0.7rem; border-radius: 10px; font-size: 0.875rem; font-weight: 700;
        background: linear-gradient(135deg, #4f46e5, #7c3aed); color: #fff;
        border: none; cursor: pointer; transition: all 0.2s;
    }
    .mod-pay-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(79,70,229,0.45); }
    .mod-pending-btn {
        display: flex; align-items: center; justify-content: center; gap: 0.5rem; width: 100%;
        padding: 0.7rem; border-radius: 10px; font-size: 0.875rem; font-weight: 600;
        background: var(--bg-surface-elevated); color: var(--text-muted);
        border: 1.5px dashed var(--border-color); cursor: not-allowed;
    }

    /* Unlocked Content View */
    .unlocked-empty-state {
        text-align: center; padding: 5rem 2rem;
    }
    .unlocked-empty-icon { font-size: 5rem; margin-bottom: 1.25rem; animation: pulse 2s infinite; }
    .unlocked-empty-state h2 { font-size: 1.75rem; margin: 0 0 0.75rem; color: var(--text-primary); }
    .unlocked-empty-state p { color: var(--text-muted); margin: 0 0 2rem; font-size: 1rem; }

    @keyframes sectionIn {
        from { opacity: 0; transform: translateY(10px); }
        to { opacity: 1; transform: translateY(0); }
    }
    .unlocked-section {
        background: var(--bg-surface); border-radius: 20px;
        border: 1px solid var(--border-color);
        margin-bottom: 2rem; overflow: hidden;
        animation: sectionIn 0.4s ease both;
        transition: box-shadow 0.4s, border-color 0.4s;
    }
    .unlocked-section-flash { box-shadow: 0 0 0 3px #4f46e5; border-color: #4f46e5; }
    .unlocked-section-header {
        display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem;
        padding: 1.5rem 1.75rem;
        background: linear-gradient(135deg, var(--bg-surface-elevated), var(--bg-surface));
        border-bottom: 1px solid var(--border-color);
    }
    .unlocked-section-title-group { display: flex; align-items: center; gap: 1rem; }
    .unlocked-badge-icon { font-size: 2rem; }
    .unlocked-section-title { margin: 0 0 0.2rem; font-size: 1.15rem; font-weight: 800; color: var(--text-primary); }
    .unlocked-section-course { font-size: 0.78rem; color: #7c3aed; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; }
    .unlocked-content-count { font-size: 0.8rem; color: var(--text-muted); background: var(--bg-main); padding: 0.35rem 0.9rem; border-radius: 50px; border: 1px solid var(--border-color); white-space: nowrap; }

    .unlocked-sub-heading {
        display: flex; align-items: center; gap: 0.6rem;
        font-size: 0.9rem; font-weight: 700; color: var(--text-primary);
        padding: 1rem 1.75rem 0.5rem;
        border-top: 1px solid var(--border-color);
        margin-top: 0.25rem;
    }
    .unlocked-sub-heading i { color: #4f46e5; }

    /* Recordings Grid */
    .recordings-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 1rem; padding: 0.5rem 1.75rem 1.5rem; }
    .rec-card {
        border-radius: 12px; overflow: hidden;
        background: var(--bg-surface-elevated); border: 1px solid var(--border-color);
        cursor: pointer; transition: transform 0.2s, box-shadow 0.2s;
    }
    .rec-card:hover { transform: translateY(-4px); box-shadow: 0 12px 30px rgba(0,0,0,0.3); }
    .rec-card-thumb { position: relative; aspect-ratio: 16/9; overflow: hidden; background: #000; }
    .rec-card-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform 0.3s; }
    .rec-card:hover .rec-card-thumb img { transform: scale(1.05); }
    .rec-play-overlay {
        position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
        background: rgba(0,0,0,0.3); opacity: 0; transition: opacity 0.2s;
    }
    .rec-card:hover .rec-play-overlay { opacity: 1; }
    .rec-play-overlay i { font-size: 3rem; color: rgba(255,255,255,0.9); filter: drop-shadow(0 2px 6px rgba(0,0,0,0.5)); }
    .rec-duration {
        position: absolute; bottom: 0.5rem; right: 0.5rem;
        background: rgba(0,0,0,0.8); color: #fff; padding: 0.15rem 0.45rem;
        border-radius: 4px; font-size: 0.72rem; font-weight: 700; font-family: 'JetBrains Mono', monospace;
    }
    .rec-card-body { padding: 0.875rem; }
    .rec-card-title { margin: 0 0 0.35rem; font-size: 0.85rem; font-weight: 700; color: var(--text-primary); line-height: 1.35; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .rec-card-desc { margin: 0 0 0.5rem; font-size: 0.75rem; color: var(--text-muted); line-height: 1.5; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .rec-card-meta { font-size: 0.72rem; color: var(--text-muted); display: flex; align-items: center; gap: 0.35rem; }
    .rec-card-meta i { color: #4f46e5; }

    /* Materials */
    .materials-list { display: flex; flex-direction: column; gap: 0.6rem; padding: 0.5rem 1.75rem 1.5rem; }
    .material-row {
        display: flex; align-items: center; gap: 1rem;
        background: var(--bg-main); border: 1px solid var(--border-color);
        border-radius: 10px; padding: 0.875rem 1rem; transition: border-color 0.2s, transform 0.2s;
    }
    .material-row:hover { border-color: #4f46e5; transform: translateX(3px); }
    .material-icon { width: 2.25rem; text-align: center; flex-shrink: 0; }
    .material-info { flex: 1; min-width: 0; }
    .material-title { font-size: 0.875rem; font-weight: 600; color: var(--text-primary); margin-bottom: 0.2rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .material-meta { font-size: 0.75rem; color: var(--text-muted); text-transform: capitalize; }
    .material-download-btn {
        display: inline-flex; align-items: center; gap: 0.4rem;
        padding: 0.45rem 0.875rem; border-radius: 8px; font-size: 0.78rem; font-weight: 700;
        background: linear-gradient(135deg, #4f46e5, #7c3aed); color: #fff;
        text-decoration: none; flex-shrink: 0; transition: opacity 0.2s;
    }
    .material-download-btn:hover { opacity: 0.85; }

    /* Empty / Error states */
    .courses-empty { text-align: center; padding: 4rem 2rem; color: var(--text-muted); }
    .courses-empty i { margin-bottom: 1rem; color: var(--text-muted); opacity: 0.4; display: block; }
    .courses-empty .glow-btn { margin-top: 1rem; }
    .no-content-notice {
        display: flex; align-items: center; gap: 0.6rem; 
        padding: 1.5rem 1.75rem; color: var(--text-muted); font-size: 0.875rem;
    }
    .no-content-notice i { color: #f59e0b; }

    @media (max-width: 768px) {
        .courses-hero { flex-direction: column; }
        .courses-hub-tabs { width: 100%; }
        .hub-tab-btn { flex: 1; justify-content: center; }
        .modules-grid { grid-template-columns: 1fr; }
        .recordings-grid { grid-template-columns: 1fr; }
        .unlocked-section-header { flex-direction: column; align-items: flex-start; }
        .courses-stats-bar { flex-direction: column; }
        .module-search-box { max-width: 100%; }
    }
    `;
    if (!document.getElementById('courses-tab-styles')) document.head.appendChild(style);
})();