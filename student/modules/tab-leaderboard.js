window.StudentTabLeaderboard = (function() {
  let _filter = "all";

  function renderLeaderboard() {
    const session = window.authManager ? window.authManager.getSession() : null;
    const rawUsers = window.db ? (window.db.getData('users') || []) : [];
    
    // Sort users by XP descending
    
    // Calculate effective XP based on filter
    let students = [...rawUsers].filter(u => u.role === 'student' || !u.role).map(u => {
        let effXp = u.effectiveXp || 0;
        if (_filter === 'weekly') effXp = Math.floor(effXp / 4);
        if (_filter === 'monthly') effXp = Math.floor(effXp / 2);
        return { ...u, effectiveXp: effXp };
    }).sort((a, b) => b.effectiveXp - a.effectiveXp);

    const top1 = students[0] || { name: 'Kasun Perera', effectiveXp: 520, level: 6 };
    const top2 = students[1] || { name: 'Sajith Fernando', effectiveXp: 350, level: 4 };
    const top3 = students[2] || { name: 'Nimali Karunaratne', effectiveXp: 280, level: 3 };

    return `
      <div class="leaderboard-container" style="background: var(--bg-surface); border-radius: var(--radius-lg); padding: var(--space-xl); box-shadow: var(--shadow-md); margin-bottom: var(--space-xl); border: 1px solid var(--border-color);">
        
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: var(--space-lg);">
          <div>
            <h2 style="margin: 0; color: var(--text-primary); font-size: 1.5rem;">🏆 Apex ICT Leaderboard</h2>
            <p class="text-muted" style="margin: 0; font-size: 0.85rem;">Live XP rankings synced across all students and admin updates.</p>
          </div>
          <div style="display: flex; gap: var(--space-sm);">
            <button class="lb-filter-btn" data-filter="weekly" style="padding: 6px 12px; border-radius: 4px; border: 1px solid var(--border-color); background: ${_filter === 'weekly' ? 'var(--color-primary)' : 'var(--bg-surface-elevated)'}; color: ${_filter === 'weekly' ? 'white' : 'var(--text-primary)'}; cursor: pointer;">Weekly</button>
            <button class="lb-filter-btn" data-filter="monthly" style="padding: 6px 12px; border-radius: 4px; border: 1px solid var(--border-color); background: ${_filter === 'monthly' ? 'var(--color-primary)' : 'var(--bg-surface-elevated)'}; color: ${_filter === 'monthly' ? 'white' : 'var(--text-primary)'}; cursor: pointer;">Monthly</button>
            <button class="lb-filter-btn" data-filter="all" style="padding: 6px 12px; border-radius: 4px; border: 1px solid var(--border-color); background: ${_filter === 'all' ? 'var(--color-primary)' : 'var(--bg-surface-elevated)'}; color: ${_filter === 'all' ? 'white' : 'var(--text-primary)'}; cursor: pointer;">All-Time</button>
          </div>
        </div>

        ${session ? (() => {
            const myRank = students.findIndex(s => s.email === session.email) + 1;
            const myData = students[myRank - 1];
            if (!myData) return '';
            const topPct = Math.max(1, Math.round((myRank / students.length) * 100));
            return `
            <div style="background: linear-gradient(135deg, var(--color-primary), var(--color-purple)); color: white; border-radius: var(--radius-lg); padding: var(--space-lg); margin-bottom: var(--space-xl); display: flex; justify-content: space-between; align-items: center; box-shadow: var(--shadow-md);">
                <div style="display: flex; align-items: center; gap: var(--space-md);">
                    <div style="font-size: 2.5rem; font-weight: 900; opacity: 0.9;">#${myRank}</div>
                    <div>
                        <h3 style="margin: 0; font-size: 1.2rem;">${window.uiUtils.escapeHtml(myData.name)}</h3>
                        <p style="margin: 4px 0 0 0; opacity: 0.9;">You are in the Top ${topPct}% of your class!</p>
                    </div>
                </div>
                <div style="text-align: right;">
                    <div style="font-size: 1.5rem; font-weight: bold;">${myData.effectiveXp}</div>
                    <div style="font-size: 0.8rem; text-transform: uppercase; opacity: 0.8;">${_filter === 'all' ? 'Total' : (_filter === 'weekly' ? 'Weekly' : 'Monthly')} Points</div>
                </div>
            </div>
            `;
        })() : ''}


        <!-- 3D Podium -->
        <div class="podium" style="display: flex; justify-content: center; align-items: flex-end; gap: var(--space-lg); margin-bottom: var(--space-2xl); margin-top: var(--space-xl);">
          <!-- 2nd Place -->
          <div class="podium-item" style="display: flex; flex-direction: column; align-items: center;">
            <div style="position: relative; margin-bottom: -15px; z-index: 2;">
              <div style="position: absolute; top: -15px; right: -5px; font-size: 1.5rem;">🥈</div>
              <div style="width: 70px; height: 70px; border-radius: 50%; border: 3px solid #c0c0c0; background: var(--color-primary); color: white; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 1.5rem;">
                ${window.uiUtils.escapeHtml((top2.name || '2')[0])}
              </div>
            </div>
            <div style="background: linear-gradient(180deg, #c0c0c0 0%, #707070 100%); width: 110px; height: 90px; border-radius: var(--radius-md) var(--radius-md) 0 0; display: flex; flex-direction: column; justify-content: center; align-items: center; color: #fff;">
              <div style="font-weight: 800; font-size: 1.1rem;">${top2.effectiveXp || 0} XP</div>
              <div style="font-size: 0.75rem;">Level ${top2.level || 1}</div>
            </div>
            <div style="text-align: center; margin-top: var(--space-sm); font-weight: 700; font-size: 0.9rem; color: var(--text-primary);">${window.uiUtils.escapeHtml(top2.name)}</div>
          </div>

          <!-- 1st Place -->
          <div class="podium-item" style="display: flex; flex-direction: column; align-items: center;">
            <div style="position: relative; margin-bottom: -15px; z-index: 2;">
              <div style="position: absolute; top: -20px; right: -5px; font-size: 1.8rem; filter: drop-shadow(0 0 5px var(--color-gold));">🥇</div>
              <div style="width: 90px; height: 90px; border-radius: 50%; border: 4px solid var(--color-gold); background: var(--color-primary); color: white; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 2rem; box-shadow: 0 0 15px rgba(234, 179, 8, 0.5);">
                ${window.uiUtils.escapeHtml((top1.name || '1')[0])}
              </div>
            </div>
            <div style="background: linear-gradient(180deg, var(--color-gold) 0%, #b48608 100%); width: 120px; height: 120px; border-radius: var(--radius-md) var(--radius-md) 0 0; display: flex; flex-direction: column; justify-content: center; align-items: center; color: #fff;">
              <div style="font-weight: 800; font-size: 1.3rem;">${top1.effectiveXp || 0} XP</div>
              <div style="font-size: 0.8rem;">Level ${top1.level || 1}</div>
            </div>
            <div style="text-align: center; margin-top: var(--space-sm); font-weight: 800; font-size: 1rem; color: var(--text-primary);">${window.uiUtils.escapeHtml(top1.name)}</div>
          </div>

          <!-- 3rd Place -->
          <div class="podium-item" style="display: flex; flex-direction: column; align-items: center;">
            <div style="position: relative; margin-bottom: -15px; z-index: 2;">
              <div style="position: absolute; top: -15px; right: -5px; font-size: 1.5rem;">🥉</div>
              <div style="width: 70px; height: 70px; border-radius: 50%; border: 3px solid #cd7f32; background: var(--color-primary); color: white; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 1.5rem;">
                ${window.uiUtils.escapeHtml((top3.name || '3')[0])}
              </div>
            </div>
            <div style="background: linear-gradient(180deg, #cd7f32 0%, #a0522d 100%); width: 110px; height: 75px; border-radius: var(--radius-md) var(--radius-md) 0 0; display: flex; flex-direction: column; justify-content: center; align-items: center; color: #fff;">
              <div style="font-weight: 800; font-size: 1.1rem;">${top3.effectiveXp || 0} XP</div>
              <div style="font-size: 0.75rem;">Level ${top3.level || 1}</div>
            </div>
            <div style="text-align: center; margin-top: var(--space-sm); font-weight: 700; font-size: 0.9rem; color: var(--text-primary);">${window.uiUtils.escapeHtml(top3.name)}</div>
          </div>
        </div>

        <!-- Student Rankings Table -->
        <div class="leaderboard-list">
          <div class="list-header" style="display: grid; grid-template-columns: 60px 1fr 100px 120px; padding: var(--space-sm) var(--space-md); border-bottom: 2px solid var(--border-color); color: var(--text-muted); font-size: 0.85rem; font-weight: bold;">
            <div>Rank</div>
            <div>Student</div>
            <div>Level</div>
            <div style="text-align: right;">Total XP</div>
          </div>

          ${students.map((u, index) => {
            const isMe = session && session.email === u.email;
            return `
              <div style="display: grid; grid-template-columns: 60px 1fr 100px 120px; padding: var(--space-md); border-bottom: 1px solid var(--border-color); align-items: center; background: ${isMe ? 'rgba(79, 70, 229, 0.15)' : 'transparent'}; border-left: ${isMe ? '4px solid var(--color-primary)' : '4px solid transparent'}; border-radius: 4px;">
                <div style="font-weight: bold; color: ${index < 3 ? 'var(--color-gold)' : 'var(--text-muted)'}; font-size: 1rem;">
                  #${index + 1}
                </div>
                <div style="display: flex; align-items: center; gap: var(--space-md);">
                  <div style="width: 36px; height: 36px; border-radius: 50%; background: var(--color-primary); color: white; display: flex; align-items: center; justify-content: center; font-weight: bold;">
                    ${window.uiUtils.escapeHtml((u.name || 'S')[0])}
                  </div>
                  <div>
                    <span style="font-weight: bold; color: var(--text-primary);">${window.uiUtils.escapeHtml(u.name)} ${isMe ? '<span style="color: var(--color-primary); font-size: 0.8rem;">(You)</span>' : ''}</span>
                  </div>
                </div>
                <div style="font-weight: 600; color: var(--text-secondary);">Level ${u.level || 1}</div>
                <div style="text-align: right; font-weight: 800; color: var(--color-primary); font-size: 1.05rem;">${u.effectiveXp || 0} XP</div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  return {
    render: function(container) {
      
      if (container) {
        container.innerHTML = renderLeaderboard();
        container.querySelectorAll('.lb-filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                _filter = e.currentTarget.getAttribute('data-filter');
                window.StudentTabLeaderboard.render(container);
            });
        });
      }

    },
    init: function(container) {
      
      if (container) {
        container.innerHTML = renderLeaderboard();
        container.querySelectorAll('.lb-filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                _filter = e.currentTarget.getAttribute('data-filter');
                window.StudentTabLeaderboard.render(container);
            });
        });
      }

    }
  };
})();
