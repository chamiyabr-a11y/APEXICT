window.StudentTabDashboard = {
    render(container) {
        if (!container) return;

        const session = window.authManager ? window.authManager.getSession() : null;
        const users = window.db ? (window.db.getData('users') || []) : [];
        const user = users.find(u => u.email === (session?.email)) || {
            name: session?.name || 'Student',
            email: session?.email || '',
            xp: 350,
            level: 4,
            streak: 3,
            unlockedModules: []
        };

        const courses = window.db ? (window.db.getData('courses') || []) : [];
        const announcements = window.db ? (window.db.getData('announcements') || []) : [];
        const activityLogs = window.db ? (window.db.getData('activityLogs') || []) : [];
        const certificates = window.db ? (window.db.getData('studentCertificates') || []) : [];
        const myCertificates = certificates.filter(c => c.studentEmail === session?.email);

        const myLogs = activityLogs.filter(l => l.userEmail === (session?.email) || l.user === (session?.email));

        const liveCourse = courses.find(c => c.status === 'live' || c.active || c.zoomActive) || courses[0] || {
            title: 'G.C.E. A/L ICT — Theory & Practical Coding',
            schedule: 'Sundays: 8:00 AM - 12:30 PM',
            zoomLink: 'https://zoom.us'
        };

        const isLive = liveCourse && (liveCourse.status === 'live' || liveCourse.active || liveCourse.zoomActive);

        // Get admin site settings for WhatsApp contact number
        const siteSettings = window.db ? (window.db.getData('siteSettings') || {}) : {};
        const rawWa = siteSettings.whatsapp || siteSettings.phone || siteSettings.whatsappSupport || '94771234567';
        let waNumber = rawWa.replace(/\D/g, '');
        if (waNumber.startsWith('0')) waNumber = '94' + waNumber.substring(1);
        if (!waNumber) waNumber = '94771234567';

        const siteName = siteSettings.name || 'Apex ICT Academy';

        const unlockedCount = (user.unlockedModules || []).length;
        const sandboxRuns = myLogs.filter(l => l.action && l.action.toLowerCase().includes('sandbox')).length;

        const level = user.level || 1;
        const currentXP = user.xp || 0;
        const xpForCurrentLvl = level * 100;
        const nextLvlXP = (level + 1) * 100;
        const progressPct = Math.min(100, Math.max(5, Math.floor(((currentXP % 100) / 100) * 100)));

        // Build 28-day heatmap grid
        const today = new Date();
        const heatmapDays = [];
        for (let i = 27; i >= 0; i--) {
            const d = new Date(today);
            d.setDate(today.getDate() - i);
            const dateStr = d.toISOString().split('T')[0];
            const count = myLogs.filter(l => l.timestamp && l.timestamp.startsWith(dateStr)).length;
            heatmapDays.push({ dateStr, count });
        }
        const maxCount = Math.max(1, ...heatmapDays.map(d => d.count));
        const heatmapHtml = heatmapDays.map(day => {
            const intensity = day.count === 0 ? 0 : Math.ceil((day.count / maxCount) * 4);
            const colors = ['var(--bg-surface-elevated)', '#166534', '#16a34a', '#4ade80', '#86efac'];
            return `<div title="${day.dateStr}: ${day.count} activities" style="width:20px;height:20px;border-radius:4px;background:${colors[intensity]};cursor:pointer;transition:transform 0.15s;" onmouseover="this.style.transform='scale(1.3)'" onmouseout="this.style.transform='scale(1)'"></div>`;
        }).join('');

        // Check if today is student's birthday
        const currentYear = new Date().getFullYear();
        let isBirthdayToday = false;
        let birthdayBannerHtml = '';
        if (user.dob) {
            const todayStr = new Date().toISOString().slice(5, 10); // MM-DD
            const userDobStr = user.dob.slice(5, 10);
            if (todayStr === userDobStr) {
                isBirthdayToday = true;

                // Award bonus 100 XP once per year
                if (user.lastBirthdayBonusYear !== currentYear) {
                    user.lastBirthdayBonusYear = currentYear;
                    user.xp = (user.xp || 0) + 100;
                    if (!user.earnedBadges) user.earnedBadges = [];
                    if (!user.earnedBadges.includes('birthday_scholar')) user.earnedBadges.push('birthday_scholar');
                    const allUsers = window.db.getData('users') || [];
                    const uIdx = allUsers.findIndex(u => u.email === user.email);
                    if (uIdx !== -1) {
                        allUsers[uIdx] = user;
                        window.db.setData('users', allUsers);
                    }
                    window.uiUtils?.showToast?.('🎉 Happy Birthday! +100 Birthday Bonus XP Awarded!', 'success');
                    if (window.audioEngine) window.audioEngine.play('fanfare');
                }

                birthdayBannerHtml = `
                    <div style="background:linear-gradient(135deg,#f59e0b 0%,#d97706 50%,#b45309 100%);border-radius:18px;padding:1.5rem 2rem;color:#fff;box-shadow:0 10px 30px rgba(245,158,11,0.4);margin-bottom:1.5rem;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1rem;position:relative;overflow:hidden;animation:fadeIn 0.3s ease;">
                        <div style="position:absolute;right:-10px;bottom:-20px;font-size:8rem;opacity:0.12;pointer-events:none;">🎂</div>
                        <div style="display:flex;align-items:center;gap:1.25rem;">
                            <div style="width:56px;height:56px;border-radius:16px;background:rgba(255,255,255,0.25);display:flex;align-items:center;justify-content:center;font-size:2rem;backdrop-filter:blur(4px);flex-shrink:0;">🎉</div>
                            <div>
                                <div style="display:inline-flex;align-items:center;gap:6px;background:rgba(255,255,255,0.22);padding:2px 10px;border-radius:99px;font-size:0.72rem;font-weight:800;letter-spacing:1px;text-transform:uppercase;margin-bottom:4px;">✨ Birthday Celebration</div>
                                <h2 style="margin:0 0 4px;font-size:1.4rem;font-weight:800;">Happy Birthday, ${window.uiUtils.escapeHtml(user.name || 'Student')}! 🎂</h2>
                                <p style="margin:0;opacity:0.95;font-size:0.88rem;">The entire Apex ICT Academy team wishes you a joyful birthday! You've received a <strong>+100 Bonus XP</strong> gift &amp; Birthday Badge!</p>
                            </div>
                        </div>
                        <span style="background:#fff;color:#b45309;padding:8px 18px;border-radius:99px;font-weight:800;font-size:0.85rem;box-shadow:0 4px 12px rgba(0,0,0,0.15);">🎁 +100 XP Claimed!</span>
                    </div>
                `;
            }
        }

        container.innerHTML = `
            <div class="dashboard-container" style="display:flex;flex-direction:column;gap:1.5rem;max-width:1200px;margin:0 auto;padding-bottom:2rem;">

                ${birthdayBannerHtml}

                <!-- Hero Banner -->
                <div style="background:linear-gradient(135deg, var(--color-primary), var(--color-purple, #6366f1));border-radius:20px;padding:2rem;color:white;box-shadow:0 12px 30px rgba(79,70,229,0.3);position:relative;overflow:hidden;">
                    <div style="position:absolute;top:-40px;right:-40px;width:180px;height:180px;border-radius:50%;background:rgba(255,255,255,0.08);pointer-events:none;"></div>
                    <div style="position:absolute;bottom:-60px;right:60px;width:220px;height:220px;border-radius:50%;background:rgba(255,255,255,0.05);pointer-events:none;"></div>
                    
                    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:1.25rem;position:relative;z-index:2;">
                        <div>
                            <span style="background:rgba(255,255,255,0.2);padding:4px 12px;border-radius:999px;font-size:0.78rem;font-weight:700;letter-spacing:0.5px;text-transform:uppercase;display:inline-block;margin-bottom:0.6rem;">🎓 Welcome Back</span>
                            <h1 style="font-size:1.9rem;margin:0 0 0.4rem 0;font-weight:800;">Hello, ${window.uiUtils.escapeHtml((user.name || 'Student').split(' ')[0])}! 👋</h1>
                            <p style="margin:0;opacity:0.9;font-size:0.95rem;max-width:550px;">Keep up your learning streak, complete practical coding labs, and earn XP to level up your ICT skills.</p>
                        </div>
                        <div style="display:flex;gap:0.75rem;align-items:center;flex-wrap:wrap;">
                            <a href="https://wa.me/${waNumber}?text=Hi%20${encodeURIComponent(siteName)}%2C%20I%20need%20student%20support!" data-wa-btn target="_blank" rel="noopener noreferrer"
                               style="display:inline-flex;align-items:center;gap:8px;background:#25d366;color:#fff;border:none;padding:10px 18px;border-radius:999px;font-size:0.9rem;font-weight:800;text-decoration:none;box-shadow:0 6px 20px rgba(37,211,102,0.45);transition:all 0.2s;"
                               onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                                💬 WhatsApp Support
                            </a>
                        </div>
                    </div>
                </div>

                <!-- KPI Stat Cards Row -->
                <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(200px, 1fr));gap:1rem;">
                    <div style="background:var(--bg-surface);padding:1.25rem;border-radius:16px;border:1px solid var(--border-color);box-shadow:var(--shadow-sm);display:flex;align-items:center;gap:1rem;">
                        <div style="width:48px;height:48px;border-radius:12px;background:rgba(79,70,229,0.12);color:var(--color-primary);display:flex;align-items:center;justify-content:center;font-size:1.4rem;"><i class="fas fa-bolt"></i></div>
                        <div>
                            <div style="font-size:1.35rem;font-weight:800;color:var(--text-primary);">${currentXP} XP</div>
                            <div style="font-size:0.78rem;color:var(--text-muted);font-weight:600;">Total Earned Points</div>
                        </div>
                    </div>

                    <div style="background:var(--bg-surface);padding:1.25rem;border-radius:16px;border:1px solid var(--border-color);box-shadow:var(--shadow-sm);display:flex;align-items:center;gap:1rem;">
                        <div style="width:48px;height:48px;border-radius:12px;background:rgba(245,158,11,0.12);color:var(--color-gold);display:flex;align-items:center;justify-content:center;font-size:1.4rem;"><i class="fas fa-crown"></i></div>
                        <div>
                            <div style="font-size:1.35rem;font-weight:800;color:var(--text-primary);">Level ${level}</div>
                            <div style="font-size:0.78rem;color:var(--text-muted);font-weight:600;">Scholar Rank</div>
                        </div>
                    </div>

                    <div style="background:var(--bg-surface);padding:1.25rem;border-radius:16px;border:1px solid var(--border-color);box-shadow:var(--shadow-sm);display:flex;align-items:center;gap:1rem;">
                        <div style="width:48px;height:48px;border-radius:12px;background:rgba(239,68,68,0.12);color:var(--color-danger);display:flex;align-items:center;justify-content:center;font-size:1.4rem;"><i class="fas fa-fire"></i></div>
                        <div>
                            <div style="font-size:1.35rem;font-weight:800;color:var(--text-primary);">${user.streak || 0} Days</div>
                            <div style="font-size:0.78rem;color:var(--text-muted);font-weight:600;">Active Daily Streak</div>
                        </div>
                    </div>

                    <div style="background:var(--bg-surface);padding:1.25rem;border-radius:16px;border:1px solid var(--border-color);box-shadow:var(--shadow-sm);display:flex;align-items:center;gap:1rem;">
                        <div style="width:48px;height:48px;border-radius:12px;background:rgba(16,185,129,0.12);color:var(--color-secondary);display:flex;align-items:center;justify-content:center;font-size:1.4rem;"><i class="fas fa-unlock"></i></div>
                        <div>
                            <div style="font-size:1.35rem;font-weight:800;color:var(--text-primary);">${unlockedCount} Modules</div>
                            <div style="font-size:0.78rem;color:var(--text-muted);font-weight:600;">Unlocked Content</div>
                        </div>
                    </div>
                </div>

                <!-- Main Grid Layout -->
                <div style="display:grid;grid-template-columns:2fr 1fr;gap:1.5rem;">

                    <!-- LEFT COLUMN -->
                    <div style="display:flex;flex-direction:column;gap:1.5rem;">

                        <!-- Next Live Class Hub -->
                        <div style="background:var(--bg-surface);padding:1.5rem;border-radius:18px;border:1px solid var(--border-color);box-shadow:var(--shadow-sm);">
                            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem;flex-wrap:wrap;gap:0.5rem;">
                                <div style="display:flex;align-items:center;gap:0.6rem;">
                                    <span style="font-size:1.3rem;">🔴</span>
                                    <div>
                                        <h3 style="margin:0;font-size:1.1rem;font-weight:800;color:var(--text-primary);">Next Live Interactive Class</h3>
                                        <div style="font-size:0.8rem;color:var(--text-muted);">${window.uiUtils.escapeHtml(liveCourse.title)}</div>
                                    </div>
                                </div>
                                <span id="student-class-countdown" style="background:rgba(79,70,229,0.12);color:var(--color-primary);padding:0.4rem 0.85rem;border-radius:999px;font-size:0.85rem;font-weight:800;border:1px solid rgba(79,70,229,0.25);">
                                    Calculating next class...
                                </span>
                            </div>

                            <div style="background:var(--bg-surface-elevated);padding:1rem 1.25rem;border-radius:12px;border:1px solid var(--border-color);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:1rem;">
                                <div>
                                    <div style="font-size:0.85rem;font-weight:700;color:var(--text-primary);"><i class="far fa-calendar-alt" style="color:var(--color-primary);margin-right:0.3rem;"></i> ${window.uiUtils.escapeHtml(liveCourse.schedule)}</div>
                                    <div style="font-size:0.78rem;color:var(--text-muted);margin-top:0.2rem;">Live Zoom Lecture + Screen Share + Q&A</div>
                                </div>
                                <a href="${liveCourse.zoomLink || 'https://zoom.us'}" target="_blank" rel="noopener noreferrer" style="padding:0.65rem 1.25rem;background:linear-gradient(135deg, var(--color-primary), var(--color-purple, #6366f1));color:white;border-radius:10px;text-decoration:none;font-weight:800;font-size:0.88rem;display:inline-flex;align-items:center;gap:0.4rem;box-shadow:0 4px 12px rgba(79,70,229,0.3);">
                                    <i class="fas fa-video"></i> Join Live Class
                                </a>
                            </div>
                        </div>

                        <!-- Quick Action Buttons Row -->
                        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(130px, 1fr));gap:0.75rem;">
                            <button id="quick-act-tutes" style="padding:0.85rem;background:var(--bg-surface);border:1px solid var(--border-color);border-radius:14px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:0.4rem;transition:all 0.2s;color:var(--text-primary);" onmouseover="this.style.borderColor='var(--color-primary)'" onmouseout="this.style.borderColor='var(--border-color)'">
                                <span style="font-size:1.4rem;">📚</span>
                                <span style="font-size:0.8rem;font-weight:700;">My Courses</span>
                            </button>
                            <button id="quick-act-sandbox" style="padding:0.85rem;background:var(--bg-surface);border:1px solid var(--border-color);border-radius:14px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:0.4rem;transition:all 0.2s;color:var(--text-primary);" onmouseover="this.style.borderColor='var(--color-primary)'" onmouseout="this.style.borderColor='var(--border-color)'">
                                <span style="font-size:1.4rem;">💻</span>
                                <span style="font-size:0.8rem;font-weight:700;">ICT Labs</span>
                            </button>
                            <button id="quick-act-quiz" style="padding:0.85rem;background:var(--bg-surface);border:1px solid var(--border-color);border-radius:14px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:0.4rem;transition:all 0.2s;color:var(--text-primary);" onmouseover="this.style.borderColor='var(--color-primary)'" onmouseout="this.style.borderColor='var(--border-color)'">
                                <span style="font-size:1.4rem;">✍️</span>
                                <span style="font-size:0.8rem;font-weight:700;">Quizzes</span>
                            </button>
                            <button onclick="window.StudentTabLeaderboard && window.StudentTabLeaderboard.init(document.querySelector('.dash-content'))" style="padding:0.85rem;background:var(--bg-surface);border:1px solid var(--border-color);border-radius:14px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:0.4rem;transition:all 0.2s;color:var(--text-primary);" onmouseover="this.style.borderColor='var(--color-primary)'" onmouseout="this.style.borderColor='var(--border-color)'">
                                <span style="font-size:1.4rem;">🏆</span>
                                <span style="font-size:0.8rem;font-weight:700;">Leaderboard</span>
                            </button>
                        </div>

                        <!-- 28-Day Activity Heatmap -->
                        <div style="background:var(--bg-surface);padding:1.5rem;border-radius:18px;border:1px solid var(--border-color);box-shadow:var(--shadow-sm);">
                            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem;">
                                <h3 style="margin:0;font-size:1.05rem;font-weight:800;color:var(--text-primary);">📊 28-Day Activity &amp; Learning Heatmap</h3>
                                <span style="font-size:0.75rem;color:var(--text-muted);">${myLogs.length} total activity logs</span>
                            </div>
                            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;padding:0.5rem 0;">
                                ${heatmapHtml}
                            </div>
                        </div>
                    </div>

                    <!-- RIGHT COLUMN -->
                    <div style="display:flex;flex-direction:column;gap:1.5rem;">

                        <!-- Pomodoro Focus Timer -->
                        <div style="background:var(--bg-surface);padding:1.5rem;border-radius:18px;border:1px solid var(--border-color);box-shadow:var(--shadow-sm);text-align:center;">
                            <h3 style="margin:0 0 0.25rem 0;font-size:1.05rem;font-weight:800;color:var(--text-primary);">⏱️ Pomodoro Study Timer</h3>
                            <div id="pomodoro-phase" style="font-size:0.8rem;color:var(--text-muted);margin-bottom:1rem;">Focus Session (25 min)</div>

                            <div style="position:relative;width:140px;height:140px;margin:0 auto 1rem auto;">
                                <svg width="140" height="140" viewBox="0 0 100 100" style="transform:rotate(-90deg);">
                                    <circle cx="50" cy="50" r="44" stroke="var(--bg-surface-elevated)" stroke-width="8" fill="none"/>
                                    <circle id="pomodoro-ring" cx="50" cy="50" r="44" stroke="var(--color-primary)" stroke-width="8" fill="none" stroke-linecap="round" stroke-dasharray="276.46" stroke-dashoffset="0" style="transition:stroke-dashoffset 0.5s ease;"/>
                                </svg>
                                <div id="pomodoro-display" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:1.6rem;font-weight:900;color:var(--color-primary);font-family:monospace;">
                                    25:00
                                </div>
                            </div>

                            <div style="display:flex;gap:0.4rem;justify-content:center;margin-bottom:0.75rem;">
                                <button id="pomo-start" style="padding:0.4rem 0.9rem;border-radius:8px;border:none;background:var(--color-primary);color:white;font-weight:700;font-size:0.8rem;cursor:pointer;">Start</button>
                                <button id="pomo-pause" disabled style="padding:0.4rem 0.9rem;border-radius:8px;border:1px solid var(--border-color);background:var(--bg-surface-elevated);color:var(--text-primary);font-weight:700;font-size:0.8rem;cursor:pointer;">Pause</button>
                                <button id="pomo-reset" style="padding:0.4rem 0.9rem;border-radius:8px;border:1px solid var(--border-color);background:var(--bg-surface-elevated);color:var(--text-primary);font-weight:700;font-size:0.8rem;cursor:pointer;">Reset</button>
                            </div>
                            <div style="font-size:0.75rem;color:var(--text-muted);">Completed Sessions: <strong id="pomo-count" style="color:var(--color-primary);">0</strong></div>
                        </div>

                        <!-- My Certificates Panel -->
                        <div style="background:var(--bg-surface);padding:1.5rem;border-radius:18px;border:1px solid var(--border-color);box-shadow:var(--shadow-sm);">
                            <h3 style="margin:0 0 1rem 0;font-size:1.05rem;font-weight:800;color:var(--text-primary);display:flex;align-items:center;justify-content:space-between;">
                                <span><i class="fas fa-award" style="color:#f59e0b;margin-right:0.3rem;"></i> My Certificates</span>
                                <span style="background:rgba(245,158,11,0.15);color:#f59e0b;padding:2px 8px;border-radius:99px;font-size:0.75rem;font-weight:800;">${myCertificates.length}</span>
                            </h3>
                            <div style="display:flex;flex-direction:column;gap:0.75rem;max-height:240px;overflow-y:auto;">
                                ${myCertificates.length > 0 ? myCertificates.map(c => `
                                    <div style="padding:0.85rem;background:linear-gradient(135deg, rgba(245,158,11,0.08), rgba(217,119,6,0.04));border-radius:12px;border:1px solid rgba(245,158,11,0.25);display:flex;align-items:center;justify-content:space-between;">
                                        <div>
                                            <div style="font-weight:800;font-size:0.85rem;color:var(--text-primary);">🏆 ${window.uiUtils.escapeHtml(c.type)}</div>
                                            <div style="font-size:0.72rem;color:var(--text-muted);margin-top:2px;">Issued by ${window.uiUtils.escapeHtml(c.issuedBy || 'Apex ICT')} · ${new Date(c.issuedAt).toLocaleDateString()}</div>
                                        </div>
                                        <button onclick="window.StudentTabDashboard.viewCertificate('${c.id}')" style="padding:0.4rem 0.8rem;background:linear-gradient(135deg,#f59e0b,#d97706);color:#fff;border:none;border-radius:8px;font-weight:700;font-size:0.75rem;cursor:pointer;box-shadow:0 2px 8px rgba(245,158,11,0.3);">👁 View</button>
                                    </div>
                                `).join('') : '<p style="color:var(--text-muted);font-size:0.8rem;text-align:center;margin:0.8rem 0;">No certificates issued yet. Complete sessions or courses to earn certificates!</p>'}
                            </div>
                        </div>

                        <!-- Announcements Panel -->
                        <div style="background:var(--bg-surface);padding:1.5rem;border-radius:18px;border:1px solid var(--border-color);box-shadow:var(--shadow-sm);">
                            <h3 style="margin:0 0 1rem 0;font-size:1.05rem;font-weight:800;color:var(--text-primary);"><i class="fas fa-bullhorn" style="color:var(--color-gold);margin-right:0.3rem;"></i> Announcements</h3>
                            <div style="display:flex;flex-direction:column;gap:0.75rem;max-height:280px;overflow-y:auto;">
                                ${announcements.length > 0 ? announcements.slice(0, 3).map(a => {
                                    let body = a.message || a.body || '';
                                    if (body.length > 70) body = body.substring(0, 70) + '...';
                                    let borderColor = a.priority === 'High' ? 'var(--color-danger)' : (a.priority === 'Medium' ? 'var(--color-gold)' : 'var(--color-primary)');
                                    let dateStr = a.date ? new Date(a.date).toLocaleDateString('en-GB', {day:'2-digit', month:'short'}) : 'Recent';
                                    return `
                                    <div style="padding:0.75rem;background:var(--bg-surface-elevated);border-radius:10px;border-left:4px solid ${borderColor};">
                                        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:3px;">
                                            <strong style="color:var(--text-primary);font-size:0.85rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:140px;">${window.uiUtils.escapeHtml(a.title)}</strong>
                                            <span style="font-size:0.7rem;color:var(--text-muted);">${dateStr}</span>
                                        </div>
                                        <p style="margin:0;color:var(--text-secondary);font-size:0.78rem;line-height:1.35;">${window.uiUtils.escapeHtml(body)}</p>
                                    </div>
                                    `;
                                }).join('') : '<p style="color:var(--text-muted);font-size:0.8rem;text-align:center;margin:1rem 0;">No announcements posted.</p>'}
                            </div>
                        </div>

                    </div>
                </div>

            </div>
        `;

        // Create global WhatsApp button if missing
        if (!document.getElementById('global-wa-float-btn')) {
            const wa = document.createElement('a');
            wa.id = 'global-wa-float-btn';
            wa.href = `https://wa.me/${waNumber}?text=Hi%20${encodeURIComponent(siteName)}%2C%20I%20need%20support!`;
            wa.target = '_blank';
            wa.rel = 'noopener noreferrer';
            wa.innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>`;
            wa.style.cssText = 'position:fixed;bottom:24px;right:24px;width:56px;height:56px;background:#25d366;border-radius:50%;display:flex;align-items:center;justify-content:center;z-index:9990;box-shadow:0 4px 20px rgba(37,211,102,0.5);text-decoration:none;color:white;font-size:1.8rem;animation:wa-pulse 2s infinite;transition:transform 0.2s;';
            document.body.appendChild(wa);
        }

        // Trigger WhatsApp links sync
        if (window.updateStudentWhatsAppSupportUI) window.updateStudentWhatsAppSupportUI();

        this.bindEvents(container, liveCourse, isLive);
    },

    bindEvents(container, liveCourse, isLive) {
        const btnQuiz    = container.querySelector('#quick-act-quiz');
        const btnSandbox = container.querySelector('#quick-act-sandbox');
        const btnTutes   = container.querySelector('#quick-act-tutes');

        if (btnQuiz)    btnQuiz.addEventListener('click',    () => window.StudentTabAssignments && window.StudentTabAssignments.init(document.querySelector('.dash-content')));
        if (btnSandbox) btnSandbox.addEventListener('click', () => window.StudentTabSandbox && window.StudentTabSandbox.init(document.querySelector('.dash-content')));
        if (btnTutes)   btnTutes.addEventListener('click',   () => window.StudentTabCourses && window.StudentTabCourses.init(document.querySelector('.dash-content')));

        // Live Countdown Logic
        setTimeout(() => {
            const countdownEl = container.querySelector('#student-class-countdown');
            if (countdownEl && liveCourse && liveCourse.schedule) {
                if (isLive) {
                    countdownEl.innerHTML = '🔴 Class is LIVE Now!';
                    return;
                }
                const scheduleMatch = liveCourse.schedule.match(/(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)s?:?\s*(\d{1,2}:\d{2}\s*(?:AM|PM))/i);
                if (scheduleMatch) {
                    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
                    const targetDayStr = scheduleMatch[1];
                    const targetTimeStr = scheduleMatch[2];
                    const targetDayIndex = days.findIndex(d => targetDayStr.toLowerCase().startsWith(d.toLowerCase()));
                    
                    const updateCountdown = () => {
                        const now = new Date();
                        let targetDate = new Date();
                        
                        let offset = targetDayIndex - now.getDay();
                        if (offset <= 0) offset += 7;
                        
                        const timeMatch = targetTimeStr.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
                        let hours = parseInt(timeMatch[1]);
                        const mins = parseInt(timeMatch[2]);
                        const ampm = timeMatch[3].toUpperCase();
                        if (ampm === 'PM' && hours < 12) hours += 12;
                        if (ampm === 'AM' && hours === 12) hours = 0;
                        
                        let todayTarget = new Date();
                        todayTarget.setHours(hours, mins, 0, 0);
                        
                        if (now.getDay() === targetDayIndex && now < todayTarget) {
                            targetDate = todayTarget;
                        } else {
                            targetDate.setDate(now.getDate() + offset);
                            targetDate.setHours(hours, mins, 0, 0);
                        }
                        
                        const diff = targetDate - now;
                        if (diff <= 0) {
                            countdownEl.innerHTML = '🔴 Class is LIVE Now!';
                        } else {
                            const h = Math.floor(diff / (1000 * 60 * 60));
                            const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
                            const s = Math.floor((diff % (1000 * 60)) / 1000);
                            countdownEl.innerHTML = `Next class in: ${h}h ${m}m ${s}s`;
                        }
                    };
                    updateCountdown();
                    setInterval(updateCountdown, 1000);
                } else {
                    countdownEl.style.display = 'none';
                }
            }
        }, 100);

        // Pomodoro Timer
        const FOCUS = 25 * 60, BREAK = 5 * 60, CIRC = 276.46;
        let remaining = FOCUS, running = false, onBreak = false, sessions = 0, interval = null;

        const display  = container.querySelector('#pomodoro-display');
        const ring     = container.querySelector('#pomodoro-ring');
        const phase    = container.querySelector('#pomodoro-phase');
        const countEl  = container.querySelector('#pomo-count');
        const btnStart = container.querySelector('#pomo-start');
        const btnPause = container.querySelector('#pomo-pause');
        const btnReset = container.querySelector('#pomo-reset');

        const fmt = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

        const paint = () => {
            if (!display) return;
            display.textContent = fmt(remaining);
            const total  = onBreak ? BREAK : FOCUS;
            const offset = CIRC * (remaining / total);
            if (ring) { ring.style.strokeDashoffset = String(CIRC - offset); ring.style.stroke = onBreak ? '#10b981' : 'var(--color-primary)'; }
            if (display) display.style.color = onBreak ? '#10b981' : 'var(--color-primary)';
        };

        const flip = () => {
            clearInterval(interval);
            if (!onBreak) { sessions++; if (countEl) countEl.textContent = sessions; }
            onBreak = !onBreak;
            remaining = onBreak ? BREAK : FOCUS;
            if (phase) phase.textContent = onBreak ? 'Break Time ☕' : 'Focus Session';
            paint();
            interval = setInterval(tick, 1000);
        };

        const tick = () => { remaining > 0 ? (remaining--, paint()) : (window.audioEngine?.play('success'), flip()); };

        if (btnStart) btnStart.addEventListener('click', () => {
            if (running) return;
            running = true; btnStart.disabled = true;
            if (btnPause) btnPause.disabled = false;
            interval = setInterval(tick, 1000);
        });
        if (btnPause) btnPause.addEventListener('click', () => {
            if (!running) return;
            clearInterval(interval); running = false;
            btnStart.disabled = false; btnPause.disabled = true;
        });
        if (btnReset) btnReset.addEventListener('click', () => {
            clearInterval(interval); running = false; onBreak = false; remaining = FOCUS;
            if (phase) phase.textContent = 'Focus Session';
            if (btnStart) btnStart.disabled = false;
            if (btnPause) btnPause.disabled = true;
            paint();
        });
        paint();
    },

    viewCertificate(certId) {
        const certs = window.db ? (window.db.getData('studentCertificates') || []) : [];
        const cert = certs.find(c => c.id === certId);
        if (!cert) return;

        const esc = v => window.uiUtils?.escapeHtml(v||'') || (v||'');
        let modalRoot = document.getElementById('student-cert-modal-root');
        if (!modalRoot) {
            modalRoot = document.createElement('div');
            modalRoot.id = 'student-cert-modal-root';
            document.body.appendChild(modalRoot);
        }

        modalRoot.innerHTML = `
        <div style="position:fixed;inset:0;background:rgba(0,0,0,0.8);backdrop-filter:blur(8px);z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px;" onclick="if(event.target===this)this.innerHTML=''">
            <div style="background:var(--bg-surface);border-radius:20px;width:100%;max-width:680px;border:3px solid #f59e0b;box-shadow:0 30px 80px rgba(245,158,11,0.3);overflow:hidden;position:relative;animation:slideUp .25s ease;">
                
                <!-- Certificate Outer Frame -->
                <div style="padding:2.5rem;text-align:center;background:radial-gradient(circle at center, rgba(245,158,11,0.06) 0%, transparent 70%);border:12px solid var(--bg-surface-elevated);margin:12px;border-radius:14px;position:relative;">
                    
                    <button onclick="document.getElementById('student-cert-modal-root').innerHTML=''" style="position:absolute;top:12px;right:12px;background:var(--bg-surface-elevated);border:1px solid var(--border-color);color:var(--text-muted);width:32px;height:32px;border-radius:50%;cursor:pointer;font-weight:700;display:flex;align-items:center;justify-content:center;">✕</button>

                    <div style="font-size:3.5rem;margin-bottom:6px;">🏆</div>
                    <div style="font-size:0.75rem;letter-spacing:3px;text-transform:uppercase;color:#f59e0b;font-weight:900;margin-bottom:8px;">APEX ICT ACADEMY</div>
                    <h2 style="font-size:1.8rem;font-weight:900;margin:0 0 12px;color:var(--text-primary);letter-spacing:1px;">CERTIFICATE OF ACHIEVEMENT</h2>
                    
                    <p style="font-size:0.85rem;color:var(--text-muted);margin:0 0 16px;">This is proudly presented to</p>
                    <div style="font-size:1.6rem;font-weight:900;color:var(--color-primary);border-bottom:2px dashed var(--border-color);display:inline-block;padding:0 24px 8px;margin-bottom:16px;">${esc(cert.studentName || cert.studentEmail)}</div>
                    
                    <p style="font-size:0.9rem;color:var(--text-secondary);max-width:480px;margin:0 auto 16px;line-height:1.6;">
                        In recognition of outstanding dedication and successful completion of <strong>${esc(cert.type)}</strong>.
                        ${cert.note ? `<br><em style="color:var(--text-muted);font-size:0.82rem;">"${esc(cert.note)}"</em>` : ''}
                    </p>

                    <div style="display:flex;justify-content:space-around;align-items:center;margin-top:28px;padding-top:18px;border-top:1px solid var(--border-color);">
                        <div>
                            <div style="font-weight:700;font-size:0.85rem;color:var(--text-primary);">${esc(cert.issuedBy || 'Instructor')}</div>
                            <div style="font-size:0.72rem;color:var(--text-muted);">Authorized Instructor</div>
                        </div>
                        <div style="width:48px;height:48px;border-radius:50%;background:rgba(245,158,11,0.15);display:flex;align-items:center;justify-content:center;font-size:1.4rem;">🎗️</div>
                        <div>
                            <div style="font-weight:700;font-size:0.85rem;color:var(--text-primary);">${new Date(cert.issuedAt).toLocaleDateString()}</div>
                            <div style="font-size:0.72rem;color:var(--text-muted);">Date Issued</div>
                        </div>
                    </div>
                </div>

                <div style="padding:12px 24px;background:var(--bg-surface-elevated);border-top:1px solid var(--border-color);display:flex;justify-content:space-between;align-items:center;">
                    <span style="font-size:0.75rem;color:var(--text-muted);">ID: ${cert.id}</span>
                    <button onclick="window.print()" style="padding:6px 16px;background:var(--color-primary);color:#fff;border:none;border-radius:8px;font-weight:700;font-size:0.82rem;cursor:pointer;">🖨️ Print / Download PDF</button>
                </div>
            </div>
        </div>`;
    },

    destroy() {}
};
