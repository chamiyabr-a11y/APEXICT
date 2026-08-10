window.AdminTabGamification = {
    init(container) {
        this.container = container;
        this.render();
    },

    render() {
        if (!this.container) return;
        const badges = window.db.getData('badges') || [];
        const users = (window.db.getData('users') || []).filter(u => u.role === 'student');
        const xpSettings = window.db.getData('xpSettings') || { quizXP: 50, lessonXP: 10, streakXP: 20 };
        const sortedUsers = [...users].sort((a, b) => (b.xp || 0) - (a.xp || 0));
        const rankColors = ['#eab308', '#94a3b8', '#c2813a'];

        this.container.innerHTML = `
            <div style="padding: 1.5rem;">
                <h2 style="color: var(--text-primary); margin: 0 0 1.5rem 0; font-size: 1.5rem; font-weight: 700;">⚡ Gamification Control Panel</h2>

                <!-- XP Settings + Badge Manager side by side -->
                <div style="display: grid; grid-template-columns: 1fr 1.5fr; gap: 1.5rem; margin-bottom: 1.5rem;">

                    <!-- XP Settings Card -->
                    <div style="background: var(--bg-surface); border-radius: 14px; padding: 1.5rem; border: 1px solid var(--border-color); box-shadow: var(--shadow-md);">
                        <h3 style="color: var(--text-primary); margin: 0 0 1.25rem 0; font-size: 1.05rem; font-weight: 600;">🎯 XP Rule Configuration</h3>
                        <div style="display: flex; flex-direction: column; gap: 1rem;">
                            <div>
                                <label style="display: block; color: var(--text-muted); font-size: 0.8rem; margin-bottom: 0.4rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em;">XP Per Quiz Completion</label>
                                <input type="number" id="xp-quiz" value="${xpSettings.quizXP}"
                                    style="width: 100%; padding: 0.625rem 0.875rem; background: var(--bg-surface-elevated); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-size: 1rem; box-sizing: border-box;">
                            </div>
                            <div>
                                <label style="display: block; color: var(--text-muted); font-size: 0.8rem; margin-bottom: 0.4rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em;">XP Per Lesson Viewed</label>
                                <input type="number" id="xp-lesson" value="${xpSettings.lessonXP}"
                                    style="width: 100%; padding: 0.625rem 0.875rem; background: var(--bg-surface-elevated); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-size: 1rem; box-sizing: border-box;">
                            </div>
                            <div>
                                <label style="display: block; color: var(--text-muted); font-size: 0.8rem; margin-bottom: 0.4rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em;">XP Per Day Streak</label>
                                <input type="number" id="xp-streak" value="${xpSettings.streakXP}"
                                    style="width: 100%; padding: 0.625rem 0.875rem; background: var(--bg-surface-elevated); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-size: 1rem; box-sizing: border-box;">
                            </div>
                            <button id="btn-save-xp"
                                style="width: 100%; padding: 0.75rem; background: linear-gradient(135deg, #4f46e5, #7c3aed); color: white; border: none; border-radius: 8px; font-weight: 700; font-size: 0.95rem; cursor: pointer; margin-top: 0.5rem;">
                                💾 Save XP Rules
                            </button>
                        </div>

                        <!-- Level Table -->
                        <h4 style="color: var(--text-primary); margin: 1.5rem 0 0.75rem 0; font-size: 0.95rem; font-weight: 600;">Level Progression Table</h4>
                        <div style="max-height: 220px; overflow-y: auto; border-radius: 8px; border: 1px solid var(--border-color);">
                            <table style="width: 100%; border-collapse: collapse; font-size: 0.82rem;">
                                <thead style="position: sticky; top: 0; background: var(--bg-surface-elevated);">
                                    <tr>
                                        <th style="padding: 0.5rem 0.75rem; text-align: left; color: var(--text-muted); font-weight: 600;">Level</th>
                                        <th style="padding: 0.5rem 0.75rem; text-align: right; color: var(--text-muted); font-weight: 600;">XP Required</th>
                                        <th style="padding: 0.5rem 0.75rem; text-align: right; color: var(--text-muted); font-weight: 600;">Cumulative</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${Array.from({length: 20}, (_, i) => {
                                        const lvl = i + 1;
                                        const xpForLevel = lvl * 100;
                                        const cumulative = lvl * (lvl + 1) / 2 * 100;
                                        return `<tr style="border-bottom: 1px solid var(--border-color);">
                                            <td style="padding: 0.5rem 0.75rem; color: var(--text-primary); font-weight: ${lvl <= 5 ? 600 : 400};">
                                                ${lvl <= 3 ? ['🥇','🥈','🥉'][lvl-1] : '⚡'} Lv. ${lvl}
                                            </td>
                                            <td style="padding: 0.5rem 0.75rem; text-align: right; color: #10b981; font-weight: 600;">${xpForLevel.toLocaleString()} XP</td>
                                            <td style="padding: 0.5rem 0.75rem; text-align: right; color: var(--text-muted);">${cumulative.toLocaleString()}</td>
                                        </tr>`;
                                    }).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <!-- Badge Manager -->
                    <div style="background: var(--bg-surface); border-radius: 14px; padding: 1.5rem; border: 1px solid var(--border-color); box-shadow: var(--shadow-md);">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem;">
                            <h3 style="color: var(--text-primary); margin: 0; font-size: 1.05rem; font-weight: 600;">🏆 Badge Manager</h3>
                            <button id="btn-add-badge"
                                style="padding: 0.4rem 1rem; background: linear-gradient(135deg, #10b981, #059669); color: white; border: none; border-radius: 6px; font-size: 0.82rem; font-weight: 600; cursor: pointer;">
                                + Add Badge
                            </button>
                        </div>
                        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 0.75rem;" id="badge-grid">
                            ${badges.map(b => `
                                <div class="badge-card" data-badge-id="${b.id}"
                                    style="padding: 1rem; text-align: center; border-radius: 12px; border: 2px solid ${b.active !== false ? '#4f46e5' : 'var(--border-color)'}; background: ${b.active !== false ? 'rgba(79,70,229,0.1)' : 'var(--bg-surface-elevated)'}; transition: all 0.2s; cursor: pointer; position: relative;">
                                    <div style="font-size: 2rem; margin-bottom: 0.375rem;">${b.icon || '🏆'}</div>
                                    <div style="font-size: 0.78rem; font-weight: 700; color: var(--text-primary); margin-bottom: 0.25rem;">${window.uiUtils.escapeHtml(b.title || b.name || '')}</div>
                                    <div style="font-size: 0.68rem; color: var(--text-muted); line-height: 1.3;">${window.uiUtils.escapeHtml(b.desc || b.description || '')}</div>
                                    <div style="margin-top: 0.5rem;">
                                        <span style="font-size: 0.68rem; padding: 0.2rem 0.5rem; border-radius: 9999px; font-weight: 600;
                                            background: ${b.active !== false ? 'rgba(16,185,129,0.15)' : 'rgba(148,163,184,0.15)'};
                                            color: ${b.active !== false ? '#10b981' : '#94a3b8'};">
                                            ${b.active !== false ? '✓ Active' : '○ Inactive'}
                                        </span>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>

                <!-- Leaderboard -->
                <div style="background: var(--bg-surface); border-radius: 14px; padding: 1.5rem; border: 1px solid var(--border-color); box-shadow: var(--shadow-md);">
                    <h3 style="color: var(--text-primary); margin: 0 0 1.25rem 0; font-size: 1.05rem; font-weight: 600;">🏆 Student Leaderboard</h3>
                    <div style="display: flex; flex-direction: column; gap: 0.75rem;">
                        ${sortedUsers.map((u, i) => {
                            const maxXP = sortedUsers[0]?.xp || 1;
                            const pct = Math.round(((u.xp || 0) / maxXP) * 100);
                            const colors = ['#eab308','#94a3b8','#c2813a'];
                            const bg = i < 3 ? colors[i] : '#4f46e5';
                            return `
                            <div style="display: flex; align-items: center; gap: 1rem; padding: 0.875rem 1.25rem; background: var(--bg-surface-elevated); border-radius: 10px; border: 1px solid var(--border-color);">
                                <div style="width: 36px; text-align: center; font-weight: 800; font-size: 1.1rem; color: ${bg}; flex-shrink: 0;">
                                    ${i === 0 ? '👑' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i+1}`}
                                </div>
                                <div style="width: 40px; height: 40px; border-radius: 50%; background: linear-gradient(135deg, ${bg}, ${bg}aa); display: flex; align-items: center; justify-content: center; font-weight: 800; color: white; font-size: 1rem; flex-shrink: 0;">
                                    ${u.name.charAt(0).toUpperCase()}
                                </div>
                                <div style="flex: 1; min-width: 0;">
                                    <div style="font-weight: 700; color: var(--text-primary); font-size: 0.9rem;">${window.uiUtils.escapeHtml(u.name)}</div>
                                    <div style="display: flex; align-items: center; gap: 0.5rem; margin-top: 0.25rem;">
                                        <div style="flex: 1; height: 6px; background: var(--border-color); border-radius: 9999px; overflow: hidden;">
                                            <div style="height: 100%; width: ${pct}%; background: linear-gradient(90deg, ${bg}, ${bg}88); border-radius: 9999px; transition: width 0.8s ease;"></div>
                                        </div>
                                        <span style="font-size: 0.75rem; color: var(--text-muted); white-space: nowrap;">${(u.xp || 0).toLocaleString()} XP</span>
                                    </div>
                                </div>
                                <div style="text-align: right; flex-shrink: 0;">
                                    <div style="font-size: 0.75rem; color: var(--text-muted);">Level</div>
                                    <div style="font-weight: 800; color: ${bg}; font-size: 1.1rem;">${u.level || 1}</div>
                                </div>
                                <div style="flex-shrink: 0; font-size: 1.1rem; color: ${u.streak >= 3 ? '#f59e0b' : 'var(--text-muted)'};" title="${u.streak || 0} day streak">
                                    🔥 ${u.streak || 0}
                                </div>
                            </div>`;
                        }).join('')}
                        ${sortedUsers.length === 0 ? '<p style="color: var(--text-muted); text-align: center; padding: 2rem;">No students yet.</p>' : ''}
                    </div>
                </div>
            </div>

            <div id="gamification-modal-container"></div>
        `;

        this.bindEvents();
    },

    bindEvents() {
        // Save XP Rules
        const btnSaveXP = this.container.querySelector('#btn-save-xp');
        if (btnSaveXP) {
            btnSaveXP.addEventListener('click', () => {
                const quizXP = parseInt(this.container.querySelector('#xp-quiz').value) || 50;
                const lessonXP = parseInt(this.container.querySelector('#xp-lesson').value) || 10;
                const streakXP = parseInt(this.container.querySelector('#xp-streak').value) || 20;
                window.db.setData('xpSettings', { quizXP, lessonXP, streakXP });
                window.audioEngine?.play('success');
                window.uiUtils.showToast('XP rules saved!', 'success');
            });
        }

        // Toggle badge active/inactive
        this.container.querySelectorAll('.badge-card').forEach(card => {
            card.addEventListener('click', () => {
                const id = card.getAttribute('data-badge-id');
                const badges = window.db.getData('badges') || [];
                const idx = badges.findIndex(b => b.id === id);
                if (idx > -1) {
                    badges[idx].active = badges[idx].active === false ? true : false;
                    window.db.setData('badges', badges);
                    window.audioEngine?.play('click');
                    this.render();
                }
            });
        });

        // Add badge
        const btnAddBadge = this.container.querySelector('#btn-add-badge');
        if (btnAddBadge) {
            btnAddBadge.addEventListener('click', () => {
                const icon = prompt('Badge emoji icon (e.g. 🌟):', '🌟');
                if (!icon) return;
                const title = prompt('Badge name:');
                if (!title) return;
                const desc = prompt('Badge description:');
                const badges = window.db.getData('badges') || [];
                badges.push({ id: window.uiUtils.generateId(), icon, title, desc: desc || '', active: true });
                window.db.setData('badges', badges);
                window.audioEngine?.play('success');
                window.uiUtils.showToast('Badge added!', 'success');
                this.render();
            });
        }
    }
};
