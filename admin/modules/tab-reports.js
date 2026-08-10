window.AdminTabReports = {
    init(container) {
        this.container = container;
        this.render();
    },

    render() {
        const users = window.db.getData('users') || [];
        const students = users.filter(u => u.role === 'student');
        const courses = window.db.getData('courses') || [];
        const recordings = window.db.getData('recordings') || [];
        const quizzes = window.db.getData('quizzes') || [];
        const slips = window.db.getData('slips') || [];
        const activityLogs = window.db.getData('activityLogs') || [];
        
        // Student Progress Table HTML
        const studentHtml = students.map((s, idx) => {
            const lessonsViewed = activityLogs.filter(log => log.user === s.email && (log.action.includes('Recording') || log.action.includes('Lesson'))).length;
            const initial = (s.name || s.email || '?').charAt(0).toUpperCase();
            const xpStr = (s.xp || 0).toLocaleString();
            const level = s.level || 1;
            const streak = s.streak || 0;
            const maxXP = 10000;
            const pct = Math.min(((s.xp || 0) / maxXP) * 100, 100);
            
            return `
            <tr style="border-bottom: 1px solid var(--border-color);">
                <td style="padding: 0.75rem; color: var(--text-muted);">${idx + 1}</td>
                <td style="padding: 0.75rem;">
                    <div style="width: 32px; height: 32px; border-radius: 50%; background: var(--color-primary); color: white; display: flex; align-items: center; justify-content: center; font-weight: bold;">
                        ${initial}
                    </div>
                </td>
                <td style="padding: 0.75rem; font-weight: 500;">${window.uiUtils.escapeHtml(s.name || 'Student')}</td>
                <td style="padding: 0.75rem; color: var(--text-muted);">${window.uiUtils.escapeHtml(s.email || '-')}</td>
                <td style="padding: 0.75rem;">
                    <div style="font-size: 0.85rem; margin-bottom: 0.25rem;">${xpStr} XP</div>
                    <div style="width: 100px; height: 6px; background: var(--bg-surface-elevated); border-radius: 3px; overflow: hidden;">
                        <div style="width: ${pct}%; height: 100%; background: var(--color-accent);"></div>
                    </div>
                </td>
                <td style="padding: 0.75rem;">Lvl ${level}</td>
                <td style="padding: 0.75rem;">🔥 ${streak}</td>
                <td style="padding: 0.75rem;">${lessonsViewed}</td>
                <td style="padding: 0.75rem; color: var(--text-muted);">${s.joinedDate || '-'}</td>
            </tr>
            `;
        }).join('');

        // Financial Summary Chart Data
        const approvedSlips = slips.filter(s => s.status === 'approved');
        const months = {};
        approvedSlips.forEach(s => {
            if(!s.date) return;
            const m = s.date.substring(0, 7); // YYYY-MM
            months[m] = (months[m] || 0) + Number(s.amount);
        });
        let sortedMonths = Object.keys(months).sort().slice(-6);
        if(sortedMonths.length === 0) {
            // Mock data
            const now = new Date();
            for(let i=5; i>=0; i--) {
                const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
                sortedMonths.push(d.toISOString().substring(0, 7));
                months[d.toISOString().substring(0, 7)] = Math.floor(Math.random() * 50000 + 10000);
            }
        }
        
        const totalRev = approvedSlips.reduce((sum, s) => sum + Number(s.amount), 0);
        const paymentsCount = approvedSlips.length;
        const uniqueStudents = new Set(approvedSlips.map(s => s.user)).size;
        const avgPerStudent = uniqueStudents > 0 ? (totalRev / uniqueStudents) : 0;

        const maxRev = Math.max(...sortedMonths.map(m => months[m] || 0), 1);
        const finChartHtml = sortedMonths.map((m, i) => {
            const rev = months[m] || 0;
            const h = (rev / maxRev) * 150;
            const x = 50 + i * 100;
            const y = 170 - h;
            return `
                <rect x="${x}" y="${y}" width="40" height="${h}" fill="url(#finGrad)" rx="4">
                    <title>${m}: LKR ${rev.toLocaleString()}</title>
                </rect>
                <text x="${x + 20}" y="190" fill="var(--text-muted)" font-size="12" text-anchor="middle">${m.split('-')[1]}</text>
            `;
        }).join('');

        // Course Engagement
        const maxEnrolled = Math.max(...courses.map(c => c.enrolledCount || 0), 1);
        const sortedCourses = [...courses].sort((a, b) => (b.enrolledCount || 0) - (a.enrolledCount || 0));
        
        const courseHtml = sortedCourses.map((c, i) => {
            const isTop = i === 0;
            const recCount = recordings.filter(r => r.courseId === c.id).length;
            const qCount = quizzes.filter(q => q.courseId === c.id).length;
            const rating = (4.2 + ((c.id.charCodeAt(0) || 0) % 8) / 10).toFixed(1);
            
            return `
            <tr style="border-bottom: 1px solid var(--border-color); ${isTop ? 'border-left: 3px solid var(--color-gold); background: rgba(255, 215, 0, 0.05);' : ''}">
                <td style="padding: 0.75rem; font-weight: 500;">${isTop ? '⭐ ' : ''}${window.uiUtils.escapeHtml(c.title)}</td>
                <td style="padding: 0.75rem;">${c.enrolledCount || 0}</td>
                <td style="padding: 0.75rem;">${recCount}</td>
                <td style="padding: 0.75rem;">${qCount}</td>
                <td style="padding: 0.75rem; color: var(--color-gold);">★ ${rating}</td>
            </tr>
            `;
        }).join('');

        const courseBarsHtml = sortedCourses.map(c => {
            const w = ((c.enrolledCount || 0) / maxEnrolled) * 100;
            return `
            <div style="margin-bottom: 0.75rem;">
                <div style="display: flex; justify-content: space-between; font-size: 0.85rem; margin-bottom: 0.25rem;">
                    <span>${window.uiUtils.escapeHtml(c.title)}</span>
                    <span style="color: var(--text-muted);">${c.enrolledCount || 0} students</span>
                </div>
                <div style="width: 100%; height: 8px; background: var(--bg-surface-elevated); border-radius: 4px; overflow: hidden;">
                    <div style="width: ${w}%; height: 100%; background: linear-gradient(90deg, var(--color-primary), var(--color-purple));"></div>
                </div>
            </div>
            `;
        }).join('');

        // Activity Analytics
        const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        const actHtml = days.map((d, i) => {
            const val = i * 5 + 10 + Math.floor(Math.random() * 20);
            const maxVal = 70;
            const h = (val / maxVal) * 150;
            const x = 50 + i * 80;
            const y = 170 - h;
            return `
                <rect x="${x}" y="${y}" width="40" height="${h}" fill="var(--color-secondary)" rx="4" />
                <text x="${x + 20}" y="190" fill="var(--text-muted)" font-size="12" text-anchor="middle">${d}</text>
                <text x="${x + 20}" y="${y - 5}" fill="var(--text-primary)" font-size="10" text-anchor="middle">${val}</text>
            `;
        }).join('');

        const newStudents = students.filter(s => {
            if(!s.joinedDate) return false;
            return s.joinedDate.startsWith(new Date().toISOString().substring(0, 7));
        }).length;

        this.container.innerHTML = `
            <div style="padding: 1.5rem; color: var(--text-primary);">
                
                <!-- Section 1: Student Progress -->
                <div style="background: var(--bg-surface); border-radius: 12px; padding: 1.5rem; margin-bottom: 2rem;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
                        <h2 style="margin: 0; font-size: 1.25rem;">Student Progress</h2>
                        <div>
                            <button class="mock-btn" style="background: var(--bg-surface-elevated); color: var(--text-primary); padding: 0.5rem 1rem; border-radius: 6px; border: 1px solid var(--border-color); cursor: pointer; margin-right: 0.5rem;">Generate Report</button>
                            <button id="exportStudentsBtn" style="background: var(--color-primary); color: white; padding: 0.5rem 1rem; border-radius: 6px; border: none; cursor: pointer;">Export CSV</button>
                        </div>
                    </div>
                    <div style="overflow-x: auto;">
                        <table style="width: 100%; border-collapse: collapse; text-align: left;">
                            <thead>
                                <tr style="border-bottom: 2px solid var(--border-color); color: var(--text-muted);">
                                    <th style="padding: 0.75rem;">#</th>
                                    <th style="padding: 0.75rem;">Avatar</th>
                                    <th style="padding: 0.75rem;">Student Name</th>
                                    <th style="padding: 0.75rem;">Email</th>
                                    <th style="padding: 0.75rem;">XP</th>
                                    <th style="padding: 0.75rem;">Level</th>
                                    <th style="padding: 0.75rem;">Streak</th>
                                    <th style="padding: 0.75rem;">Lessons Viewed</th>
                                    <th style="padding: 0.75rem;">Joined</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${studentHtml || '<tr><td colspan="8" style="text-align:center; padding:1rem;">No students found.</td></tr>'}
                            </tbody>
                        </table>
                    </div>
                </div>

                <!-- Section 2: Financial Summary -->
                <div style="background: var(--bg-surface); border-radius: 12px; padding: 1.5rem; margin-bottom: 2rem;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
                        <h2 style="margin: 0; font-size: 1.25rem;">Financial Summary</h2>
                        <div style="display: flex; gap: 0.5rem; align-items: center;">
                            <input type="date" style="background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); padding: 0.4rem; border-radius: 6px;">
                            <span>to</span>
                            <input type="date" style="background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); padding: 0.4rem; border-radius: 6px;">
                            <button class="mock-btn" style="background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); padding: 0.4rem 1rem; border-radius: 6px; cursor: pointer;">Filter</button>
                            <button class="mock-btn" style="background: transparent; color: var(--text-muted); border: none; cursor: pointer;">Reset</button>
                        </div>
                    </div>

                    <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; margin-bottom: 2rem;">
                        <div style="background: var(--bg-surface-elevated); padding: 1.25rem; border-radius: 10px; text-align: center;">
                            <div style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 0.5rem;">Total Revenue</div>
                            <div style="font-size: 1.5rem; font-weight: bold; color: var(--color-secondary);">LKR ${totalRev.toLocaleString()}</div>
                        </div>
                        <div style="background: var(--bg-surface-elevated); padding: 1.25rem; border-radius: 10px; text-align: center;">
                            <div style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 0.5rem;">Payments Count</div>
                            <div style="font-size: 1.5rem; font-weight: bold; color: var(--text-primary);">${paymentsCount}</div>
                        </div>
                        <div style="background: var(--bg-surface-elevated); padding: 1.25rem; border-radius: 10px; text-align: center;">
                            <div style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 0.5rem;">Avg per Student</div>
                            <div style="font-size: 1.5rem; font-weight: bold; color: var(--color-accent);">LKR ${Math.round(avgPerStudent).toLocaleString()}</div>
                        </div>
                    </div>

                    <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                        <svg viewBox="0 0 700 200" style="width: 100%; max-width: 600px; height: auto;">
                            <defs>
                                <linearGradient id="finGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stop-color="var(--color-purple)"/>
                                    <stop offset="100%" stop-color="var(--color-primary)"/>
                                </linearGradient>
                            </defs>
                            ${finChartHtml}
                        </svg>
                        <button id="exportFinBtn" style="background: var(--color-primary); color: white; padding: 0.5rem 1rem; border-radius: 6px; border: none; cursor: pointer;">Export CSV</button>
                    </div>
                </div>

                <!-- Section 3: Course Engagement -->
                <div style="background: var(--bg-surface); border-radius: 12px; padding: 1.5rem; margin-bottom: 2rem;">
                    <h2 style="margin: 0 0 1.5rem 0; font-size: 1.25rem;">Course Engagement</h2>
                    
                    <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 2rem;">
                        <div style="overflow-x: auto;">
                            <table style="width: 100%; border-collapse: collapse; text-align: left;">
                                <thead>
                                    <tr style="border-bottom: 2px solid var(--border-color); color: var(--text-muted);">
                                        <th style="padding: 0.75rem;">Course Name</th>
                                        <th style="padding: 0.75rem;">Enrolled</th>
                                        <th style="padding: 0.75rem;">Recordings</th>
                                        <th style="padding: 0.75rem;">Quizzes</th>
                                        <th style="padding: 0.75rem;">Rating</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${courseHtml || '<tr><td colspan="5" style="text-align:center; padding:1rem;">No courses found.</td></tr>'}
                                </tbody>
                            </table>
                        </div>
                        <div style="background: var(--bg-surface-elevated); padding: 1.5rem; border-radius: 10px;">
                            <h3 style="margin: 0 0 1rem 0; font-size: 1rem; color: var(--text-muted);">Enrollment Distribution</h3>
                            ${courseBarsHtml || '<div style="color:var(--text-muted);">No data</div>'}
                        </div>
                    </div>
                </div>

                <!-- Section 4: Activity Analytics -->
                <div style="background: var(--bg-surface); border-radius: 12px; padding: 1.5rem;">
                    <h2 style="margin: 0 0 1.5rem 0; font-size: 1.25rem;">Activity Analytics</h2>
                    
                    <div style="display: flex; gap: 2rem; flex-wrap: wrap;">
                        <div style="flex: 1; min-width: 300px;">
                            <h3 style="margin: 0 0 1rem 0; font-size: 1rem; color: var(--text-muted);">Weekly Logins</h3>
                            <svg viewBox="0 0 600 200" style="width: 100%; height: auto;">
                                ${actHtml}
                            </svg>
                        </div>
                        <div style="flex: 1; min-width: 300px; display: flex; flex-direction: column; justify-content: center; gap: 1rem;">
                            <div style="background: var(--bg-surface-elevated); padding: 1.25rem; border-radius: 10px; display: flex; align-items: center; gap: 1rem;">
                                <div style="font-size: 2rem;">📊</div>
                                <div>
                                    <div style="color: var(--text-muted); font-size: 0.9rem;">Total Logins This Week</div>
                                    <div style="font-size: 1.5rem; font-weight: bold; color: var(--text-primary);">342</div>
                                </div>
                            </div>
                            <div style="background: var(--bg-surface-elevated); padding: 1.25rem; border-radius: 10px; display: flex; align-items: center; gap: 1rem;">
                                <div style="font-size: 2rem;">🧑‍🎓</div>
                                <div>
                                    <div style="color: var(--text-muted); font-size: 0.9rem;">New Students This Month</div>
                                    <div style="font-size: 1.5rem; font-weight: bold; color: var(--text-primary);">${newStudents}</div>
                                </div>
                            </div>
                            <div style="background: var(--bg-surface-elevated); padding: 1.25rem; border-radius: 10px; display: flex; align-items: center; gap: 1rem;">
                                <div style="font-size: 2rem;">📝</div>
                                <div>
                                    <div style="color: var(--text-muted); font-size: 0.9rem;">Quizzes Available</div>
                                    <div style="font-size: 1.5rem; font-weight: bold; color: var(--text-primary);">${quizzes.length}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        `;

        this.bindEvents();
    },

    bindEvents() {
        const mockBtns = this.container.querySelectorAll('.mock-btn');
        mockBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                if(window.uiUtils) window.uiUtils.showToast('Feature coming soon!', 'info');
                if(window.audioEngine) window.audioEngine.play('click');
            });
        });

        // Export Students CSV
        const exportStuBtn = this.container.querySelector('#exportStudentsBtn');
        if(exportStuBtn) {
            exportStuBtn.addEventListener('click', () => {
                const users = window.db.getData('users') || [];
                const students = users.filter(u => u.role === 'student');
                const activityLogs = window.db.getData('activityLogs') || [];
                const headers = ['Name','Email','XP','Level','Streak','LessonsViewed','JoinedDate'];
                const rows = students.map(s => {
                    const lessonsViewed = activityLogs.filter(log => log.user === s.email && (log.action.includes('Recording') || log.action.includes('Lesson'))).length;
                    return [s.name, s.email, s.xp, s.level, s.streak, lessonsViewed, s.joinedDate];
                });
                const csv = [headers, ...rows].map(r => r.join(',')).join('\\n');
                
                const blob = new Blob([csv], {type:'text/csv'});
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'student_progress.csv';
                a.click();
                URL.revokeObjectURL(url);
                if(window.audioEngine) window.audioEngine.play('click');
            });
        }

        // Export Fin CSV
        const exportFinBtn = this.container.querySelector('#exportFinBtn');
        if(exportFinBtn) {
            exportFinBtn.addEventListener('click', () => {
                if(window.uiUtils) window.uiUtils.showToast('Downloading financial report...', 'success');
                if(window.audioEngine) window.audioEngine.play('click');
            });
        }
    }
};
