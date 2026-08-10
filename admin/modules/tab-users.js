window.AdminTabUsers = {
    init(container) {
        this.container = container;
        this.currentSubTab = 'students';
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
                        <h2 style="font-size: 1.8rem; font-weight: 700; margin: 0 0 0.25rem 0;">User Management</h2>
                        <p style="color: var(--text-muted); margin: 0; font-size: 0.875rem;">Manage student profiles, course enrollments, and admin accounts.</p>
                    </div>
                    <div style="display: flex; gap: 0.5rem; background: var(--bg-surface); padding: 0.25rem; border-radius: 9999px; border: 1px solid var(--border-color); flex-wrap: wrap;">
                        <button onclick="window.AdminTabUsers.switchSubTab('students')" style="padding: 0.5rem 1.25rem; border-radius: 9999px; border: none; cursor: pointer; font-weight: 600; font-size: 0.875rem; transition: all 0.2s; background: ${this.currentSubTab === 'students' ? 'var(--color-primary)' : 'transparent'}; color: ${this.currentSubTab === 'students' ? 'white' : 'var(--text-muted)'};">👥 Students</button>
                        <button onclick="window.AdminTabUsers.switchSubTab('enrollments')" style="padding: 0.5rem 1.25rem; border-radius: 9999px; border: none; cursor: pointer; font-weight: 600; font-size: 0.875rem; transition: all 0.2s; background: ${this.currentSubTab === 'enrollments' ? 'var(--color-primary)' : 'transparent'}; color: ${this.currentSubTab === 'enrollments' ? 'white' : 'var(--text-muted)'};">📝 Enrollments</button>
                        <button onclick="window.AdminTabUsers.switchSubTab('coadmins')" style="padding: 0.5rem 1.25rem; border-radius: 9999px; border: none; cursor: pointer; font-weight: 600; font-size: 0.875rem; transition: all 0.2s; background: ${this.currentSubTab === 'coadmins' ? 'var(--color-primary)' : 'transparent'}; color: ${this.currentSubTab === 'coadmins' ? 'white' : 'var(--text-muted)'};">🛡️ Co-Admins</button>
                        <button onclick="window.AdminTabUsers.switchSubTab('admins')" style="padding: 0.5rem 1.25rem; border-radius: 9999px; border: none; cursor: pointer; font-weight: 600; font-size: 0.875rem; transition: all 0.2s; background: ${this.currentSubTab === 'admins' ? 'var(--color-primary)' : 'transparent'}; color: ${this.currentSubTab === 'admins' ? 'white' : 'var(--text-muted)'};">⚡ Main Admins</button>
                    </div>
                </div>

                <div id="users-content-area">
                    ${this.renderSubTabContent()}
                </div>
            </div>
            <div id="users-modal-container"></div>
        `;
    },

    renderSubTabContent() {
        if (this.currentSubTab === 'students') return this.renderStudents();
        if (this.currentSubTab === 'enrollments') return this.renderEnrollments();
        if (this.currentSubTab === 'coadmins') return this.renderCoAdmins();
        if (this.currentSubTab === 'admins') return this.renderAdmins();
        return '';
    },

    renderStudents() {
        const users = window.db ? (window.db.getData('users') || []) : [];
        const students = users.filter(u => u.role === 'student');

        let rowsHtml = students.map(student => {
            const initial = student.name ? student.name.charAt(0).toUpperCase() : '?';
            const enrolledCount = (student.enrolledCourses || student.enrolled || []).length;
            const avatarHtml = student.avatarUrl
                ? `<img src="${student.avatarUrl}" style="width: 36px; height: 36px; border-radius: 50%; object-fit: cover; border: 1px solid var(--border-color);">`
                : `<div style="width: 36px; height: 36px; border-radius: 50%; background: linear-gradient(135deg, var(--color-primary), var(--color-purple)); color: white; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 1rem;">${initial}</div>`;
            
            return `
                <tr style="border-bottom: 1px solid var(--border-color);">
                    <td style="padding: 1rem;"><input type="checkbox" class="student-checkbox" value="${student.email}" onchange="window.AdminTabUsers.toggleBulkXPButton()"></td>
                    <td style="padding: 1rem;">
                        ${avatarHtml}
                    </td>
                    <td style="padding: 1rem; color: var(--text-primary); font-weight: 600;">${window.uiUtils.escapeHtml(student.name || 'N/A')}</td>
                    <td style="padding: 1rem; color: var(--text-muted);">${window.uiUtils.escapeHtml(student.email)}</td>
                    <td style="padding: 1rem; color: var(--text-muted);">${window.uiUtils.escapeHtml(student.phone || '-')}</td>
                    <td style="padding: 1rem; color: var(--text-muted); font-size: 0.82rem;">🎂 ${window.uiUtils.escapeHtml(student.dob || 'N/A')}</td>
                    <td style="padding: 1rem; color: var(--text-muted); font-weight: 600;">${enrolledCount} Courses</td>
                    <td style="padding: 1rem;">
                        <span style="color: var(--color-gold); font-weight: 700;">⚡ ${student.xp || 0} XP</span>
                        <span style="color: var(--text-muted); font-size: 0.8rem; margin-left: 0.25rem;">(Lv.${student.level || 1})</span>
                    </td>
                    <td style="padding: 1rem; color: var(--text-muted); font-size: 0.875rem;">${student.joinedDate || new Date(student.joined || Date.now()).toLocaleDateString()}</td>
                    <td style="padding: 1rem; white-space: nowrap;">
                        <button onclick="window.AdminTabUsers.viewStudent('${student.email || student.id}')" style="padding: 0.4rem 0.8rem; background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 6px; cursor: pointer; margin-right: 0.25rem; font-weight: 600; font-size: 0.8rem;" title="View">👁️</button>
                        <button onclick="window.AdminTabUsers.showEditStudentModal('${student.email || student.id}')" style="padding: 0.4rem 0.8rem; background: var(--bg-surface-elevated); color: var(--color-secondary); border: 1px solid var(--border-color); border-radius: 6px; cursor: pointer; margin-right: 0.25rem; font-weight: 600; font-size: 0.8rem;" title="Edit">✏️</button>
                        <button onclick="window.AdminTabUsers.deleteUser('${student.email || student.id}')" style="padding: 0.4rem 0.8rem; background: rgba(239,68,68,0.15); color: var(--color-danger); border: 1px solid var(--color-danger); border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 0.8rem;" title="Delete">🗑️</button>
                    </td>
                </tr>
            `;
        }).join('');

        return `
            <div style="background: var(--bg-surface); padding: 1.5rem; border-radius: 14px; border: 1px solid var(--border-color); box-shadow: var(--shadow-md);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
                    <div>
                        <input type="text" id="student-search-input" placeholder="🔍 Search by name, email or phone..." style="background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 8px; padding: 0.6rem 1rem; width: 300px; font-size: 0.9rem;" onkeyup="window.AdminTabUsers.filterStudents(this.value)">
                    </div>
                    <div style="display: flex; gap: 0.5rem; align-items: center;">
                        <button id="bulk-xp-btn" onclick="window.AdminTabUsers.showBulkXPModal()" style="display: none; padding: 0.6rem 1.25rem; background: linear-gradient(135deg, var(--color-gold), #d97706); color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 700; font-size: 0.9rem;">☑️ Bulk Award XP</button>
                        <button onclick="window.AdminTabUsers.exportStudentsCSV()" style="padding: 0.6rem 1.25rem; background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 8px; cursor: pointer; font-weight: 700; font-size: 0.9rem;">📥 Export CSV</button>
                        <button onclick="window.AdminTabUsers.showAddStudentModal()" style="padding: 0.6rem 1.25rem; background: linear-gradient(135deg, var(--color-secondary), #059669); color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 700; font-size: 0.9rem;">+ Add Student</button>
                    </div>
                </div>
                <div style="overflow-x: auto;">
                    <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 0.9rem;">
                        <thead>
                            <tr style="background: var(--bg-surface-elevated); color: var(--text-muted);">
                                <th style="padding: 0.875rem 1rem;"><input type="checkbox" onchange="window.AdminTabUsers.toggleAllCheckboxes(this)"></th>
                                <th style="padding: 0.875rem 1rem;">Avatar</th>
                                <th style="padding: 0.875rem 1rem;">Name</th>
                                <th style="padding: 0.875rem 1rem;">Email</th>
                                <th style="padding: 0.875rem 1rem;">Phone</th>
                                <th style="padding: 0.875rem 1rem;">Birthday</th>
                                <th style="padding: 0.875rem 1rem;">Enrolled</th>
                                <th style="padding: 0.875rem 1rem;">XP / Level</th>
                                <th style="padding: 0.875rem 1rem;">Joined</th>
                                <th style="padding: 0.875rem 1rem;">Actions</th>
                            </tr>
                        </thead>
                        <tbody id="students-table-body">
                            ${rowsHtml || '<tr><td colspan="9" style="padding: 2rem; text-align: center; color: var(--text-muted);">No students registered yet.</td></tr>'}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    },

    renderEnrollments() {
        const slips = window.db ? (window.db.getData('slips') || []) : [];

        let rowsHtml = slips.map(slip => {
            let badgeBg = 'rgba(148,163,184,0.15)';
            let badgeColor = 'var(--text-muted)';
            if (slip.status === 'pending') { badgeBg = 'rgba(245,158,11,0.15)'; badgeColor = 'var(--color-accent)'; }
            if (slip.status === 'approved') { badgeBg = 'rgba(16,185,129,0.15)'; badgeColor = 'var(--color-secondary)'; }
            if (slip.status === 'rejected') { badgeBg = 'rgba(239,68,68,0.15)'; badgeColor = 'var(--color-danger)'; }

            return `
                <tr style="border-bottom: 1px solid var(--border-color);">
                    <td style="padding: 1rem; color: var(--text-primary); font-weight: 600;">${window.uiUtils.escapeHtml(slip.studentName || slip.user || 'N/A')}</td>
                    <td style="padding: 1rem; color: var(--text-secondary);">${window.uiUtils.escapeHtml(slip.courseTitle || slip.courseName || 'Course')}</td>
                    <td style="padding: 1rem; color: var(--color-secondary); font-weight: 700;">LKR ${(slip.amount || 0).toLocaleString()}</td>
                    <td style="padding: 1rem; color: var(--text-muted); font-size: 0.85rem;">${slip.month || slip.date || ''}</td>
                    <td style="padding: 1rem;">
                        <span style="background: ${badgeBg}; color: ${badgeColor}; padding: 0.25rem 0.6rem; border-radius: 6px; font-size: 0.75rem; font-weight: 700; text-transform: uppercase;">${slip.status}</span>
                    </td>
                    <td style="padding: 1rem;">
                        <button onclick="window.AdminTabFinance.openSlipInspector('${slip.id}')" style="padding: 0.4rem 0.8rem; background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 6px; cursor: pointer; margin-right: 0.4rem; font-weight: 600; font-size: 0.8rem;" title="View Slip Image">🖼️ View Image</button>
                        ${slip.status === 'pending' ? `
                            <button onclick="window.AdminTabUsers.updateSlipStatus('${slip.id}', 'approved')" style="padding: 0.4rem 0.8rem; background: var(--color-secondary); color: white; border: none; border-radius: 6px; cursor: pointer; margin-right: 0.4rem; font-weight: 600; font-size: 0.8rem;">Approve</button>
                            <button onclick="window.AdminTabUsers.updateSlipStatus('${slip.id}', 'rejected')" style="padding: 0.4rem 0.8rem; background: var(--color-danger); color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 0.8rem;">Reject</button>
                        ` : '<span style="color: var(--text-muted); font-size: 0.8rem;">Completed</span>'}
                    </td>
                </tr>
            `;
        }).join('');

        return `
            <div style="background: var(--bg-surface); padding: 1.5rem; border-radius: 14px; border: 1px solid var(--border-color); box-shadow: var(--shadow-md);">
                <h3 style="margin: 0 0 1.5rem 0; color: var(--text-primary); font-size: 1.1rem; font-weight: 700;">Bank Slips & Course Enrollments</h3>
                <div style="overflow-x: auto;">
                    <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 0.9rem;">
                        <thead>
                            <tr style="background: var(--bg-surface-elevated); color: var(--text-muted);">
                                <th style="padding: 0.875rem 1rem;">Student Name</th>
                                <th style="padding: 0.875rem 1rem;">Course</th>
                                <th style="padding: 0.875rem 1rem;">Amount</th>
                                <th style="padding: 0.875rem 1rem;">Period / Date</th>
                                <th style="padding: 0.875rem 1rem;">Status</th>
                                <th style="padding: 0.875rem 1rem;">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${rowsHtml || '<tr><td colspan="6" style="padding: 2rem; text-align: center; color: var(--text-muted);">No payment slips uploaded yet.</td></tr>'}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    },

    renderAdmins() {
        const users = window.db ? (window.db.getData('users') || []) : [];
        const admins = users.filter(u => u.role === 'admin');
        const session = window.authManager ? window.authManager.getSession() : null;
        const currentEmail = session ? session.email : '';

        let rowsHtml = admins.map(admin => {
            const initial = admin.name ? admin.name.charAt(0).toUpperCase() : 'A';
            const isMe = currentEmail === admin.email;
            return `
                <tr style="border-bottom: 1px solid var(--border-color);">
                    <td style="padding: 1rem;">
                        <div style="width: 36px; height: 36px; border-radius: 50%; background: linear-gradient(135deg, var(--color-purple), var(--color-primary)); color: white; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 1rem;">
                            ${initial}
                        </div>
                    </td>
                    <td style="padding: 1rem; color: var(--text-primary); font-weight: 600;">${window.uiUtils.escapeHtml(admin.name || 'Admin')} ${isMe ? '<span style="color: var(--color-primary); font-size: 0.75rem;">(You)</span>' : ''}</td>
                    <td style="padding: 1rem; color: var(--text-muted);">${window.uiUtils.escapeHtml(admin.email)}</td>
                    <td style="padding: 1rem; color: var(--text-muted); font-size: 0.85rem;">${admin.joinedDate || 'Administrator'}</td>
                    <td style="padding: 1rem;">
                        <button onclick="window.AdminTabUsers.deleteUser('${admin.email}')" ${isMe ? 'disabled' : ''} style="padding: 0.4rem 0.8rem; background: ${isMe ? 'var(--bg-surface-elevated)' : 'rgba(239,68,68,0.15)'}; color: ${isMe ? 'var(--text-muted)' : 'var(--color-danger)'}; border: 1px solid ${isMe ? 'var(--border-color)' : 'var(--color-danger)'}; border-radius: 6px; cursor: ${isMe ? 'not-allowed' : 'pointer'}; font-weight: 600; font-size: 0.8rem;">Delete</button>
                    </td>
                </tr>
            `;
        }).join('');

        return `
            <div style="background: var(--bg-surface); padding: 1.5rem; border-radius: 14px; border: 1px solid var(--border-color); box-shadow: var(--shadow-md);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
                    <h3 style="margin: 0; color: var(--text-primary); font-size: 1.1rem; font-weight: 700;">Console Administrators</h3>
                    <button onclick="window.AdminTabUsers.showAddAdminModal()" style="padding: 0.6rem 1.25rem; background: linear-gradient(135deg, var(--color-purple), #6366f1); color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 700; font-size: 0.9rem;">+ Add Admin</button>
                </div>
                <div style="overflow-x: auto;">
                    <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 0.9rem;">
                        <thead>
                            <tr style="background: var(--bg-surface-elevated); color: var(--text-muted);">
                                <th style="padding: 0.875rem 1rem;">Avatar</th>
                                <th style="padding: 0.875rem 1rem;">Name</th>
                                <th style="padding: 0.875rem 1rem;">Email</th>
                                <th style="padding: 0.875rem 1rem;">Role / Joined</th>
                                <th style="padding: 0.875rem 1rem;">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${rowsHtml || '<tr><td colspan="5" style="padding: 2rem; text-align: center; color: var(--text-muted);">No admin accounts found.</td></tr>'}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    },

    filterStudents(term) {
        const tbody = document.getElementById('students-table-body');
        if (!tbody) return;
        const rows = tbody.querySelectorAll('tr');
        term = term.toLowerCase();
        rows.forEach(row => {
            const text = row.innerText.toLowerCase();
            row.style.display = text.includes(term) ? '' : 'none';
        });
    },

    updateSlipStatus(id, newStatus) {
        if (!confirm(`Are you sure you want to mark payment slip as ${newStatus.toUpperCase()}?`)) return;
        const slips = window.db.getData('slips') || [];
        const slip = slips.find(s => s.id === id);
        if (slip) {
            slip.status = newStatus;
            window.db.setData('slips', slips);
            window.audioEngine?.play('success');
            window.uiUtils.showToast(`Slip marked as ${newStatus}`, 'success');
            window.refreshAdminBadges?.();
            this.render();
        }
    },

    exportStudentsCSV() {
        const users = window.db.getData('users') || [];
        const students = users.filter(u => u.role === 'student');
        
        let csv = 'Name,Email,Phone,Address,XP,Level,Streak,JoinedDate\n';
        students.forEach(s => {
            csv += `"${(s.name || '').replace(/"/g, '""')}","${s.email || ''}","${s.phone || ''}","${(s.address || '').replace(/"/g, '""')}",${s.xp || 0},${s.level || 1},${s.streak || 0},"${s.joinedDate || ''}"\n`;
        });
        
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'students.csv';
        a.click();
        URL.revokeObjectURL(url);
    },

    toggleBulkXPButton() {
        const checkboxes = document.querySelectorAll('.student-checkbox:checked');
        const btn = document.getElementById('bulk-xp-btn');
        if (btn) btn.style.display = checkboxes.length > 0 ? 'inline-block' : 'none';
    },

    toggleAllCheckboxes(master) {
        const checkboxes = document.querySelectorAll('.student-checkbox');
        checkboxes.forEach(cb => cb.checked = master.checked);
        this.toggleBulkXPButton();
    },

    showBulkXPModal() {
        const modalHtml = `
            <div id="bulk-xp-modal-overlay" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.7); z-index: 9999; display: flex; align-items: center; justify-content: center; padding: 1.5rem; box-sizing: border-box;">
                <div style="background: var(--bg-surface); border: 1px solid var(--border-color); padding: 2rem; border-radius: 16px; width: 100%; max-width: 400px; position: relative; color: var(--text-primary); box-shadow: var(--shadow-lg);">
                    <button onclick="document.getElementById('bulk-xp-modal-overlay').remove()" style="position: absolute; top: 1rem; right: 1rem; background: none; border: none; color: var(--text-muted); font-size: 1.5rem; cursor: pointer;">&times;</button>
                    <h3 style="margin: 0 0 1.5rem 0; color: var(--text-primary); font-size: 1.3rem; font-weight: 700;">☑️ Bulk Award XP</h3>
                    <div style="display: flex; flex-direction: column; gap: 1rem;">
                        <div>
                            <label style="display: block; font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.4rem; text-transform: uppercase;">XP Amount to Award</label>
                            <input type="number" id="bulk-xp-amount" value="50" style="width: 100%; background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 8px; padding: 0.75rem; font-size: 0.95rem; box-sizing: border-box;">
                        </div>
                        <button onclick="window.AdminTabUsers.saveBulkXP()" style="margin-top: 0.5rem; width: 100%; padding: 0.75rem; background: linear-gradient(135deg, var(--color-gold), #d97706); color: white; border: none; border-radius: 8px; font-weight: 700; font-size: 1rem; cursor: pointer;">Award XP</button>
                    </div>
                </div>
            </div>
        `;
        document.getElementById('users-modal-container').innerHTML = modalHtml;
    },

    saveBulkXP() {
        const amount = parseInt(document.getElementById('bulk-xp-amount').value) || 0;
        if (amount <= 0) {
            window.uiUtils.showToast('Please enter a valid XP amount', 'error');
            return;
        }

        const checkboxes = document.querySelectorAll('.student-checkbox:checked');
        const emailsToUpdate = Array.from(checkboxes).map(cb => cb.value);

        if (emailsToUpdate.length === 0) return;

        const users = window.db.getData('users') || [];
        let updated = false;

        users.forEach(u => {
            if (emailsToUpdate.includes(u.email)) {
                u.xp = (parseInt(u.xp) || 0) + amount;
                updated = true;
            }
        });

        if (updated) {
            window.db.setData('users', users);
            window.audioEngine?.play('success');
            window.uiUtils.showToast(`Awarded ${amount} XP to ${emailsToUpdate.length} students!`, 'success');
            document.getElementById('bulk-xp-modal-overlay').remove();
            this.render();
        }
    },

    deleteUser(key) {
        if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) return;
        const users = window.db.getData('users') || [];
        const filtered = users.filter(u => u.email !== key && u.id !== key);
        window.db.setData('users', filtered);
        window.audioEngine?.play('click');
        window.uiUtils.showToast('User account deleted.', 'info');
        this.render();
    },

    showEditStudentModal(email) {
        const users = window.db.getData('users') || [];
        const student = users.find(u => u.email === email || u.id === email);
        if (!student) return;

        const modalHtml = `
            <div id="edit-student-modal-overlay" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.7); z-index: 9999; display: flex; align-items: center; justify-content: center; padding: 1.5rem; box-sizing: border-box;">
                <div style="background: var(--bg-surface); border: 1px solid var(--border-color); padding: 2rem; border-radius: 16px; width: 100%; max-width: 480px; position: relative; color: var(--text-primary); box-shadow: var(--shadow-lg);">
                    <button onclick="document.getElementById('edit-student-modal-overlay').remove()" style="position: absolute; top: 1rem; right: 1rem; background: none; border: none; color: var(--text-muted); font-size: 1.5rem; cursor: pointer;">&times;</button>
                    
                    <h3 style="margin: 0 0 1.5rem 0; color: var(--text-primary); font-size: 1.3rem; font-weight: 700;">✏️ Edit Student</h3>
                    <input type="hidden" id="edit-student-original-email" value="${window.uiUtils.escapeHtml(student.email)}">
                    <div style="display: flex; flex-direction: column; gap: 1rem;">
                        <div>
                            <label style="display: block; font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.4rem; text-transform: uppercase;">Full Name</label>
                            <input type="text" id="edit-student-name" value="${window.uiUtils.escapeHtml(student.name || '')}" style="width: 100%; background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 8px; padding: 0.75rem; font-size: 0.95rem; box-sizing: border-box;">
                        </div>
                        <div>
                            <label style="display: block; font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.4rem; text-transform: uppercase;">Phone Number</label>
                            <input type="text" id="edit-student-phone" value="${window.uiUtils.escapeHtml(student.phone || '')}" style="width: 100%; background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 8px; padding: 0.75rem; font-size: 0.95rem; box-sizing: border-box;">
                        </div>
                        <div>
                            <label style="display: block; font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.4rem; text-transform: uppercase;">Residential Address</label>
                            <input type="text" id="edit-student-address" value="${window.uiUtils.escapeHtml(student.address || '')}" placeholder="e.g. No. 45, Kandy Road, Malabe" style="width: 100%; background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 8px; padding: 0.75rem; font-size: 0.95rem; box-sizing: border-box;">
                        </div>
                        <div style="display: flex; gap: 1rem;">
                            <div style="flex: 1;">
                                <label style="display: block; font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.4rem; text-transform: uppercase;">XP</label>
                                <input type="number" id="edit-student-xp" value="${student.xp || 0}" style="width: 100%; background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 8px; padding: 0.75rem; font-size: 0.95rem; box-sizing: border-box;">
                            </div>
                            <div style="flex: 1;">
                                <label style="display: block; font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.4rem; text-transform: uppercase;">Level</label>
                                <input type="number" id="edit-student-level" value="${student.level || 1}" style="width: 100%; background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 8px; padding: 0.75rem; font-size: 0.95rem; box-sizing: border-box;">
                            </div>
                        </div>
                        <button onclick="window.AdminTabUsers.saveEditStudent()" style="margin-top: 0.5rem; width: 100%; padding: 0.75rem; background: linear-gradient(135deg, var(--color-secondary), #059669); color: white; border: none; border-radius: 8px; font-weight: 700; font-size: 1rem; cursor: pointer;">Save Changes</button>
                    </div>
                </div>
            </div>
        `;
        document.getElementById('users-modal-container').innerHTML = modalHtml;
    },

    saveEditStudent() {
        const email = document.getElementById('edit-student-original-email').value;
        const name = document.getElementById('edit-student-name').value.trim();
        const phone = document.getElementById('edit-student-phone').value.trim();
        const address = document.getElementById('edit-student-address') ? document.getElementById('edit-student-address').value.trim() : '';
        const xp = parseInt(document.getElementById('edit-student-xp').value) || 0;
        const level = parseInt(document.getElementById('edit-student-level').value) || 1;

        if (!name) {
            window.uiUtils.showToast('Name is required', 'error');
            return;
        }

        const users = window.db.getData('users') || [];
        const student = users.find(u => u.email === email);
        if (student) {
            student.name = name;
            student.phone = phone;
            student.address = address;
            student.xp = xp;
            student.level = level;
            window.db.setData('users', users);
            window.audioEngine?.play('success');
            window.uiUtils.showToast('Student updated successfully!', 'success');
            document.getElementById('edit-student-modal-overlay').remove();
            this.render();
        }
    },

    viewStudent(key) {
        const users = window.db.getData('users') || [];
        const student = users.find(u => u.email === key || u.id === key);
        if (!student) return;

        const courses = window.db.getData('courses') || [];
        const enrolledIds = student.enrolledCourses || student.enrolled || [];
        const enrolledTitles = enrolledIds.map(cid => courses.find(c => c.id === cid)?.title || cid);

        const allModules = window.db.getData('courseModules') || [];
        const unlockedModules = student.unlockedModules || [];

        const initial = student.name ? student.name.charAt(0).toUpperCase() : 'S';
        const modalHtml = `
            <div id="profile-modal-overlay" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.7); backdrop-filter: blur(4px); z-index: 9999; display: flex; align-items: center; justify-content: center; padding: 1.5rem; box-sizing: border-box;">
                <div style="background: var(--bg-surface); border: 1px solid var(--border-color); padding: 2rem; border-radius: 20px; width: 100%; max-width: 540px; max-height: 90vh; overflow-y: auto; position: relative; color: var(--text-primary); box-shadow: var(--shadow-lg);">
                    <button onclick="document.getElementById('profile-modal-overlay').remove()" style="position: absolute; top: 1rem; right: 1rem; background: none; border: none; color: var(--text-muted); font-size: 1.5rem; cursor: pointer;">&times;</button>
                    
                    <div style="text-align: center; margin-bottom: 1.5rem;">
                        ${student.avatarUrl ? `
                            <img src="${student.avatarUrl}" style="width: 72px; height: 72px; border-radius: 50%; object-fit: cover; border: 3px solid var(--color-primary); margin: 0 auto 1rem auto; box-shadow: var(--shadow-md); display: block;">
                        ` : `
                            <div style="width: 72px; height: 72px; border-radius: 50%; background: linear-gradient(135deg, var(--color-primary), var(--color-purple)); color: white; display: flex; align-items: center; justify-content: center; font-size: 2rem; font-weight: 800; margin: 0 auto 1rem auto; box-shadow: var(--shadow-md);">
                                ${initial}
                            </div>
                        `}
                        <h3 style="margin: 0; color: var(--text-primary); font-size: 1.4rem; font-weight: 700;">${window.uiUtils.escapeHtml(student.name || 'Student')}</h3>
                        <p style="margin: 0.25rem 0 0 0; color: var(--text-muted); font-size: 0.9rem;">${window.uiUtils.escapeHtml(student.email)}</p>
                        <p style="margin: 0.25rem 0 0 0; color: var(--text-secondary); font-size: 0.85rem;">📞 ${window.uiUtils.escapeHtml(student.phone || 'No phone set')}</p>
                        ${student.address ? `<p style="margin: 0.25rem 0 0 0; color: var(--text-secondary); font-size: 0.85rem;">🏠 ${window.uiUtils.escapeHtml(student.address)}</p>` : ''}
                    </div>

                    <div style="background: var(--bg-surface-elevated); padding: 1rem; border-radius: 10px; margin-bottom: 1.25rem; border: 1px solid var(--border-color);">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem; font-size: 0.9rem;">
                            <span style="color: var(--text-primary); font-weight: 700;">⚡ Level ${student.level || 1}</span>
                            <span style="color: var(--color-gold); font-weight: 700;">${student.xp || 0} XP</span>
                        </div>
                        <div style="width: 100%; height: 8px; background: var(--bg-surface); border-radius: 9999px; overflow: hidden;">
                            <div style="width: ${Math.min(100, ((student.xp || 0) % 100))}%; height: 100%; background: linear-gradient(90deg, var(--color-primary), var(--color-secondary)); border-radius: 9999px;"></div>
                        </div>
                    </div>

                    <div style="font-size: 0.875rem; color: var(--text-secondary); margin-bottom: 1.25rem;">
                        🗓️ <strong>Joined:</strong> ${student.joinedDate || new Date(student.joined || Date.now()).toLocaleDateString()}
                    </div>
                    
                    <!-- Manual Module Unlock Controls -->
                    <div style="background: var(--bg-surface-elevated); border-radius: 12px; padding: 1.25rem; border: 1px solid var(--border-color); margin-bottom: 1rem;">
                        <h4 style="margin: 0 0 0.75rem 0; color: var(--text-primary); font-size: 0.95rem; font-weight: 700;">🔓 Module Access Management (Manual Override)</h4>
                        <div style="display: flex; flex-direction: column; gap: 0.6rem; max-height: 200px; overflow-y: auto;">
                            ${allModules.map(mod => {
                                const isUnlocked = unlockedModules.some(u => u.courseId === mod.courseId && u.month === mod.month);
                                const crs = courses.find(c => c.id === mod.courseId);
                                const crsName = crs ? crs.title.split(' — ')[0] : mod.courseId;
                                return `
                                <div style="display: flex; justify-content: space-between; align-items: center; background: var(--bg-surface); padding: 0.6rem 0.85rem; border-radius: 8px; border: 1px solid var(--border-color); font-size: 0.825rem;">
                                    <div>
                                        <div style="font-weight: 700; color: var(--text-primary);">${window.uiUtils.escapeHtml(mod.title)}</div>
                                        <div style="font-size: 0.75rem; color: var(--text-muted);">${crsName} · ${mod.month}</div>
                                    </div>
                                    <button onclick="window.AdminTabUsers.toggleStudentModuleUnlock('${student.email}', '${mod.courseId}', '${mod.month}')" style="padding: 0.35rem 0.75rem; border-radius: 6px; font-weight: 700; font-size: 0.75rem; border: none; cursor: pointer; background: ${isUnlocked ? 'rgba(239,68,68,0.15)' : 'rgba(16,185,129,0.15)'}; color: ${isUnlocked ? 'var(--color-danger)' : 'var(--color-secondary)'}; border: 1px solid ${isUnlocked ? 'var(--color-danger)' : 'var(--color-secondary)'};">
                                        ${isUnlocked ? '🔒 Revoke' : '🔓 Grant Access'}
                                    </button>
                                </div>
                                `;
                            }).join('')}
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.getElementById('users-modal-container').innerHTML = modalHtml;
    },

    toggleStudentModuleUnlock(email, courseId, month) {
        const users = window.db.getData('users') || [];
        const userIdx = users.findIndex(u => u.email === email);
        if (userIdx === -1) return;

        if (!users[userIdx].unlockedModules) users[userIdx].unlockedModules = [];
        const existsIdx = users[userIdx].unlockedModules.findIndex(m => m.courseId === courseId && m.month === month);

        if (existsIdx !== -1) {
            users[userIdx].unlockedModules.splice(existsIdx, 1);
            window.uiUtils.showToast(`Module ${month} locked for ${users[userIdx].name}`, 'info');
        } else {
            users[userIdx].unlockedModules.push({ courseId, month });
            window.uiUtils.showToast(`✅ Module ${month} manually unlocked for ${users[userIdx].name}`, 'success');
            if (window.audioEngine) window.audioEngine.play('success');
        }

        window.db.setData('users', users);
        this.viewStudent(email);
        this.render();
    },

    showAddStudentModal() {
        const modalHtml = `
            <div id="add-student-modal-overlay" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.7); z-index: 9999; display: flex; align-items: center; justify-content: center; padding: 1.5rem; box-sizing: border-box;">
                <div style="background: var(--bg-surface); border: 1px solid var(--border-color); padding: 2rem; border-radius: 16px; width: 100%; max-width: 480px; position: relative; color: var(--text-primary); box-shadow: var(--shadow-lg);">
                    <button onclick="document.getElementById('add-student-modal-overlay').remove()" style="position: absolute; top: 1rem; right: 1rem; background: none; border: none; color: var(--text-muted); font-size: 1.5rem; cursor: pointer;">&times;</button>
                    
                    <h3 style="margin: 0 0 1.5rem 0; color: var(--text-primary); font-size: 1.3rem; font-weight: 700;">+ Add New Student</h3>
                    
                    <div style="display: flex; flex-direction: column; gap: 1rem;">
                        <div>
                            <label style="display: block; font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.4rem; text-transform: uppercase;">Full Name</label>
                            <input type="text" id="add-student-name" style="width: 100%; background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 8px; padding: 0.75rem; font-size: 0.95rem; box-sizing: border-box;">
                        </div>
                        <div>
                            <label style="display: block; font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.4rem; text-transform: uppercase;">Email Address</label>
                            <input type="email" id="add-student-email" style="width: 100%; background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 8px; padding: 0.75rem; font-size: 0.95rem; box-sizing: border-box;">
                        </div>
                        <div>
                            <label style="display: block; font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.4rem; text-transform: uppercase;">Phone Number</label>
                            <input type="text" id="add-student-phone" placeholder="07XXXXXXXX" style="width: 100%; background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 8px; padding: 0.75rem; font-size: 0.95rem; box-sizing: border-box;">
                        </div>
                        <div>
                            <label style="display: block; font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.4rem; text-transform: uppercase;">Password</label>
                            <div class="password-input-wrapper">
                                <input type="password" id="add-student-pwd" style="width: 100%; background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 8px; padding: 0.75rem; font-size: 0.95rem; box-sizing: border-box;">
                                <button type="button" class="password-toggle-btn" data-password-toggle="add-student-pwd" onclick="togglePasswordVisibility('add-student-pwd', this)" title="Show Password" aria-label="Show password">
                                    <i class="fa-solid fa-eye"></i>
                                </button>
                            </div>
                        </div>
                        <div>
                            <label style="display: block; font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.4rem; text-transform: uppercase;">Confirm Password</label>
                            <div class="password-input-wrapper">
                                <input type="password" id="add-student-pwd2" style="width: 100%; background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 8px; padding: 0.75rem; font-size: 0.95rem; box-sizing: border-box;">
                                <button type="button" class="password-toggle-btn" data-password-toggle="add-student-pwd2" onclick="togglePasswordVisibility('add-student-pwd2', this)" title="Show Password" aria-label="Show password">
                                    <i class="fa-solid fa-eye"></i>
                                </button>
                            </div>
                        </div>
                        <button onclick="window.AdminTabUsers.saveNewStudent()" style="margin-top: 0.5rem; width: 100%; padding: 0.75rem; background: linear-gradient(135deg, var(--color-secondary), #059669); color: white; border: none; border-radius: 8px; font-weight: 700; font-size: 1rem; cursor: pointer;">Save Student</button>
                    </div>
                </div>
            </div>
        `;
        document.getElementById('users-modal-container').innerHTML = modalHtml;
    },

    saveNewStudent() {
        const name = document.getElementById('add-student-name').value.trim();
        const email = document.getElementById('add-student-email').value.trim();
        const phone = document.getElementById('add-student-phone').value.trim();
        const pwd = document.getElementById('add-student-pwd').value;
        const pwd2 = document.getElementById('add-student-pwd2').value;

        if (!name || !email || !pwd) {
            window.uiUtils.showToast('Name, Email, and Password are required', 'error');
            return;
        }
        if (pwd !== pwd2) {
            window.uiUtils.showToast('Passwords do not match', 'error');
            return;
        }

        const users = window.db.getData('users') || [];
        if (users.some(u => u.email === email)) {
            window.uiUtils.showToast('Email address already exists!', 'error');
            return;
        }

        users.push({
            id: window.uiUtils.generateId(),
            name,
            email,
            phone,
            pass: pwd,
            password: pwd,
            role: 'student',
            xp: 0,
            level: 1,
            streak: 1,
            enrolledCourses: [],
            joinedDate: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
        });
        window.db.setData('users', users);

        window.audioEngine?.play('success');
        window.uiUtils.showToast('Student registered successfully!', 'success');
        document.getElementById('add-student-modal-overlay').remove();
        this.render();
    },

    showAddAdminModal() {
        const modalHtml = `
            <div id="add-admin-modal-overlay" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.7); z-index: 9999; display: flex; align-items: center; justify-content: center; padding: 1.5rem; box-sizing: border-box;">
                <div style="background: var(--bg-surface); border: 1px solid var(--border-color); padding: 2rem; border-radius: 16px; width: 100%; max-width: 480px; position: relative; color: var(--text-primary); box-shadow: var(--shadow-lg);">
                    <button onclick="document.getElementById('add-admin-modal-overlay').remove()" style="position: absolute; top: 1rem; right: 1rem; background: none; border: none; color: var(--text-muted); font-size: 1.5rem; cursor: pointer;">&times;</button>
                    
                    <h3 style="margin: 0 0 1.5rem 0; color: var(--text-primary); font-size: 1.3rem; font-weight: 700;">+ Add New Administrator</h3>
                    
                    <div style="display: flex; flex-direction: column; gap: 1rem;">
                        <div>
                            <label style="display: block; font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.4rem; text-transform: uppercase;">Full Name</label>
                            <input type="text" id="add-admin-name" style="width: 100%; background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 8px; padding: 0.75rem; font-size: 0.95rem; box-sizing: border-box;">
                        </div>
                        <div>
                            <label style="display: block; font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.4rem; text-transform: uppercase;">Email Address</label>
                            <input type="email" id="add-admin-email" style="width: 100%; background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 8px; padding: 0.75rem; font-size: 0.95rem; box-sizing: border-box;">
                        </div>
                        <div>
                            <label style="display: block; font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.4rem; text-transform: uppercase;">Password</label>
                            <div class="password-input-wrapper">
                                <input type="password" id="add-admin-pwd" style="width: 100%; background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 8px; padding: 0.75rem; font-size: 0.95rem; box-sizing: border-box;">
                                <button type="button" class="password-toggle-btn" data-password-toggle="add-admin-pwd" onclick="togglePasswordVisibility('add-admin-pwd', this)" title="Show Password" aria-label="Show password">
                                    <i class="fa-solid fa-eye"></i>
                                </button>
                            </div>
                        </div>
                        <button onclick="window.AdminTabUsers.saveNewAdmin()" style="margin-top: 0.5rem; width: 100%; padding: 0.75rem; background: linear-gradient(135deg, var(--color-purple), #6366f1); color: white; border: none; border-radius: 8px; font-weight: 700; font-size: 1rem; cursor: pointer;">Save Administrator</button>
                    </div>
                </div>
            </div>
        `;
        document.getElementById('users-modal-container').innerHTML = modalHtml;
    },

    saveNewAdmin() {
        const name = document.getElementById('add-admin-name').value.trim();
        const email = document.getElementById('add-admin-email').value.trim();
        const pwd = document.getElementById('add-admin-pwd').value;

        if (!name || !email || !pwd) {
            window.uiUtils.showToast('All fields are required.', 'error');
            return;
        }

        const users = window.db.getData('users') || [];
        if (users.some(u => u.email === email)) {
            window.uiUtils.showToast('Email address already exists!', 'error');
            return;
        }

        users.push({
            id: window.uiUtils.generateId(),
            name,
            email,
            pass: pwd,
            password: pwd,
            role: 'admin',
            joinedDate: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
        });
        window.db.setData('users', users);

        window.audioEngine?.play('success');
        window.uiUtils.showToast('Administrator added successfully!', 'success');
        document.getElementById('add-admin-modal-overlay').remove();
        this.render();
    },

    renderCoAdmins() {
        const users = window.db ? (window.db.getData('users') || []) : [];
        const coadmins = users.filter(u => u.role === 'co-admin');
        const session = window.authManager ? window.authManager.getSession() : null;
        const isMainAdmin = session && session.role === 'admin';

        const moduleNames = {
            'dashboard': 'Dashboard',
            'users': 'Users',
            'courses': 'Courses',
            'live': 'Live Classes',
            'assessments': 'Assessments',
            'finance': 'Finance',
            'communication': 'Communication',
            'media': 'Media',
            'reports': 'Reports',
            'settings': 'Settings'
        };

        let rowsHtml = coadmins.map(ca => {
            const initial = ca.name ? ca.name.charAt(0).toUpperCase() : 'C';
            const permBadges = (ca.permissions || []).map(p => 
                `<span style="background: rgba(99,102,241,0.15); color: #818cf8; padding: 0.2rem 0.5rem; border-radius: 4px; font-size: 0.75rem; font-weight: 600; display: inline-block; margin: 0.1rem;">${moduleNames[p] || p}</span>`
            ).join(' ');
            const statusBg = ca.status === 'disabled' ? 'rgba(239,68,68,0.15)' : 'rgba(16,185,129,0.15)';
            const statusColor = ca.status === 'disabled' ? 'var(--color-danger)' : 'var(--color-secondary)';
            const statusText = ca.status === 'disabled' ? 'Disabled' : 'Active';

            return `
                <tr style="border-bottom: 1px solid var(--border-color);">
                    <td style="padding: 1rem;">
                        <div style="width: 36px; height: 36px; border-radius: 50%; background: linear-gradient(135deg, #f59e0b, #ec4899); color: white; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 1rem;">
                            ${initial}
                        </div>
                    </td>
                    <td style="padding: 1rem; color: var(--text-primary); font-weight: 600;">${window.uiUtils.escapeHtml(ca.name || 'Co-Admin')}</td>
                    <td style="padding: 1rem; color: var(--text-muted); font-weight: 500;">
                        <i class="fab fa-google" style="color: #ea4335; margin-right: 0.3rem;"></i>${window.uiUtils.escapeHtml(ca.email)}
                    </td>
                    <td style="padding: 1rem; max-width: 250px;">${permBadges || '<span style="color:var(--text-muted); font-size:0.8rem;">No permissions</span>'}</td>
                    <td style="padding: 1rem;">
                        <span style="background: ${statusBg}; color: ${statusColor}; padding: 0.25rem 0.6rem; border-radius: 6px; font-size: 0.75rem; font-weight: 700; text-transform: uppercase;">${statusText}</span>
                    </td>
                    <td style="padding: 1rem; color: var(--text-muted); font-size: 0.85rem;">${ca.joinedDate || 'Co-Admin'}</td>
                    <td style="padding: 1rem;">
                        ${isMainAdmin ? `
                            <button onclick="window.AdminTabUsers.showAddCoAdminModal('${ca.email}')" style="padding: 0.4rem 0.8rem; background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 6px; cursor: pointer; margin-right: 0.4rem; font-weight: 600; font-size: 0.8rem;" title="Edit Permissions">⚙️ Edit</button>
                            <button onclick="window.AdminTabUsers.toggleCoAdminStatus('${ca.email}')" style="padding: 0.4rem 0.8rem; background: rgba(245,158,11,0.15); color: var(--color-accent); border: 1px solid var(--color-accent); border-radius: 6px; cursor: pointer; margin-right: 0.4rem; font-weight: 600; font-size: 0.8rem;">${ca.status === 'disabled' ? '✅ Enable' : '🚫 Disable'}</button>
                            <button onclick="window.AdminTabUsers.deleteCoAdmin('${ca.email}')" style="padding: 0.4rem 0.8rem; background: rgba(239,68,68,0.15); color: var(--color-danger); border: 1px solid var(--color-danger); border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 0.8rem;">🗑️ Delete</button>
                        ` : '<span style="color:var(--text-muted); font-size:0.8rem;">Restricted to Main Admin</span>'}
                    </td>
                </tr>
            `;
        }).join('');

        return `
            <div style="background: var(--bg-surface); padding: 1.5rem; border-radius: 14px; border: 1px solid var(--border-color); box-shadow: var(--shadow-md);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; flex-wrap: wrap; gap: 1rem;">
                    <div>
                        <h3 style="margin: 0 0 0.25rem 0; color: var(--text-primary); font-size: 1.2rem; font-weight: 700;">Registered Co-Administrators (Gmail Accounts)</h3>
                        <p style="margin: 0; color: var(--text-muted); font-size: 0.85rem;">Co-Admins registered by Main Admin have limited access restricted to their assigned modules.</p>
                    </div>
                    ${isMainAdmin ? `
                        <button onclick="window.AdminTabUsers.showAddCoAdminModal()" style="padding: 0.6rem 1.25rem; background: linear-gradient(135deg, #f59e0b, #d97706); color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 700; font-size: 0.9rem; display: inline-flex; align-items: center; gap: 0.5rem; box-shadow: 0 4px 12px rgba(245,158,11,0.3);">
                            <i class="fab fa-google"></i> + Register Co-Admin (Gmail)
                        </button>
                    ` : ''}
                </div>
                <div style="overflow-x: auto;">
                    <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 0.9rem;">
                        <thead>
                            <tr style="background: var(--bg-surface-elevated); color: var(--text-muted);">
                                <th style="padding: 0.875rem 1rem;">Avatar</th>
                                <th style="padding: 0.875rem 1rem;">Name</th>
                                <th style="padding: 0.875rem 1rem;">Gmail Address</th>
                                <th style="padding: 0.875rem 1rem;">Assigned Module Permissions</th>
                                <th style="padding: 0.875rem 1rem;">Status</th>
                                <th style="padding: 0.875rem 1rem;">Joined</th>
                                <th style="padding: 0.875rem 1rem;">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${rowsHtml || '<tr><td colspan="7" style="padding: 2rem; text-align: center; color: var(--text-muted);">No Co-Admins registered yet. Click "+ Register Co-Admin (Gmail)" above to add one.</td></tr>'}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    },

    showAddCoAdminModal(editEmail = null) {
        const users = window.db.getData('users') || [];
        const existing = editEmail ? users.find(u => u.email === editEmail) : null;

        const allModules = [
            { id: 'dashboard', name: 'Dashboard Overview', desc: 'View statistics & activity logs' },
            { id: 'users', name: 'User Management (View Only)', desc: 'View student list & details' },
            { id: 'courses', name: 'Course Manager', desc: 'Create, edit & manage courses' },
            { id: 'live', name: 'Live Classes & Zoom', desc: 'Update Zoom links & Go Live' },
            { id: 'assessments', name: 'Assessments & Quizzes', desc: 'Manage exam questions' },
            { id: 'finance', name: 'Finance & Slip Approvals', desc: 'Approve student payment slips' },
            { id: 'communication', name: 'Broadcasts & Notices', desc: 'Send student notifications' },
            { id: 'media', name: 'Media Library & Materials', desc: 'Publish videos & PDF notes' },
            { id: 'reports', name: 'System Reports', desc: 'View analytics & export data' },
            { id: 'settings', name: 'System Settings', desc: 'View system configuration' }
        ];

        const activePerms = existing ? (existing.permissions || []) : ['dashboard', 'courses', 'live', 'assessments', 'media', 'communication'];

        const checkboxesHtml = allModules.map(m => {
            const checked = activePerms.includes(m.id) ? 'checked' : '';
            return `
                <label style="display: flex; align-items: flex-start; gap: 0.6rem; padding: 0.6rem 0.8rem; background: var(--bg-surface-elevated); border: 1px solid var(--border-color); border-radius: 8px; cursor: pointer;">
                    <input type="checkbox" class="coadmin-perm-cb" value="${m.id}" ${checked} style="margin-top: 0.2rem; cursor: pointer;">
                    <div>
                        <div style="font-weight: 600; font-size: 0.85rem; color: var(--text-primary);">${m.name}</div>
                        <div style="font-size: 0.75rem; color: var(--text-muted);">${m.desc}</div>
                    </div>
                </label>
            `;
        }).join('');

        const modalHtml = `
            <div id="coadmin-modal-overlay" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.75); z-index: 9999; display: flex; align-items: center; justify-content: center; padding: 1.5rem; box-sizing: border-box; backdrop-filter: blur(4px);">
                <div style="background: var(--bg-surface); border: 1px solid var(--border-color); padding: 2rem; border-radius: 16px; width: 100%; max-width: 580px; max-height: 90vh; overflow-y: auto; position: relative; color: var(--text-primary); box-shadow: var(--shadow-lg);">
                    <button onclick="document.getElementById('coadmin-modal-overlay').remove()" style="position: absolute; top: 1rem; right: 1rem; background: none; border: none; color: var(--text-muted); font-size: 1.5rem; cursor: pointer;">&times;</button>
                    
                    <h3 style="margin: 0 0 0.25rem 0; color: var(--text-primary); font-size: 1.3rem; font-weight: 700;">
                        ${existing ? '⚙️ Edit Co-Admin Permissions' : '🛡️ Register Co-Admin (Gmail)'}
                    </h3>
                    <p style="margin: 0 0 1.5rem 0; color: var(--text-muted); font-size: 0.85rem;">
                        ${existing ? 'Update granted permissions for this Co-Admin account.' : 'Add a Gmail address to register a Co-Admin with specific limited module permissions.'}
                    </p>
                    
                    <div style="display: flex; flex-direction: column; gap: 1rem;">
                        <div>
                            <label style="display: block; font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.4rem; text-transform: uppercase;">Co-Admin Name</label>
                            <input type="text" id="coadmin-input-name" value="${existing ? window.uiUtils.escapeHtml(existing.name || '') : ''}" placeholder="e.g. Ruwan Silva" style="width: 100%; background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 8px; padding: 0.75rem; font-size: 0.95rem; box-sizing: border-box;">
                        </div>
                        <div>
                            <label style="display: block; font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.4rem; text-transform: uppercase;">Gmail Address (User Email)</label>
                            <input type="email" id="coadmin-input-email" value="${existing ? window.uiUtils.escapeHtml(existing.email || '') : ''}" ${existing ? 'readonly style="opacity: 0.7;"' : ''} placeholder="coadmin@gmail.com" style="width: 100%; background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 8px; padding: 0.75rem; font-size: 0.95rem; box-sizing: border-box;">
                        </div>
                        <div>
                            <label style="display: block; font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.4rem; text-transform: uppercase;">${existing ? 'New Password (Leave blank to keep unchanged)' : 'Initial Password'}</label>
                            <input type="password" id="coadmin-input-pass" placeholder="${existing ? '••••••••' : 'coadmin123'}" style="width: 100%; background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 8px; padding: 0.75rem; font-size: 0.95rem; box-sizing: border-box;">
                        </div>

                        <div>
                            <label style="display: block; font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.6rem; text-transform: uppercase;">Select Granted Module Permissions (Limited Access)</label>
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.6rem;">
                                ${checkboxesHtml}
                            </div>
                        </div>

                        <button onclick="window.AdminTabUsers.saveCoAdmin('${existing ? existing.email : ''}')" style="margin-top: 0.5rem; width: 100%; padding: 0.8rem; background: linear-gradient(135deg, #f59e0b, #d97706); color: white; border: none; border-radius: 8px; font-weight: 700; font-size: 1rem; cursor: pointer; box-shadow: 0 4px 12px rgba(245,158,11,0.3);">
                            ${existing ? '💾 Update Co-Admin Permissions' : '🛡️ Register Co-Admin'}
                        </button>
                    </div>
                </div>
            </div>
        `;
        document.getElementById('users-modal-container').innerHTML = modalHtml;
    },

    saveCoAdmin(editEmail = '') {
        const name = document.getElementById('coadmin-input-name').value.trim();
        const email = document.getElementById('coadmin-input-email').value.trim();
        const pass = document.getElementById('coadmin-input-pass').value;

        if (!name || !email) {
            window.uiUtils.showToast('Name and Gmail address are required.', 'error');
            return;
        }

        if (!editEmail && !pass) {
            window.uiUtils.showToast('Please provide an initial password.', 'error');
            return;
        }

        const selectedPerms = Array.from(document.querySelectorAll('.coadmin-perm-cb:checked')).map(cb => cb.value);

        const users = window.db.getData('users') || [];

        if (editEmail) {
            const user = users.find(u => u.email === editEmail);
            if (user) {
                user.name = name;
                if (pass) { user.pass = pass; user.password = pass; }
                user.permissions = selectedPerms;
                window.db.setData('users', users);
                window.audioEngine?.play('success');
                window.uiUtils.showToast('Co-Admin permissions updated successfully!', 'success');
            }
        } else {
            if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
                window.uiUtils.showToast('This email is already registered in the system!', 'error');
                return;
            }
            users.push({
                id: window.uiUtils.generateId(),
                name,
                email,
                pass,
                password: pass,
                role: 'co-admin',
                permissions: selectedPerms,
                status: 'active',
                joinedDate: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
            });
            window.db.setData('users', users);
            window.audioEngine?.play('success');
            window.uiUtils.showToast(`Co-Admin ${email} registered successfully!`, 'success');
        }

        document.getElementById('coadmin-modal-overlay')?.remove();
        this.render();
    },

    toggleCoAdminStatus(email) {
        const users = window.db.getData('users') || [];
        const user = users.find(u => u.email === email);
        if (user) {
            user.status = user.status === 'disabled' ? 'active' : 'disabled';
            window.db.setData('users', users);
            window.audioEngine?.play('click');
            window.uiUtils.showToast(`Co-Admin account ${user.status === 'disabled' ? 'disabled' : 'enabled'}.`, 'info');
            this.render();
        }
    },

    deleteCoAdmin(email) {
        if (!confirm(`Are you sure you want to remove Co-Admin account ${email}?`)) return;
        const users = window.db.getData('users') || [];
        const filtered = users.filter(u => u.email !== email);
        window.db.setData('users', filtered);
        window.audioEngine?.play('click');
        window.uiUtils.showToast('Co-Admin account removed.', 'info');
        this.render();
    }
};
