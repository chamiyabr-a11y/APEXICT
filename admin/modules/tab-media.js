window.AdminTabMedia = {
    init(container) {
        this.container = container;
        this.currentSubTab = 'videos';
        this.render();
    },

    switchSubTab(tab) {
        this.currentSubTab = tab;
        this.render();
    },

    render() {
        if (!this.container) return;

        this.container.innerHTML = `
            <div style="padding: 2rem; color: var(--text-primary);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
                    <div>
                        <h2 style="font-size: 1.8rem; font-weight: 700; margin: 0 0 0.25rem 0;">Media Library</h2>
                        <p style="color: var(--text-muted); margin: 0; font-size: 0.875rem;">Manage video lessons, course PDFs, study materials, and image assets.</p>
                    </div>
                    <div style="display: flex; gap: 0.5rem; background: var(--bg-surface); padding: 0.25rem; border-radius: 9999px; border: 1px solid var(--border-color);">
                        <button onclick="window.AdminTabMedia.switchSubTab('videos')" style="padding: 0.5rem 1.25rem; border-radius: 9999px; border: none; cursor: pointer; font-weight: 600; font-size: 0.875rem; transition: all 0.2s; background: ${this.currentSubTab === 'videos' ? 'var(--color-primary)' : 'transparent'}; color: ${this.currentSubTab === 'videos' ? 'white' : 'var(--text-muted)'};">🎬 Video Lessons</button>
                        <button onclick="window.AdminTabMedia.switchSubTab('documents')" style="padding: 0.5rem 1.25rem; border-radius: 9999px; border: none; cursor: pointer; font-weight: 600; font-size: 0.875rem; transition: all 0.2s; background: ${this.currentSubTab === 'documents' ? 'var(--color-primary)' : 'transparent'}; color: ${this.currentSubTab === 'documents' ? 'white' : 'var(--text-muted)'};">📄 PDFs & Materials</button>
                        <button onclick="window.AdminTabMedia.switchSubTab('images')" style="padding: 0.5rem 1.25rem; border-radius: 9999px; border: none; cursor: pointer; font-weight: 600; font-size: 0.875rem; transition: all 0.2s; background: ${this.currentSubTab === 'images' ? 'var(--color-primary)' : 'transparent'}; color: ${this.currentSubTab === 'images' ? 'white' : 'var(--text-muted)'};">🖼️ Image Assets</button>
                    </div>
                </div>

                <div id="media-content-area">
                    ${this.renderSubTabContent()}
                </div>
            </div>
        `;
    },

    extractVideoId(url) {
        if (!url) return '';
        const match = url.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)?([\w-]{11})/);
        return match ? match[1] : '';
    },

    renderSubTabContent() {
        if (this.currentSubTab === 'videos') return this.renderVideos();
        if (this.currentSubTab === 'documents') return this.renderDocuments();
        if (this.currentSubTab === 'images') return this.renderImages();
        return '';
    },

    renderVideos() {
        const recordings = window.db ? (window.db.getData('recordings') || []) : [];
        const courses = window.db ? (window.db.getData('courses') || []) : [];
        const allModules = window.db ? (window.db.getData('courseModules') || []) : [];
        const esc = window.uiUtils ? window.uiUtils.escapeHtml : (s => s);

        // Group recordings by teacher -> module
        const byTeacher = {};
        recordings.forEach(vid => {
            const tName = vid.teacherName || (vid.teacherEmail ? vid.teacherEmail.split('@')[0] : 'System Admin');
            if (!byTeacher[tName]) byTeacher[tName] = {};
            const modObj = allModules.find(m => m.id === vid.moduleId);
            const modName = modObj ? (modObj.month || modObj.title) : (vid.month || 'General Recordings');
            if (!byTeacher[tName][modName]) byTeacher[tName][modName] = [];
            byTeacher[tName][modName].push(vid);
        });

        const teacherFoldersHtml = Object.entries(byTeacher).map(([tName, modulesObj]) => {
            const modCount = Object.keys(modulesObj).length;
            const totalRecs = Object.values(modulesObj).reduce((acc, arr) => acc + arr.length, 0);

            const moduleFoldersHtml = Object.entries(modulesObj).map(([modName, recs]) => {
                const recCardsHtml = recs.map(vid => {
                    const courseObj = courses.find(c => c.id === vid.courseId);
                    const courseName = courseObj ? courseObj.title : 'General';
                    const vidId = this.extractVideoId(vid.url || vid.url);
                    const thumbUrl = vid.thumb || (vidId ? `https://img.youtube.com/vi/${vidId}/mqdefault.jpg` : 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=500');
                    const watchUrl = vid.url || (vidId ? `https://www.youtube.com/watch?v=${vidId}` : '#');

                    return `
                        <div style="background: var(--bg-surface-elevated); border-radius: 12px; overflow: hidden; border: 1px solid var(--border-color); box-shadow: var(--shadow-sm); display: flex; flex-direction: column;">
                            <div style="position: relative; height: 140px; background: #000;">
                                <img src="${thumbUrl}" alt="Thumbnail" style="width: 100%; height: 100%; object-fit: cover; display: block;" onerror="this.src='https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=400'">
                                <span style="position: absolute; bottom: 0.5rem; right: 0.5rem; background: rgba(0,0,0,0.8); color: white; padding: 0.15rem 0.4rem; border-radius: 4px; font-size: 0.72rem; font-weight: 700;">
                                    ⏱️ ${vid.duration || '35:00'}
                                </span>
                            </div>
                            <div style="padding: 1rem; flex: 1; display: flex; flex-direction: column; justify-content: space-between;">
                                <div style="margin-bottom: 0.75rem;">
                                    <div style="font-weight: 700; font-size: 0.88rem; margin-bottom: 0.4rem; color: var(--text-primary); line-height: 1.3; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">
                                        ${esc(vid.title)}
                                    </div>
                                    <span style="background: rgba(99,102,241,0.12); color: var(--color-primary); padding: 0.2rem 0.5rem; border-radius: 9999px; font-size: 0.7rem; font-weight: 700; border: 1px solid var(--border-color); display: inline-block;">
                                        📚 ${esc(courseName)}
                                    </span>
                                </div>
                                <div style="display: flex; gap: 0.4rem;">
                                    <button onclick="window.open('${watchUrl}', '_blank')" style="flex: 1; padding: 0.4rem; background: var(--bg-surface); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 0.78rem;"><i class="fas fa-play"></i> Watch</button>
                                    <button onclick="window.AdminTabMedia.deleteVideo('${vid.id}')" style="padding: 0.4rem 0.6rem; background: rgba(239,68,68,0.12); color: var(--color-danger); border: 1px solid var(--color-danger); border-radius: 6px; cursor: pointer; font-weight: 700; font-size: 0.78rem;">🗑️</button>
                                </div>
                            </div>
                        </div>
                    `;
                }).join('');

                return `
                    <div style="margin-top: 1rem; border: 1px solid var(--border-color); border-radius: 12px; overflow: hidden; background: var(--bg-surface);">
                        <div style="padding: 0.75rem 1.25rem; background: rgba(124,111,255,0.08); display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--border-color);">
                            <div style="display: flex; align-items: center; gap: 8px; font-weight: 700; font-size: 0.9rem;">
                                <i class="fas fa-folder-open" style="color: #7C6FFF;"></i>
                                <span>Module: ${esc(modName)}</span>
                            </div>
                            <span style="font-size: 0.78rem; color: var(--text-muted); font-weight: 600;">${recs.length} recording(s)</span>
                        </div>
                        <div style="padding: 1.25rem; display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 1.25rem;">
                            ${recCardsHtml}
                        </div>
                    </div>
                `;
            }).join('');

            return `
                <div style="background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: 16px; overflow: hidden; box-shadow: var(--shadow-md); margin-bottom: 1.5rem;">
                    <!-- Teacher Folder Header -->
                    <div style="padding: 1.25rem 1.5rem; background: linear-gradient(135deg, rgba(99,102,241,0.12), rgba(168,85,247,0.08)); display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--border-color);">
                        <div style="display: flex; align-items: center; gap: 12px;">
                            <div style="width: 42px; height: 42px; border-radius: 10px; background: linear-gradient(135deg, #6366f1, #8b5cf6); color: white; display: flex; align-items: center; justify-content: center; font-size: 1.3rem; font-weight: 800;">
                                <i class="fas fa-folder-closed"></i>
                            </div>
                            <div>
                                <h3 style="margin: 0; font-size: 1.15rem; font-weight: 800; color: var(--text-primary);">👨‍🏫 ${esc(tName)}'s Folder</h3>
                                <div style="font-size: 0.8rem; color: var(--text-muted); margin-top: 2px;">${modCount} module folder(s) · ${totalRecs} total recording(s)</div>
                            </div>
                        </div>
                        <span style="background: rgba(16,185,129,0.15); color: #10b981; border: 1px solid rgba(16,185,129,0.3); border-radius: 99px; padding: 4px 12px; font-size: 0.78rem; font-weight: 700;">Verified Instructor Folder</span>
                    </div>

                    <!-- Teacher Modules -->
                    <div style="padding: 1.25rem;">
                        ${moduleFoldersHtml}
                    </div>
                </div>
            `;
        }).join('');

        return `
            <div style="display: flex; flex-direction: column; gap: 2rem;">
                <!-- Add Video Card -->
                <div style="background: var(--bg-surface); padding: 1.5rem; border-radius: 14px; border: 1px solid var(--border-color); box-shadow: var(--shadow-md);">
                    <h3 style="margin: 0 0 1.25rem 0; font-size: 1.1rem; font-weight: 700;">+ Upload / Link YouTube Video Lesson</h3>
                    <div style="display: grid; grid-template-columns: 2fr 1fr 1fr; gap: 1rem; margin-bottom: 1rem;">
                        <div>
                            <label style="display: block; font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.4rem; text-transform: uppercase;">Video Title</label>
                            <input type="text" id="vid-title" placeholder="e.g. Python Lesson 03: Data Structures" style="width: 100%; padding: 0.75rem; background: var(--bg-surface-elevated); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-size: 0.95rem; box-sizing: border-box;">
                        </div>
                        <div>
                            <label style="display: block; font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.4rem; text-transform: uppercase;">Course</label>
                            <select id="vid-course" style="width: 100%; padding: 0.75rem; background: var(--bg-surface-elevated); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-size: 0.95rem; box-sizing: border-box;">
                                ${courses.map(c => `<option value="${c.id}">${esc(c.title)}</option>`).join('')}
                            </select>
                        </div>
                        <div>
                            <label style="display: block; font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.4rem; text-transform: uppercase;">Duration</label>
                            <input type="text" id="vid-duration" placeholder="e.g. 45:00" value="45:00" style="width: 100%; padding: 0.75rem; background: var(--bg-surface-elevated); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-size: 0.95rem; box-sizing: border-box;">
                        </div>
                    </div>
                    <div style="display: grid; grid-template-columns: 3fr 1fr; gap: 1rem;">
                        <div>
                            <label style="display: block; font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.4rem; text-transform: uppercase;">YouTube Link / Embed URL</label>
                            <input type="text" id="vid-url" placeholder="https://www.youtube.com/watch?v=kqtD5dpn9C8" style="width: 100%; padding: 0.75rem; background: var(--bg-surface-elevated); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-size: 0.95rem; box-sizing: border-box;">
                        </div>
                        <div style="display: flex; align-items: flex-end;">
                            <button onclick="window.AdminTabMedia.addVideo()" style="width: 100%; padding: 0.75rem; background: linear-gradient(135deg, var(--color-primary), var(--color-purple)); color: white; border: none; border-radius: 8px; font-weight: 700; font-size: 0.95rem; cursor: pointer;">💾 Save Video</button>
                        </div>
                    </div>
                </div>

                <!-- Teacher Recording Folders -->
                <div>
                    <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1rem;">
                        <h3 style="margin: 0; font-size: 1.15rem; font-weight: 800;"><i class="fas fa-folder-tree" style="color: #6366f1; margin-right: 8px;"></i> Recordings Directory (Grouped by Teacher & Module)</h3>
                    </div>
                    ${teacherFoldersHtml || '<p style="color: var(--text-muted); text-align: center; padding: 2rem;">No video lessons in library yet.</p>'}
                </div>
            </div>
        `;
    },

    addVideo() {
        const title = document.getElementById('vid-title').value.trim();
        const courseId = document.getElementById('vid-course').value;
        const duration = document.getElementById('vid-duration').value.trim() || '45:00';
        const url = document.getElementById('vid-url').value.trim();

        if (!title || !url) {
            window.uiUtils.showToast('Title and YouTube URL are required.', 'error');
            return;
        }

        const vidId = this.extractVideoId(url);
        const thumb = vidId ? `https://img.youtube.com/vi/${vidId}/mqdefault.jpg` : '';
        const embedUrl = vidId ? `https://www.youtube.com/embed/${vidId}` : url;

        let recordings = window.db.getData('recordings') || [];
        recordings.push({
            id: window.uiUtils.generateId(),
            courseId,
            title,
            duration,
            url: embedUrl,
            thumb,
            date: new Date().toISOString()
        });

        window.db.setData('recordings', recordings);
        window.audioEngine?.play('success');
        window.uiUtils.showToast('Video added to library!', 'success');
        this.render();
    },

    deleteVideo(id) {
        if (!confirm('Are you sure you want to remove this video from library?')) return;
        let recordings = window.db.getData('recordings') || [];
        recordings = recordings.filter(r => r.id !== id);
        window.db.setData('recordings', recordings);
        window.audioEngine?.play('click');
        window.uiUtils.showToast('Video deleted.', 'info');
        this.render();
    },

    renderDocuments() {
        const materials = window.db ? (window.db.getData('materials') || []) : [];
        const courses = window.db ? (window.db.getData('courses') || []) : [];

        let rowsHtml = materials.map(mat => {
            const courseName = courses.find(c => c.id === mat.courseId)?.title || 'General';
            return `
                <tr style="border-bottom: 1px solid var(--border-color);">
                    <td style="padding: 1rem; color: var(--text-primary); font-weight: 600;">📄 ${window.uiUtils.escapeHtml(mat.title || mat.name || 'Document')}</td>
                    <td style="padding: 1rem;">
                        <span style="background: var(--bg-surface-elevated); color: var(--color-primary); padding: 0.25rem 0.6rem; border-radius: 6px; font-size: 0.8rem; font-weight: 700; border: 1px solid var(--border-color);">
                            ${window.uiUtils.escapeHtml(courseName)}
                        </span>
                    </td>
                    <td style="padding: 1rem; color: var(--text-muted); font-size: 0.85rem;">${mat.date || new Date().toLocaleDateString()}</td>
                    <td style="padding: 1rem;">
                        <a href="${mat.url || '#'}" target="_blank" style="color: var(--color-secondary); font-weight: 700; text-decoration: none;">⬇️ Download / View</a>
                    </td>
                    <td style="padding: 1rem;">
                        <button onclick="window.AdminTabMedia.deleteDocument('${mat.id}')" style="padding: 0.4rem 0.8rem; background: rgba(239,68,68,0.15); color: var(--color-danger); border: 1px solid var(--color-danger); border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 0.8rem;">Delete</button>
                    </td>
                </tr>
            `;
        }).join('');

        return `
            <div style="display: flex; flex-direction: column; gap: 2rem;">
                <div style="background: var(--bg-surface); padding: 1.5rem; border-radius: 14px; border: 1px solid var(--border-color); box-shadow: var(--shadow-md);">
                    <h3 style="margin: 0 0 1.25rem 0; font-size: 1.1rem; font-weight: 700;">+ Add PDF / Study Material</h3>
                    <div style="display: grid; grid-template-columns: 2fr 1fr 2fr 1fr; gap: 1rem;">
                        <div>
                            <input type="text" id="doc-title" placeholder="Material Title (e.g. Logic Gates Notes PDF)" style="width: 100%; padding: 0.75rem; background: var(--bg-surface-elevated); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-size: 0.95rem; box-sizing: border-box;">
                        </div>
                        <div>
                            <select id="doc-course" style="width: 100%; padding: 0.75rem; background: var(--bg-surface-elevated); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-size: 0.95rem; box-sizing: border-box;">
                                ${courses.map(c => `<option value="${c.id}">${window.uiUtils.escapeHtml(c.title)}</option>`).join('')}
                            </select>
                        </div>
                        <div>
                            <input type="text" id="doc-url" placeholder="File URL / Google Drive link" style="width: 100%; padding: 0.75rem; background: var(--bg-surface-elevated); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-size: 0.95rem; box-sizing: border-box;">
                        </div>
                        <div>
                            <button onclick="window.AdminTabMedia.addDocument()" style="width: 100%; padding: 0.75rem; background: linear-gradient(135deg, var(--color-secondary), #059669); color: white; border: none; border-radius: 8px; font-weight: 700; font-size: 0.95rem; cursor: pointer;">💾 Save Material</button>
                        </div>
                    </div>
                </div>

                <div style="background: var(--bg-surface); padding: 1.5rem; border-radius: 14px; border: 1px solid var(--border-color); box-shadow: var(--shadow-md);">
                    <div style="overflow-x: auto;">
                        <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 0.9rem;">
                            <thead>
                                <tr style="background: var(--bg-surface-elevated); color: var(--text-muted);">
                                    <th style="padding: 0.875rem 1rem;">Document Title</th>
                                    <th style="padding: 0.875rem 1rem;">Course</th>
                                    <th style="padding: 0.875rem 1rem;">Date</th>
                                    <th style="padding: 0.875rem 1rem;">Resource Link</th>
                                    <th style="padding: 0.875rem 1rem;">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${rowsHtml || '<tr><td colspan="5" style="padding: 2rem; text-align: center; color: var(--text-muted);">No documents added yet.</td></tr>'}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;
    },

    addDocument() {
        const title = document.getElementById('doc-title').value.trim();
        const courseId = document.getElementById('doc-course').value;
        const url = document.getElementById('doc-url').value.trim();

        if (!title || !url) {
            window.uiUtils.showToast('Document Title and Resource URL are required.', 'error');
            return;
        }

        let materials = window.db.getData('materials') || [];
        materials.push({
            id: window.uiUtils.generateId(),
            title,
            courseId,
            url,
            date: new Date().toLocaleDateString()
        });

        window.db.setData('materials', materials);
        window.audioEngine?.play('success');
        window.uiUtils.showToast('Material added successfully!', 'success');
        this.render();
    },

    deleteDocument(id) {
        if (!confirm('Are you sure you want to delete this document?')) return;
        let materials = window.db.getData('materials') || [];
        materials = materials.filter(m => m.id !== id);
        window.db.setData('materials', materials);
        window.audioEngine?.play('click');
        window.uiUtils.showToast('Material deleted.', 'info');
        this.render();
    },

    renderImages() {
        const images = window.db ? (window.db.getData('mediaImages') || []) : [];

        let gridHtml = images.map(img => `
            <div style="background: var(--bg-surface); border-radius: 12px; overflow: hidden; border: 1px solid var(--border-color); box-shadow: var(--shadow-md);">
                <img src="${img.url}" alt="Asset" style="width: 100%; height: 140px; object-fit: cover; display: block; background: var(--bg-surface-elevated);">
                <div style="padding: 1rem; display: flex; justify-content: space-between; align-items: center;">
                    <div style="font-weight: 600; font-size: 0.85rem; color: var(--text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 140px;">${window.uiUtils.escapeHtml(img.title)}</div>
                    <button onclick="window.AdminTabMedia.deleteImage('${img.id}')" style="padding: 0.3rem 0.6rem; background: rgba(239,68,68,0.15); color: var(--color-danger); border: 1px solid var(--color-danger); border-radius: 6px; cursor: pointer; font-size: 0.75rem; font-weight: 700;">Delete</button>
                </div>
            </div>
        `).join('');

        return `
            <div style="display: flex; flex-direction: column; gap: 2rem;">
                <div style="background: var(--bg-surface); padding: 1.5rem; border-radius: 14px; border: 1px solid var(--border-color); box-shadow: var(--shadow-md);">
                    <h3 style="margin: 0 0 1.25rem 0; font-size: 1.1rem; font-weight: 700;">+ Add Image Asset</h3>
                    <div style="display: grid; grid-template-columns: 2fr 3fr 1fr; gap: 1rem;">
                        <input type="text" id="img-title" placeholder="Image Title" style="width: 100%; padding: 0.75rem; background: var(--bg-surface-elevated); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-size: 0.95rem; box-sizing: border-box;">
                        <input type="text" id="img-url" placeholder="Image URL (Unsplash or direct URL)" style="width: 100%; padding: 0.75rem; background: var(--bg-surface-elevated); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-size: 0.95rem; box-sizing: border-box;">
                        <button onclick="window.AdminTabMedia.addImage()" style="width: 100%; padding: 0.75rem; background: linear-gradient(135deg, var(--color-primary), var(--color-purple)); color: white; border: none; border-radius: 8px; font-weight: 700; font-size: 0.95rem; cursor: pointer;">💾 Save Image</button>
                    </div>
                </div>

                <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 1.5rem;">
                    ${gridHtml || '<p style="color: var(--text-muted); grid-column: 1 / -1; text-align: center; padding: 2rem;">No image assets in library.</p>'}
                </div>
            </div>
        `;
    },

    addImage() {
        const title = document.getElementById('img-title').value.trim();
        const url = document.getElementById('img-url').value.trim();

        if (!title || !url) {
            window.uiUtils.showToast('Image Title and Image URL are required.', 'error');
            return;
        }

        let images = window.db.getData('mediaImages') || [];
        images.push({
            id: window.uiUtils.generateId(),
            title,
            url
        });

        window.db.setData('mediaImages', images);
        window.audioEngine?.play('success');
        window.uiUtils.showToast('Image added to library!', 'success');
        this.render();
    },

    deleteImage(id) {
        if (!confirm('Delete this image asset?')) return;
        let images = window.db.getData('mediaImages') || [];
        images = images.filter(i => i.id !== id);
        window.db.setData('mediaImages', images);
        window.audioEngine?.play('click');
        window.uiUtils.showToast('Image deleted.', 'info');
        this.render();
    }
};
