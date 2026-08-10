window.document.addEventListener('DOMContentLoaded', () => {
    // 1. Init DB
    if (window.db) window.db.init();

    // 2. Apply saved theme
    const savedTheme = window.storageManager
        ? window.storageManager.getItem('theme')
        : localStorage.getItem('apex_theme');
    if (savedTheme) document.documentElement.setAttribute('data-theme', savedTheme);

    // 3. Check Auth Guard
    const session = window.authManager ? window.authManager.getSession() : null;
    if (!session) { window.location.href = '../index.html'; return; }
    if (session.role !== 'teacher' && session.role !== 'admin') {
        window.location.href = '../index.html';
        return;
    }

    // 4. Setup UI Info
    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    set('sidebarName', session.name);

    // 5. Update Avatar UI
    const teachers = window.db ? window.db.getData('teachers') : [];
    const teacherRec = teachers.find(t => t.email === session.email) || {};
    const sidebarAvatar = document.getElementById('sidebarAvatar');
    if (sidebarAvatar) {
        if (teacherRec.photo || session.avatarUrl) {
            sidebarAvatar.style.backgroundImage = `url('${teacherRec.photo || session.avatarUrl}')`;
            sidebarAvatar.style.backgroundSize = 'cover';
            sidebarAvatar.style.backgroundPosition = 'center';
            sidebarAvatar.textContent = '';
        } else {
            sidebarAvatar.style.backgroundImage = 'none';
            sidebarAvatar.textContent = (session.name || 'T')[0].toUpperCase();
        }
    }

    // 6. Setup Router
    const moduleMap = {
        'dashboard':     window.TeacherTabDashboard,
        'sessions':      window.TeacherTabSessions,
        'chat':          window.TeacherTabChat,
        'live':          window.TeacherTabLive,
        'modules':       window.TeacherTabModules,
        'recordings':    window.TeacherTabRecordings,
        'materials':     window.TeacherTabMaterials,
        'announcements': window.TeacherTabAnnouncements,
        'profile':       window.TeacherTabProfile
    };

    let router = null;
    if (window.TabRouter) {
        router = new window.TabRouter('dashboard', moduleMap, '.dash-content');
        router.init();
        window.teacherRouter = router;
    }

    // 7. Wire up nav-item clicks
    document.querySelectorAll('.nav-item[data-tab]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const tab = link.getAttribute('data-tab');
            if (router) router.switchTab(tab);
            if (window.audioEngine) window.audioEngine.play('click');
        });
    });

    // 8. Theme toggle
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

    // 9. Sound toggle
    if (window.audioEngine) {
        window.audioEngine.attachVolumeControl('btnSoundToggle');
    }

    // 10. Logout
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
});
