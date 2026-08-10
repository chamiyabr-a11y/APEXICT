class TabRouter {
    constructor(defaultTab, moduleMap, containerSelector = '.dash-content') {
        this.defaultTab = defaultTab;
        this.moduleMap = moduleMap;
        this.containerSelector = containerSelector;
        this.currentTab = null;
    }

    init() {
        // Apply saved theme
        const savedTheme = window.storageManager
            ? window.storageManager.getItem('theme')
            : localStorage.getItem('apex_theme');
        if (savedTheme) {
            document.documentElement.setAttribute('data-theme', savedTheme);
        }

        window.addEventListener('hashchange', () => this.handleHashChange());
        this.handleHashChange();
    }

    handleHashChange() {
        const hash = window.location.hash.replace('#', '');
        const targetTab = (hash && this.moduleMap[hash]) ? hash : this.defaultTab;
        this.switchTab(targetTab);
    }

    switchTab(tabId) {
        if (!this.moduleMap[tabId]) tabId = this.defaultTab;

        // Hide all panels
        document.querySelectorAll('.tab-content-panel').forEach(panel => {
            panel.classList.remove('active');
            panel.style.display = 'none';
        });

        // Deactivate all nav links (.sidebar-link and .nav-item)
        document.querySelectorAll('.sidebar-link, .nav-item').forEach(link => {
            link.classList.remove('active');
        });

        // Activate the target panel (try both 'panel-X' and 'tab-X')
        let panel = document.getElementById(`panel-${tabId}`)
                 || document.getElementById(`tab-${tabId}`);
        if (panel) {
            panel.classList.add('active');
            panel.style.display = 'block';

            // IMPORTANT: Call module init to populate the HTML content
            // New modules call render() from within init(), so only init() is needed.
            const mod = this.moduleMap[tabId];
            if (mod) {
                try {
                    if (typeof mod.init === 'function') {
                        mod.init(panel);
                    } else if (typeof mod.render === 'function') {
                        mod.render(panel);
                    }
                } catch(e) {
                    console.error(`Tab module render error [${tabId}]:`, e);
                }
            }
        }

        // Activate matching nav item and update header page title
        const tabMeta = {
            // Admin tabs
            'dashboard':      { title: 'Dashboard',                    icon: 'fa-solid fa-chart-line',      label: 'admin.overview()', badge: 'LIVE' },
            'users':          { title: 'User Management',              icon: 'fa-solid fa-users',           label: 'admin.users()',    badge: '' },
            'courses':        { title: 'Course Management',            icon: 'fa-solid fa-graduation-cap',  label: 'admin.courses()',  badge: '' },
            'live':           { title: 'Live Classes & Webinars',      icon: 'fa-solid fa-video',           label: 'admin.live()',     badge: 'LIVE' },
            'assessments':    { title: 'Assessments & Quizzes',        icon: 'fa-solid fa-clipboard-list',  label: 'admin.exams()',    badge: '' },
            'finance':        { title: 'Financial Management',         icon: 'fa-solid fa-wallet',          label: 'admin.finance()',  badge: '' },
            'communication':  { title: 'Communication & Notifications', icon: 'fa-solid fa-bell',           label: 'admin.comms()',    badge: '' },
            'media':          { title: 'Media Library',                icon: 'fa-solid fa-photo-film',      label: 'admin.media()',    badge: '' },
            'reports':        { title: 'Reports & Analytics',          icon: 'fa-solid fa-chart-bar',       label: 'admin.reports()',  badge: '' },
            'settings':       { title: 'System Settings',              icon: 'fa-solid fa-cog',             label: 'admin.config()',   badge: '' },
            // Student tabs
            'sandbox':        { title: 'Interactive ICT Labs',         icon: 'fa-solid fa-laptop-code',     label: 'student.labs()',   badge: 'NEW' },
            'assignments':    { title: 'Assignments & Slips',          icon: 'fa-solid fa-file-upload',     label: 'student.tasks()',  badge: '' },
            'community':      { title: 'Community & Support',          icon: 'fa-solid fa-users',           label: 'student.social()', badge: '' },
            'leaderboard':    { title: 'Leaderboard & Rewards',        icon: 'fa-solid fa-trophy',          label: 'student.rank()',   badge: 'XP' },
            'analytics':      { title: 'Analytics & AI Tutor',         icon: 'fa-solid fa-chart-pie',       label: 'student.ai()',     badge: 'AI' },
            'profile':        { title: 'Profile & Settings',           icon: 'fa-solid fa-user',            label: 'student.me()',     badge: '' },
        };

        document.querySelectorAll(`.sidebar-link[href="#${tabId}"], .nav-item[data-tab="${tabId}"]`).forEach(link => {
            link.classList.add('active');
        });

        // Admin header title — animated typewriter
        const titleEl = document.getElementById('admin-page-title');
        const meta = tabMeta[tabId];
        if (titleEl && meta) {
            titleEl.style.borderRight = '2px solid #00E5A0';
            titleEl.textContent = '';
            const txt = meta.title;
            let i = 0;
            const type = () => {
                if (i < txt.length) {
                    titleEl.textContent += txt[i++];
                    setTimeout(type, 40 + Math.random() * 25);
                } else {
                    // blink cursor 3x then remove
                    let b = 0;
                    const blink = setInterval(() => {
                        titleEl.style.borderRightColor = b++ % 2 ? '#00E5A0' : 'transparent';
                        if (b > 5) { clearInterval(blink); titleEl.style.borderRight = 'none'; }
                    }, 280);
                }
            };
            setTimeout(type, 100);
        }

        // Inject animated page title banner into the active panel
        if (panel && meta && window.ApexUI && typeof window.ApexUI.renderPageTitle === 'function') {
            setTimeout(() => {
                window.ApexUI.renderPageTitle(panel, meta);
            }, 80);
        }

        this.currentTab = tabId;

        // Update hash smoothly without trigger loops
        if (window.location.hash !== `#${tabId}`) {
            history.pushState(null, '', `#${tabId}`);
        }

        // Dispatch event
        window.dispatchEvent(new CustomEvent('tabchange', { detail: { tabId } }));
    }

    getActiveTab() {
        return this.currentTab;
    }

    navigateTo(tabId) {
        this.switchTab(tabId);
    }
}
window.TabRouter = TabRouter;
