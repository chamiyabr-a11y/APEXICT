document.addEventListener('DOMContentLoaded', () => {
    // 1. Init DB
    if (window.db && window.db.init) window.db.init();

    // 2. Apply saved theme
    const savedTheme = window.storageManager
        ? window.storageManager.getItem('theme')
        : localStorage.getItem('apex_theme');
    const initTheme = savedTheme || 'dark';
    document.documentElement.setAttribute('data-theme', initTheme);
    document.body.setAttribute('data-theme', initTheme);

    // 3. Auth Guard
    const session = window.authManager ? window.authManager.getSession() : null;
    if (!session || (session.role !== 'admin' && session.role !== 'co-admin')) {
        window.location.href = '../index.html';
        return;
    }

    // 4. Set admin info in sidebar & header role badge
    const adminNameEl = document.getElementById('admin-name');
    const adminEmailEl = document.getElementById('admin-email');
    const adminAvatarEl = document.getElementById('admin-avatar');
    const roleBadgeEl = document.getElementById('user-role-badge');

    if (adminNameEl) adminNameEl.textContent = session.name || 'Admin';
    if (adminEmailEl) adminEmailEl.textContent = session.email || 'admin@apexict.lk';
    if (adminAvatarEl) adminAvatarEl.textContent = (session.name || 'A').charAt(0).toUpperCase();

    const isCoAdmin = session.role === 'co-admin';
    const permissions = session.permissions || [];
    const isFullAdmin = session.role === 'admin' || permissions.includes('*');

    if (roleBadgeEl) {
        if (isCoAdmin) {
            roleBadgeEl.innerHTML = '🛡️ Co-Admin (Limited Access)';
            roleBadgeEl.style.background = 'rgba(245, 158, 11, 0.2)';
            roleBadgeEl.style.color = 'var(--color-accent, #f59e0b)';
        } else {
            roleBadgeEl.innerHTML = '⚡ Main Admin';
            roleBadgeEl.style.background = 'rgba(59, 130, 246, 0.2)';
            roleBadgeEl.style.color = 'var(--color-primary, #3b82f6)';
        }
    }

    // 5. Filter nav items according to Co-Admin permissions
    document.querySelectorAll('.nav-item[data-tab]').forEach(link => {
        const tab = link.getAttribute('data-tab');
        if (!isFullAdmin && tab !== 'dashboard' && !permissions.includes(tab)) {
            link.style.display = 'none';
        } else {
            link.style.display = 'flex';
        }
    });

    // 6. Map all 10 modules
    const moduleMap = {
        'dashboard':      window.AdminTabOverview,
        'users':          window.AdminTabUsers,
        'courses':        window.AdminTabCourses,
        'live':           window.AdminTabLive,
        'assessments':    window.AdminTabAssessments,
        'finance':        window.AdminTabFinance,
        'communication':  window.AdminTabCommunication,
        'media':          window.AdminTabMedia,
        'reports':        window.AdminTabReports,
        'settings':       window.AdminTabSettings,
        'teachers':       window.AdminTabTeachers
    };

    // 7. Init TabRouter
    if (window.TabRouter) {
        // If initial tab 'dashboard' is not allowed for coadmin (unlikely), pick first allowed tab
        let defaultTab = 'dashboard';
        if (!isFullAdmin && !permissions.includes('dashboard') && permissions.length > 0) {
            defaultTab = permissions[0];
        }
        window.adminRouter = new window.TabRouter(defaultTab, moduleMap, '.dash-content');
        window.adminRouter.init();
    } else {
        console.error('TabRouter not found!');
    }

    // 8. Wire nav-item clicks
    document.querySelectorAll('.nav-item[data-tab]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const tab = link.getAttribute('data-tab');
            if (window.adminRouter) window.adminRouter.switchTab(tab);
            if (window.audioEngine) window.audioEngine.play('click');
            // Update header title
            const labelEl = link.querySelector('span:not(.sidebar-badge)');
            const titleEl = document.getElementById('admin-page-title');
            if (labelEl && titleEl) titleEl.textContent = labelEl.textContent;
        });
    });

    // 9. Wire User Guide button
    const btnUserGuide = document.getElementById('btn-user-guide');
    if (btnUserGuide) {
        btnUserGuide.addEventListener('click', () => {
            window.audioEngine?.play('click');
            if (window.UserGuideModal) window.UserGuideModal.show();
            else alert('User Guide module loading...');
        });
    }

    // 10. Global UI setup
    setupGlobalUI();

    // 11. Update badges
    updateSidebarBadges();

    // 12. Log admin login
    const logs = window.db.getData('activityLogs') || [];
    logs.unshift({
        id: Date.now(),
        timestamp: new Date().toISOString(),
        user: session.email,
        action: isCoAdmin ? 'Co-Admin Login' : 'Main Admin Login',
        details: `${isCoAdmin ? 'Co-Admin' : 'Main Admin'} (${session.email}) logged into console`
    });
    window.db.setData('activityLogs', logs.slice(0, 200));
});

