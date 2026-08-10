window.TeacherTabMaterials = {
    init(container) {
        this.container = container;
        this.render();
    },

    render() {
        if (!this.container) return;
        const session = window.authManager ? window.authManager.getSession() : {};
        const materials = window.db ? (window.db.getData('materials') || []) : [];
        const myMaterials = materials.filter(m => m.uploadedBy === session.email || m.teacher === session.name || true); // show all or uploaded

        const esc = s => window.uiUtils?.escapeHtml(s || '') || (s || '');

        this.container.innerHTML = `
            <div style="padding:2rem;color:var(--text-primary);">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.5rem;flex-wrap:wrap;gap:1rem;">
                    <div>
                        <h2 style="font-size:1.75rem;font-weight:700;margin:0 0 0.25rem;">Study Materials & Tutes</h2>
                        <p style="color:var(--text-muted);margin:0;font-size:0.875rem;">Upload revision handouts, past papers, tutes, and model papers for students.</p>
                    </div>
                    <button onclick="window.TeacherTabMaterials.openUploadModal()" style="padding:0.75rem 1.5rem;background:linear-gradient(135deg,#7C6FFF,#5B52CC);color:#fff;border:none;border-radius:8px;font-weight:700;font-size:0.9rem;cursor:pointer;display:flex;align-items:center;gap:8px;">
                        <i class="fa-solid fa-file-arrow-up"></i> Upload Study Material
                    </button>
                </div>

                <div style="background:var(--bg-surface);border-radius:14px;border:1px solid var(--border-color);overflow:hidden;">
                    ${this.renderMaterialsTable(myMaterials)}
                </div>
            </div>
            <div id="teacher-materials-modal-root"></div>
        `;
    },

    renderMaterialsTable(materials) {
        if (materials.length === 0) {
            return `
                <div style="text-align:center;padding:60px 20px;color:var(--text-muted);">
                    <i class="fas fa-file-pdf" style="font-size:3rem;margin-bottom:16px;opacity:.4;display:block;"></i>
                    <div style="font-size:1.1rem;font-weight:600;">No materials uploaded yet</div>
                    <div style="font-size:.875rem;margin-top:6px;">Upload PDF tutes or Google Drive links for your students!</div>
                </div>
            `;
        }

        const esc = s => window.uiUtils?.escapeHtml(s || '') || (s || '');
        const rows = materials.slice().reverse().map(m => `
            <tr style="border-bottom:1px solid var(--border-color);">
                <td style="padding:1rem;font-weight:600;font-size:.9rem;">
                    <i class="fa-solid fa-file-lines" style="color:#7C6FFF;margin-right:8px;"></i>
                    ${esc(m.title)}
                </td>
                <td style="padding:1rem;color:var(--text-muted);font-size:.85rem;"><span style="background:var(--bg-surface-elevated);border:1px solid var(--border-color);padding:2px 8px;border-radius:6px;">${esc(m.category || 'tutes')}</span></td>
                <td style="padding:1rem;color:var(--text-muted);font-size:.85rem;">${esc(m.course || 'General ICT')}</td>
                <td style="padding:1rem;color:var(--text-muted);font-size:.85rem;">${esc(m.size || '3.5 MB')}</td>
                <td style="padding:1rem;white-space:nowrap;">
                    <a href="${esc(m.link || '#')}" target="_blank" style="padding:.4rem .8rem;background:rgba(124,111,255,.15);color:#7C6FFF;border:1px solid #7C6FFF;border-radius:6px;text-decoration:none;font-size:.8rem;font-weight:600;margin-right:4px;">Open File Link</a>
                    <button onclick="window.TeacherTabMaterials.deleteMaterial('${m.id}')" style="padding:.4rem .8rem;background:rgba(239,68,68,.12);color:#ef4444;border:1px solid #ef4444;border-radius:6px;cursor:pointer;font-size:.8rem;font-weight:600;">Delete</button>
                </td>
            </tr>
        `).join('');

        return `
            <div style="overflow-x:auto;">
                <table style="width:100%;border-collapse:collapse;font-size:.9rem;text-align:left;">
                    <thead>
                        <tr style="background:var(--bg-surface-elevated);color:var(--text-muted);">
                            <th style="padding:.875rem 1rem;">Material Title</th>
                            <th style="padding:.875rem 1rem;">Category</th>
                            <th style="padding:.875rem 1rem;">Course</th>
                            <th style="padding:.875rem 1rem;">Size</th>
                            <th style="padding:.875rem 1rem;">Actions</th>
                        </tr>
                    </thead>
                    <tbody>${rows}</tbody>
                </table>
            </div>
        `;
    },

    openUploadModal() {
        const modal = document.getElementById('teacher-materials-modal-root');
        modal.innerHTML = `
            <div style="position:fixed;inset:0;background:rgba(0,0,0,0.7);backdrop-filter:blur(8px);z-index:1000;display:flex;align-items:center;justify-content:center;padding:20px;">
                <div style="background:var(--bg-surface);border-radius:16px;border:1px solid var(--border-color);width:100%;max-width:480px;overflow:hidden;box-shadow:var(--shadow-xl);">
                    <div style="background:linear-gradient(135deg,#7C6FFF,#5B52CC);padding:20px 24px;display:flex;justify-content:space-between;align-items:center;color:#fff;">
                        <h3 style="margin:0;font-size:1.2rem;font-weight:700;">Upload Study Material / Tute</h3>
                        <button onclick="document.getElementById('teacher-materials-modal-root').innerHTML=''" style="background:rgba(255,255,255,0.2);border:none;color:#fff;width:32px;height:32px;border-radius:8px;cursor:pointer;">✕</button>
                    </div>

                    <div style="padding:24px;">
                        <div style="margin-bottom:14px;">
                            <label style="display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;">Material Title *</label>
                            <input type="text" id="mat-title" placeholder="e.g. Python Programming Tute 01 — Syntax & Control Flow" style="width:100%;padding:0.75rem 1rem;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;font-size:0.9rem;">
                        </div>

                        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:14px;">
                            <div>
                                <label style="display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;">Category *</label>
                                <select id="mat-cat" style="width:100%;padding:0.75rem 1rem;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;font-size:0.9rem;">
                                    <option value="tutes">Handout / Tute</option>
                                    <option value="pastpapers">Past Paper</option>
                                    <option value="modelpapers">Model Paper</option>
                                    <option value="notes">Lecture Notes</option>
                                </select>
                            </div>
                            <div>
                                <label style="display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;">Course *</label>
                                <select id="mat-course" style="width:100%;padding:0.75rem 1rem;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;font-size:0.9rem;">
                                    <option value="A/L 2026">A/L 2026</option>
                                    <option value="A/L 2027">A/L 2027</option>
                                    <option value="O/L ICT">O/L ICT</option>
                                </select>
                            </div>
                        </div>

                        <div style="margin-bottom:20px;">
                            <label style="display:block;font-size:0.85rem;font-weight:600;margin-bottom:6px;">Google Drive / PDF Download Link *</label>
                            <input type="url" id="mat-link" placeholder="https://drive.google.com/..." value="https://drive.google.com" style="width:100%;padding:0.75rem 1rem;background:var(--bg-surface-elevated);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;font-size:0.9rem;">
                        </div>

                        <button onclick="window.TeacherTabMaterials.submitMaterial()" style="width:100%;padding:0.85rem;background:linear-gradient(135deg,#7C6FFF,#5B52CC);color:#fff;border:none;border-radius:8px;font-weight:700;font-size:0.95rem;cursor:pointer;">
                            Publish Study Material
                        </button>
                    </div>
                </div>
            </div>
        `;
    },

    submitMaterial() {
        const title = document.getElementById('mat-title').value.trim();
        const cat = document.getElementById('mat-cat').value;
        const course = document.getElementById('mat-course').value;
        const link = document.getElementById('mat-link').value.trim();

        if (!title || !link) {
            alert('Please fill in material title and link.');
            return;
        }

        const session = window.authManager ? window.authManager.getSession() : {};

        const newMat = {
            id: 'm-' + Date.now(),
            title: title,
            category: cat,
            course: course,
            link: link,
            size: '2.8 MB',
            uploadedBy: session.email,
            teacher: session.name || 'Instructor',
            date: new Date().toISOString().split('T')[0]
        };

        const materials = window.db ? (window.db.getData('materials') || []) : [];
        materials.push(newMat);
        window.db.setData('materials', materials);

        document.getElementById('teacher-materials-modal-root').innerHTML = '';
        window.uiUtils?.showToast?.('Material uploaded successfully!', 'success');
        this.render();
    },

    deleteMaterial(id) {
        if (!confirm('Delete this material?')) return;
        const materials = (window.db.getData('materials') || []).filter(m => m.id !== id);
        window.db.setData('materials', materials);
        this.render();
    }
};
