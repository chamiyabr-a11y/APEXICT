window.AdminTabCommunication = {
    init(container) {
        this.container = container;
        this.currentSubTab = 'announcements';
        this.activeTeacherChat = null;
        this.adminChatPoll = null;
        this.render();
        this.bindEvents();
        this.startAdminChatPoll();
    },

    switchSubTab(tab) {
        this.currentSubTab = tab;
        this.render();
    },

    render() {
        const atcMsgs = window.db ? (window.db.getData('adminTeacherChats') || []) : [];
        const unreadTeacher = atcMsgs.filter(m => m.senderId !== 'admin' && !m.read).length;
        this.container.innerHTML = `
            <div style="padding: 2rem; color: var(--text-primary);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; flex-wrap:wrap;gap:1rem;">
                    <h2 style="font-size: 1.8rem; margin: 0;">Communication & Engagement</h2>
                    <div style="display: flex; gap: 0.5rem; flex-wrap:wrap;">
                        <button onclick="window.AdminTabCommunication.switchSubTab('announcements')" style="padding: 0.5rem 1rem; border-radius: 20px; border: 1px solid var(--border-color); cursor: pointer; background: ${this.currentSubTab === 'announcements' ? 'var(--color-primary)' : 'var(--bg-surface)'}; color: ${this.currentSubTab === 'announcements' ? 'white' : 'var(--text-muted)'};">Announcements</button>
                        <button onclick="window.AdminTabCommunication.switchSubTab('forum')" style="padding: 0.5rem 1rem; border-radius: 20px; border: 1px solid var(--border-color); cursor: pointer; background: ${this.currentSubTab === 'forum' ? 'var(--color-primary)' : 'var(--bg-surface)'}; color: ${this.currentSubTab === 'forum' ? 'white' : 'var(--text-muted)'};">Forum</button>
                        <button onclick="window.AdminTabCommunication.switchSubTab('gamification')" style="padding: 0.5rem 1rem; border-radius: 20px; border: 1px solid var(--border-color); cursor: pointer; background: ${this.currentSubTab === 'gamification' ? 'var(--color-primary)' : 'var(--bg-surface)'}; color: ${this.currentSubTab === 'gamification' ? 'white' : 'var(--text-muted)'};">Gamification</button>
                        <button onclick="window.AdminTabCommunication.switchSubTab('teacherchats')" style="padding: 0.5rem 1rem; border-radius: 20px; border: 1px solid var(--border-color); cursor: pointer; position:relative; background: ${this.currentSubTab === 'teacherchats' ? 'linear-gradient(135deg,#f59e0b,#d97706)' : 'var(--bg-surface)'}; color: ${this.currentSubTab === 'teacherchats' ? 'white' : 'var(--text-muted)'};"><i class="fas fa-chalkboard-user" style="margin-right:5px;"></i>Teacher Chats${unreadTeacher > 0 ? `<span style="position:absolute;top:-5px;right:-5px;background:#ef4444;color:#fff;border-radius:99px;padding:1px 6px;font-size:0.65rem;font-weight:700;">${unreadTeacher}</span>` : ''}</button>
                    </div>
                </div>
                <div id="comm-content-area">
                    ${this.renderSubTabContent()}
                </div>
            </div>
        `;
    },

    renderSubTabContent() {
        if (this.currentSubTab === 'announcements') return this.renderAnnouncements();
        if (this.currentSubTab === 'forum') return this.renderForum();
        if (this.currentSubTab === 'gamification') return this.renderGamification();
        if (this.currentSubTab === 'teacherchats') return this.renderTeacherChats();
        return '';
    },

    renderAnnouncements() {
        const announcements = window.db ? (window.db.getData('announcements') || []) : [];
        const courses = window.db ? (window.db.getData('courses') || []) : [];

        let rowsHtml = announcements.map(a => {
            let badgeColor = 'var(--text-muted)';
            if (a.priority === 'Important') badgeColor = 'var(--color-accent)';
            if (a.priority === 'Urgent') badgeColor = 'var(--color-danger)';
            return `
                <tr style="border-bottom: 1px solid var(--border-color);">
                    <td style="padding: 1rem; color: var(--text-primary); font-weight: bold;">${window.uiUtils ? window.uiUtils.escapeHtml(a.title) : a.title}</td>
                    <td style="padding: 1rem; color: var(--text-muted);">${window.uiUtils ? window.uiUtils.escapeHtml(a.audience) : a.audience}</td>
                    <td style="padding: 1rem;">
                        <span style="background: ${badgeColor}; color: white; padding: 0.25rem 0.5rem; border-radius: 4px; font-size: 0.8rem;">${a.priority}</span>
                    </td>
                    <td style="padding: 1rem; color: var(--text-muted);">${new Date(a.date).toLocaleDateString()}</td>
                    <td style="padding: 1rem;">
                        <button onclick="window.AdminTabCommunication.showEditAnnModal('${a.id}')" style="padding: 0.5rem; background: var(--color-primary); color: white; border: none; border-radius: 4px; cursor: pointer; margin-right: 0.5rem;">✏️ Edit</button>
                        <button onclick="window.AdminTabCommunication.deleteAnnouncement('${a.id}')" style="padding: 0.5rem; background: var(--color-danger); color: white; border: none; border-radius: 4px; cursor: pointer;">Delete</button>
                    </td>
                </tr>
            `;
        }).join('');

        return `
            <div style="background: var(--bg-surface); padding: 1.5rem; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.3); margin-bottom: 2rem;">
                <h3 style="margin-top: 0; margin-bottom: 1rem; color: var(--text-secondary);">Compose Announcement</h3>
                <input type="text" id="ann-title" placeholder="Announcement Title" style="width: 100%; background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 6px; padding: 0.75rem; margin-bottom: 1rem; box-sizing: border-box;">
                <textarea id="ann-message" placeholder="Message content..." style="width: 100%; background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 6px; padding: 0.75rem; min-height: 120px; margin-bottom: 1rem; box-sizing: border-box;"></textarea>
                
                <div style="display: flex; gap: 1rem; margin-bottom: 1.5rem;">
                    <select id="ann-audience" onchange="document.getElementById('ann-course-wrap').style.display = this.value === 'Specific Course' ? 'block' : 'none'" style="flex: 1; background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 6px; padding: 0.75rem;">
                        <option value="All Students">All Students</option>
                        <option value="Specific Course">Specific Course</option>
                        <option value="Admins Only">Admins Only</option>
                    </select>
                    <div id="ann-course-wrap" style="flex: 1; display: none;">
                        <select id="ann-course" style="width: 100%; background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 6px; padding: 0.75rem;">
                            ${courses.map(c => `<option value="${c.id}">${window.uiUtils ? window.uiUtils.escapeHtml(c.title) : c.title}</option>`).join('')}
                        </select>
                    </div>
                    <select id="ann-priority" style="flex: 1; background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 6px; padding: 0.75rem;">
                        <option value="Normal">Normal</option>
                        <option value="Important">Important</option>
                        <option value="Urgent">Urgent</option>
                    </select>
                </div>
                
                <button onclick="window.AdminTabCommunication.sendAnnouncement()" style="padding: 0.75rem 2rem; background: linear-gradient(135deg, #4f46e5, var(--color-purple)); color: white; border: none; border-radius: 8px; font-weight: bold; cursor: pointer;">Send Announcement</button>
            </div>

            <div style="background: var(--bg-surface); padding: 1.5rem; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
                <h3 style="margin-top: 0; margin-bottom: 1rem; color: var(--text-secondary);">Sent Announcements</h3>
                <div style="overflow-x: auto;">
                    <table style="width: 100%; border-collapse: collapse; text-align: left;">
                        <thead>
                            <tr style="background: var(--bg-surface-elevated); color: var(--text-muted);">
                                <th style="padding: 1rem;">Title</th>
                                <th style="padding: 1rem;">Audience</th>
                                <th style="padding: 1rem;">Priority</th>
                                <th style="padding: 1rem;">Date</th>
                                <th style="padding: 1rem;">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${rowsHtml || '<tr><td colspan="5" style="padding: 1rem; text-align: center; color: var(--text-muted);">No announcements sent.</td></tr>'}
                        </tbody>
                    </table>
                </div>
            </div>
            <div id="editAnnModalContainer"></div>
        `;
    },

    sendAnnouncement() {
        const title = document.getElementById('ann-title').value.trim();
        const message = document.getElementById('ann-message').value.trim();
        const audience = document.getElementById('ann-audience').value;
        const priority = document.getElementById('ann-priority').value;
        const courseId = audience === 'Specific Course' ? document.getElementById('ann-course').value : null;

        if (!title || !message) {
            if (window.uiUtils) window.uiUtils.showToast('Title and message are required', 'error');
            return;
        }

        const anns = window.db.getData('announcements') || [];
        anns.unshift({
            id: window.uiUtils ? window.uiUtils.generateId() : 'a'+Date.now(),
            title,
            message,
            audience,
            priority,
            courseId,
            date: Date.now()
        });
        window.db.setData('announcements', anns);

        if (window.uiUtils) window.uiUtils.showToast('Announcement sent', 'success');
        this.render();
    },

    deleteAnnouncement(id) {
        if (window.uiUtils && !window.uiUtils.confirm('Delete', 'Are you sure?')) return;
        const anns = window.db.getData('announcements') || [];
        window.db.setData('announcements', anns.filter(a => a.id !== id));
        if (window.uiUtils) window.uiUtils.showToast('Deleted', 'success');
        this.render();
    },

    showEditAnnModal(id) {
        const anns = window.db.getData('announcements') || [];
        const a = anns.find(x => x.id === id);
        if(!a) return;
        const modalHtml = `
            <div id="editAnnModal" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.7); z-index: 9999; display: flex; align-items: center; justify-content: center;">
                <div style="background: var(--bg-surface); padding: 2rem; border-radius: 12px; width: 90%; max-width: 500px;">
                    <h3 style="margin-top: 0; color: var(--text-secondary);">Edit Announcement</h3>
                    <input type="text" id="edit-ann-title" value="${window.uiUtils ? window.uiUtils.escapeHtml(a.title) : a.title}" style="width: 100%; padding: 0.75rem; margin-bottom: 1rem; background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 6px; box-sizing: border-box;">
                    <textarea id="edit-ann-message" style="width: 100%; padding: 0.75rem; min-height: 120px; margin-bottom: 1rem; background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 6px; box-sizing: border-box;">${window.uiUtils ? window.uiUtils.escapeHtml(a.message) : a.message}</textarea>
                    <select id="edit-ann-audience" style="width: 100%; padding: 0.75rem; margin-bottom: 1rem; background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 6px; box-sizing: border-box;">
                        <option value="All Students" ${a.audience === 'All Students' ? 'selected' : ''}>All Students</option>
                        <option value="Specific Course" ${a.audience === 'Specific Course' ? 'selected' : ''}>Specific Course</option>
                        <option value="Admins Only" ${a.audience === 'Admins Only' ? 'selected' : ''}>Admins Only</option>
                    </select>
                    <select id="edit-ann-priority" style="width: 100%; padding: 0.75rem; margin-bottom: 1rem; background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 6px; box-sizing: border-box;">
                        <option value="Normal" ${a.priority === 'Normal' ? 'selected' : ''}>Normal</option>
                        <option value="Important" ${a.priority === 'Important' ? 'selected' : ''}>Important</option>
                        <option value="Urgent" ${a.priority === 'Urgent' ? 'selected' : ''}>Urgent</option>
                    </select>
                    <div style="display: flex; justify-content: flex-end; gap: 1rem;">
                        <button onclick="document.getElementById('editAnnModal').remove()" style="padding: 0.5rem 1rem; background: transparent; color: var(--text-muted); border: 1px solid var(--border-color); border-radius: 6px; cursor: pointer;">Cancel</button>
                        <button onclick="window.AdminTabCommunication.saveEditAnn('${id}')" style="padding: 0.5rem 1rem; background: var(--color-primary); color: white; border: none; border-radius: 6px; cursor: pointer;">Save Changes</button>
                    </div>
                </div>
            </div>
        `;
        let c = document.getElementById('editAnnModalContainer');
        if(!c) {
            c = document.createElement('div');
            c.id = 'editAnnModalContainer';
            document.body.appendChild(c);
        }
        c.innerHTML = modalHtml;
    },

    saveEditAnn(id) {
        const title = document.getElementById('edit-ann-title').value.trim();
        const message = document.getElementById('edit-ann-message').value.trim();
        const audience = document.getElementById('edit-ann-audience').value;
        const priority = document.getElementById('edit-ann-priority').value;
        const anns = window.db.getData('announcements') || [];
        const idx = anns.findIndex(x => x.id === id);
        if(idx > -1) {
            anns[idx].title = title;
            anns[idx].message = message;
            anns[idx].audience = audience;
            anns[idx].priority = priority;
            window.db.setData('announcements', anns);
            if(window.uiUtils) window.uiUtils.showToast('Announcement updated', 'success');
            document.getElementById('editAnnModal')?.remove();
            this.render();
        }
    },

    renderForum() {
        const posts = window.db ? (window.db.getData('forumPosts') || []) : [];
        if (posts.length === 0) {
            return `<div style="background: var(--bg-surface); padding: 2rem; border-radius: 12px; text-align: center; color: var(--text-muted);">No forum posts yet. Students create posts in their portal.</div>`;
        }

        let rowsHtml = posts.map(p => {
            const trunMsg = p.message.length > 80 ? p.message.substring(0, 80) + '...' : p.message;
            return `
                <tr style="border-bottom: 1px solid var(--border-color);">
                    <td style="padding: 1rem; color: var(--text-primary); font-weight: bold;">${p.pinned ? '📌 ' : ''}${window.uiUtils ? window.uiUtils.escapeHtml(p.authorName || 'Unknown') : p.authorName}</td>
                    <td style="padding: 1rem; color: var(--text-muted);">${window.uiUtils ? window.uiUtils.escapeHtml(trunMsg) : trunMsg}</td>
                    <td style="padding: 1rem; color: var(--text-muted);">${new Date(p.date || Date.now()).toLocaleDateString()}</td>
                    <td style="padding: 1rem; color: var(--text-muted);">${(p.replies || []).length} Replies</td>
                    <td style="padding: 1rem;">
                        <span style="background: ${p.status === 'Answered' ? 'var(--color-secondary)' : 'var(--bg-surface-elevated)'}; color: ${p.status === 'Answered' ? 'white' : 'var(--text-muted)'}; padding: 0.25rem 0.5rem; border-radius: 4px; font-size: 0.8rem; border: 1px solid var(--border-color);">${p.status || 'Open'}</span>
                    </td>
                    <td style="padding: 1rem;">
                        ${p.status !== 'Answered' ? `<button onclick="window.AdminTabCommunication.markForumAnswered('${p.id}')" style="padding: 0.5rem; background: var(--color-secondary); color: white; border: none; border-radius: 4px; cursor: pointer; margin-right: 0.5rem;">Mark Answered</button>` : ''}
                        <button onclick="window.AdminTabCommunication.pinForumPost('${p.id}')" style="padding: 0.5rem; background: var(--color-accent); color: white; border: none; border-radius: 4px; cursor: pointer; margin-right: 0.5rem;">📌 ${p.pinned ? 'Unpin' : 'Pin'}</button>
                        <button onclick="window.AdminTabCommunication.deleteForumPost('${p.id}')" style="padding: 0.5rem; background: var(--color-danger); color: white; border: none; border-radius: 4px; cursor: pointer;">Delete</button>
                    </td>
                </tr>
            `;
        }).join('');

        return `
            <div style="background: var(--bg-surface); padding: 1.5rem; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
                <h3 style="margin-top: 0; margin-bottom: 1rem; color: var(--text-secondary);">Forum Moderation</h3>
                <div style="overflow-x: auto;">
                    <table style="width: 100%; border-collapse: collapse; text-align: left;">
                        <thead>
                            <tr style="background: var(--bg-surface-elevated); color: var(--text-muted);">
                                <th style="padding: 1rem;">Author</th>
                                <th style="padding: 1rem;">Post</th>
                                <th style="padding: 1rem;">Date</th>
                                <th style="padding: 1rem;">Replies</th>
                                <th style="padding: 1rem;">Status</th>
                                <th style="padding: 1rem;">Actions</th>
                            </tr>
                        </thead>
                        <tbody>${rowsHtml}</tbody>
                    </table>
                </div>
            </div>
        `;
    },

    markForumAnswered(id) {
        const posts = window.db.getData('forumPosts') || [];
        const p = posts.find(x => x.id === id);
        if (p) {
            p.status = 'Answered';
            window.db.setData('forumPosts', posts);
            this.render();
        }
    },

    pinForumPost(id) {
        const posts = window.db.getData('forumPosts') || [];
        const p = posts.find(x => x.id === id);
        if (p) {
            p.pinned = !p.pinned;
            window.db.setData('forumPosts', posts);
            this.render();
        }
    },

    deleteForumPost(id) {
        if (window.uiUtils && !window.uiUtils.confirm('Delete Post', 'Are you sure?')) return;
        const posts = window.db.getData('forumPosts') || [];
        window.db.setData('forumPosts', posts.filter(x => x.id !== id));
        this.render();
    },

    renderGamification() {
        const xp = (window.db ? window.db.getData('xpSettings') : null) || { quiz: 50, lesson: 10, streak: 20 };
        const badges = (window.db ? window.db.getData('badges') : null) || [
            { id: 'b1', icon: '🌟', name: 'Rising Star', desc: 'Earn 500 XP', active: true },
            { id: 'b2', icon: '🔥', name: '7-Day Streak', desc: 'Login 7 days in a row', active: true },
            { id: 'b3', icon: '🎓', name: 'Scholar', desc: 'Pass 5 quizzes', active: false }
        ];
        const users = window.db ? (window.db.getData('users') || []) : [];
        const topStudents = users.filter(u => u.role === 'student').sort((a,b) => (b.xp || 0) - (a.xp || 0)).slice(0, 5);

        return `
            <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 1.5rem;">
                <div style="display: flex; flex-direction: column; gap: 1.5rem;">
                    <!-- XP Settings -->
                    <div style="background: var(--bg-surface); padding: 1.5rem; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
                        <h3 style="margin-top: 0; margin-bottom: 1.5rem; color: var(--text-secondary);">XP Rewards Settings</h3>
                        <div style="display: flex; gap: 1rem; margin-bottom: 1.5rem;">
                            <div style="flex: 1;">
                                <label style="display: block; color: var(--text-muted); margin-bottom: 0.5rem;">XP per Quiz</label>
                                <input type="number" id="xp-quiz" value="${xp.quiz}" style="width: 100%; background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 6px; padding: 0.75rem;">
                            </div>
                            <div style="flex: 1;">
                                <label style="display: block; color: var(--text-muted); margin-bottom: 0.5rem;">XP per Lesson</label>
                                <input type="number" id="xp-lesson" value="${xp.lesson}" style="width: 100%; background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 6px; padding: 0.75rem;">
                            </div>
                            <div style="flex: 1;">
                                <label style="display: block; color: var(--text-muted); margin-bottom: 0.5rem;">XP per Day Streak</label>
                                <input type="number" id="xp-streak" value="${xp.streak}" style="width: 100%; background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 6px; padding: 0.75rem;">
                            </div>
                        </div>
                        <button onclick="window.AdminTabCommunication.saveXpSettings()" style="padding: 0.75rem 1.5rem; background: var(--color-primary); color: white; border: none; border-radius: 8px; font-weight: bold; cursor: pointer;">Save Settings</button>
                    </div>

                    <!-- Badge Manager -->
                    <div style="background: var(--bg-surface); padding: 1.5rem; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
                        <h3 style="margin-top: 0; margin-bottom: 1.5rem; color: var(--text-secondary);">Badge Manager</h3>
                        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 1rem;">
                            ${badges.map((b, i) => `
                                <div style="background: var(--bg-surface-elevated); padding: 1rem; border-radius: 10px; border: 1px solid ${b.active ? 'var(--color-primary)' : 'var(--border-color)'}; box-shadow: ${b.active ? '0 0 0 2px rgba(79,70,229,0.3)' : 'none'}; text-align: center; position: relative;">
                                    <div style="font-size: 2.5rem; margin-bottom: 0.5rem;">${b.icon}</div>
                                    <div style="font-weight: bold; margin-bottom: 0.5rem; color: var(--text-primary);">${b.name}</div>
                                    <div style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 1rem;">${b.desc}</div>
                                    <label style="position: relative; display: inline-block; width: 40px; height: 20px;">
                                        <input type="checkbox" onchange="window.AdminTabCommunication.toggleBadge(${i}, this.checked)" style="opacity: 0; width: 0; height: 0;" ${b.active ? 'checked' : ''}>
                                        <span style="position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; background-color: var(--bg-surface); transition: .4s; border-radius: 20px; border: 1px solid var(--border-color);">
                                            <span style="position: absolute; content: ''; height: 12px; width: 12px; left: 3px; bottom: 3px; background-color: ${b.active ? 'white' : 'var(--text-muted)'}; transition: .4s; border-radius: 50%; transform: ${b.active ? 'translateX(20px)' : 'none'}; background-color: ${b.active ? 'var(--color-primary)' : 'var(--text-muted)'}"></span>
                                        </span>
                                    </label>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>

                <!-- Leaderboard Preview -->
                <div style="background: var(--bg-surface); padding: 1.5rem; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
                    <h3 style="margin-top: 0; margin-bottom: 1.5rem; color: var(--text-secondary);">Leaderboard Top 5</h3>
                    <div style="display: flex; flex-direction: column; gap: 1rem;">
                        ${topStudents.map((s, i) => `
                            <div style="display: flex; align-items: center; gap: 1rem; padding-bottom: 0.75rem; border-bottom: 1px solid var(--border-color);">
                                <div style="font-size: 1.2rem; font-weight: bold; color: ${i===0 ? 'var(--color-gold)' : 'var(--text-muted)'}; width: 20px;">${i+1}</div>
                                <div style="width: 32px; height: 32px; border-radius: 50%; background: var(--color-primary); color: white; display: flex; align-items: center; justify-content: center; font-weight: bold; flex-shrink: 0;">${s.name ? s.name.charAt(0) : '?'}</div>
                                <div style="flex: 1;">
                                    <div style="font-weight: bold; color: var(--text-primary);">${window.uiUtils ? window.uiUtils.escapeHtml(s.name) : s.name}</div>
                                    <div style="color: var(--text-muted); font-size: 0.85rem;">Level ${s.level || 1}</div>
                                </div>
                                <div style="font-weight: bold; color: var(--color-secondary);">${s.xp || 0} XP</div>
                            </div>
                        `).join('')}
                        ${topStudents.length === 0 ? '<div style="color: var(--text-muted);">No students with XP yet.</div>' : ''}
                    </div>
                </div>
            </div>
        `;
    },

    saveXpSettings() {
        const quiz = parseInt(document.getElementById('xp-quiz').value, 10);
        const lesson = parseInt(document.getElementById('xp-lesson').value, 10);
        const streak = parseInt(document.getElementById('xp-streak').value, 10);
        if (window.db) {
            window.db.setData('xpSettings', { quiz, lesson, streak });
        }
        if (window.uiUtils) window.uiUtils.showToast('XP Settings Saved', 'success');
    },

    toggleBadge(index, val) {
        let badges = (window.db ? window.db.getData('badges') : null) || [
            { id: 'b1', icon: '🌟', name: 'Rising Star', desc: 'Earn 500 XP', active: true },
            { id: 'b2', icon: '🔥', name: '7-Day Streak', desc: 'Login 7 days in a row', active: true },
            { id: 'b3', icon: '🎓', name: 'Scholar', desc: 'Pass 5 quizzes', active: false }
        ];
        badges[index].active = val;
        if (window.db) window.db.setData('badges', badges);
        this.render();
    },

    startAdminChatPoll() {
        if (this.adminChatPoll) clearInterval(this.adminChatPoll);
        this.adminChatPoll = setInterval(() => {
            if (this.currentSubTab === 'teacherchats' && this.activeTeacherChat) {
                this.refreshAdminChatMessages();
            }
        }, 3000);
    },

    renderTeacherChats() {
        const allChats = window.db ? (window.db.getData('adminTeacherChats') || []) : [];
        const teachers = window.db ? (window.db.getData('teachers') || []) : [];
        const users = window.db ? (window.db.getData('users') || []) : [];

        // Group chats by teacher email
        const teacherEmails = [...new Set(allChats.map(m => m.teacherEmail))];
        const teacherList = teacherEmails.map(email => {
            const t = teachers.find(x => x.email === email) || users.find(u => u.email === email) || {};
            const msgs = allChats.filter(m => m.teacherEmail === email).sort((a,b) => new Date(a.timestamp) - new Date(b.timestamp));
            const lastMsg = msgs[msgs.length - 1];
            const unread = msgs.filter(m => m.senderId !== 'admin' && !m.read).length;
            return { email, name: t.name || email.split('@')[0], msgs, lastMsg, unread };
        });

        if (!this.activeTeacherChat && teacherList.length > 0) {
            this.activeTeacherChat = teacherList[0].email;
        }

        const esc = s => window.uiUtils?.escapeHtml(s || '') || (s || '');

        // Get active chat messages
        const activeMsgs = this.activeTeacherChat
            ? (allChats.filter(m => m.teacherEmail === this.activeTeacherChat).sort((a,b) => new Date(a.timestamp) - new Date(b.timestamp)))
            : [];

        // Mark active teacher msgs as read
        if (this.activeTeacherChat) {
            let upd = false;
            allChats.forEach(m => {
                if (m.teacherEmail === this.activeTeacherChat && m.senderId !== 'admin' && !m.read) { m.read = true; upd = true; }
            });
            if (upd) window.db.setData('adminTeacherChats', allChats);
        }

        return `
        <div style="display:grid;grid-template-columns:260px 1fr;height:calc(100vh - 230px);background:var(--bg-surface);border:1px solid var(--border-color);border-radius:14px;overflow:hidden;">
            <!-- Teacher List -->
            <div style="border-right:1px solid var(--border-color);display:flex;flex-direction:column;">
                <div style="padding:1rem;border-bottom:1px solid var(--border-color);font-weight:700;font-size:0.88rem;background:var(--bg-surface-elevated);display:flex;align-items:center;gap:8px;">
                    <i class="fas fa-chalkboard-user" style="color:#f59e0b;"></i> Teacher Conversations
                </div>
                <div style="flex:1;overflow-y:auto;">
                    ${teacherList.length === 0 ? `<div style="padding:2rem;text-align:center;color:var(--text-muted);font-size:0.85rem;">No teacher messages yet.</div>` : teacherList.map(t => `
                        <div onclick="window.AdminTabCommunication.selectTeacherChat('${esc(t.email)}')" style="padding:1rem;border-bottom:1px solid var(--border-color);cursor:pointer;background:${this.activeTeacherChat===t.email?'var(--bg-surface-elevated)':'transparent'};border-left:${this.activeTeacherChat===t.email?'3px solid #f59e0b':'3px solid transparent'};" onmouseenter="this.style.background='var(--bg-surface-elevated)'" onmouseleave="this.style.background='${this.activeTeacherChat===t.email?'var(--bg-surface-elevated)':'transparent'}'">
                            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:3px;">
                                <div style="font-weight:600;font-size:0.88rem;">${esc(t.name)}</div>
                                ${t.unread > 0 ? `<span style="background:#ef4444;color:#fff;border-radius:99px;padding:1px 7px;font-size:0.7rem;font-weight:700;">${t.unread}</span>` : ''}
                            </div>
                            <div style="font-size:0.78rem;color:var(--text-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${t.lastMsg ? esc(t.lastMsg.message) : 'No messages'}</div>
                        </div>
                    `).join('')}
                </div>
            </div>

            <!-- Chat Panel -->
            <div style="display:flex;flex-direction:column;height:100%;">
                ${this.activeTeacherChat ? `
                    <div style="padding:1rem 1.5rem;border-bottom:1px solid var(--border-color);background:linear-gradient(135deg,rgba(245,158,11,0.08),transparent);display:flex;align-items:center;gap:1rem;">
                        <div style="width:40px;height:40px;border-radius:50%;background:linear-gradient(135deg,#f59e0b,#d97706);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:1rem;flex-shrink:0;">${(teacherList.find(t=>t.email===this.activeTeacherChat)?.name||'T')[0].toUpperCase()}</div>
                        <div>
                            <div style="font-weight:700;">${esc(teacherList.find(t=>t.email===this.activeTeacherChat)?.name||this.activeTeacherChat)}</div>
                            <div style="font-size:0.78rem;color:var(--text-muted);">${esc(this.activeTeacherChat)}</div>
                        </div>
                        <span style="margin-left:auto;background:rgba(245,158,11,0.12);color:#f59e0b;border:1px solid rgba(245,158,11,0.3);border-radius:99px;padding:3px 10px;font-size:0.72rem;font-weight:700;">📋 Instructor</span>
                    </div>

                    <div id="admin-teacher-chat-messages" style="flex:1;padding:1.5rem;overflow-y:auto;display:flex;flex-direction:column;gap:0.875rem;">
                        ${activeMsgs.length === 0 ? `<div style="text-align:center;color:var(--text-muted);margin:auto;">No messages yet. Reply to start the conversation.</div>` : activeMsgs.map(m => {
                            const isAdmin = m.senderId === 'admin';
                            return `
                                <div style="display:flex;justify-content:${isAdmin?'flex-end':'flex-start'};">
                                    <div style="max-width:70%;background:${isAdmin?'linear-gradient(135deg,#f59e0b,#d97706)':'var(--bg-surface-elevated)'};color:${isAdmin?'#fff':'var(--text-primary)'};border-radius:12px;padding:10px 14px;font-size:0.9rem;line-height:1.5;">
                                        <div>${esc(m.message)}</div>
                                        <div style="font-size:0.65rem;opacity:0.7;margin-top:4px;text-align:right;">${new Date(m.timestamp).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</div>
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>

                    <div style="padding:1rem;border-top:1px solid var(--border-color);background:var(--bg-surface-elevated);display:flex;gap:0.75rem;">
                        <input type="text" id="admin-teacher-reply-input" placeholder="Reply to teacher..." style="flex:1;background:var(--bg-surface);color:var(--text-primary);border:1px solid var(--border-color);border-radius:8px;padding:0.75rem 1rem;font-size:0.9rem;" onkeydown="if(event.key==='Enter')window.AdminTabCommunication.sendTeacherReply()">
                        <button onclick="window.AdminTabCommunication.sendTeacherReply()" style="padding:0.75rem 1.25rem;background:linear-gradient(135deg,#f59e0b,#d97706);color:#fff;border:none;border-radius:8px;font-weight:700;cursor:pointer;"><i class="fas fa-paper-plane"></i></button>
                    </div>
                ` : `<div style="display:flex;align-items:center;justify-content:center;height:100%;color:var(--text-muted);">Select a teacher from the sidebar.</div>`}
            </div>
        </div>`;
    },

    selectTeacherChat(email) {
        this.activeTeacherChat = email;
        const el = document.getElementById('comm-content-area');
        if (el) el.innerHTML = this.renderTeacherChats();
        setTimeout(() => {
            const msgs = document.getElementById('admin-teacher-chat-messages');
            if (msgs) msgs.scrollTop = msgs.scrollHeight;
        }, 50);
    },

    sendTeacherReply() {
        const input = document.getElementById('admin-teacher-reply-input');
        if (!input || !this.activeTeacherChat) return;
        const text = input.value.trim();
        if (!text) return;

        const allChats = window.db.getData('adminTeacherChats') || [];
        const teacherRec = (window.db.getData('teachers') || []).find(t => t.email === this.activeTeacherChat)
            || (window.db.getData('users') || []).find(u => u.email === this.activeTeacherChat) || {};

        allChats.push({
            id: 'atc-' + Date.now(),
            teacherEmail: this.activeTeacherChat,
            teacherName: teacherRec.name || this.activeTeacherChat,
            senderId: 'admin',
            senderName: 'Admin',
            receiverEmail: this.activeTeacherChat,
            message: text,
            timestamp: new Date().toISOString(),
            read: false
        });
        window.db.setData('adminTeacherChats', allChats);
        input.value = '';
        this.refreshAdminChatMessages();
    },

    refreshAdminChatMessages() {
        const el = document.getElementById('admin-teacher-chat-messages');
        if (!el || !this.activeTeacherChat) return;
        const allChats = window.db ? (window.db.getData('adminTeacherChats') || []) : [];
        const msgs = allChats.filter(m => m.teacherEmail === this.activeTeacherChat)
            .sort((a,b) => new Date(a.timestamp) - new Date(b.timestamp));
        const esc = s => window.uiUtils?.escapeHtml(s || '') || (s || '');
        el.innerHTML = msgs.map(m => {
            const isAdmin = m.senderId === 'admin';
            return `
                <div style="display:flex;justify-content:${isAdmin?'flex-end':'flex-start'};">
                    <div style="max-width:70%;background:${isAdmin?'linear-gradient(135deg,#f59e0b,#d97706)':'var(--bg-surface-elevated)'};color:${isAdmin?'#fff':'var(--text-primary)'};border-radius:12px;padding:10px 14px;font-size:0.9rem;line-height:1.5;">
                        <div>${esc(m.message)}</div>
                        <div style="font-size:0.65rem;opacity:0.7;margin-top:4px;text-align:right;">${new Date(m.timestamp).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</div>
                    </div>
                </div>
            `;
        }).join('');
        el.scrollTop = el.scrollHeight;
    },

    bindEvents() {}
};