function setupGlobalUI() {
    // Logout
    const btnLogout = document.getElementById('btn-logout');
    if (btnLogout) {
        btnLogout.addEventListener('click', () => {
            window.audioEngine?.play('click');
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

    // Theme toggle
    const btnTheme = document.getElementById('btn-theme-toggle');
    if (btnTheme) {
        const icon = btnTheme.querySelector('i');
        const applyTheme = (theme, showToastNotice = false) => {
            document.documentElement.setAttribute('data-theme', theme);
            document.body.setAttribute('data-theme', theme);
            localStorage.setItem('apex_theme', theme);
            window.storageManager?.setItem('theme', theme);
            if (icon) icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
            if (showToastNotice) {
                if (window.ApexUI?.showToast) {
                    window.ApexUI.showToast(`☀️ ${theme === 'light' ? 'Light' : '🌙 Dark'} Mode`, 'info');
                } else {
                    window.uiUtils?.showToast(`Switched to ${theme.toUpperCase()} mode`, 'info');
                }
            }
        };
        // Set initial icon without triggering toast
        applyTheme(document.documentElement.getAttribute('data-theme') || 'dark', false);
        btnTheme.addEventListener('click', () => {
            const current = document.documentElement.getAttribute('data-theme') || 'dark';
            const newTheme = current === 'dark' ? 'light' : 'dark';
            applyTheme(newTheme, true);
            window.audioEngine?.play('click');
        });
    }

    // Sound toggle & volume control
    if (window.audioEngine) {
        window.audioEngine.attachVolumeControl('btn-sound-toggle');
    }

    // Sidebar toggle (mobile)
    const btnSidebarToggle = document.getElementById('btn-sidebar-toggle');
    const sidebar = document.getElementById('admin-sidebar');
    if (btnSidebarToggle && sidebar) {
        btnSidebarToggle.addEventListener('click', () => {
            sidebar.classList.toggle('sidebar-collapsed');
        });
    }
}

function updateSidebarBadges() {
    if (!window.db) return;
    const slips = window.db.getData('slips') || [];
    const pendingCount = slips.filter(s => s.status === 'pending').length;
    const badgeFinance = document.getElementById('badge-finance');
    if (badgeFinance) {
        if (pendingCount > 0) {
            badgeFinance.textContent = pendingCount;
            badgeFinance.style.display = 'inline-flex';
        } else {
            badgeFinance.style.display = 'none';
        }
    }

    const apps = window.db.getData('teacherApplications') || [];
    const pendingApps = apps.filter(a => a.status === 'pending').length;
    const badgeTeachers = document.getElementById('badge-teachers');
    if (badgeTeachers) {
        if (pendingApps > 0) {
            badgeTeachers.textContent = pendingApps;
            badgeTeachers.style.display = 'inline-flex';
        } else {
            badgeTeachers.style.display = 'none';
        }
    }

    // Expose refresh function globally
    window.refreshAdminBadges = updateSidebarBadges;
}
