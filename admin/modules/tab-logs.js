window.AdminTabLogs = {
    init(container) {
        this.container = container;
        this.render();
    },

    render() {
        if (!this.container) return;

        const logs = window.db.getData('activityLogs') || [];

        this.container.innerHTML = `
            <div style="padding: 1.5rem;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
                    <div>
                        <h2 style="color: var(--text-primary); margin: 0 0 0.25rem 0; font-size: 1.5rem; font-weight: 700;">📜 System Audit Logs</h2>
                        <p style="color: var(--text-muted); margin: 0; font-size: 0.875rem;">Full security and activity history of all administrative and student actions.</p>
                    </div>
                    <button id="btn-clear-logs"
                        style="padding: 0.6rem 1.2rem; background: rgba(239,68,68,0.15); color: var(--color-danger); border: 1px solid var(--color-danger); border-radius: 8px; font-weight: 600; font-size: 0.875rem; cursor: pointer; transition: all 0.2s;">
                        🗑️ Clear Logs
                    </button>
                </div>

                <div style="background: var(--bg-surface); border-radius: 14px; padding: 1.5rem; border: 1px solid var(--border-color); box-shadow: var(--shadow-md);">
                    <div style="overflow-x: auto;">
                        <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 0.875rem;">
                            <thead>
                                <tr style="background: var(--bg-surface-elevated); color: var(--text-muted);">
                                    <th style="padding: 0.875rem 1rem; border-bottom: 1px solid var(--border-color);">Timestamp</th>
                                    <th style="padding: 0.875rem 1rem; border-bottom: 1px solid var(--border-color);">User / Email</th>
                                    <th style="padding: 0.875rem 1rem; border-bottom: 1px solid var(--border-color);">Action</th>
                                    <th style="padding: 0.875rem 1rem; border-bottom: 1px solid var(--border-color);">Details</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${logs.length > 0 ? logs.map(l => `
                                    <tr style="border-bottom: 1px solid var(--border-color);">
                                        <td style="padding: 0.875rem 1rem; color: var(--text-muted); white-space: nowrap;">
                                            ${new Date(l.timestamp || l.time || Date.now()).toLocaleString()}
                                        </td>
                                        <td style="padding: 0.875rem 1rem; color: var(--text-primary); font-weight: 600;">
                                            ${window.uiUtils.escapeHtml(l.user || 'System')}
                                        </td>
                                        <td style="padding: 0.875rem 1rem;">
                                            <span style="padding: 0.25rem 0.6rem; border-radius: 6px; font-size: 0.75rem; font-weight: 700; background: rgba(79,70,229,0.15); color: var(--color-primary);">
                                                ${window.uiUtils.escapeHtml(l.action)}
                                            </span>
                                        </td>
                                        <td style="padding: 0.875rem 1rem; color: var(--text-secondary);">
                                            ${window.uiUtils.escapeHtml(l.details || '')}
                                        </td>
                                    </tr>
                                `).join('') : '<tr><td colspan="4" style="padding: 2rem; text-align: center; color: var(--text-muted);">No activity logs recorded.</td></tr>'}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;

        this.bindEvents();
    },

    bindEvents() {
        const btnClear = this.container.querySelector('#btn-clear-logs');
        if (btnClear) {
            btnClear.addEventListener('click', () => {
                if (window.uiUtils && window.uiUtils.confirm('Clear Activity Logs', 'Are you sure you want to delete all activity logs?')) {
                    window.db.setData('activityLogs', []);
                    if (window.audioEngine) window.audioEngine.play('click');
                    if (window.uiUtils) window.uiUtils.showToast('Activity logs cleared.', 'info');
                    this.render();
                }
            });
        }
    }
};
