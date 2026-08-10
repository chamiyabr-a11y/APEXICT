window.AdminTabCourses = {
    init(container) {
        this.container = container;
        this.render();
    },

    render() {
        if (!this.container) return;

        const courses = window.db.getData('courses') || [];

        this.container.innerHTML = `
            <div style="padding: 2rem; color: var(--text-primary);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
                    <div>
                        <h2 style="font-size: 1.8rem; font-weight: 700; margin: 0 0 0.25rem 0;">Course Management</h2>
                        <p style="color: var(--text-muted); margin: 0; font-size: 0.875rem;">Manage curriculum, pricing, live status, and Zoom class links.</p>
                    </div>
                    <button id="btn-add-course-main" style="padding: 0.75rem 1.5rem; background: linear-gradient(135deg, var(--color-secondary), #059669); color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 700; font-size: 0.95rem; box-shadow: var(--shadow-sm);">+ Add Course</button>
                </div>

                <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 1.5rem;">
                    ${courses.length > 0 ? courses.map(c => {
                        const isLive = c.status === 'live' || c.active || c.zoomActive;
                        const statusColor = isLive ? 'var(--color-danger)' : (c.status === 'published' ? 'var(--color-secondary)' : 'var(--color-accent)');
                        const statusLabel = isLive ? '🔴 LIVE' : (c.status === 'published' ? 'Published' : 'Draft');
                        
                        return `
                            <div style="background: var(--bg-surface); border-radius: 14px; overflow: hidden; border: 1px solid var(--border-color); box-shadow: var(--shadow-md); display: flex; flex-direction: column;">
                                <div style="height: 120px; background: linear-gradient(135deg, var(--color-primary), var(--color-purple)); padding: 1rem; display: flex; flex-direction: column; justify-content: space-between; position: relative;">
                                    <span style="align-self: flex-start; background: rgba(0,0,0,0.4); backdrop-filter: blur(4px); color: white; padding: 0.25rem 0.75rem; border-radius: 9999px; font-size: 0.75rem; font-weight: 700;">
                                        ${window.uiUtils.escapeHtml(c.category || 'ICT Course')}
                                    </span>
                                    <span class="status-badge" data-id="${c.id}" style="position: absolute; top: 1rem; right: 1rem; background: ${isLive ? 'var(--color-danger)' : 'rgba(15,23,42,0.7)'}; color: white; padding: 0.25rem 0.75rem; border-radius: 9999px; font-size: 0.75rem; font-weight: 800; border: 1px solid ${statusColor}; cursor: pointer;" title="Click to change status">
                                        ${statusLabel} 🔄
                                    </span>
                                    <h3 style="color: white; margin: 0; font-size: 1.1rem; font-weight: 800; text-shadow: 0 2px 4px rgba(0,0,0,0.5);">${window.uiUtils.escapeHtml(c.title)}</h3>
                                </div>
                                <div style="padding: 1.25rem; flex: 1; display: flex; flex-direction: column; justify-content: space-between; background: var(--bg-surface);">
                                    <div style="margin-bottom: 1rem;">
                                        <p style="margin: 0 0 0.5rem 0; color: var(--text-secondary); font-size: 0.875rem; line-height: 1.4;">${window.uiUtils.escapeHtml(c.description || '')}</p>
                                        <div style="display: flex; flex-direction: column; gap: 0.35rem; font-size: 0.825rem; color: var(--text-muted); margin-top: 0.75rem;">
                                            <div>🗓️ <strong>Schedule:</strong> ${window.uiUtils.escapeHtml(c.schedule || 'Flexible')}</div>
                                            <div>💰 <strong>Price:</strong> <span style="color: var(--color-secondary); font-weight: 700;">LKR ${(c.price || 0).toLocaleString()}</span> / month</div>
                                            <div>
                                                <div style="display: flex; justify-content: space-between; font-size: 0.825rem; color: var(--text-muted); margin-bottom: 0.25rem;">
                                                    <span>👥 <strong>Enrolled:</strong> ${c.enrolledCount || (c.tags ? c.tags.length * 8 : 15)}/50 students</span>
                                                </div>
                                                <div style="width: 100%; background: var(--bg-surface-elevated); height: 6px; border-radius: 3px; overflow: hidden;">
                                                    <div style="width: ${Math.min(((c.enrolledCount || (c.tags ? c.tags.length * 8 : 15)) / 50) * 100, 100)}%; background: var(--color-primary); height: 100%;"></div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div style="margin-bottom: 1rem; padding-top: 0.75rem; border-top: 1px solid var(--border-color);">
                                        <div style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.5rem;">📊 Enrollment Details</div>
                                        <svg width="100%" height="20" style="border-radius: 4px;">
                                            <rect width="100%" height="100%" fill="var(--bg-surface-elevated)"/>
                                            <rect width="${Math.min(((c.enrolledCount || (c.tags ? c.tags.length * 8 : 15)) / 50) * 100, 100)}%" height="100%" fill="var(--color-secondary)"/>
                                        </svg>
                                    </div>
                                    
                                    <div style="display: flex; flex-direction: column; gap: 0.5rem; pt: 0.5rem; border-top: 1px solid var(--border-color);">
                                        <div style="display: flex; gap: 0.5rem;">
                                            <button class="btn-edit-course" data-id="${c.id}" style="flex: 1; padding: 0.5rem; background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 6px; cursor: pointer; font-size: 0.8rem; font-weight: 600;">✏️ Edit</button>
                                            <button class="btn-toggle-status" data-id="${c.id}" style="flex: 1; padding: 0.5rem; background: ${isLive ? 'rgba(239,68,68,0.15)' : 'rgba(16,185,129,0.15)'}; color: ${isLive ? 'var(--color-danger)' : 'var(--color-secondary)'}; border: 1px solid ${isLive ? 'var(--color-danger)' : 'var(--color-secondary)'}; border-radius: 6px; cursor: pointer; font-size: 0.8rem; font-weight: 700;">
                                                ${isLive ? '⏹️ End Live' : '🔴 Go Live'}
                                            </button>
                                        </div>
                                        <div style="display: flex; gap: 0.5rem;">
                                            <button class="btn-copy-zoom" data-link="${c.zoomLink || c.link || ''}" style="flex: 1; padding: 0.5rem; background: var(--bg-surface-elevated); color: var(--color-primary); border: 1px solid var(--border-color); border-radius: 6px; cursor: pointer; font-size: 0.8rem; font-weight: 600;">📋 Copy Zoom</button>
                                            <button class="btn-edit-zoom" data-id="${c.id}" style="flex: 1; padding: 0.5rem; background: var(--bg-surface-elevated); color: var(--color-accent); border: 1px solid var(--border-color); border-radius: 6px; cursor: pointer; font-size: 0.8rem; font-weight: 600;">🔗 Edit Zoom</button>
                                            <button class="btn-delete-course" data-id="${c.id}" style="padding: 0.5rem 0.75rem; background: rgba(239,68,68,0.15); color: var(--color-danger); border: 1px solid var(--color-danger); border-radius: 6px; cursor: pointer; font-size: 0.8rem; font-weight: 700;">🗑️</button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        `;
                    }).join('') : '<p style="color: var(--text-muted); grid-column: 1 / -1; text-align: center; padding: 3rem;">No courses available. Click "+ Add Course" to create one.</p>'}
                </div>
            </div>
            
            <div id="course-modal-container"></div>
        `;

        // Append monthly modules section
        const modulesHtml = this.renderModulesSection();
        this.container.querySelector('div[style]').insertAdjacentHTML('beforeend', modulesHtml);

        this.bindEvents();
        this.bindModuleEvents();
    },

    bindEvents() {
        const btnAdd = this.container.querySelector('#btn-add-course-main');
        if (btnAdd) {
            btnAdd.addEventListener('click', () => this.showCourseModal());
        }

        this.container.querySelectorAll('.btn-edit-course').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                const course = (window.db.getData('courses') || []).find(c => c.id === id);
                if (course) this.showCourseModal(course);
            });
        });

        this.container.querySelectorAll('.status-badge').forEach(badge => {
            badge.addEventListener('click', (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                let courses = window.db.getData('courses') || [];
                const idx = courses.findIndex(c => c.id === id);
                if (idx > -1) {
                    const current = courses[idx].status;
                    const nextStatus = current === 'draft' ? 'published' : (current === 'published' ? 'live' : 'published');
                    courses[idx].status = nextStatus;
                    courses[idx].active = (nextStatus === 'live');
                    courses[idx].zoomActive = (nextStatus === 'live');
                    window.db.setData('courses', courses);
                    window.audioEngine?.play('click');
                    window.uiUtils.showToast(`Course status updated to ${nextStatus.toUpperCase()}`, 'success');
                    this.render();
                }
            });
        });

        this.container.querySelectorAll('.btn-toggle-status').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                let courses = window.db.getData('courses') || [];
                const idx = courses.findIndex(c => c.id === id);
                if (idx > -1) {
                    const current = courses[idx].status;
                    const nextStatus = current === 'live' ? 'published' : 'live';
                    courses[idx].status = nextStatus;
                    courses[idx].active = (nextStatus === 'live');
                    courses[idx].zoomActive = (nextStatus === 'live');
                    window.db.setData('courses', courses);
                    window.audioEngine?.play('click');
                    window.uiUtils.showToast(`Course status updated to ${nextStatus.toUpperCase()}`, 'success');
                    this.render();
                }
            });
        });

        this.container.querySelectorAll('.btn-copy-zoom').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const link = e.currentTarget.getAttribute('data-link');
                if (link) {
                    window.uiUtils.copyToClipboard(link);
                } else {
                    window.uiUtils.showToast('No Zoom link configured for this course', 'warning');
                }
            });
        });

        this.container.querySelectorAll('.btn-edit-zoom').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                let courses = window.db.getData('courses') || [];
                const course = courses.find(c => c.id === id);
                if (course) {
                    const newLink = prompt('Enter new Zoom Meeting URL:', course.zoomLink || course.link || '');
                    if (newLink !== null) {
                        course.zoomLink = newLink.trim();
                        course.link = newLink.trim();
                        window.db.setData('courses', courses);
                        window.audioEngine?.play('success');
                        window.uiUtils.showToast('Zoom URL updated!', 'success');
                        this.render();
                    }
                }
            });
        });

        this.container.querySelectorAll('.btn-delete-course').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                if (confirm('Are you sure you want to delete this course? This action cannot be undone.')) {
                    let courses = window.db.getData('courses') || [];
                    courses = courses.filter(c => c.id !== id);
                    window.db.setData('courses', courses);
                    window.audioEngine?.play('click');
                    window.uiUtils.showToast('Course deleted successfully.', 'info');
                    this.render();
                }
            });
        });
    },

    showCourseModal(existingCourse = null) {
        const isEdit = !!existingCourse;
        const c = existingCourse || {};

        const modalHtml = `
            <div id="course-modal-overlay" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.7); display: flex; align-items: center; justify-content: center; z-index: 9999; padding: 1.5rem; box-sizing: border-box;">
                <div style="background: var(--bg-surface); border: 1px solid var(--border-color); padding: 2rem; border-radius: 16px; width: 520px; max-width: 100%; color: var(--text-primary); box-shadow: var(--shadow-lg); position: relative;">
                    <button onclick="document.getElementById('course-modal-overlay').remove()" style="position: absolute; top: 1rem; right: 1rem; background: none; border: none; color: var(--text-muted); font-size: 1.5rem; cursor: pointer;">&times;</button>
                    <h3 style="margin: 0 0 1.5rem 0; font-size: 1.4rem; font-weight: 700; color: var(--text-primary);">${isEdit ? '✏️ Edit Course' : '📚 Add New Course'}</h3>
                    
                    <div style="display: flex; flex-direction: column; gap: 1rem;">
                        <div>
                            <label style="display: block; font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.4rem; text-transform: uppercase;">Course Title</label>
                            <input type="text" id="course-title" value="${window.uiUtils.escapeHtml(c.title || '')}" style="width: 100%; padding: 0.75rem; background: var(--bg-surface-elevated); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-size: 0.95rem; box-sizing: border-box;">
                        </div>
                        
                        <div style="display: flex; gap: 1rem;">
                            <div style="flex: 1;">
                                <label style="display: block; font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.4rem; text-transform: uppercase;">Category</label>
                                <select id="course-category" style="width: 100%; padding: 0.75rem; background: var(--bg-surface-elevated); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-size: 0.95rem; box-sizing: border-box;">
                                    <option value="Python" ${c.category === 'Python' ? 'selected' : ''}>Python</option>
                                    <option value="ICT Theory" ${c.category === 'ICT Theory' ? 'selected' : ''}>ICT Theory</option>
                                    <option value="Networking" ${c.category === 'Networking' ? 'selected' : ''}>Networking</option>
                                    <option value="Database" ${c.category === 'Database' ? 'selected' : ''}>Database</option>
                                    <option value="Web Dev" ${c.category === 'Web Dev' ? 'selected' : ''}>Web Dev</option>
                                </select>
                            </div>
                            <div style="flex: 1;">
                                <label style="display: block; font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.4rem; text-transform: uppercase;">Status</label>
                                <select id="course-status" style="width: 100%; padding: 0.75rem; background: var(--bg-surface-elevated); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-size: 0.95rem; box-sizing: border-box;">
                                    <option value="published" ${c.status === 'published' ? 'selected' : ''}>Published</option>
                                    <option value="live" ${c.status === 'live' ? 'selected' : ''}>Live</option>
                                    <option value="draft" ${c.status === 'draft' ? 'selected' : ''}>Draft</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label style="display: block; font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.4rem; text-transform: uppercase;">Description</label>
                            <textarea id="course-desc" rows="3" style="width: 100%; padding: 0.75rem; background: var(--bg-surface-elevated); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-size: 0.9rem; box-sizing: border-box; resize: vertical;">${window.uiUtils.escapeHtml(c.description || '')}</textarea>
                        </div>

                        <div style="display: flex; gap: 1rem;">
                            <div style="flex: 1;">
                                <label style="display: block; font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.4rem; text-transform: uppercase;">Schedule</label>
                                <input type="text" id="course-schedule" placeholder="e.g. Sundays 8:00 AM" value="${window.uiUtils.escapeHtml(c.schedule || '')}" style="width: 100%; padding: 0.75rem; background: var(--bg-surface-elevated); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-size: 0.95rem; box-sizing: border-box;">
                            </div>
                            <div style="flex: 1;">
                                <label style="display: block; font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.4rem; text-transform: uppercase;">Price (LKR)</label>
                                <input type="number" id="course-price" value="${c.price || ''}" style="width: 100%; padding: 0.75rem; background: var(--bg-surface-elevated); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-size: 0.95rem; box-sizing: border-box;">
                            </div>
                        </div>

                        <div>
                            <label style="display: block; font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.4rem; text-transform: uppercase;">Zoom Meeting URL</label>
                            <input type="text" id="course-zoom" placeholder="https://zoom.us/j/..." value="${window.uiUtils.escapeHtml(c.zoomLink || c.link || '')}" style="width: 100%; padding: 0.75rem; background: var(--bg-surface-elevated); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-size: 0.95rem; box-sizing: border-box;">
                        </div>

                        <div style="display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 1rem;">
                            <button id="course-cancel" style="padding: 0.75rem 1.25rem; background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 8px; cursor: pointer; font-weight: 600;">Cancel</button>
                            <button id="course-save" style="padding: 0.75rem 1.5rem; background: linear-gradient(135deg, var(--color-primary), var(--color-purple)); color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 700;">💾 Save Course</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.getElementById('course-modal-container').innerHTML = modalHtml;

        document.getElementById('course-cancel').addEventListener('click', () => {
            document.getElementById('course-modal-container').innerHTML = '';
        });

        document.getElementById('course-save').addEventListener('click', () => {
            const title = document.getElementById('course-title').value.trim();
            const category = document.getElementById('course-category').value;
            const description = document.getElementById('course-desc').value.trim();
            const schedule = document.getElementById('course-schedule').value.trim();
            const price = document.getElementById('course-price').value.trim();
            const status = document.getElementById('course-status').value;
            const zoomLink = document.getElementById('course-zoom').value.trim();

            if (!title || !price) {
                window.uiUtils.showToast('Course Title and Price are required.', 'error');
                return;
            }

            let courses = window.db.getData('courses') || [];
            
            const courseData = {
                id: isEdit ? c.id : window.uiUtils.generateId(),
                title,
                category,
                description,
                schedule: schedule || 'Scheduled',
                price: Number(price),
                status,
                active: status === 'live',
                zoomActive: status === 'live',
                zoomLink,
                link: zoomLink,
                enrolledCount: isEdit ? (c.enrolledCount || 15) : 0,
                tags: isEdit ? (c.tags || ['ICT']) : [category]
            };

            if (isEdit) {
                const idx = courses.findIndex(x => x.id === c.id);
                if (idx > -1) courses[idx] = courseData;
            } else {
                courses.push(courseData);
            }

            window.db.setData('courses', courses);
            window.audioEngine?.play('success');
            window.uiUtils.showToast('Course saved successfully!', 'success');
            document.getElementById('course-modal-container').innerHTML = '';
            this.render();
        });
    },

    // ─── MONTHLY MODULES MANAGEMENT ──────────────────────────────────────────
    renderModulesSection() {
        const courses = window.db.getData('courses') || [];
        const modules = window.db.getData('courseModules') || [];

        const moduleRows = modules.map(m => {
            const course = courses.find(c => c.id === m.courseId);
            const recordings = (window.db.getData('recordings') || []).filter(r => r.courseId === m.courseId && r.month === m.month);
            const materials = (window.db.getData('materials') || []).filter(mat => mat.courseId === m.courseId && mat.month === m.month);
            return `
            <tr>
                <td style="padding:0.75rem 1rem;border-bottom:1px solid var(--border-color);font-size:0.85rem;font-weight:700;color:var(--text-primary);">${window.uiUtils.escapeHtml(m.title)}</td>
                <td style="padding:0.75rem 1rem;border-bottom:1px solid var(--border-color);font-size:0.8rem;color:var(--text-muted);">${course ? window.uiUtils.escapeHtml(course.title.split(' — ')[0]) : m.courseId}</td>
                <td style="padding:0.75rem 1rem;border-bottom:1px solid var(--border-color);font-size:0.8rem;color:var(--color-secondary);">${window.uiUtils.escapeHtml(m.month)}</td>
                <td style="padding:0.75rem 1rem;border-bottom:1px solid var(--border-color);font-size:0.8rem;font-weight:700;color:var(--color-danger);">LKR ${(m.price||0).toLocaleString()}</td>
                <td style="padding:0.75rem 1rem;border-bottom:1px solid var(--border-color);font-size:0.8rem;color:var(--text-muted);text-align:center;">${recordings.length} 🎬 / ${materials.length} 📄</td>
                <td style="padding:0.75rem 1rem;border-bottom:1px solid var(--border-color);">
                    <button class="btn-del-module" data-id="${m.id}" style="padding:0.3rem 0.75rem;background:rgba(239,68,68,0.15);color:var(--color-danger);border:1px solid var(--color-danger);border-radius:6px;cursor:pointer;font-size:0.78rem;font-weight:700;">🗑️ Delete</button>
                </td>
            </tr>`;
        }).join('') || `<tr><td colspan="6" style="padding:2rem;text-align:center;color:var(--text-muted);">No monthly modules yet.</td></tr>`;

        const courseOptions = courses.map(c => `<option value="${c.id}">${window.uiUtils.escapeHtml(c.title.split(' — ')[0])}</option>`).join('');

        return `
        <div style="padding:0 2rem 2rem;">
            <div style="background:var(--bg-surface);border-radius:16px;border:1px solid var(--border-color);overflow:hidden;margin-bottom:2rem;">
                <div style="padding:1.5rem 1.75rem;border-bottom:1px solid var(--border-color);display:flex;align-items:center;justify-content:space-between;background:linear-gradient(135deg,var(--bg-surface-elevated),var(--bg-surface));">
                    <div>
                        <h3 style="margin:0 0 0.2rem;font-size:1.1rem;font-weight:800;color:var(--text-primary);">📅 Monthly Module Manager</h3>
                        <p style="margin:0;font-size:0.8rem;color:var(--text-muted);">Define monthly access modules. Students pay per module to unlock content.</p>
                    </div>
                    <button id="btn-add-module" style="padding:0.6rem 1.25rem;background:linear-gradient(135deg,#4f46e5,#7c3aed);color:#fff;border:none;border-radius:8px;cursor:pointer;font-weight:700;font-size:0.875rem;">+ Add Module</button>
                </div>
                <div style="overflow-x:auto;">
                    <table style="width:100%;border-collapse:collapse;">
                        <thead>
                            <tr style="background:var(--bg-surface-elevated);">
                                <th style="padding:0.75rem 1rem;text-align:left;font-size:0.75rem;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.05em;">Module Title</th>
                                <th style="padding:0.75rem 1rem;text-align:left;font-size:0.75rem;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.05em;">Course</th>
                                <th style="padding:0.75rem 1rem;text-align:left;font-size:0.75rem;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.05em;">Month</th>
                                <th style="padding:0.75rem 1rem;text-align:left;font-size:0.75rem;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.05em;">Price</th>
                                <th style="padding:0.75rem 1rem;text-align:center;font-size:0.75rem;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.05em;">Content</th>
                                <th style="padding:0.75rem 1rem;text-align:left;font-size:0.75rem;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.05em;">Actions</th>
                            </tr>
                        </thead>
                        <tbody>${moduleRows}</tbody>
                    </table>
                </div>
            </div>

            <!-- Add Module Form -->
            <div id="add-module-form" style="display:none;background:var(--bg-surface);border:2px solid #4f46e5;border-radius:16px;padding:1.75rem;margin-bottom:2rem;">
                <h4 style="margin:0 0 1.25rem;font-size:1rem;font-weight:800;color:var(--text-primary);">➕ Add New Monthly Module</h4>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;margin-bottom:1rem;">
                    <div>
                        <label style="display:block;font-size:0.78rem;font-weight:600;color:var(--text-muted);margin-bottom:0.35rem;text-transform:uppercase;">Course</label>
                        <select id="mod-course" style="width:100%;padding:0.7rem;background:var(--bg-surface-elevated);border:1px solid var(--border-color);border-radius:8px;color:var(--text-primary);font-size:0.875rem;box-sizing:border-box;">${courseOptions}</select>
                    </div>
                    <div>
                        <label style="display:block;font-size:0.78rem;font-weight:600;color:var(--text-muted);margin-bottom:0.35rem;text-transform:uppercase;">Month (e.g. August 2026)</label>
                        <input id="mod-month" type="text" placeholder="August 2026" style="width:100%;padding:0.7rem;background:var(--bg-surface-elevated);border:1px solid var(--border-color);border-radius:8px;color:var(--text-primary);font-size:0.875rem;box-sizing:border-box;">
                    </div>
                    <div>
                        <label style="display:block;font-size:0.78rem;font-weight:600;color:var(--text-muted);margin-bottom:0.35rem;text-transform:uppercase;">Module Title</label>
                        <input id="mod-title" type="text" placeholder="August 2026 — Python Module" style="width:100%;padding:0.7rem;background:var(--bg-surface-elevated);border:1px solid var(--border-color);border-radius:8px;color:var(--text-primary);font-size:0.875rem;box-sizing:border-box;">
                    </div>
                    <div>
                        <label style="display:block;font-size:0.78rem;font-weight:600;color:var(--text-muted);margin-bottom:0.35rem;text-transform:uppercase;">Price (LKR)</label>
                        <input id="mod-price" type="number" placeholder="3000" style="width:100%;padding:0.7rem;background:var(--bg-surface-elevated);border:1px solid var(--border-color);border-radius:8px;color:var(--text-primary);font-size:0.875rem;box-sizing:border-box;">
                    </div>
                </div>
                <div style="margin-bottom:1rem;">
                    <label style="display:block;font-size:0.78rem;font-weight:600;color:var(--text-muted);margin-bottom:0.35rem;text-transform:uppercase;">Description</label>
                    <textarea id="mod-desc" rows="2" placeholder="Describe what students will learn this month..." style="width:100%;padding:0.7rem;background:var(--bg-surface-elevated);border:1px solid var(--border-color);border-radius:8px;color:var(--text-primary);font-size:0.875rem;box-sizing:border-box;resize:none;"></textarea>
                </div>
                <div style="margin-bottom:1.25rem;">
                    <label style="display:block;font-size:0.78rem;font-weight:600;color:var(--text-muted);margin-bottom:0.35rem;text-transform:uppercase;">Cover Image URL (optional)</label>
                    <input id="mod-cover" type="text" placeholder="https://images.unsplash.com/..." style="width:100%;padding:0.7rem;background:var(--bg-surface-elevated);border:1px solid var(--border-color);border-radius:8px;color:var(--text-primary);font-size:0.875rem;box-sizing:border-box;">
                </div>
                <div style="display:flex;gap:0.75rem;">
                    <button id="btn-save-module" style="padding:0.65rem 1.5rem;background:linear-gradient(135deg,#4f46e5,#7c3aed);color:#fff;border:none;border-radius:8px;cursor:pointer;font-weight:700;">💾 Save Module</button>
                    <button id="btn-cancel-module" style="padding:0.65rem 1.25rem;background:var(--bg-surface-elevated);color:var(--text-muted);border:1px solid var(--border-color);border-radius:8px;cursor:pointer;font-weight:600;">Cancel</button>
                </div>
            </div>

            <!-- Upload Recording -->
            <div style="background:var(--bg-surface);border-radius:16px;border:1px solid var(--border-color);overflow:hidden;margin-bottom:2rem;">
                <div style="padding:1.5rem 1.75rem;border-bottom:1px solid var(--border-color);background:linear-gradient(135deg,var(--bg-surface-elevated),var(--bg-surface));">
                    <h3 style="margin:0 0 0.2rem;font-size:1.1rem;font-weight:800;color:var(--text-primary);">🎬 Upload Recording</h3>
                    <p style="margin:0;font-size:0.8rem;color:var(--text-muted);">Add video recordings linked to a specific course month module.</p>
                </div>
                <div style="padding:1.75rem;">
                    <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;margin-bottom:1rem;">
                        <div>
                            <label style="display:block;font-size:0.78rem;font-weight:600;color:var(--text-muted);margin-bottom:0.35rem;text-transform:uppercase;">Course</label>
                            <select id="rec-course" style="width:100%;padding:0.7rem;background:var(--bg-surface-elevated);border:1px solid var(--border-color);border-radius:8px;color:var(--text-primary);font-size:0.875rem;box-sizing:border-box;" onchange="window.AdminTabCourses.updateMonthDropdown(this.value, 'rec-month')">${courseOptions}</select>
                        </div>
                        <div>
                            <label style="display:block;font-size:0.78rem;font-weight:600;color:var(--text-muted);margin-bottom:0.35rem;text-transform:uppercase;">Month Module</label>
                            <select id="rec-month" style="width:100%;padding:0.7rem;background:var(--bg-surface-elevated);border:1px solid var(--border-color);border-radius:8px;color:var(--text-primary);font-size:0.875rem;box-sizing:border-box;"></select>
                        </div>
                        <div style="grid-column:1/-1;">
                            <label style="display:block;font-size:0.78rem;font-weight:600;color:var(--text-muted);margin-bottom:0.35rem;text-transform:uppercase;">Recording Title</label>
                            <input id="rec-title" type="text" placeholder="Python Lesson 03: Functions & Modules" style="width:100%;padding:0.7rem;background:var(--bg-surface-elevated);border:1px solid var(--border-color);border-radius:8px;color:var(--text-primary);font-size:0.875rem;box-sizing:border-box;">
                        </div>
                        <div>
                            <label style="display:block;font-size:0.78rem;font-weight:600;color:var(--text-muted);margin-bottom:0.35rem;text-transform:uppercase;">YouTube Embed URL</label>
                            <input id="rec-url" type="text" placeholder="https://www.youtube.com/embed/xxxx" style="width:100%;padding:0.7rem;background:var(--bg-surface-elevated);border:1px solid var(--border-color);border-radius:8px;color:var(--text-primary);font-size:0.875rem;box-sizing:border-box;">
                        </div>
                        <div>
                            <label style="display:block;font-size:0.78rem;font-weight:600;color:var(--text-muted);margin-bottom:0.35rem;text-transform:uppercase;">Duration (e.g. 45:20)</label>
                            <input id="rec-duration" type="text" placeholder="45:20" style="width:100%;padding:0.7rem;background:var(--bg-surface-elevated);border:1px solid var(--border-color);border-radius:8px;color:var(--text-primary);font-size:0.875rem;box-sizing:border-box;">
                        </div>
                        <div style="grid-column:1/-1;">
                            <label style="display:block;font-size:0.78rem;font-weight:600;color:var(--text-muted);margin-bottom:0.35rem;text-transform:uppercase;">Description</label>
                            <textarea id="rec-desc" rows="2" placeholder="Brief description of this lesson..." style="width:100%;padding:0.7rem;background:var(--bg-surface-elevated);border:1px solid var(--border-color);border-radius:8px;color:var(--text-primary);font-size:0.875rem;box-sizing:border-box;resize:none;"></textarea>
                        </div>
                    </div>
                    <button id="btn-save-recording" style="padding:0.65rem 1.5rem;background:linear-gradient(135deg,#10b981,#059669);color:#fff;border:none;border-radius:8px;cursor:pointer;font-weight:700;">🎬 Upload Recording</button>
                </div>
            </div>
        </div>`;
    },

    updateMonthDropdown(courseId, selectId) {
        const modules = window.db.getData('courseModules') || [];
        const sel = document.getElementById(selectId);
        if (!sel) return;
        const opts = modules.filter(m => m.courseId === courseId).map(m => `<option value="${m.month}">${m.month}</option>`).join('');
        sel.innerHTML = opts || '<option value="">No modules for this course</option>';
    },

    bindModuleEvents() {
        const btnAddMod = this.container.querySelector('#btn-add-module');
        if (btnAddMod) {
            btnAddMod.addEventListener('click', () => {
                const form = document.getElementById('add-module-form');
                if (form) form.style.display = form.style.display === 'none' ? 'block' : 'none';
            });
        }

        const btnCancelMod = this.container.querySelector('#btn-cancel-module');
        if (btnCancelMod) btnCancelMod.addEventListener('click', () => { document.getElementById('add-module-form').style.display = 'none'; });

        const btnSaveMod = this.container.querySelector('#btn-save-module');
        if (btnSaveMod) {
            btnSaveMod.addEventListener('click', () => {
                const courseId = document.getElementById('mod-course').value;
                const month = document.getElementById('mod-month').value.trim();
                const title = document.getElementById('mod-title').value.trim();
                const price = parseInt(document.getElementById('mod-price').value) || 3000;
                const desc = document.getElementById('mod-desc').value.trim();
                const cover = document.getElementById('mod-cover').value.trim();
                if (!month || !title) { window.uiUtils.showToast('Month and Title are required', 'error'); return; }
                const modules = window.db.getData('courseModules') || [];
                if (modules.some(m => m.courseId === courseId && m.month === month)) {
                    window.uiUtils.showToast('A module for this course & month already exists', 'warning'); return;
                }
                modules.push({ id: 'cm' + Date.now(), courseId, month, title, description: desc, price, coverImage: cover || 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=400&q=80', order: modules.length + 1 });
                window.db.setData('courseModules', modules);
                window.uiUtils.showToast('Monthly module added!', 'success');
                window.audioEngine?.play('success');
                this.render();
            });
        }

        this.container.querySelectorAll('.btn-del-module').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.dataset.id;
                if (!confirm('Delete this monthly module? Students will lose access.')) return;
                let modules = window.db.getData('courseModules') || [];
                modules = modules.filter(m => m.id !== id);
                window.db.setData('courseModules', modules);
                window.uiUtils.showToast('Module deleted', 'info');
                this.render();
            });
        });

        // Recording upload
        const btnSaveRec = this.container.querySelector('#btn-save-recording');
        const recCourseEl = this.container.querySelector('#rec-course');
        if (recCourseEl) {
            // populate month dropdown on first render
            this.updateMonthDropdown(recCourseEl.value, 'rec-month');
        }
        if (btnSaveRec) {
            btnSaveRec.addEventListener('click', () => {
                const courseId = document.getElementById('rec-course').value;
                const month = document.getElementById('rec-month').value;
                const title = document.getElementById('rec-title').value.trim();
                const url = document.getElementById('rec-url').value.trim();
                const duration = document.getElementById('rec-duration').value.trim();
                const desc = document.getElementById('rec-desc').value.trim();
                if (!title || !url || !month) { window.uiUtils.showToast('Course, Month, Title and URL are required', 'error'); return; }
                // Extract YouTube ID for thumbnail
                let thumb = '';
                const ytMatch = url.match(/embed\/([a-zA-Z0-9_-]+)/);
                if (ytMatch) thumb = `https://img.youtube.com/vi/${ytMatch[1]}/mqdefault.jpg`;
                const recordings = window.db.getData('recordings') || [];
                recordings.push({ id: 'r' + Date.now(), courseId, month, title, url, thumb, duration: duration || '00:00', description: desc, date: new Date().toISOString().split('T')[0] });
                window.db.setData('recordings', recordings);
                window.uiUtils.showToast('Recording uploaded successfully!', 'success');
                window.audioEngine?.play('success');
                // Clear fields
                ['rec-title','rec-url','rec-duration','rec-desc'].forEach(id => { const el = document.getElementById(id); if(el) el.value = ''; });
            });
        }
    }
};
