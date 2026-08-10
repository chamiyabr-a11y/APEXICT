window.StudentTabProfile = (function() {

  function getUser() {
    const session = window.authManager ? window.authManager.getSession() : null;
    const users = window.db ? (window.db.getData('users') || []) : [];
    return users.find(u => u.email === (session?.email)) || {
      name: session?.name || 'Sajith Fernando',
      email: session?.email || 'sajith@gmail.com',
      phone: '0714555513',
      address: 'No. 45, Kandy Road, Malabe',
      bio: '',
      school: '',
      grade: '',
      xp: 350,
      level: 4,
      streak: 0,
      badges: [],
      joined: null,
      notifications: true
    };
  }

  function xpForLevel(level) {
    // Simple curve: each level needs level * 100 XP
    return level * 100;
  }

  function renderProfile() {
    const user = getUser();
    const level = user.level || 1;
    const xp = user.xp || 0;
    const nextLevelXp = xpForLevel(level);
    const prevLevelXp = xpForLevel(level - 1) || 0;
    const progressPct = Math.max(0, Math.min(100, Math.round(((xp - prevLevelXp) / (nextLevelXp - prevLevelXp)) * 100)));
    
    const allBadges = window.db ? (window.db.getData('badges') || []) : [];
    const quizResults = window.db ? (window.db.getData('quizResults') || []) : [];
    const activityLogs = window.db ? (window.db.getData('activityLogs') || []) : [];
    const forumPosts = window.db ? (window.db.getData('forumPosts') || []) : [];
    
    const myQuizzes = quizResults.filter(q => q.user === user.email);
    const myLogs = activityLogs.filter(l => l.userEmail === user.email);
    const myPosts = forumPosts.filter(p => p.authorEmail === user.email);
    
    let earnedBadgeIds = user.earnedBadges || [];
    if (user.email) earnedBadgeIds.push('b1'); // First Step
    if (myQuizzes.some(q => q.score === 100)) earnedBadgeIds.push('b2'); // Quiz Master
    if (myLogs.some(l => l.action && l.action.includes('Sandbox'))) earnedBadgeIds.push('b3'); // Code Ninja
    if ((user.streak || 0) >= 3) earnedBadgeIds.push('b4'); // Streak Warrior
    if ((user.level || 1) >= 5) earnedBadgeIds.push('b5'); // Top Scholar
    if (myPosts.length > 0) earnedBadgeIds.push('b6'); // Community Helper

    const badgesData = allBadges.length > 0 ? allBadges : [
      { id: 'b1', name: 'First Step', icon: '🐣' },
      { id: 'b2', name: 'Quiz Master', icon: '💯' },
      { id: 'b3', name: 'Code Ninja', icon: '💻' },
      { id: 'b4', name: 'Streak Warrior', icon: '🔥' },
      { id: 'b5', name: 'Top Scholar', icon: '🎓' },
      { id: 'b6', name: 'Community Helper', icon: '🤝' }
    ];

    const joinedLabel = user.joined ? new Date(user.joined).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

    return `
      <div style="display: grid; grid-template-columns: 1fr; gap: var(--space-xl); max-width: 900px; margin: 0 auto;">

        <!-- Hero / Identity Card -->
        <div style="background: linear-gradient(135deg, var(--color-primary), var(--color-secondary)); border-radius: var(--radius-lg); padding: var(--space-xl) var(--space-xl) calc(var(--space-xl) + 8px); box-shadow: var(--shadow-md); display: flex; flex-direction: column; align-items: center; text-align: center; position: relative; overflow: hidden;">
          <!-- Decorative blobs -->
          <div style="position: absolute; top: -40px; right: -40px; width: 160px; height: 160px; border-radius: 50%; background: rgba(255,255,255,0.07); pointer-events: none;"></div>
          <div style="position: absolute; bottom: -50px; left: -30px; width: 200px; height: 200px; border-radius: 50%; background: rgba(255,255,255,0.05); pointer-events: none;"></div>

          <!-- Avatar wrapper (centered, photo bottom half) -->
          <div style="position: relative; width: 108px; height: 108px; margin-bottom: var(--space-md);">
            <input type="file" id="prof-avatar-file" accept="image/*" style="display: none;">
            ${user.avatarUrl ? `
              <img id="prof-avatar-img" src="${user.avatarUrl}" alt="Avatar" style="width: 108px; height: 108px; border-radius: 50%; object-fit: cover; border: 4px solid rgba(255,255,255,0.9); box-shadow: 0 8px 24px rgba(0,0,0,0.35);">
            ` : `
              <div id="prof-avatar-fallback" style="width: 108px; height: 108px; border-radius: 50%; background: rgba(255,255,255,0.2); backdrop-filter: blur(6px); color: #fff; display: flex; align-items: center; justify-content: center; font-size: 2.6rem; font-weight: 800; border: 4px solid rgba(255,255,255,0.85); box-shadow: 0 8px 24px rgba(0,0,0,0.25);">
                ${window.uiUtils.escapeHtml((user.name || 'S')[0].toUpperCase())}
              </div>
            `}
            <!-- Camera / upload button at bottom-right of avatar -->
            <button type="button" onclick="document.getElementById('prof-avatar-file').click()" title="Upload / Change Profile Photo" style="position: absolute; bottom: 2px; right: 2px; background: #fff; color: #4f46e5; border: none; width: 34px; height: 34px; border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 0.9rem; box-shadow: 0 4px 12px rgba(0,0,0,0.4); transition: transform 0.2s;" onmouseover="this.style.transform='scale(1.15)'" onmouseout="this.style.transform='scale(1)'">
              📷
            </button>
          </div>

          <!-- Remove photo link (only if photo set) -->
          ${user.avatarUrl ? `
            <button id="btn-remove-avatar" type="button" style="background: none; border: none; color: rgba(255,255,255,0.65); font-size: 0.72rem; cursor: pointer; text-decoration: underline; margin-top: -8px; margin-bottom: 6px; padding: 0;">Remove photo</button>
          ` : ''}

          <!-- Name & email below avatar -->
          <div style="color: #fff;">
            <div style="font-size: 1.5rem; font-weight: 800; letter-spacing: -0.3px;">${window.uiUtils.escapeHtml(user.name || '')}</div>
            <div style="opacity: 0.8; font-size: 0.88rem; margin-top: 3px;">${window.uiUtils.escapeHtml(user.email || '')}</div>
            <div style="display: flex; align-items: center; justify-content: center; gap: var(--space-sm); margin-top: var(--space-md); flex-wrap: wrap;">
              <span style="background: rgba(255,255,255,0.2); padding: 4px 12px; border-radius: 999px; font-size: 0.75rem; font-weight: bold;">🏆 Level ${level} Scholar</span>
              <span style="background: rgba(255,255,255,0.2); padding: 4px 12px; border-radius: 999px; font-size: 0.75rem; font-weight: bold;">🔥 ${user.streak || 0} day streak</span>
              <span style="background: rgba(255,255,255,0.2); padding: 4px 12px; border-radius: 999px; font-size: 0.75rem; font-weight: bold;">📅 Joined ${joinedLabel}</span>
            </div>
            <div style="margin-top: var(--space-md); max-width: 360px; margin-left: auto; margin-right: auto;">
              <div style="display: flex; justify-content: space-between; font-size: 0.75rem; color: rgba(255,255,255,0.85); margin-bottom: 4px;">
                <span>${xp} XP</span>
                <span>${nextLevelXp} XP to Level ${level + 1}</span>
              </div>
              <div style="width: 100%; height: 8px; background: rgba(255,255,255,0.25); border-radius: 999px; overflow: hidden;">
                <div style="width: ${progressPct}%; height: 100%; background: #fff; border-radius: 999px;"></div>
              </div>
            </div>
          </div>
        </div>


        <!-- Stats Row -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: var(--space-md);">
          <div style="background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-lg); padding: var(--space-lg); text-align: center;">
            <div style="font-size: 1.5rem; font-weight: 800; color: var(--color-primary);">${xp}</div>
            <div style="font-size: 0.8rem; color: var(--text-muted); margin-top: 2px;">Total XP</div>
          </div>
          <div style="background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-lg); padding: var(--space-lg); text-align: center;">
            <div style="font-size: 1.5rem; font-weight: 800; color: var(--color-primary);">${level}</div>
            <div style="font-size: 0.8rem; color: var(--text-muted); margin-top: 2px;">Current Level</div>
          </div>
          <div style="background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-lg); padding: var(--space-lg); text-align: center;">
            <div style="font-size: 1.5rem; font-weight: 800; color: var(--color-primary);">${user.streak || 0}</div>
            <div style="font-size: 0.8rem; color: var(--text-muted); margin-top: 2px;">Day Streak</div>
          </div>
          <div style="background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-lg); padding: var(--space-lg); text-align: center;">
            <div style="font-size: 1.5rem; font-weight: 800; color: var(--color-primary);">${earnedBadgeIds.length}</div>
            <div style="font-size: 0.8rem; color: var(--text-muted); margin-top: 2px;">Badges Earned</div>
          </div>
        </div>

        <!-- 🎓 Virtual Student ID Card -->
        <div style="background: var(--bg-surface); border-radius: var(--radius-lg); padding: var(--space-xl); box-shadow: var(--shadow-md); border: 1px solid var(--border-color);">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: var(--space-lg); flex-wrap: wrap; gap: var(--space-sm);">
            <h2 style="margin: 0; color: var(--text-primary); font-size: 1.15rem;">🎓 Virtual Student ID Card</h2>
            <button id="btn-download-id-card" style="padding: 8px 18px; background: linear-gradient(135deg, var(--color-primary), var(--color-purple)); color: #fff; border: none; border-radius: var(--radius-md); font-weight: 700; cursor: pointer; font-size: 0.85rem; box-shadow: 0 4px 12px rgba(79,70,229,0.35); transition: transform 0.2s;" onmouseover="this.style.transform='scale(1.04)'" onmouseout="this.style.transform='scale(1)'">📥 Save as Image</button>
          </div>
          <!-- ID Card Preview -->
          <div id="student-id-card" style="max-width: 380px; margin: 0 auto; background: linear-gradient(135deg, #1e1b4b, #312e81); border-radius: 16px; padding: 28px 24px; box-shadow: 0 12px 40px rgba(0,0,0,0.5); position: relative; overflow: hidden; color: #fff;">
            <!-- Decorative circles -->
            <div style="position: absolute; top: -30px; right: -30px; width: 140px; height: 140px; border-radius: 50%; background: rgba(255,255,255,0.05);"></div>
            <div style="position: absolute; bottom: -40px; left: -20px; width: 160px; height: 160px; border-radius: 50%; background: rgba(255,255,255,0.04);"></div>
            <!-- Header -->
            <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 20px; border-bottom: 1px solid rgba(255,255,255,0.2); padding-bottom: 14px;">
              <div style="font-size: 1.4rem; font-weight: 900; letter-spacing: -0.5px;">APEX ICT</div>
              <div style="font-size: 0.7rem; color: rgba(255,255,255,0.6); text-transform: uppercase; letter-spacing: 1px;">Student Portal</div>
              <div style="margin-left: auto; background: rgba(255,255,255,0.15); padding: 3px 10px; border-radius: 999px; font-size: 0.7rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px;">Level ${level} Scholar</div>
            </div>
            <!-- Body -->
            <div style="display: flex; gap: 18px; align-items: flex-start;">
              ${user.avatarUrl
                ? `<img src="${user.avatarUrl}" style="width: 72px; height: 72px; border-radius: 12px; object-fit: cover; border: 2px solid rgba(255,255,255,0.4); flex-shrink: 0;">`
                : `<div style="width: 72px; height: 72px; border-radius: 12px; background: rgba(255,255,255,0.15); display: flex; align-items: center; justify-content: center; font-size: 2rem; font-weight: 900; border: 2px solid rgba(255,255,255,0.3); flex-shrink: 0;">${window.uiUtils.escapeHtml((user.name || 'S')[0].toUpperCase())}</div>`
              }
              <div>
                <div style="font-size: 1.25rem; font-weight: 800; margin-bottom: 4px;">${window.uiUtils.escapeHtml(user.name || '')}</div>
                <div style="font-size: 0.75rem; color: rgba(255,255,255,0.6); margin-bottom: 2px;">${window.uiUtils.escapeHtml(user.email || '')}</div>
                ${user.school ? `<div style="font-size: 0.75rem; color: rgba(255,255,255,0.55);">🏫 ${window.uiUtils.escapeHtml(user.school)}</div>` : ''}
                ${user.grade ? `<div style="font-size: 0.75rem; color: rgba(255,255,255,0.55);">📚 ${window.uiUtils.escapeHtml(user.grade)}</div>` : ''}
                ${user.address ? `<div style="font-size: 0.75rem; color: rgba(255,255,255,0.55);">🏠 ${window.uiUtils.escapeHtml(user.address)}</div>` : ''}
              </div>
            </div>
            <!-- Footer stats -->
            <div style="display: flex; gap: 12px; margin-top: 18px; padding-top: 14px; border-top: 1px solid rgba(255,255,255,0.15);">
              <div style="text-align: center; flex: 1;">
                <div style="font-size: 1.1rem; font-weight: 800; color: #a5b4fc;">${xp}</div>
                <div style="font-size: 0.65rem; color: rgba(255,255,255,0.5); text-transform: uppercase;">Total XP</div>
              </div>
              <div style="text-align: center; flex: 1;">
                <div style="font-size: 1.1rem; font-weight: 800; color: #6ee7b7;">${user.streak || 0}</div>
                <div style="font-size: 0.65rem; color: rgba(255,255,255,0.5); text-transform: uppercase;">Day Streak</div>
              </div>
              <div style="text-align: center; flex: 1;">
                <div style="font-size: 1.1rem; font-weight: 800; color: #fde68a;">${earnedBadgeIds.length}</div>
                <div style="font-size: 0.65rem; color: rgba(255,255,255,0.5); text-transform: uppercase;">Badges</div>
              </div>
            </div>
          </div>
        </div>

                <!-- Badges -->
        <div style="background: var(--bg-surface); border-radius: var(--radius-lg); padding: var(--space-xl); box-shadow: var(--shadow-md); border: 1px solid var(--border-color);">
          <h2 style="margin: 0 0 var(--space-lg) 0; color: var(--text-primary); font-size: 1.15rem;">🎖️ Badges</h2>
          <div style="display: flex; gap: var(--space-md); flex-wrap: wrap;">
            ${badgesData.map(b => {
              const isEarned = earnedBadgeIds.includes(b.id) || (user.badges && user.badges.some(ub => ub.id === b.id));
              const styleStr = isEarned 
                ? 'border: 2px solid var(--color-secondary); box-shadow: 0 0 10px var(--color-secondary); opacity: 1; filter: grayscale(0%);'
                : 'border: 2px solid var(--border-color); opacity: 0.4; filter: grayscale(100%); position: relative;';
              
              return `
              <div style="display: flex; flex-direction: column; align-items: center; gap: 4px; width: 80px;">
                <div style="width: 56px; height: 56px; border-radius: 50%; background: var(--bg-surface-elevated); display: flex; align-items: center; justify-content: center; font-size: 1.5rem; ${styleStr}">
                  ${window.uiUtils.escapeHtml(b.icon || '🏅')}
                  ${!isEarned ? '<div style="position:absolute;bottom:-4px;right:-4px;font-size:1rem;background:var(--bg-surface);border-radius:50%;width:20px;height:20px;display:flex;align-items:center;justify-content:center;">🔒</div>' : ''}
                </div>
                <span style="font-size: 0.7rem; text-align: center; color: var(--text-muted);">${window.uiUtils.escapeHtml(b.name || '')}</span>
              </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Profile Info -->
        <div style="background: var(--bg-surface); border-radius: var(--radius-lg); padding: var(--space-xl); box-shadow: var(--shadow-md); border: 1px solid var(--border-color);">
          <h2 style="margin: 0 0 var(--space-lg) 0; color: var(--text-primary); font-size: 1.15rem;">👤 Student Profile Information</h2>

          <form id="profile-edit-form" style="display: flex; flex-direction: column; gap: var(--space-lg);">
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: var(--space-md);">
              <div style="display: flex; flex-direction: column; gap: 4px;">
                <label style="color: var(--text-muted); font-size: 0.85rem; font-weight: bold;">Full Name</label>
                <input type="text" id="prof-name" value="${window.uiUtils.escapeHtml(user.name || '')}" style="background: var(--bg-main); color: var(--text-primary); border: 1px solid var(--border-color); padding: var(--space-sm); border-radius: var(--radius-md);" required>
              </div>

              <div style="display: flex; flex-direction: column; gap: 4px;">
                <label style="color: var(--text-muted); font-size: 0.85rem; font-weight: bold;">Email Address</label>
                <input type="email" value="${window.uiUtils.escapeHtml(user.email || '')}" disabled style="background: var(--bg-surface-elevated); color: var(--text-muted); border: 1px solid var(--border-color); padding: var(--space-sm); border-radius: var(--radius-md); cursor: not-allowed;">
              </div>

              <div style="display: flex; flex-direction: column; gap: 4px;">
                <label style="color: var(--text-muted); font-size: 0.85rem; font-weight: bold;">Phone Number</label>
                <input type="tel" id="prof-phone" value="${window.uiUtils.escapeHtml(user.phone || '')}" style="background: var(--bg-main); color: var(--text-primary); border: 1px solid var(--border-color); padding: var(--space-sm); border-radius: var(--radius-md);">
              </div>

              <div style="display: flex; flex-direction: column; gap: 4px;">
                <label style="color: var(--text-muted); font-size: 0.85rem; font-weight: bold;">School</label>
                <input type="text" id="prof-school" value="${window.uiUtils.escapeHtml(user.school || '')}" placeholder="e.g. Royal College" style="background: var(--bg-main); color: var(--text-primary); border: 1px solid var(--border-color); padding: var(--space-sm); border-radius: var(--radius-md);">
              </div>

              <div style="display: flex; flex-direction: column; gap: 4px;">
                <label style="color: var(--text-muted); font-size: 0.85rem; font-weight: bold;">Grade / Year</label>
                <input type="text" id="prof-grade" value="${window.uiUtils.escapeHtml(user.grade || '')}" placeholder="e.g. Grade 11" style="background: var(--bg-main); color: var(--text-primary); border: 1px solid var(--border-color); padding: var(--space-sm); border-radius: var(--radius-md);">
              </div>

              <div style="display: flex; flex-direction: column; gap: 4px;">
                <label style="color: var(--text-muted); font-size: 0.85rem; font-weight: bold;">Residential Address</label>
                <input type="text" id="prof-address" value="${window.uiUtils.escapeHtml(user.address || '')}" placeholder="e.g. No. 45, Kandy Road, Malabe" style="background: var(--bg-main); color: var(--text-primary); border: 1px solid var(--border-color); padding: var(--space-sm); border-radius: var(--radius-md);">
              </div>

              <div style="display: flex; flex-direction: column; gap: 4px;">
                <label style="color: var(--text-muted); font-size: 0.85rem; font-weight: bold;">XP Score</label>
                <input type="text" value="${xp} XP" disabled style="background: var(--bg-surface-elevated); color: var(--color-primary); font-weight: bold; border: 1px solid var(--border-color); padding: var(--space-sm); border-radius: var(--radius-md); cursor: not-allowed;">
              </div>
            </div>

            <div style="display: flex; flex-direction: column; gap: 4px;">
              <label style="color: var(--text-muted); font-size: 0.85rem; font-weight: bold;">About Me</label>
              <textarea id="prof-bio" rows="3" placeholder="Tell others a bit about yourself..." style="background: var(--bg-main); color: var(--text-primary); border: 1px solid var(--border-color); padding: var(--space-sm); border-radius: var(--radius-md); resize: vertical; font-family: inherit;">${window.uiUtils.escapeHtml(user.bio || '')}</textarea>
            </div>

            <div style="text-align: right;">
              <button type="submit" style="background: var(--color-primary); color: #fff; border: none; padding: var(--space-sm) var(--space-xl); border-radius: var(--radius-md); font-weight: bold; cursor: pointer;">
                Save Profile Changes
              </button>
            </div>
          </form>
        </div>

        <!-- Security -->
        <div style="background: var(--bg-surface); border-radius: var(--radius-lg); padding: var(--space-xl); box-shadow: var(--shadow-md); border: 1px solid var(--border-color);">
          <h2 style="margin: 0 0 var(--space-lg) 0; color: var(--text-primary); font-size: 1.15rem;">🔒 Account Security</h2>
          <form id="password-change-form" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: var(--space-md); align-items: end;">
            <div style="display: flex; flex-direction: column; gap: 4px;">
              <label style="color: var(--text-muted); font-size: 0.85rem; font-weight: bold;">Current Password</label>
              <div class="password-input-wrapper">
                <input type="password" id="prof-current-password" style="background: var(--bg-main); color: var(--text-primary); border: 1px solid var(--border-color); padding: var(--space-sm); border-radius: var(--radius-md);" required>
                <button type="button" class="password-toggle-btn" data-password-toggle="prof-current-password" onclick="togglePasswordVisibility('prof-current-password', this)" title="Show Password" aria-label="Show password">
                  <i class="fa-solid fa-eye"></i>
                </button>
              </div>
            </div>
            <div style="display: flex; flex-direction: column; gap: 4px;">
              <label style="color: var(--text-muted); font-size: 0.85rem; font-weight: bold;">New Password</label>
              <div class="password-input-wrapper">
                <input type="password" id="prof-new-password" minlength="6" style="background: var(--bg-main); color: var(--text-primary); border: 1px solid var(--border-color); padding: var(--space-sm); border-radius: var(--radius-md);" required>
                <button type="button" class="password-toggle-btn" data-password-toggle="prof-new-password" onclick="togglePasswordVisibility('prof-new-password', this)" title="Show Password" aria-label="Show password">
                  <i class="fa-solid fa-eye"></i>
                </button>
              </div>
            </div>
            <div style="grid-column: 1 / -1; text-align: right;">
              <button type="submit" style="background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); padding: var(--space-sm) var(--space-xl); border-radius: var(--radius-md); font-weight: bold; cursor: pointer;">
                Update Password
              </button>
            </div>
          </form>
        </div>

        <!-- System Preferences -->
        <div style="background: var(--bg-surface); border-radius: var(--radius-lg); padding: var(--space-xl); box-shadow: var(--shadow-md); border: 1px solid var(--border-color);">
          <h2 style="margin: 0 0 var(--space-lg) 0; color: var(--text-primary); font-size: 1.15rem;">⚙️ Platform Preferences</h2>

          <div style="display: flex; flex-direction: column; gap: var(--space-md);">
            <div style="display: flex; justify-content: space-between; align-items: center; padding-bottom: var(--space-md); border-bottom: 1px solid var(--border-color);">
              <div>
                <div style="font-weight: bold; color: var(--text-primary);">Theme Preference</div>
                <div style="font-size: 0.85rem; color: var(--text-muted);">Toggle between Dark and Light portal themes.</div>
              </div>
              <button id="prof-btn-theme" style="padding: var(--space-sm) var(--space-md); background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: var(--radius-md); cursor: pointer; font-weight: bold;">
                Toggle Theme
              </button>
            </div>

            <div style="display: flex; justify-content: space-between; align-items: center; padding-bottom: var(--space-md); border-bottom: 1px solid var(--border-color);">
              <div>
                <div style="font-weight: bold; color: var(--text-primary);">Sound Effects</div>
                <div style="font-size: 0.85rem; color: var(--text-muted);">Play audio feedback on quiz answers and button clicks.</div>
              </div>
              <button id="prof-btn-sound" style="padding: var(--space-sm) var(--space-md); background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: var(--radius-md); cursor: pointer; font-weight: bold;">
                Toggle Sound
              </button>
            </div>

            <div style="display: flex; justify-content: space-between; align-items: center;">
              <div>
                <div style="font-weight: bold; color: var(--text-primary);">Notifications</div>
                <div style="font-size: 0.85rem; color: var(--text-muted);">Receive reminders about new lessons and quizzes.</div>
              </div>
              <button id="prof-btn-notifications" data-enabled="${user.notifications !== false}" style="padding: var(--space-sm) var(--space-md); background: ${user.notifications !== false ? 'var(--color-primary)' : 'var(--bg-surface-elevated)'}; color: ${user.notifications !== false ? '#fff' : 'var(--text-primary)'}; border: 1px solid var(--border-color); border-radius: var(--radius-md); cursor: pointer; font-weight: bold;">
                ${user.notifications !== false ? 'Enabled' : 'Disabled'}
              </button>
            </div>
          </div>
        </div>

        <!-- Danger Zone -->
        <div style="background: var(--bg-surface); border-radius: var(--radius-lg); padding: var(--space-xl); box-shadow: var(--shadow-md); border: 1px solid #e5484d55;">
          <h2 style="margin: 0 0 var(--space-md) 0; color: #e5484d; font-size: 1.15rem;">⚠️ Danger Zone</h2>
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: var(--space-md);">
            <div style="font-size: 0.85rem; color: var(--text-muted);">Log out of your account on this device, or permanently delete your account and all progress.</div>
            <div style="display: flex; gap: var(--space-sm);">
              <button id="prof-btn-logout" style="padding: var(--space-sm) var(--space-lg); background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: var(--radius-md); cursor: pointer; font-weight: bold;">Log Out</button>
              <button id="prof-btn-delete" style="padding: var(--space-sm) var(--space-lg); background: #e5484d; color: #fff; border: none; border-radius: var(--radius-md); cursor: pointer; font-weight: bold;">Delete Account</button>
            </div>
          </div>
        </div>

      </div>
    `;
  }

  function bindEvents(container) {
    // Avatar File Input Handler
    const avatarInput = container.querySelector('#prof-avatar-file');
    if (avatarInput) {
      avatarInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = (evt) => {
            const dataUrl = evt.target.result;
            const session = window.authManager ? window.authManager.getSession() : null;
            if (session) {
              const users = window.db.getData('users') || [];
              const u = users.find(x => x.email === session.email);
              if (u) {
                u.avatarUrl = dataUrl;
                window.db.setData('users', users);
                session.avatarUrl = dataUrl;
                if (window.storageManager) window.storageManager.setItem('session', session);
                if (window.updateStudentAvatarHeaderUI) window.updateStudentAvatarHeaderUI();
                if (window.uiUtils) window.uiUtils.showToast('✅ Profile photo updated successfully!', 'success');
                if (window.audioEngine) window.audioEngine.play('success');
                container.innerHTML = renderProfile();
                bindEvents(container);
              }
            }
          };
          reader.readAsDataURL(file);
        }
      });
    }

    const btnRemoveAvatar = container.querySelector('#btn-remove-avatar');
    if (btnRemoveAvatar) {
      btnRemoveAvatar.addEventListener('click', () => {
        const session = window.authManager ? window.authManager.getSession() : null;
        if (session) {
          const users = window.db.getData('users') || [];
          const u = users.find(x => x.email === session.email);
          if (u) {
            delete u.avatarUrl;
            window.db.setData('users', users);
            delete session.avatarUrl;
            if (window.storageManager) window.storageManager.setItem('session', session);
            if (window.updateStudentAvatarHeaderUI) window.updateStudentAvatarHeaderUI();
            if (window.uiUtils) window.uiUtils.showToast('Profile photo removed.', 'info');
            container.innerHTML = renderProfile();
            bindEvents(container);
          }
        }
      });
    }

    // Student ID Card Download (screenshot via blob URL)
    const btnDownloadCard = container.querySelector('#btn-download-id-card');
    if (btnDownloadCard) {
      btnDownloadCard.addEventListener('click', () => {
        const card = container.querySelector('#student-id-card');
        if (!card) return;
        // Use html2canvas if available, else print fallback
        if (window.html2canvas) {
          window.html2canvas(card, { scale: 2, useCORS: true, backgroundColor: null }).then(canvas => {
            const a = document.createElement('a');
            a.download = 'apex-student-id.png';
            a.href = canvas.toDataURL('image/png');
            a.click();
          });
        } else {
          // Fallback: open print dialog focused on card
          const w = window.open('', '_blank');
          if (w) {
            w.document.write(`<!DOCTYPE html><html><head><title>Student ID</title><style>body{margin:0;background:#1e1b4b;display:flex;align-items:center;justify-content:center;min-height:100vh;}@media print{body{background:white;}}</style></head><body>${card.outerHTML}</body></html>`);
            w.document.close();
            w.print();
          }
        }
      });
    }

    // Profile info form
    const form = container.querySelector('#profile-edit-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = container.querySelector('#prof-name').value.trim();
        const phone = container.querySelector('#prof-phone').value.trim();
        const school = container.querySelector('#prof-school').value.trim();
        const grade = container.querySelector('#prof-grade').value.trim();
        const address = container.querySelector('#prof-address') ? container.querySelector('#prof-address').value.trim() : '';
        const bio = container.querySelector('#prof-bio').value.trim();
        const session = window.authManager ? window.authManager.getSession() : null;

        if (!session) return;

        const users = window.db.getData('users') || [];
        const u = users.find(x => x.email === session.email);
        if (u) {
          u.name = name;
          u.phone = phone;
          u.school = school;
          u.grade = grade;
          u.address = address;
          u.bio = bio;
          window.db.setData('users', users);

          session.name = name;
          window.storageManager.setItem('session', session);
          if (window.updateStudentAvatarHeaderUI) window.updateStudentAvatarHeaderUI();

          if (window.uiUtils) window.uiUtils.showToast('✅ Profile updated successfully!', 'success');
          if (window.audioEngine) window.audioEngine.play('success');

          container.innerHTML = renderProfile();
          bindEvents(container);
        }
      });
    }

    // Password change form
    const pwForm = container.querySelector('#password-change-form');
    if (pwForm) {
      pwForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const current = container.querySelector('#prof-current-password').value;
        const next = container.querySelector('#prof-new-password').value;
        const session = window.authManager ? window.authManager.getSession() : null;

        if (!session) return;

        const users = window.db.getData('users') || [];
        const u = users.find(x => x.email === session.email);

        if (!u || u.password !== current) {
          if (window.uiUtils) window.uiUtils.showToast('Current password is incorrect.', 'error');
          return;
        }

        if (next.length < 6) {
          if (window.uiUtils) window.uiUtils.showToast('New password must be at least 6 characters.', 'error');
          return;
        }

        u.password = next;
        window.db.setData('users', users);
        pwForm.reset();

        if (window.uiUtils) window.uiUtils.showToast('Password updated successfully!', 'success');
        if (window.audioEngine) window.audioEngine.play('success');
      });
    }

    // Theme toggle
    const btnTheme = container.querySelector('#prof-btn-theme');
    if (btnTheme) {
      btnTheme.addEventListener('click', () => {
        const themeBtnHeader = document.getElementById('btn-theme-toggle');
        if (themeBtnHeader) themeBtnHeader.click();
      });
    }

    // Sound toggle
    const btnSound = container.querySelector('#prof-btn-sound');
    if (btnSound) {
      btnSound.addEventListener('click', () => {
        const soundBtnHeader = document.getElementById('btn-sound-toggle');
        if (soundBtnHeader) soundBtnHeader.click();
      });
    }

    // Notifications toggle
    const btnNotif = container.querySelector('#prof-btn-notifications');
    if (btnNotif) {
      btnNotif.addEventListener('click', () => {
        const session = window.authManager ? window.authManager.getSession() : null;
        if (!session) return;

        const users = window.db.getData('users') || [];
        const u = users.find(x => x.email === session.email);
        if (u) {
          u.notifications = !(u.notifications !== false);
          window.db.setData('users', users);
          if (window.uiUtils) window.uiUtils.showToast(
            u.notifications ? 'Notifications enabled.' : 'Notifications disabled.',
            'success'
          );
          // Re-render to reflect new state
          container.innerHTML = renderProfile();
          bindEvents(container);
        }
      });
    }

    // Logout
    const btnLogout = container.querySelector('#prof-btn-logout');
    if (btnLogout) {
      btnLogout.addEventListener('click', () => {
        if (window.authManager && window.authManager.logout) {
          window.authManager.logout();
        }
      });
    }

    // Delete account
    const btnDelete = container.querySelector('#prof-btn-delete');
    if (btnDelete) {
      btnDelete.addEventListener('click', () => {
        const confirmed = window.confirm('This will permanently delete your account and all progress. This cannot be undone. Continue?');
        if (!confirmed) return;

        const session = window.authManager ? window.authManager.getSession() : null;
        if (!session) return;

        let users = window.db.getData('users') || [];
        users = users.filter(u => u.email !== session.email);
        window.db.setData('users', users);

        if (window.authManager && window.authManager.logout) {
          window.authManager.logout();
        }
      });
    }
  }

  return {
    render: function(container) {
      if (container) {
        container.innerHTML = renderProfile();
        bindEvents(container);
      }
    },
    init: function(container) { this.render(container); }
  };
})();