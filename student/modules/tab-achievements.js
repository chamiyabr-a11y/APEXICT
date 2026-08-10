window.StudentTabAchievements = {
    init(container) {
        this.render(container);
    },
    render(container) {
        const targetContainer = container || document.getElementById('panel-achievements');
        if (!targetContainer) return;

        const session = window.authManager ? window.authManager.getSession() : null;
        const users = window.db ? window.db.getData('users') : [];
        const userRecord = users.find(u => u.email === (session ? session.email : '')) || { xp: 350, level: 4 };
        const badges = window.db ? window.db.getData('badges') : [];

        const html = `
            <div class="mb-6">
                <h2>Achievements & Certificate Gallery</h2>
                <p class="text-muted">Unlock badges, track your milestone accomplishments, and claim official certificates.</p>
            </div>

            <div class="card mb-6" style="background: linear-gradient(135deg, rgba(79,70,229,0.1), rgba(124,58,237,0.1)); border: 1px solid rgba(79,70,229,0.3);">
                <div class="card-body flex justify-between items-center">
                    <div>
                        <h3 class="font-bold text-lg text-primary mb-1">🎓 Apex ICT Completion Certificate</h3>
                        <p class="text-sm text-muted mb-0">Official completion certificate unlocked upon reaching <strong>Level 5</strong>.</p>
                    </div>
                    <button class="btn ${userRecord.level >= 5 ? 'btn-primary' : 'btn-outline'}" 
                        onclick="${userRecord.level >= 5 ? "window.uiUtils.showToast('Certificate Claimed & Downloaded!', 'success')" : "window.uiUtils.showToast('Reach Level 5 to unlock certificate!', 'warning')"}"
                        ${userRecord.level < 5 ? '' : ''}>
                        <i class="fa-solid fa-award"></i> ${userRecord.level >= 5 ? 'Claim Certificate' : 'Locked (Req Lvl 5)'}
                    </button>
                </div>
            </div>

            <h3 class="mb-3">Unlocked Badges</h3>
            <div class="badge-gallery mb-6">
                ${badges.map((b, i) => {
                    const isUnlocked = i < (userRecord.level || 2) + 2;
                    return `
                        <div class="achievement-badge ${isUnlocked ? 'unlocked' : 'locked'}">
                            <div class="badge-icon">${b.icon || '🏆'}</div>
                            <div class="font-bold text-sm mb-1">${b.title || b.name}</div>
                            <div class="text-xs text-muted">${b.desc || 'Achievement unlocked'}</div>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
        targetContainer.innerHTML = html;
    }
};
