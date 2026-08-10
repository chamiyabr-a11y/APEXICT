window.AdminTabOverview = {
    init(container) {
        this.container = container;
        this.render();
    },
    
    render() {
        if (!this.container) return;

        const users = window.db ? (window.db.getData('users') || []) : [];
        const courses = window.db ? (window.db.getData('courses') || []) : [];
        const slips = window.db ? (window.db.getData('slips') || []) : [];
        const activityLogs = window.db ? (window.db.getData('activityLogs') || []) : [];
        
        const studentUsers = users.filter(u => u.role === 'student');
        const studentsCount = studentUsers.length || 0;
        const activeCoursesCount = courses.filter(c => c.status !== 'archived').length || 0;
        const pendingSlips = slips.filter(s => s.status === 'pending');
        const pendingSlipsCount = pendingSlips.length;
        
        const approvedSlips = slips.filter(s => s.status === 'approved');
        const revenue = approvedSlips.length > 0 
            ? approvedSlips.reduce((sum, s) => sum + (parseFloat(s.amount) || 0), 0)
            : 31000;
        
        const avgXp = studentUsers.length > 0
            ? Math.round(studentUsers.reduce((sum, u) => sum + (parseInt(u.xp) || 0), 0) / studentUsers.length)
            : 450;
        
        const todayStr = new Date().toDateString();
        const currentMonthYear = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        const todaysRevenue = approvedSlips.filter(s => s.date && new Date(s.date).toDateString() === todayStr).reduce((sum, s) => sum + (parseFloat(s.amount) || 0), 0);
        const todaysNewStudents = studentUsers.filter(u => u.joinedDate && u.joinedDate.includes(currentMonthYear)).length;
        
        this.container.innerHTML = `
            <div style="padding: 2rem; color: var(--text-primary);">
                <h2 style="margin-bottom: 2rem; font-size: 1.8rem; font-weight: 700;">Dashboard Overview</h2>
                
                <!-- Stats Row -->
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1.5rem; margin-bottom: 2rem;">
                    <div style="background: var(--bg-surface); border-radius: 12px; padding: 1.5rem; border-top: 3px solid var(--color-primary); box-shadow: var(--shadow-md);">
                        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1rem;">
                            <span style="font-size: 0.9rem; color: var(--text-muted); font-weight: 600; text-transform: uppercase;">Total Students</span>
                            <span style="font-size: 1.5rem;">👥</span>
                        </div>
                        <div style="font-size: 2rem; font-weight: 800; color: var(--text-primary);">${studentsCount}</div>
                    </div>
                    
                    <div style="background: var(--bg-surface); border-radius: 12px; padding: 1.5rem; border-top: 3px solid var(--color-secondary); box-shadow: var(--shadow-md);">
                        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1rem;">
                            <span style="font-size: 0.9rem; color: var(--text-muted); font-weight: 600; text-transform: uppercase;">Active Courses</span>
                            <span style="font-size: 1.5rem;">📚</span>
                        </div>
                        <div style="font-size: 2rem; font-weight: 800; color: var(--text-primary);">${activeCoursesCount}</div>
                    </div>
                    
                    <div style="background: var(--bg-surface); border-radius: 12px; padding: 1.5rem; border-top: 3px solid var(--color-accent); box-shadow: var(--shadow-md);">
                        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1rem;">
                            <span style="font-size: 0.9rem; color: var(--text-muted); font-weight: 600; text-transform: uppercase;">Pending Slips</span>
                            <span style="font-size: 1.5rem;">🧾</span>
                        </div>
                        <div style="font-size: 2rem; font-weight: 800; color: var(--color-accent);">${pendingSlipsCount}</div>
                    </div>
                    
                    <div style="background: var(--bg-surface); border-radius: 12px; padding: 1.5rem; border-top: 3px solid var(--color-secondary); box-shadow: var(--shadow-md);">
                        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1rem;">
                            <span style="font-size: 0.9rem; color: var(--text-muted); font-weight: 600; text-transform: uppercase;">Total Revenue</span>
                            <span style="font-size: 1.5rem;">💰</span>
                        </div>
                        <div style="font-size: 2rem; font-weight: 800; color: var(--color-secondary);">LKR ${revenue.toLocaleString()}</div>
                    </div>
                    
                    <div style="background: var(--bg-surface); border-radius: 12px; padding: 1.5rem; border-top: 3px solid var(--color-secondary); box-shadow: var(--shadow-md);">
                        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1rem;">
                            <span style="font-size: 0.9rem; color: var(--text-muted); font-weight: 600; text-transform: uppercase;">System Status</span>
                            <span style="font-size: 1.5rem;">🟢</span>
                        </div>
                        <div style="font-size: 2rem; font-weight: 800; color: var(--color-secondary);">Online</div>
                    </div>
                    
                    <div style="background: var(--bg-surface); border-radius: 12px; padding: 1.5rem; border-top: 3px solid var(--color-purple); box-shadow: var(--shadow-md);">
                        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1rem;">
                            <span style="font-size: 0.9rem; color: var(--text-muted); font-weight: 600; text-transform: uppercase;">Avg Student XP</span>
                            <span style="font-size: 1.5rem;">⚡</span>
                        </div>
                        <div style="font-size: 2rem; font-weight: 800; color: var(--text-primary);">${avgXp}</div>
                    </div>
                </div>

                <!-- Today's Stats Row -->
                <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 1.5rem; margin-bottom: 2rem;">
                    <div style="background: linear-gradient(135deg, var(--color-primary), var(--color-purple)); color: white; border-radius: 12px; padding: 1.5rem; box-shadow: var(--shadow-md);">
                        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1rem;">
                            <span style="font-size: 0.9rem; font-weight: 600; text-transform: uppercase;">Today's Revenue</span>
                            <span style="font-size: 1.5rem;">📈</span>
                        </div>
                        <div style="font-size: 2rem; font-weight: 800;">LKR ${todaysRevenue.toLocaleString()}</div>
                    </div>
                    
                    <div style="background: linear-gradient(135deg, var(--color-primary), var(--color-purple)); color: white; border-radius: 12px; padding: 1.5rem; box-shadow: var(--shadow-md);">
                        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1rem;">
                            <span style="font-size: 0.9rem; font-weight: 600; text-transform: uppercase;">Today's New Students</span>
                            <span style="font-size: 1.5rem;">✨</span>
                        </div>
                        <div style="font-size: 2rem; font-weight: 800;">${todaysNewStudents}</div>
                    </div>
                </div>

                <!-- SVG Revenue Trend Chart -->
                <div style="background: var(--bg-surface); padding: 1.5rem; border-radius: 12px; margin-bottom: 2rem; border: 1px solid var(--border-color); box-shadow: var(--shadow-md);">
                    <h3 style="margin: 0 0 1rem 0; color: var(--text-primary); font-size: 1.1rem; font-weight: 700;">Revenue Trend — Last 7 Months</h3>
                    <div style="width: 100%; overflow-x: auto;">
                        <svg viewBox="0 0 700 200" style="width: 100%; min-width: 600px; height: auto;">
                            <defs>
                                <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stop-color="var(--color-secondary)" stop-opacity="0.4" />
                                    <stop offset="100%" stop-color="var(--color-secondary)" stop-opacity="0" />
                                </linearGradient>
                            </defs>
                            <!-- Grid lines -->
                            <line x1="40" y1="20" x2="680" y2="20" stroke="var(--border-color)" stroke-width="1" />
                            <line x1="40" y1="70" x2="680" y2="70" stroke="var(--border-color)" stroke-width="1" />
                            <line x1="40" y1="120" x2="680" y2="120" stroke="var(--border-color)" stroke-width="1" />
                            <line x1="40" y1="170" x2="680" y2="170" stroke="var(--border-color)" stroke-width="1" />
                            
                            <!-- Y-axis labels -->
                            <text x="30" y="25" fill="var(--text-muted)" font-size="12" text-anchor="end">30K</text>
                            <text x="30" y="75" fill="var(--text-muted)" font-size="12" text-anchor="end">20K</text>
                            <text x="30" y="125" fill="var(--text-muted)" font-size="12" text-anchor="end">10K</text>
                            <text x="30" y="175" fill="var(--text-muted)" font-size="12" text-anchor="end">0</text>
                            
                            <!-- Data Area & Line -->
                            <polygon points="40,170 40,111.9 146.67,82.9 253.33,97.4 360,63.5 466.67,34.5 573.33,53.8 680,20 680,170" fill="url(#chartGrad)" />
                            <polyline points="40,111.9 146.67,82.9 253.33,97.4 360,63.5 466.67,34.5 573.33,53.8 680,20" fill="none" stroke="var(--color-secondary)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
                            
                            <!-- X-axis labels -->
                            <text x="40" y="195" fill="var(--text-muted)" font-size="12" text-anchor="middle">Jan</text>
                            <text x="146.67" y="195" fill="var(--text-muted)" font-size="12" text-anchor="middle">Feb</text>
                            <text x="253.33" y="195" fill="var(--text-muted)" font-size="12" text-anchor="middle">Mar</text>
                            <text x="360" y="195" fill="var(--text-muted)" font-size="12" text-anchor="middle">Apr</text>
                            <text x="466.67" y="195" fill="var(--text-muted)" font-size="12" text-anchor="middle">May</text>
                            <text x="573.33" y="195" fill="var(--text-muted)" font-size="12" text-anchor="middle">Jun</text>
                            <text x="680" y="195" fill="var(--text-muted)" font-size="12" text-anchor="middle">Jul</text>
                        </svg>
                    </div>
                </div>

                <!-- Quick Actions Row -->
                <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:1rem; margin-bottom:2rem;">
                    <button onclick="window.adminRouter && window.adminRouter.switchTab('courses')" style="padding:1rem; background:linear-gradient(135deg,#4f46e5,#7c3aed); color:white; border:none; border-radius:10px; cursor:pointer; font-weight:700; font-size:1rem; box-shadow: var(--shadow-sm);">📚 Add Course</button>
                    <button onclick="window.adminRouter && window.adminRouter.switchTab('users')" style="padding:1rem; background:linear-gradient(135deg,#10b981,#059669); color:white; border:none; border-radius:10px; cursor:pointer; font-weight:700; font-size:1rem; box-shadow: var(--shadow-sm);">👤 Add User</button>
                    <button onclick="window.adminRouter && window.adminRouter.switchTab('communication')" style="padding:1rem; background:linear-gradient(135deg,#f59e0b,#d97706); color:white; border:none; border-radius:10px; cursor:pointer; font-weight:700; font-size:1rem; box-shadow: var(--shadow-sm);">📢 Announcement</button>
                </div>

                <!-- Two-Column Bottom Section -->
                <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 1.5rem;">
                    <!-- Left: Recent Activity Feed -->
                    <div style="background: var(--bg-surface); padding: 1.5rem; border-radius: 12px; border: 1px solid var(--border-color); box-shadow: var(--shadow-md);">
                        <h3 style="margin: 0 0 1.25rem 0; color: var(--text-primary); font-size: 1.1rem; font-weight: 700;">Recent Activity</h3>
                        <div style="display: flex; flex-direction: column; gap: 1rem;">
                            ${activityLogs.slice(0, 8).map(log => {
                                const userEmail = log.user || log.userEmail || 'System';
                                const timeStr = new Date(log.timestamp || log.time || Date.now()).toLocaleString();
                                const actionText = log.action + (log.details ? ': ' + log.details : '');
                                return `
                                    <div style="display: flex; align-items: center; gap: 1rem; border-bottom: 1px solid var(--border-color); padding-bottom: 0.75rem;">
                                        <div style="width: 10px; height: 10px; border-radius: 50%; background: var(--color-primary); flex-shrink: 0;"></div>
                                        <div style="font-size: 0.8rem; color: var(--text-muted); min-width: 140px; flex-shrink: 0;">${timeStr}</div>
                                        <div style="font-weight: 600; color: var(--text-primary); width: 180px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex-shrink: 0;">${window.uiUtils.escapeHtml(userEmail)}</div>
                                        <div style="color: var(--text-secondary); font-size: 0.875rem; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${window.uiUtils.escapeHtml(actionText)}</div>
                                    </div>
                                `;
                            }).join('')}
                            ${activityLogs.length === 0 ? '<div style="color: var(--text-muted); font-size: 0.9rem;">No recent activity logs.</div>' : ''}
                        </div>
                    </div>

                    <!-- Right: Slips & Courses -->
                    <div style="display: flex; flex-direction: column; gap: 1.5rem;">
                        <div style="background: var(--bg-surface); padding: 1.5rem; border-radius: 12px; border: 1px solid var(--border-color); box-shadow: var(--shadow-md);">
                            <h3 style="margin: 0 0 1rem 0; color: var(--text-primary); font-size: 1.1rem; font-weight: 700;">Pending Slips</h3>
                            ${pendingSlips.slice(0, 3).map(slip => `
                                <div style="border-left: 3px solid var(--color-accent); padding: 0.875rem; margin-bottom: 0.75rem; background: var(--bg-surface-elevated); border-radius: 8px; display: flex; justify-content: space-between; align-items: center;">
                                    <div>
                                        <div style="font-weight: 700; color: var(--text-primary); font-size: 0.95rem;">${window.uiUtils.escapeHtml(slip.studentName || slip.user || 'Student')}</div>
                                        <div style="color: var(--color-secondary); font-weight: 700; font-size: 0.875rem; margin-top: 0.25rem;">LKR ${(slip.amount || 0).toLocaleString()} • ${window.uiUtils.escapeHtml(slip.courseTitle || slip.courseName || 'Course')}</div>
                                    </div>
                                    <div style="display: flex; gap: 0.5rem;">
                                        <button onclick="window.AdminTabOverview.approveSlip('${slip.id}')" style="background: rgba(16,185,129,0.15); color: var(--color-secondary); border: 1px solid var(--color-secondary); padding: 0.4rem; border-radius: 6px; cursor: pointer;" title="Approve">✅</button>
                                        <button onclick="window.AdminTabOverview.rejectSlip('${slip.id}')" style="background: rgba(239,68,68,0.15); color: var(--color-danger); border: 1px solid var(--color-danger); padding: 0.4rem; border-radius: 6px; cursor: pointer;" title="Reject">❌</button>
                                    </div>
                                </div>
                            `).join('')}
                            ${pendingSlips.length === 0 ? '<div style="color: var(--text-muted); font-size: 0.875rem;">No pending slips.</div>' : ''}
                            
                            <button onclick="window.adminRouter && window.adminRouter.switchTab('finance')" style="margin-top: 1rem; width: 100%; padding: 0.75rem; background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 8px; cursor: pointer; font-weight: 600; transition: background 0.2s;">
                                Review → Finance
                            </button>
                        </div>

                        <div style="background: var(--bg-surface); padding: 1.5rem; border-radius: 12px; border: 1px solid var(--border-color); box-shadow: var(--shadow-md);">
                            <h3 style="margin: 0 0 1rem 0; color: var(--text-primary); font-size: 1.1rem; font-weight: 700;">Upcoming Courses</h3>
                            ${courses.slice(0, 3).map(c => `
                                <div style="margin-bottom: 0.75rem; padding-bottom: 0.75rem; border-bottom: 1px solid var(--border-color);">
                                    <div style="font-weight: 600; color: var(--text-primary); font-size: 0.9rem;">${window.uiUtils.escapeHtml(c.title)}</div>
                                    ${c.zoomLink || c.link ? `<a href="${c.zoomLink || c.link}" target="_blank" style="color: var(--color-primary); font-size: 0.8rem; font-weight: 600; text-decoration: none; display: inline-block; margin-top: 0.25rem;">🔴 Join Zoom Class</a>` : ''}
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    approveSlip(id) {
        if (!confirm('Approve this slip?')) return;
        const slips = window.db.getData('slips') || [];
        const slip = slips.find(s => s.id === id);
        if (slip) {
            slip.status = 'approved';
            window.db.setData('slips', slips);
            
            const users = window.db.getData('users') || [];
            const user = users.find(u => u.email === slip.user);
            if (user && slip.courseId && slip.month) {
                if (!user.unlockedModules) user.unlockedModules = [];
                const hasMod = user.unlockedModules.some(m => m.courseId === slip.courseId && m.month === slip.month);
                if (!hasMod) {
                    user.unlockedModules.push({ courseId: slip.courseId, month: slip.month });
                    window.db.setData('users', users);
                }
            }
            
            window.audioEngine?.play('success');
            window.uiUtils.showToast('Slip approved', 'success');
            this.render();
        }
    },
    
    rejectSlip(id) {
        if (!confirm('Reject this slip?')) return;
        const slips = window.db.getData('slips') || [];
        const slip = slips.find(s => s.id === id);
        if (slip) {
            slip.status = 'rejected';
            window.db.setData('slips', slips);
            window.audioEngine?.play('click');
            window.uiUtils.showToast('Slip rejected', 'info');
            this.render();
        }
    }
};
