window.document.addEventListener('DOMContentLoaded', () => {
    // 1. Init DB
    if (window.db) window.db.init();

    // 2. Apply saved theme
    const savedTheme = window.storageManager
        ? window.storageManager.getItem('theme')
        : localStorage.getItem('apex_theme');
    if (savedTheme) document.documentElement.setAttribute('data-theme', savedTheme);

    // 3. Check Auth
    const session = window.authManager ? window.authManager.getSession() : null;
    if (!session) { window.location.href = '../index.html'; return; }
    if (session.role === 'admin') { window.location.href = '../admin/index.html'; return; }

    // 4. Setup UI info (safely — elements may not always exist)
    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    set('sidebarName', session.name);

    window.updateStudentAvatarHeaderUI = function() {
        const sess = window.authManager ? window.authManager.getSession() : null;
        if (!sess) return;
        const usrs = window.db ? window.db.getData('users') : [];
        const uRec = usrs.find(u => u.email === sess.email) || {};
        const avatarUrl = uRec.avatarUrl || sess.avatarUrl;
        const initial = (sess.name || uRec.name || 'S')[0].toUpperCase();

        const sidebarAvatar = document.getElementById('sidebarAvatar');
        if (sidebarAvatar) {
            if (avatarUrl) {
                sidebarAvatar.style.backgroundImage = `url('${avatarUrl}')`;
                sidebarAvatar.style.backgroundSize = 'cover';
                sidebarAvatar.style.backgroundPosition = 'center';
                sidebarAvatar.textContent = '';
            } else {
                sidebarAvatar.style.backgroundImage = 'none';
                sidebarAvatar.textContent = initial;
            }
        }
    };
    window.updateStudentAvatarHeaderUI();

    window.updateStudentWhatsAppSupportUI = function() {
        const siteSettings = window.db ? (window.db.getData('siteSettings') || {}) : {};
        const rawNum = siteSettings.whatsapp || siteSettings.phone || '94771234567';
        let cleanNum = rawNum.replace(/\D/g, '');
        if (cleanNum.startsWith('0')) cleanNum = '94' + cleanNum.substring(1);
        if (!cleanNum) cleanNum = '94771234567';
        
        const waUrl = `https://wa.me/${cleanNum}?text=Hi%20Apex%20ICT%20Academy%2C%20I%20need%20support!`;
        
        document.querySelectorAll('.whatsapp-float, #global-wa-float-btn, [data-wa-btn]').forEach(el => {
            el.href = waUrl;
        });
    };
    window.updateStudentWhatsAppSupportUI();

    // Get fresh XP from DB
    const users = window.db ? window.db.getData('users') : [];
    const userRecord = users.find(u => u.email === session.email) || {};
    const xp = userRecord.xp || 0;
    const level = window.gamificationEngine ? window.gamificationEngine.getLevel(xp) : 1;
    set('sidebarFooterXP', xp);
    set('headerXP', xp);
    set('sidebarLevel', level);

    // 5. Setup Router
    const moduleMap = {
        'dashboard':    window.StudentTabDashboard,
        'courses':      window.StudentTabCourses,
        'sandbox':      window.StudentTabSandbox,
        'assignments':  window.StudentTabAssignments,
        'community':    window.StudentTabCommunity,
        'teachers':     window.StudentTabTeachers,
        'leaderboard':  window.StudentTabLeaderboard,
        'analytics':    window.StudentTabAnalytics,
        'profile':      window.StudentTabProfile
    };

    let router = null;
    if (window.TabRouter) {
        router = new window.TabRouter('dashboard', moduleMap, '.dash-content');
        router.init();
    }

    // 6. Wire up nav-item clicks (data-tab based navigation)
    document.querySelectorAll('.nav-item[data-tab]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const tab = link.getAttribute('data-tab');
            if (router) router.switchTab(tab);
            if (window.audioEngine) window.audioEngine.play('click');
        });
    });

    // 7. Theme toggle
    const btnTheme = document.getElementById('btnThemeToggle');
    if (btnTheme) {
        btnTheme.addEventListener('click', () => {
            const root = document.documentElement;
            const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            root.setAttribute('data-theme', next);
            if (window.storageManager) window.storageManager.setItem('theme', next);
            btnTheme.querySelector('i').className = next === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
            if (window.audioEngine) window.audioEngine.play('toggle');
        });
    }

    // 8. Sound toggle & volume control
    if (window.audioEngine) {
        window.audioEngine.attachVolumeControl('btnSoundToggle');
    }

    // 8.5 Student User Guide Button
    const btnStudentGuide = document.getElementById('btnStudentGuide');
    if (btnStudentGuide) {
        btnStudentGuide.addEventListener('click', () => {
            if (window.audioEngine) window.audioEngine.play('click');
            if (window.StudentGuideModal) window.StudentGuideModal.show();
            else alert('Student Guide module loading...');
        });
    }

    // 9. Logout
    const btnLogout = document.getElementById('btnLogout');
    if (btnLogout) {
        btnLogout.addEventListener('click', () => {
            if (window.audioEngine) window.audioEngine.play('click');
            if (window.authManager) {
                window.authManager.logout();
            } else {
                localStorage.removeItem('apex_session');
                localStorage.removeItem('apex_session_token');
                try { sessionStorage.clear(); } catch(e) {}
                window.location.href = '../index.html';
            }
        });
    }

    // 10. Search logic
    const topSearchInput = document.getElementById('topSearchInput');
    if (topSearchInput) {
        topSearchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                alert('Search triggered: ' + topSearchInput.value);
            }
        });
    }

    // 11. Notification Dropdown
    const btnNotifications = document.getElementById('btnNotifications');
    const notificationDropdown = document.getElementById('notificationDropdown');
    if (btnNotifications && notificationDropdown) {
        btnNotifications.addEventListener('click', (e) => {
            e.stopPropagation();
            const isVisible = notificationDropdown.style.display === 'block';
            notificationDropdown.style.display = isVisible ? 'none' : 'block';
        });
        document.addEventListener('click', (e) => {
            if (!notificationDropdown.contains(e.target) && !btnNotifications.contains(e.target)) {
                notificationDropdown.style.display = 'none';
            }
        });
    }
});

