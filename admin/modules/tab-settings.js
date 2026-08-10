window.AdminTabSettings = {
    activeTab: 'general', // 'general' | 'payment' | 'gamification' | 'security' | 'backup'

    init(container) {
        this.container = container;
        this.render();
    },

    switchTab(tab) {
        this.activeTab = tab;
        this.render();
        if (window.audioEngine) window.audioEngine.play('click');
    },

    render() {
        if (!this.container) return;

        const siteSettings = window.db.getData('siteSettings') || { name: 'Apex ICT Academy', tagline: 'Premier ICT & Computer Science Academy', timezone: 'Asia/Colombo', phone: '+94 77 123 4567', whatsapp: '+94 77 123 4567' };
        const paymentSettings = window.db.getData('paymentSettings') || { bankName: 'Bank of Ceylon', accountName: 'Apex ICT Academy', accountNo: '0123456789', branch: 'Colombo Main', onlineGatewayEnabled: true, currency: 'LKR' };
        const xpSettings = window.db.getData('xpSettings') || { quizXP: 50, lessonXP: 10, streakXP: 20 };
        const singleSessionEnabled = window.db.getData('singleSessionEnabled') || false;
        const watermarkEnabled = window.db.getData('watermarkEnabled') || false;
        const autoCertificate = window.db.getData('autoCertificate') || false;
        const logs = window.db.getData('activityLogs') || [];
        const sessionUser = window.authManager ? window.authManager.getSession() : { email: 'admin@apexict.lk' };

        // Calculate total records
        const allKeys = ['users', 'courses', 'slips', 'recordings', 'materials', 'announcements', 'badges', 'forumPosts'];
        let totalRecords = 0;
        allKeys.forEach(k => {
            const arr = window.db.getData(k);
            if (Array.isArray(arr)) totalRecords += arr.length;
        });

        this.container.innerHTML = `
            <div style="padding: 2rem; color: var(--text-primary); max-width: 1200px; margin: 0 auto;">
                
                <!-- Page Header -->
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; border-bottom: 1px solid var(--border-color); padding-bottom: 1.5rem; flex-wrap: wrap; gap: 1rem;">
                    <div>
                        <h2 style="font-size: 1.8rem; font-weight: 800; margin: 0 0 0.25rem 0;">⚙️ System Settings &amp; Configuration</h2>
                        <p style="color: var(--text-muted); margin: 0; font-size: 0.875rem;">Manage academy branding, payment gateways, gamification rules, security &amp; backups.</p>
                    </div>
                    
                    <!-- Sub Tabs Navigation -->
                    <div style="display: flex; gap: 0.5rem; background: var(--bg-surface-elevated); padding: 0.35rem; border-radius: 9999px; border: 1px solid var(--border-color); flex-wrap: wrap;">
                        <button onclick="window.AdminTabSettings.switchTab('general')" style="padding: 0.5rem 1.1rem; border-radius: 9999px; border: none; cursor: pointer; font-weight: 700; font-size: 0.85rem; transition: all 0.2s; background: ${this.activeTab === 'general' ? 'var(--color-primary)' : 'transparent'}; color: ${this.activeTab === 'general' ? 'white' : 'var(--text-muted)'};">
                            🏫 General
                        </button>
                        <button onclick="window.AdminTabSettings.switchTab('payment')" style="padding: 0.5rem 1.1rem; border-radius: 9999px; border: none; cursor: pointer; font-weight: 700; font-size: 0.85rem; transition: all 0.2s; background: ${this.activeTab === 'payment' ? 'var(--color-primary)' : 'transparent'}; color: ${this.activeTab === 'payment' ? 'white' : 'var(--text-muted)'};">
                            💳 Payment &amp; Bank
                        </button>
                        <button onclick="window.AdminTabSettings.switchTab('gamification')" style="padding: 0.5rem 1.1rem; border-radius: 9999px; border: none; cursor: pointer; font-weight: 700; font-size: 0.85rem; transition: all 0.2s; background: ${this.activeTab === 'gamification' ? 'var(--color-primary)' : 'transparent'}; color: ${this.activeTab === 'gamification' ? 'white' : 'var(--text-muted)'};">
                            🎮 Gamification
                        </button>
                        <button onclick="window.AdminTabSettings.switchTab('security')" style="padding: 0.5rem 1.1rem; border-radius: 9999px; border: none; cursor: pointer; font-weight: 700; font-size: 0.85rem; transition: all 0.2s; background: ${this.activeTab === 'security' ? 'var(--color-primary)' : 'transparent'}; color: ${this.activeTab === 'security' ? 'white' : 'var(--text-muted)'};">
                            🔒 Security
                        </button>
                        <button onclick="window.AdminTabSettings.switchTab('backup')" style="padding: 0.5rem 1.1rem; border-radius: 9999px; border: none; cursor: pointer; font-weight: 700; font-size: 0.85rem; transition: all 0.2s; background: ${this.activeTab === 'backup' ? 'var(--color-primary)' : 'transparent'}; color: ${this.activeTab === 'backup' ? 'white' : 'var(--text-muted)'};">
                            💾 Backup &amp; Logs
                        </button>
                    </div>
                </div>

                <!-- Content Panels -->
                <div id="settings-tab-content">
                    ${this.renderActiveTabContent(siteSettings, paymentSettings, xpSettings, singleSessionEnabled, watermarkEnabled, autoCertificate, logs, sessionUser, totalRecords)}
                </div>

            </div>
        `;

        this.bindEvents();
    },

    renderActiveTabContent(siteSettings, paymentSettings, xpSettings, singleSessionEnabled, watermarkEnabled, autoCertificate, logs, sessionUser, totalRecords) {
        if (this.activeTab === 'general') {
            return `
            <!-- GENERAL & BRANDING SETTINGS -->
            <div style="background: var(--bg-surface); padding: 2rem; border-radius: 16px; border: 1px solid var(--border-color); box-shadow: var(--shadow-sm);">
                <h3 style="margin: 0 0 1.25rem 0; font-size: 1.2rem; font-weight: 800; color: var(--text-primary); border-bottom: 1px solid var(--border-color); padding-bottom: 0.75rem;">🏫 Academy Branding &amp; Contact Info</h3>
                <form id="general-settings-form" style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem;">
                    <div>
                        <label style="display: block; margin-bottom: 0.35rem; font-weight: 700; font-size: 0.85rem; color: var(--text-primary);">Academy Name *</label>
                        <input type="text" id="set-sitename" value="${window.uiUtils.escapeHtml(siteSettings.name || 'Apex ICT Academy')}" style="width: 100%; padding: 0.7rem 0.9rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-surface-elevated); color: var(--text-primary); font-size: 0.9rem; box-sizing: border-box;" required>
                    </div>
                    <div>
                        <label style="display: block; margin-bottom: 0.35rem; font-weight: 700; font-size: 0.85rem; color: var(--text-primary);">Tagline / Subtitle</label>
                        <input type="text" id="set-tagline" value="${window.uiUtils.escapeHtml(siteSettings.tagline || '')}" placeholder="Premier ICT Academy" style="width: 100%; padding: 0.7rem 0.9rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-surface-elevated); color: var(--text-primary); font-size: 0.9rem; box-sizing: border-box;">
                    </div>
                    <div>
                        <label style="display: block; margin-bottom: 0.35rem; font-weight: 700; font-size: 0.85rem; color: var(--text-primary);">Administrator Email (Account)</label>
                        <input type="email" value="${window.uiUtils.escapeHtml(sessionUser?.email || '')}" disabled style="width: 100%; padding: 0.7rem 0.9rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-main); color: var(--text-muted); font-size: 0.9rem; box-sizing: border-box;">
                    </div>
                    <div>
                        <label style="display: block; margin-bottom: 0.35rem; font-weight: 700; font-size: 0.85rem; color: var(--text-primary);">Timezone</label>
                        <select id="set-timezone" style="width: 100%; padding: 0.7rem 0.9rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-surface-elevated); color: var(--text-primary); font-size: 0.9rem; box-sizing: border-box;">
                            <option value="Asia/Colombo" ${siteSettings.timezone === 'Asia/Colombo' ? 'selected' : ''}>Asia/Colombo (LKT GMT+5:30)</option>
                            <option value="UTC" ${siteSettings.timezone === 'UTC' ? 'selected' : ''}>UTC (Coordinated Universal Time)</option>
                        </select>
                    </div>
                    <div>
                        <label style="display: block; margin-bottom: 0.35rem; font-weight: 700; font-size: 0.85rem; color: var(--text-primary);">Contact Phone</label>
                        <input type="text" id="set-phone" value="${window.uiUtils.escapeHtml(siteSettings.phone || '')}" placeholder="+94 77 123 4567" style="width: 100%; padding: 0.7rem 0.9rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-surface-elevated); color: var(--text-primary); font-size: 0.9rem; box-sizing: border-box;">
                    </div>
                    <div>
                        <label style="display: block; margin-bottom: 0.35rem; font-weight: 700; font-size: 0.85rem; color: var(--text-primary);">WhatsApp Support Line</label>
                        <input type="text" id="set-whatsapp" value="${window.uiUtils.escapeHtml(siteSettings.whatsapp || '')}" placeholder="+94 77 123 4567" style="width: 100%; padding: 0.7rem 0.9rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-surface-elevated); color: var(--text-primary); font-size: 0.9rem; box-sizing: border-box;">
                    </div>
                    <div style="grid-column: span 2; margin-top: 0.5rem;">
                        <button type="submit" style="padding: 0.75rem 1.75rem; background: linear-gradient(135deg, var(--color-primary), var(--color-purple)); color: white; border: none; border-radius: 8px; font-weight: 800; font-size: 0.95rem; cursor: pointer; box-shadow: 0 4px 14px rgba(79,70,229,0.3);">
                            💾 Save General Settings
                        </button>
                    </div>
                </form>
            </div>`;
        }

        if (this.activeTab === 'payment') {
            return `
            <!-- PAYMENT & BANK GATEWAY SETTINGS -->
            <div style="background: var(--bg-surface); padding: 2rem; border-radius: 16px; border: 1px solid var(--border-color); box-shadow: var(--shadow-sm);">
                <h3 style="margin: 0 0 1.25rem 0; font-size: 1.2rem; font-weight: 800; color: var(--text-primary); border-bottom: 1px solid var(--border-color); padding-bottom: 0.75rem;">💳 Payment Gateway &amp; Deposit Bank Account</h3>
                <form id="payment-settings-form" style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem;">
                    
                    <div style="grid-column: span 2; background: rgba(79,70,229,0.08); padding: 1rem 1.25rem; border-radius: 10px; border: 1px solid rgba(79,70,229,0.2); display: flex; align-items: center; justify-content: space-between;">
                        <div>
                            <strong style="color: var(--text-primary); font-size: 0.95rem;">⚡ Online Gateway (Card Pay / Instant Unlock)</strong>
                            <div style="font-size: 0.8rem; color: var(--text-muted);">Enable Visa, Mastercard &amp; Card checkout simulation for instant student access</div>
                        </div>
                        <input type="checkbox" id="set-online-gateway" ${paymentSettings.onlineGatewayEnabled !== false ? 'checked' : ''} style="width: 20px; height: 20px; cursor: pointer;">
                    </div>

                    <div>
                        <label style="display: block; margin-bottom: 0.35rem; font-weight: 700; font-size: 0.85rem; color: var(--text-primary);">Bank Name *</label>
                        <input type="text" id="set-bankname" value="${window.uiUtils.escapeHtml(paymentSettings.bankName || 'Bank of Ceylon')}" style="width: 100%; padding: 0.7rem 0.9rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-surface-elevated); color: var(--text-primary); font-size: 0.9rem; box-sizing: border-box;" required>
                    </div>
                    <div>
                        <label style="display: block; margin-bottom: 0.35rem; font-weight: 700; font-size: 0.85rem; color: var(--text-primary);">Account Name *</label>
                        <input type="text" id="set-accname" value="${window.uiUtils.escapeHtml(paymentSettings.accountName || 'Apex ICT Academy')}" style="width: 100%; padding: 0.7rem 0.9rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-surface-elevated); color: var(--text-primary); font-size: 0.9rem; box-sizing: border-box;" required>
                    </div>
                    <div>
                        <label style="display: block; margin-bottom: 0.35rem; font-weight: 700; font-size: 0.85rem; color: var(--text-primary);">Account Number *</label>
                        <input type="text" id="set-accno" value="${window.uiUtils.escapeHtml(paymentSettings.accountNo || '0123456789')}" style="width: 100%; padding: 0.7rem 0.9rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-surface-elevated); color: var(--text-primary); font-size: 0.9rem; box-sizing: border-box;" required>
                    </div>
                    <div>
                        <label style="display: block; margin-bottom: 0.35rem; font-weight: 700; font-size: 0.85rem; color: var(--text-primary);">Bank Branch</label>
                        <input type="text" id="set-branch" value="${window.uiUtils.escapeHtml(paymentSettings.branch || 'Colombo Main')}" style="width: 100%; padding: 0.7rem 0.9rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-surface-elevated); color: var(--text-primary); font-size: 0.9rem; box-sizing: border-box;">
                    </div>
                    <div>
                        <label style="display: block; margin-bottom: 0.35rem; font-weight: 700; font-size: 0.85rem; color: var(--text-primary);">Default Currency</label>
                        <select id="set-currency" style="width: 100%; padding: 0.7rem 0.9rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-surface-elevated); color: var(--text-primary); font-size: 0.9rem; box-sizing: border-box;">
                            <option value="LKR" ${paymentSettings.currency === 'LKR' ? 'selected' : ''}>LKR (Sri Lankan Rupee - Rs.)</option>
                            <option value="USD" ${paymentSettings.currency === 'USD' ? 'selected' : ''}>USD (US Dollar - $)</option>
                        </select>
                    </div>
                    <div style="grid-column: span 2; margin-top: 0.5rem;">
                        <button type="submit" style="padding: 0.75rem 1.75rem; background: linear-gradient(135deg, var(--color-secondary), #059669); color: white; border: none; border-radius: 8px; font-weight: 800; font-size: 0.95rem; cursor: pointer; box-shadow: 0 4px 14px rgba(16,185,129,0.3);">
                            💳 Save Payment &amp; Bank Settings
                        </button>
                    </div>
                </form>
            </div>`;
        }

        if (this.activeTab === 'gamification') {
            return `
            <!-- GAMIFICATION & REWARDS SETTINGS -->
            <div style="background: var(--bg-surface); padding: 2rem; border-radius: 16px; border: 1px solid var(--border-color); box-shadow: var(--shadow-sm);">
                <h3 style="margin: 0 0 1.25rem 0; font-size: 1.2rem; font-weight: 800; color: var(--text-primary); border-bottom: 1px solid var(--border-color); padding-bottom: 0.75rem;">🎮 Gamification &amp; XP Rewards Engine</h3>
                <form id="xp-settings-form" style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1.25rem;">
                    <div>
                        <label style="display: block; margin-bottom: 0.35rem; font-weight: 700; font-size: 0.85rem; color: var(--text-primary);">Quiz Completion XP</label>
                        <input type="number" id="set-quiz-xp" value="${xpSettings.quizXP || 50}" min="0" style="width: 100%; padding: 0.7rem 0.9rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-surface-elevated); color: var(--text-primary); font-size: 0.9rem; box-sizing: border-box;">
                    </div>
                    <div>
                        <label style="display: block; margin-bottom: 0.35rem; font-weight: 700; font-size: 0.85rem; color: var(--text-primary);">Lesson Watched XP</label>
                        <input type="number" id="set-lesson-xp" value="${xpSettings.lessonXP || 10}" min="0" style="width: 100%; padding: 0.7rem 0.9rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-surface-elevated); color: var(--text-primary); font-size: 0.9rem; box-sizing: border-box;">
                    </div>
                    <div>
                        <label style="display: block; margin-bottom: 0.35rem; font-weight: 700; font-size: 0.85rem; color: var(--text-primary);">Daily Streak Bonus XP</label>
                        <input type="number" id="set-streak-xp" value="${xpSettings.streakXP || 20}" min="0" style="width: 100%; padding: 0.7rem 0.9rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-surface-elevated); color: var(--text-primary); font-size: 0.9rem; box-sizing: border-box;">
                    </div>

                    <div style="grid-column: span 3; background: rgba(234,179,8,0.08); padding: 1rem 1.25rem; border-radius: 10px; border: 1px solid rgba(234,179,8,0.2); display: flex; align-items: center; justify-content: space-between;">
                        <div>
                            <strong style="color: var(--text-primary); font-size: 0.95rem;">🎓 Auto Certificate Generation</strong>
                            <div style="font-size: 0.8rem; color: var(--text-muted);">Automatically issue course completion certificates when student achieves Level 5 &amp; finishes 80% lessons</div>
                        </div>
                        <input type="checkbox" id="set-auto-cert" ${autoCertificate ? 'checked' : ''} style="width: 20px; height: 20px; cursor: pointer;">
                    </div>

                    <div style="grid-column: span 3; margin-top: 0.5rem;">
                        <button type="submit" style="padding: 0.75rem 1.75rem; background: linear-gradient(135deg, #f59e0b, #d97706); color: white; border: none; border-radius: 8px; font-weight: 800; font-size: 0.95rem; cursor: pointer; box-shadow: 0 4px 14px rgba(245,158,11,0.3);">
                            🎮 Save Gamification Settings
                        </button>
                    </div>
                </form>
            </div>`;
        }

        if (this.activeTab === 'security') {
            return `
            <!-- SECURITY & WATERMARK SETTINGS -->
            <div style="background: var(--bg-surface); padding: 2rem; border-radius: 16px; border: 1px solid var(--border-color); box-shadow: var(--shadow-sm); display: flex; flex-direction: column; gap: 1.5rem;">
                <h3 style="margin: 0; font-size: 1.2rem; font-weight: 800; color: var(--text-primary); border-bottom: 1px solid var(--border-color); padding-bottom: 0.75rem;">🔒 Security &amp; Copyright Protection</h3>
                
                <div style="background: var(--bg-surface-elevated); padding: 1.25rem; border-radius: 12px; border: 1px solid var(--border-color); display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <strong style="color: var(--text-primary); font-size: 0.95rem;">Prevent Concurrent Logins (Single Device Lock)</strong>
                        <p style="font-size: 0.8rem; color: var(--text-muted); margin: 0.25rem 0 0 0;">Students can only be logged in on one device at a time. New login auto-terminates secondary sessions.</p>
                    </div>
                    <input type="checkbox" id="toggle-session" ${singleSessionEnabled ? 'checked' : ''} style="width: 20px; height: 20px; cursor: pointer;">
                </div>

                <div style="background: var(--bg-surface-elevated); padding: 1.25rem; border-radius: 12px; border: 1px solid var(--border-color);">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem;">
                        <div>
                            <strong style="color: var(--text-primary); font-size: 0.95rem;">Dynamic Video &amp; Document Watermarking</strong>
                            <p style="font-size: 0.8rem; color: var(--text-muted); margin: 0.25rem 0 0 0;">Overlays student email &amp; IP address on video player and downloadable PDFs to prevent piracy.</p>
                        </div>
                        <input type="checkbox" id="toggle-watermark" ${watermarkEnabled ? 'checked' : ''} style="width: 20px; height: 20px; cursor: pointer;">
                    </div>
                    
                    <div id="watermark-preview" style="height: 90px; background: #0f172a; border-radius: 8px; position: relative; overflow: hidden; display: ${watermarkEnabled ? 'block' : 'none'}; border: 1px dashed var(--border-color);">
                        <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(-15deg); color: rgba(255,255,255,0.25); font-size: 16px; font-weight: bold; pointer-events: none; white-space: nowrap;">
                            sajith@gmail.com · APEX-DRM-PROTECTED
                        </div>
                        <div style="position: absolute; bottom: 6px; right: 10px; font-size: 10px; color: rgba(255,255,255,0.4);">Player Watermark Live Overlay Preview</div>
                    </div>
                </div>

                <div style="background: var(--bg-surface-elevated); padding: 1.25rem; border-radius: 12px; border: 1px solid var(--border-color);">
                    <h4 style="margin: 0 0 1rem 0; font-size: 1rem; color: var(--text-primary);">Change Admin Password</h4>
                    <form id="admin-password-form" style="display: flex; flex-direction: column; gap: 1rem;">
                        <div>
                            <label style="display: block; margin-bottom: 0.35rem; font-weight: 700; font-size: 0.85rem; color: var(--text-primary);">Current Password *</label>
                            <input type="password" id="current-pass" style="width: 100%; padding: 0.7rem 0.9rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-surface); color: var(--text-primary); box-sizing: border-box;" required>
                        </div>
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                            <div>
                                <label style="display: block; margin-bottom: 0.35rem; font-weight: 700; font-size: 0.85rem; color: var(--text-primary);">New Password *</label>
                                <input type="password" id="new-pass" style="width: 100%; padding: 0.7rem 0.9rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-surface); color: var(--text-primary); box-sizing: border-box;" required>
                            </div>
                            <div>
                                <label style="display: block; margin-bottom: 0.35rem; font-weight: 700; font-size: 0.85rem; color: var(--text-primary);">Confirm New Password *</label>
                                <input type="password" id="confirm-new-pass" style="width: 100%; padding: 0.7rem 0.9rem; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-surface); color: var(--text-primary); box-sizing: border-box;" required>
                            </div>
                        </div>
                        <button type="submit" style="padding: 0.75rem; background: var(--color-primary); color: white; border: none; border-radius: 8px; font-weight: 800; cursor: pointer; max-width: 200px; align-self: flex-start;">Update Password</button>
                    </form>
                </div>
            </div>`;
        }

        if (this.activeTab === 'backup') {
            return `
            <!-- BACKUP, MAINTENANCE & LOGS -->
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem;">
                
                <!-- Maintenance Panel -->
                <div style="background: var(--bg-surface); padding: 1.75rem; border-radius: 16px; border: 1px solid var(--border-color); box-shadow: var(--shadow-sm); display: flex; flex-direction: column; gap: 1.25rem;">
                    <h3 style="margin: 0; font-size: 1.15rem; font-weight: 800; color: var(--text-primary); border-bottom: 1px solid var(--border-color); padding-bottom: 0.75rem;">💾 Database Backup &amp; System Maintenance</h3>
                    
                    <div style="display: flex; flex-direction: column; gap: 0.75rem;">
                        <button id="btn-export-db" style="padding: 0.75rem 1.25rem; background: linear-gradient(135deg, #10b981, #059669); color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 700; font-size: 0.9rem; text-align: center;">
                            📥 Export Database Backup (JSON)
                        </button>
                        
                        <div style="position: relative;">
                            <input type="file" id="file-import-db" accept=".json" style="position: absolute; width: 100%; height: 100%; opacity: 0; cursor: pointer;">
                            <button style="width: 100%; padding: 0.75rem 1.25rem; background: linear-gradient(135deg, #f59e0b, #d97706); color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 700; font-size: 0.9rem; pointer-events: none;">
                                📤 Import Database (JSON)
                            </button>
                        </div>
                        
                        <button id="btn-reset-db" style="padding: 0.75rem 1.25rem; background: rgba(239,68,68,0.15); color: var(--color-danger); border: 1px solid var(--color-danger); border-radius: 8px; cursor: pointer; font-weight: 700; font-size: 0.9rem;">
                            ⚠️ Reset System to Factory Demo Data
                        </button>
                    </div>

                    <div style="background: var(--bg-surface-elevated); padding: 1rem; border-radius: 10px; border: 1px solid var(--border-color); font-size: 0.85rem;">
                        <div style="font-weight: 700; color: var(--text-primary); margin-bottom: 0.5rem;">System Information</div>
                        <div style="display: flex; justify-content: space-between; color: var(--text-muted); padding: 0.2rem 0;"><span>Environment:</span> <strong>Development / Local</strong></div>
                        <div style="display: flex; justify-content: space-between; color: var(--text-muted); padding: 0.2rem 0;"><span>Total Records:</span> <strong>${totalRecords} records</strong></div>
                        <div style="display: flex; justify-content: space-between; color: var(--text-muted); padding: 0.2rem 0;"><span>Estimated Storage:</span> <strong>~${Math.round(JSON.stringify(localStorage).length / 1024)} KB</strong></div>
                    </div>
                </div>

                <!-- Logs Panel -->
                <div style="background: var(--bg-surface); padding: 1.75rem; border-radius: 16px; border: 1px solid var(--border-color); box-shadow: var(--shadow-sm); display: flex; flex-direction: column;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; border-bottom: 1px solid var(--border-color); padding-bottom: 0.75rem;">
                        <h3 style="margin: 0; font-size: 1.15rem; font-weight: 800; color: var(--text-primary);">📜 Audit Activity Logs</h3>
                        <button id="btn-clear-logs" style="padding: 0.4rem 0.85rem; background: transparent; color: var(--color-danger); border: 1px solid var(--color-danger); border-radius: 6px; cursor: pointer; font-size: 0.78rem; font-weight: 700;">Clear Logs</button>
                    </div>

                    <div style="flex: 1; max-height: 320px; overflow-y: auto; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-surface-elevated);">
                        <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 0.8rem;">
                            <thead style="background: var(--bg-main); position: sticky; top: 0; color: var(--text-muted);">
                                <tr>
                                    <th style="padding: 0.6rem;">Time</th>
                                    <th style="padding: 0.6rem;">User</th>
                                    <th style="padding: 0.6rem;">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${logs.slice(0, 40).map(l => `
                                    <tr style="border-bottom: 1px solid var(--border-color);">
                                        <td style="padding: 0.55rem; color: var(--text-muted); font-size: 0.75rem; white-space: nowrap;">${new Date(l.timestamp || Date.now()).toLocaleTimeString()}</td>
                                        <td style="padding: 0.55rem; color: var(--text-primary); font-weight: 600;">${window.uiUtils.escapeHtml(l.user || 'System')}</td>
                                        <td style="padding: 0.55rem; color: var(--color-primary); font-weight: 600;">${window.uiUtils.escapeHtml(l.action)}</td>
                                    </tr>
                                `).join('')}
                                ${logs.length === 0 ? '<tr><td colspan="3" style="padding: 1rem; text-align: center; color: var(--text-muted);">No activity logged yet.</td></tr>' : ''}
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>`;
        }

        return '';
    },

    bindEvents() {
        // General Settings Form
        const genForm = this.container.querySelector('#general-settings-form');
        if (genForm) {
            genForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const name = this.container.querySelector('#set-sitename').value.trim();
                const tagline = this.container.querySelector('#set-tagline').value.trim();
                const timezone = this.container.querySelector('#set-timezone').value;
                const phone = this.container.querySelector('#set-phone').value.trim();
                const whatsapp = this.container.querySelector('#set-whatsapp').value.trim();

                window.db.setData('siteSettings', { name, tagline, timezone, phone, whatsapp });
                if (window.uiUtils) window.uiUtils.showToast("✅ General settings saved successfully.", "success");
                if (window.audioEngine) window.audioEngine.play('success');
            });
        }

        // Payment Settings Form
        const payForm = this.container.querySelector('#payment-settings-form');
        if (payForm) {
            payForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const bankName = this.container.querySelector('#set-bankname').value.trim();
                const accountName = this.container.querySelector('#set-accname').value.trim();
                const accountNo = this.container.querySelector('#set-accno').value.trim();
                const branch = this.container.querySelector('#set-branch').value.trim();
                const currency = this.container.querySelector('#set-currency').value;
                const onlineGatewayEnabled = this.container.querySelector('#set-online-gateway').checked;

                window.db.setData('paymentSettings', { bankName, accountName, accountNo, branch, currency, onlineGatewayEnabled });
                if (window.uiUtils) window.uiUtils.showToast("✅ Payment & Bank settings saved.", "success");
                if (window.audioEngine) window.audioEngine.play('success');
            });
        }

        // XP Settings Form
        const xpForm = this.container.querySelector('#xp-settings-form');
        if (xpForm) {
            xpForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const quizXP = Number(this.container.querySelector('#set-quiz-xp').value || 50);
                const lessonXP = Number(this.container.querySelector('#set-lesson-xp').value || 10);
                const streakXP = Number(this.container.querySelector('#set-streak-xp').value || 20);
                const autoCert = this.container.querySelector('#set-auto-cert').checked;

                window.db.setData('xpSettings', { quizXP, lessonXP, streakXP });
                window.db.setData('autoCertificate', autoCert);
                if (window.uiUtils) window.uiUtils.showToast("🎮 Gamification settings saved.", "success");
                if (window.audioEngine) window.audioEngine.play('success');
            });
        }

        // Security Toggles
        const toggleSession = this.container.querySelector('#toggle-session');
        if (toggleSession) {
            toggleSession.addEventListener('change', (e) => {
                const checked = e.target.checked;
                window.db.setData('singleSessionEnabled', checked);
                if (window.uiUtils) window.uiUtils.showToast(checked ? "Single session device lock enabled." : "Single session lock disabled.", "info");
            });
        }

        const toggleWatermark = this.container.querySelector('#toggle-watermark');
        if (toggleWatermark) {
            toggleWatermark.addEventListener('change', (e) => {
                const checked = e.target.checked;
                window.db.setData('watermarkEnabled', checked);
                const preview = this.container.querySelector('#watermark-preview');
                if (preview) preview.style.display = checked ? 'block' : 'none';
                if (window.uiUtils) window.uiUtils.showToast(checked ? "Dynamic video watermarking enabled." : "Watermarking disabled.", "info");
            });
        }

        // Security: Password Change
        const passForm = this.container.querySelector('#admin-password-form');
        if (passForm) {
            passForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const curPass = this.container.querySelector('#current-pass').value;
                const newPass = this.container.querySelector('#new-pass').value;
                const confirmPass = this.container.querySelector('#confirm-new-pass').value;
                
                const sessionUser = window.authManager ? window.authManager.getSession() : { email: 'admin@apexict.lk' };
                const users = window.db.getData('users') || [];
                const uIdx = users.findIndex(u => u.email === sessionUser.email);
                
                if (uIdx === -1) {
                    if (window.uiUtils) window.uiUtils.showToast("User not found.", "error");
                    return;
                }
                
                const u = users[uIdx];
                if ((u.pass && u.pass !== curPass) && (u.password && u.password !== curPass)) {
                    if (window.uiUtils) window.uiUtils.showToast("Current password incorrect.", "error");
                    return;
                }
                
                if (newPass !== confirmPass) {
                    if (window.uiUtils) window.uiUtils.showToast("New passwords do not match.", "error");
                    return;
                }
                
                users[uIdx].pass = newPass;
                users[uIdx].password = newPass;
                window.db.setData('users', users);
                
                this.container.querySelector('#current-pass').value = '';
                this.container.querySelector('#new-pass').value = '';
                this.container.querySelector('#confirm-new-pass').value = '';
                
                if (window.uiUtils) window.uiUtils.showToast("✅ Password updated successfully.", "success");
                if (window.audioEngine) window.audioEngine.play('success');
            });
        }

        // DB Export, Import, Reset
        const btnExport = this.container.querySelector('#btn-export-db');
        if (btnExport) {
            btnExport.addEventListener('click', () => {
                const exportData = {};
                for (let i = 0; i < localStorage.length; i++) {
                    const key = localStorage.key(i);
                    if (key.startsWith('apex_') || key.startsWith('db_') || key === 'courses' || key === 'users' || key === 'slips') {
                        try {
                            exportData[key] = JSON.parse(localStorage.getItem(key));
                        } catch(e) {}
                    }
                }
                const blob = new Blob([JSON.stringify(exportData, null, 2)], {type: 'application/json'});
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `apex_db_backup_${new Date().toISOString().split('T')[0]}.json`;
                a.click();
                URL.revokeObjectURL(url);
                if (window.audioEngine) window.audioEngine.play('click');
            });
        }

        const fileImport = this.container.querySelector('#file-import-db');
        if (fileImport) {
            fileImport.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = (event) => {
                    try {
                        const data = JSON.parse(event.target.result);
                        if (window.uiUtils && window.uiUtils.confirm("Import Data", "This will overwrite current system data. Proceed?")) {
                            Object.keys(data).forEach(key => {
                                localStorage.setItem(key, JSON.stringify(data[key]));
                            });
                            window.uiUtils.showToast("Database imported! Reloading...", "success");
                            setTimeout(() => window.location.reload(), 1200);
                        }
                    } catch (err) {
                        if (window.uiUtils) window.uiUtils.showToast("Invalid JSON file.", "error");
                    }
                };
                reader.readAsText(file);
                e.target.value = '';
            });
        }

        const btnReset = this.container.querySelector('#btn-reset-db');
        if (btnReset) {
            btnReset.addEventListener('click', () => {
                if (window.uiUtils && window.uiUtils.confirm("Reset Database", "WARNING: Delete all custom data and restore factory demo data?")) {
                    if (typeof window.db.resetAll === 'function') {
                        window.db.resetAll();
                        window.uiUtils.showToast("Database reset! Reloading...", "success");
                        setTimeout(() => window.location.reload(), 1200);
                    } else {
                        localStorage.clear();
                        window.location.reload();
                    }
                }
            });
        }

        const btnClearLogs = this.container.querySelector('#btn-clear-logs');
        if (btnClearLogs) {
            btnClearLogs.addEventListener('click', () => {
                if (!window.uiUtils || window.uiUtils.confirm("Clear Logs", "Clear all audit activity logs?")) {
                    window.db.setData('activityLogs', []);
                    if (window.uiUtils) window.uiUtils.showToast("Audit logs cleared.", "success");
                    this.render();
                }
            });
        }
    }
};
