window.gamificationEngine = (function() {
    const BADGE_DEFINITIONS = [
        { id: 'first_login', name: 'First Login', desc: 'Logged in for the first time', icon: '🌟' },
        { id: 'quiz_master', name: 'Quiz Master', desc: 'Scored 100% on a quiz', icon: '🧠' },
        { id: 'code_ninja', name: 'Code Ninja', desc: 'Ran 10 successful sandbox codes', icon: '🥷' },
        { id: 'streak_3', name: '3-Day Streak', desc: 'Logged in 3 days in a row', icon: '🔥' }
    ];

    function getLevel(xp) {
        return Math.floor(xp / window.AppConfig.XP_PER_LEVEL) + 1;
    }

    function getLevelProgress(xp) {
        const level = getLevel(xp);
        const nextLevelXp = level * window.AppConfig.XP_PER_LEVEL;
        const currentLevelBase = (level - 1) * window.AppConfig.XP_PER_LEVEL;
        const current = xp - currentLevelBase;
        const needed = window.AppConfig.XP_PER_LEVEL;
        const percentage = Math.floor((current / needed) * 100);
        return { current, needed, percentage, level };
    }

    function addXP(amount, reason) {
        const session = window.authManager.getSession();
        if (!session || session.role !== 'student') return;

        const users = window.db.getData('users');
        const userIndex = users.findIndex(u => u.email === session.email);
        if (userIndex !== -1) {
            const oldLevel = getLevel(users[userIndex].xp);
            users[userIndex].xp += amount;
            const newLevel = getLevel(users[userIndex].xp);
            users[userIndex].level = newLevel;
            window.db.setData('users', users);

            window.uiUtils.showToast(`+${amount} XP: ${reason}`, 'success');

            if (newLevel > oldLevel) {
                showLevelUpToast(newLevel);
                if (window.audioEngine) window.audioEngine.play('levelup');
            }
        }
    }

    function showLevelUpToast(level) {
        const toast = document.createElement('div');
        toast.className = 'toast-notification';
        toast.style.borderColor = 'var(--color-gold)';
        toast.innerHTML = `
            <div style="font-size: 2rem;">🎉</div>
            <div>
                <div style="font-weight: bold; color: var(--color-gold);">Level Up!</div>
                <div style="font-size: 0.875rem; color: var(--text-secondary);">You reached Level ${level}</div>
            </div>
        `;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 4000);
    }

    function getLeaderboard() {
        const users = window.db.getData('users').filter(u => u.role === 'student');
        return users.sort((a, b) => b.xp - a.xp);
    }

    function renderLeaderboard(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        const lb = getLeaderboard();
        container.innerHTML = `
            <table class="data-table">
                <thead><tr><th>Rank</th><th>Student</th><th>Level</th><th>XP</th></tr></thead>
                <tbody>
                    ${lb.map((u, i) => `
                        <tr>
                            <td>#${i+1} ${i === 0 ? '👑' : ''}</td>
                            <td>${window.uiUtils.escapeHtml(u.name)}</td>
                            <td>${u.level}</td>
                            <td>${u.xp}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    }

    return {
        addXP,
        getLevel,
        getLevelProgress,
        getLeaderboard,
        renderLeaderboard,
        BADGE_DEFINITIONS
    };
})();
