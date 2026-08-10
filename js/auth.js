window.authManager = (function() {
    function getSession() {
        return window.storageManager.getItem('session');
    }

    return {
        getSession: getSession,

        verifySession: function() {
            const session = getSession();
            if (!session) return false;
            
            const token = localStorage.getItem('apex_session_token');
            const users = window.db.getData('users') || [];
            const user = users.find(u => u.email === session.email);
            
            if (user && user.activeToken !== token) {
                return false;
            }
            return true;
        },

        checkSingleSession: function() {
            if (window.db.getData('singleSessionEnabled') === true) {
                if (this.verifySession() === false) {
                    alert("Your account is active on another device. You have been logged out.");
                    this.logout();
                }
            }
        },

        login: function(identifier, password) {
            const idLower = (identifier || '').trim().toLowerCase();
            if (idLower === window.AppConfig.ADMIN_EMAIL.toLowerCase() && password === window.AppConfig.ADMIN_PASS) {
                const session = { email: window.AppConfig.ADMIN_EMAIL, name: 'Administrator', role: 'admin', permissions: ['*'], loginTime: new Date().toISOString() };
                window.storageManager.setItem('session', session);
                return { success: true, user: session, isAdmin: true };
            }

            const users = window.db.getData('users') || [];
            const user = users.find(u => 
                ((u.email && u.email.toLowerCase() === idLower) || (u.username && u.username.toLowerCase() === idLower)) &&
                (u.pass === password || u.password === password)
            );
            if (user) {
                if (user.status === 'disabled') {
                    return { success: false, error: 'Account disabled. Please contact Main Admin.' };
                }
                const isCoAdmin = user.role === 'co-admin';
                const isTeacher = user.role === 'teacher';
                const session = {
                    email: user.email,
                    username: user.username || null,
                    name: user.name,
                    role: user.role || 'student',
                    permissions: user.permissions || [],
                    loginTime: new Date().toISOString()
                };
                window.storageManager.setItem('session', session);
                
                const token = Date.now().toString(36) + Math.random().toString(36).substr(2);
                localStorage.setItem('apex_session_token', token);
                user.activeToken = token;
                window.db.setData('users', users);
                
                return { success: true, user: session, isAdmin: isCoAdmin || user.role === 'admin', isTeacher };
            }
            return { success: false, error: 'Invalid email/username or password' };
        },

        register: function(name, email, phone, password, dob) {
            const users = window.db.getData('users') || [];
            if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
                return { success: false, error: 'Email already registered' };
            }
            if (phone && users.find(u => u.phone === phone)) {
                return { success: false, error: 'Phone number already registered' };
            }
            const newUser = { email, pass: password, name, phone, dob: dob || null, role: 'student', xp: 0, level: 1, joinedDate: new Date().toLocaleDateString('en-US', { month:'short', year:'numeric' }) };
            users.push(newUser);
            window.db.setData('users', users);
            return { success: true };
        },

        logout: function() {
            const session = getSession();
            if (session && session.role !== 'admin') {
                const users = (window.db && window.db.getData('users')) || [];
                const user = users.find(u => u.email === session.email);
                if (user) {
                    user.activeToken = null;
                    if (window.db) window.db.setData('users', users);
                }
            }
            if (window.storageManager) window.storageManager.removeItem('session');
            localStorage.removeItem('apex_session');
            localStorage.removeItem('apex_session_token');
            try { sessionStorage.clear(); } catch(e) {}

            const path = window.location.pathname.toLowerCase();
            const isSubdir = path.includes('/admin/') || path.endsWith('/admin') ||
                             path.includes('/student/') || path.endsWith('/student');
            const targetUrl = isSubdir ? '../index.html' : './index.html';

            if (!isSubdir && window.app && typeof window.app.navigateTo === 'function') {
                window.app.session = null;
                window.app.navigateTo('landing');
            } else {
                window.location.href = targetUrl;
            }
        },

        isAdmin: function() {
            const session = getSession();
            return session && (session.role === 'admin' || session.role === 'co-admin');
        },

        isMainAdmin: function() {
            const session = getSession();
            return session && session.role === 'admin';
        },

        isAuthenticated: function() {
            return getSession() !== null;
        },

        enforceGuard: function(requiredRole) {
            const session = getSession();
            const path = window.location.pathname.toLowerCase();
            const isSubdir = path.includes('/admin/') || path.endsWith('/admin') ||
                             path.includes('/student/') || path.endsWith('/student') ||
                             path.includes('/teacher/') || path.endsWith('/teacher');
            const toRoot = isSubdir ? '../' : './';
            if (!session) {
                window.location.href = toRoot + 'index.html';
                return false;
            }
            if (requiredRole === 'admin' && session.role !== 'admin' && session.role !== 'co-admin') {
                window.location.href = toRoot + 'student/index.html';
                return false;
            }
            if (requiredRole === 'teacher' && session.role !== 'teacher' && session.role !== 'admin') {
                window.location.href = toRoot + 'index.html';
                return false;
            }
            return true;
        },

        isTeacher: function() {
            const session = getSession();
            return session && session.role === 'teacher';
        },

        generateTeacherCredentials: function(name, email) {
            const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 3);
            const num = Math.floor(1000 + Math.random() * 9000);
            const username = initials + num;
            const chars = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
            let password = '';
            for (let i = 0; i < 8; i++) password += chars[Math.floor(Math.random() * chars.length)];
            return { username, password };
        }
    };
})();
