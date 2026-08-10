window.TeacherTabRecordings = {
    init(container) {
        this.container = container;
        this.activeModuleFilter = 'all';
        this.render();
    },

    render() {
        if (!this.container) return;
        const session = window.authManager ? window.authManager.getSession() : {};
        const teacherEmail = session.email;

        // Get all recordings by this teacher
        const allRecordings = window.db ? (window.db.getData('recordings') || []) : [];
        const myRecordings = allRecordings.filter(r => r.teacherEmail === teacherEmail);

        // Get approved modules for this teacher
        const approvedModules = window.db ? (window.db.getData('teacherApprovedModules') || []) : [];
        const myApproved = approvedModules.filter(am => am.teacherEmail === teacherEmail);
        const allModules = window.db ? (window.db.getData('courseModules') || []) : [];
        const courses = window.db ? (window.db.getData('courses') || []) : [];

        const myModules = myApproved.map(am => {
            const mod = allModules.find(m => m.id === am.moduleId);
            if (!mod) return null;
            const course = courses.find(c => c.id === mod.courseId);
            return { ...mod, courseName: course ? course.title : 'Unknown' };
        }).filter(Boolean);

        const filtered = this.activeModuleFilter === 'all'
            ? myRecordings
            : myRecordings.filter(r => r.moduleId === this.activeModuleFilter || r.month === this.activeModuleFilter);

        const esc = s => window.uiUtils?.escapeHtml(s || '') || (s || '');

        this.container.innerHTML = `
            <div style="padding:2rem;color:var(--text-primary);">
                <!-- Header Banner -->
                <div style="background:linear-gradient(135deg,#10b981 0%,#059669 60%,#047857 100%);border-radius:16px;padding:24px 28px;color:#fff;margin-bottom:2rem;box-shadow:0 8px 28px rgba(16,185,129,0.3);position:relative;overflow:hidden;">
                    <div style="position:absolute;right:-20px;bottom:-25px;font-size:9rem;opacity:0.08;pointer-events:none;"><i class="fa-solid fa-video"></i></div>
                    <div style="position:relative;z-index:1;">
                        <div style="display:inline-flex;align-items:center;gap:7px;background:rgba(255,255,255,0.15);backdrop-filter:blur(6px);padding:3px 12px;border-radius:99px;font-size:0.72rem;letter-spacing:1px;text-transform:uppercase;font-weight:700;margin-bottom:8px;">
                            <span style="width:6px;height:6px;border-radius:50%;background:#a7f3d0;"></span> Class Recordings
                        </div>
                        <h2 style="font-size:1.7rem;font-weight:800;margin:0 0 6px;">My Recordings</h2>
                        <p style="margin:0;opacity:0.85;font-size:0.88rem;line-height:1.6;">Upload and manage class recordings. Students only see YOUR recordings for modules you teach.</p>
                    </div>
                    <button onclick="window.TeacherTabRecordings.openUploadModal()" style="position:absolute;right:28px;top:50%;transform:translateY(-50%);padding:12px 22px;background:#fff;color:#047857;border:none;border-radius:10px;font-weight:800;font-size:0.9rem;cursor:pointer;display:flex;align-items:center;gap:8px;box-shadow:0 4px 14px rgba(0,0,0,0.15);transition:transform 0.2s;" onmouseenter="this.style.transform='translateY(-50%) scale(1.03)'" onmouseleave="this.style.transform='translateY(-50%)'">
                        <i class="fa-solid fa-cloud-arrow-up" style="color:#10b981;"></i> Upload Recording
                    </button>
                </div>

                <!-- Stats -->
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:1rem;margin-bottom:2rem;">
                    <div style="background:var(--bg-surface);border-radius:12px;border:1px solid var(--border-color);padding:1.1rem 1.25rem;display:flex;align-items:center;gap:1rem;">
                        <div style="width:44px;height:44px;border-radius:10px;background:rgba(16,185,129,0.15);color:#10b981;display:flex;align-items:center;justify-content:center;font-size:1.1rem;flex-shrink:0;"><i class="fa-solid fa-video"></i></div>
                        <div><div style="font-size:1.5rem;font-weight:800;">${myRecordings.length}</div><div style="font-size:0.78rem;color:var(--text-muted);">Total Recordings</div></div>
                    </div>
                    <div style="background:var(--bg-surface);border-radius:12px;border:1px solid var(--border-color);padding:1.1rem 1.25rem;display:flex;align-items:center;gap:1rem;">
                        <div style="width:44px;height:44px;border-radius:10px;background:rgba(124,111,255,0.15);color:#7C6FFF;display:flex;align-items:center;justify-content:center;font-size:1.1rem;flex-shrink:0;"><i class="fa-solid fa-layer-group"></i></div>
                        <div><div style="font-size:1.5rem;font-weight:800;">${myModules.length}</div><div style="font-size:0.78rem;color:var(--text-muted);">My Modules</div></div>
                    </div>
                </div>

                <!-- Module Filter Pills -->
                <div style="display:flex;flex-wrap:wrap;gap:0.5rem;margin-bottom:1.5rem;">
                    <button onclick="window.TeacherTabRecordings.setFilter('all')" style="padding:6px 16px;border-radius:99px;border:1px solid ${this.activeModuleFilter==='all'?'#10b981':'var(--border-color)'};background:${this.activeModuleFilter==='all'?'rgba(16,185,129,0.12)':'transparent'};color:${this.activeModuleFilter==='all'?'#10b981':'var(--text-muted)'};font-weight:600;font-size:0.82rem;cursor:pointer;">All Recordings</button>
                    ${myModules.map(m => `
                        <button onclick="window.TeacherTabRecordings.setFilter('${esc(m.id)}')" style="padding:6px 16px;border-radius:99px;border:1px solid ${this.activeModuleFilter===m.id?'#7C6FFF':'var(--border-color)'};background:${this.activeModuleFilter===m.id?'rgba(124,111,255,0.12)':'transparent'};color:${this.activeModuleFilter===m.id?'#7C6FFF':'var(--text-muted)'};font-weight:600;font-size:0.82rem;cursor:pointer;">${esc(m.month||m.title)}</button>
                    `).join('')}
                </div>

                <!-- Recordings Grid -->
                <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:1.25rem;">
                    ${filtered.length === 0 ? this.renderEmpty(myModules.length) : filtered.map(r => this.renderRecordingCard(r, myModules, esc)).join('')}
                </div>
            </div>
            <div id="teacher-recordings-modal-root"></div>
        `;
    },

    renderEmpty(hasModules) {
        return `
            <div style="grid-column:1/-1;text-align:center;padding:70px 20px;color:var(--text-muted);">
                <i class="fa-solid fa-video-slash" style="font-size:3.5rem;margin-bottom:18px;opacity:.3;display:block;"></i>
                <div style="font-size:1.1rem;font-weight:700;margin-bottom:8px;">${hasModules ? 'No recordings uploaded yet' : 'No modules assigned yet'}</div>
                <p style="font-size:0.875rem;max-width:380px;margin:0 auto 1.5rem;line-height:1.6;">${hasModules ? 'Upload your first class recording using the button above.' : 'The admin needs to assign modules to you before you can upload recordings.'}</p>
                ${hasModules ? `<button onclick="window.TeacherTabRecordings.openUploadModal()" style="padding:0.65rem 1.5rem;background:linear-gradient(135deg,#10b981,#059669);color:#fff;border:none;border-radius:8px;font-weight:700;cursor:pointer;"><i class="fa-solid fa-cloud-arrow-up"></i> Upload First Recording</button>` : ''}
            </div>
        `;
    },

    renderRecordingCard(rec, myModules, esc) {
        const vidIdMatch = (rec.url || '').match(/(?:v=|youtu\.be\/|embed\/|shorts\/)?([\w-]{11})/);
        const vidId = vidIdMatch ? vidIdMatch[1] : '';
        const thumb = rec.thumb || (vidId ? `https://img.youtube.com/vi/${vidId}/mqdefault.jpg` : 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=400');

        const modName = myModules.find(m => m.id === rec.moduleId)?.title || rec.month || 'General';

        return `
        <div style="background:var(--bg-surface);border-radius:14px;border:1px solid var(--border-color);overflow:hidden;box-shadow:var(--shadow-sm);display:flex;flex-direction:column;transition:all 0.25s;" onmouseenter="this.style.transform='translateY(-3px)';this.style.boxShadow='0 12px 30px rgba(0,0,0,0.15)'" onmouseleave="this.style.transform='';this.style.boxShadow='var(--shadow-sm)'">
            <div style="position:relative;height:160px;background:var(--bg-surface-elevated);overflow:hidden;">
                <img src="${esc(thumb)}" alt="thumbnail" style="width:100%;height:100%;object-fit:cover;display:block;" onerror="this.src='https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=400'">
                <div style="position:absolute;inset:0;background:linear-gradient(to top,rgba(0,0,0,0.5),transparent);pointer-events:none;"></div>
                <span style="position:absolute;bottom:8px;right:8px;background:rgba(0,0,0,0.75);color:#fff;padding:3px 8px;border-radius:5px;font-size:0.75rem;font-weight:700;">⏱ ${esc(rec.duration||'—')}</span>
                <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity 0.2s;" onmouseenter="this.style.opacity=1" onmouseleave="this.style.opacity=0">
                    <a href="${esc(rec.url||'#')}" target="_blank" style="width:52px;height:52px;background:rgba(16,185,129,0.9);border-radius:50%;display:flex;align-items:center;justify-content:center;text-decoration:none;box-shadow:0 4px 15px rgba(0,0,0,0.3);">
                        <i class="fa-solid fa-play" style="color:#fff;font-size:1.1rem;margin-left:3px;"></i>
                    </a>
                </div>
            </div>

            <div style="padding:1.1rem;flex:1;display:flex;flex-direction:column;">
                <div style="font-weight:700;font-size:0.92rem;color:var(--text-primary);margin-bottom:6px;line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${esc(rec.title)}</div>
                <span style="background:rgba(124,111,255,0.12);color:#7C6FFF;border:1px solid rgba(124,111,255,0.25);border-radius:99px;padding:2px 9px;font-size:0.72rem;font-weight:700;display:inline-block;margin-bottom:8px;max-width:fit-content;">${esc(modName)}</span>
                <div style="font-size:0.78rem;color:var(--text-muted);margin-bottom:10px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${esc(rec.description||'')}</div>

                <div style="display:flex;gap:0.5rem;margin-top:auto;">
                    <a href="${esc(rec.url||'#')}" target="_blank" style="flex:1;padding:0.5rem;background:rgba(16,185,129,0.12);color:#10b981;border:1px solid rgba(16,185,129,0.3);border-radius:7px;text-align:center;font-weight:700;font-size:0.8rem;text-decoration:none;display:flex;align-items:center;justify-content:center;gap:4px;">
                        <i class="fa-solid fa-play"></i> Watch
                    </a>
                    <button onclick="window.TeacherTabRecordings.deleteRecording('${esc(rec.id)}')" style="padding:0.5rem 0.75rem;background:rgba(239,68,68,0.12);color:#ef4444;border:1px solid rgba(239,68,68,0.3);border-radius:7px;font-weight:700;font-size:0.8rem;cursor:pointer;">🗑️</button>
                </div>
            </div>
        </div>`;
    },

    setFilter(filter) {
        this.activeModuleFilter = filter;
        this.render();
    },

    openUploadModal() {
        const session = window.authManager ? window.authManager.getSession() : {};
        const teacherEmail = session.email;

        const approvedModules = window.db ? (window.db.getData('teacherApprovedModules') || []) : [];
        const myApproved = approvedModules.filter(am => am.teacherEmail === teacherEmail);
        const allModules = window.db ? (window.db.getData('courseModules') || []) : [];
        const courses = window.db ? (window.db.getData('courses') || []) : [];

        const myModules = myApproved.map(am => {
            const mod = allModules.find(m => m.id === am.moduleId);
            if (!mod) return null;
            const course = courses.find(c => c.id === mod.courseId);
            return { ...mod, courseName: course ? course.title : '' };
        }).filter(Boolean);

        const esc = s => window.uiUtils?.escapeHtml(s || '') || (s || '');

        const moduleOptions = myModules.length > 0
            ? myModules.map(m => `<option value="${esc(m.id)}" data-courseid="${esc(m.courseId)}">${esc(m.month||m.title)} — ${esc(m.courseName)}</option>`).join('')
            : `<option value="">-- No modules assigned to you yet --</option>`;

        const root = document.getElementById('teacher-recordings-modal-root');
        if (!root) return;
        root.innerHTML = `
        <div id="rec-upload-overlay" style="position:fixed;inset:0;background:rgba(0,0,0,0.75);z-index:9999;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(5px);" onclick="if(event.target===this)window.TeacherTabRecordings.closeUploadModal()">
            <div style="background:var(--bg-surface);border-radius:20px;padding:2rem;width:100%;max-width:560px;max-height:90vh;overflow-y:auto;border:1px solid var(--border-color);box-shadow:0 24px 60px rgba(0,0,0,0.5);">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:1.5rem;">
                    <div>
                        <h3 style="margin:0;font-size:1.3rem;font-weight:800;"><i class="fa-solid fa-cloud-arrow-up" style="color:#10b981;margin-right:8px;"></i>Upload New Recording</h3>
                        <p style="margin:6px 0 0;color:var(--text-muted);font-size:0.82rem;">Add a class recording to your module. Only YOUR students will see it.</p>
                    </div>
                    <button onclick="window.TeacherTabRecordings.closeUploadModal()" style="background:var(--bg-surface-elevated);border:1px solid var(--border-color);color:var(--text-muted);font-size:1rem;cursor:pointer;width:32px;height:32px;border-radius:8px;display:flex;align-items:center;justify-content:center;flex-shrink:0;">✕</button>
                </div>

                <div style="display:flex;flex-direction:column;gap:1rem;">
                    <div>
                        <label style="font-size:0.82rem;font-weight:700;color:var(--text-muted);display:block;margin-bottom:6px;text-transform:uppercase;letter-spacing:0.5px;">Recording Title *</label>
                        <input type="text" id="rec-title" placeholder="e.g., Python Lesson 01: Variables & Data Types" style="width:100%;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;padding:0.75rem;font-size:0.9rem;box-sizing:border-box;">
                    </div>
                    <div>
                        <label style="font-size:0.82rem;font-weight:700;color:var(--text-muted);display:block;margin-bottom:6px;text-transform:uppercase;letter-spacing:0.5px;">Select Module *</label>
                        <select id="rec-module" style="width:100%;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;padding:0.75rem;font-size:0.9rem;">
                            ${moduleOptions}
                        </select>
                    </div>
                    <div>
                        <label style="font-size:0.82rem;font-weight:700;color:var(--text-muted);display:block;margin-bottom:6px;text-transform:uppercase;letter-spacing:0.5px;">Video URL * <span style="font-weight:400;text-transform:none;">(YouTube/Vimeo embed or watch URL)</span></label>
                        <input type="url" id="rec-url" placeholder="https://www.youtube.com/watch?v=..." style="width:100%;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;padding:0.75rem;font-size:0.9rem;box-sizing:border-box;">
                    </div>
                    <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;">
                        <div>
                            <label style="font-size:0.82rem;font-weight:700;color:var(--text-muted);display:block;margin-bottom:6px;text-transform:uppercase;letter-spacing:0.5px;">Duration</label>
                            <input type="text" id="rec-duration" placeholder="e.g., 45:30" style="width:100%;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;padding:0.75rem;font-size:0.9rem;box-sizing:border-box;">
                        </div>
                        <div>
                            <label style="font-size:0.82rem;font-weight:700;color:var(--text-muted);display:block;margin-bottom:6px;text-transform:uppercase;letter-spacing:0.5px;">Thumbnail URL</label>
                            <input type="url" id="rec-thumb" placeholder="https://..." style="width:100%;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;padding:0.75rem;font-size:0.9rem;box-sizing:border-box;">
                        </div>
                    </div>
                    <div>
                        <label style="font-size:0.82rem;font-weight:700;color:var(--text-muted);display:block;margin-bottom:6px;text-transform:uppercase;letter-spacing:0.5px;">Description</label>
                        <textarea id="rec-desc" rows="3" placeholder="Brief description of what's covered in this recording..." style="width:100%;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;padding:0.75rem;font-size:0.9rem;box-sizing:border-box;resize:vertical;"></textarea>
                    </div>
                </div>

                <div style="display:flex;gap:0.75rem;margin-top:1.75rem;">
                    <button onclick="window.TeacherTabRecordings.closeUploadModal()" style="flex:1;padding:0.75rem;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;font-weight:600;cursor:pointer;">Cancel</button>
                    <button onclick="window.TeacherTabRecordings.submitUpload()" style="flex:2;padding:0.75rem;background:linear-gradient(135deg,#10b981,#059669);color:#fff;border:none;border-radius:8px;font-weight:700;cursor:pointer;box-shadow:0 4px 14px rgba(16,185,129,0.3);"><i class="fa-solid fa-cloud-arrow-up"></i> Upload Recording</button>
                </div>
            </div>
        </div>`;
    },

    closeUploadModal() {
        const root = document.getElementById('teacher-recordings-modal-root');
        if (root) root.innerHTML = '';
    },

    submitUpload() {
        const session = window.authManager ? window.authManager.getSession() : {};
        const title = (document.getElementById('rec-title')?.value || '').trim();
        const url = (document.getElementById('rec-url')?.value || '').trim();
        const moduleSelect = document.getElementById('rec-module');
        const moduleId = moduleSelect?.value || '';
        const moduleName = moduleSelect?.options[moduleSelect.selectedIndex]?.text || '';
        const duration = (document.getElementById('rec-duration')?.value || '').trim();
        const thumb = (document.getElementById('rec-thumb')?.value || '').trim();
        const desc = (document.getElementById('rec-desc')?.value || '').trim();

        if (!title) { window.uiUtils?.showToast?.('Please enter a recording title.', 'error'); return; }
        if (!url) { window.uiUtils?.showToast?.('Please enter the video URL.', 'error'); return; }
        if (!moduleId) { window.uiUtils?.showToast?.('Please select a module.', 'error'); return; }

        // Convert watch URL to embed URL if YouTube
        let embedUrl = url;
        const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{11})/);
        if (ytMatch) {
            embedUrl = `https://www.youtube.com/embed/${ytMatch[1]}`;
        }

        // Get courseId and month from module
        const allModules = window.db.getData('courseModules') || [];
        const mod = allModules.find(m => m.id === moduleId);

        // Auto-generate thumb from YouTube if not provided
        let autoThumb = thumb;
        if (!autoThumb && ytMatch) {
            autoThumb = `https://img.youtube.com/vi/${ytMatch[1]}/mqdefault.jpg`;
        }

        const recordings = window.db.getData('recordings') || [];
        recordings.push({
            id: 'rec-' + Date.now(),
            title,
            url: embedUrl,
            thumb: autoThumb,
            duration,
            description: desc,
            moduleId,
            courseId: mod ? mod.courseId : '',
            month: mod ? mod.month : '',
            teacherEmail: session.email,
            teacherName: session.name,
            date: new Date().toISOString().split('T')[0],
            uploadedAt: new Date().toISOString()
        });
        window.db.setData('recordings', recordings);
        window.uiUtils?.showToast?.('Recording uploaded successfully!', 'success');
        this.closeUploadModal();
        this.activeModuleFilter = 'all';
        this.render();
    },

    deleteRecording(recId) {
        if (!confirm('Delete this recording? This action cannot be undone.')) return;
        let recordings = window.db.getData('recordings') || [];
        recordings = recordings.filter(r => r.id !== recId);
        window.db.setData('recordings', recordings);
        window.uiUtils?.showToast?.('Recording deleted.', 'success');
        this.render();
    }
};
