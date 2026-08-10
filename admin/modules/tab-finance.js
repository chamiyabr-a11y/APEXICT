window.AdminTabFinance = {
    init(container) {
        this.container = container;
        this.currentSlipFilter = 'pending';
        this.render();
    },

    render() {
        const slips = window.db.getData('slips') || [];
        const coupons = window.db.getData('coupons') || [];
        
        const totalRevenue = slips.filter(s => s.status === 'approved').reduce((sum, s) => sum + Number(s.amount || 0), 0);
        const thisMonth = slips.filter(s => s.status === 'approved' && new Date(s.date).getMonth() === new Date().getMonth()).reduce((sum, s) => sum + Number(s.amount || 0), 0);
        const pendingCount = slips.filter(s => s.status === 'pending').length;
        const rejectedCount = slips.filter(s => s.status === 'rejected').length;

        const filteredSlips = this.currentSlipFilter === 'all' 
            ? slips 
            : slips.filter(s => s.status === this.currentSlipFilter);

        let slipsHtml = '';
        if (filteredSlips.length === 0) {
            slipsHtml = `<div style="text-align:center; padding: 2rem; color: var(--text-muted);">No ${this.currentSlipFilter} slips found.</div>`;
        } else {
            slipsHtml = filteredSlips.map(slip => {
                const statusColor = slip.status === 'approved' ? 'var(--color-secondary)' : (slip.status === 'rejected' ? 'var(--color-danger)' : 'var(--color-accent)');
                const slipImg = slip.imageUrl || 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?auto=format&fit=crop&w=400&q=80';
                const methodBadge = slip.paymentMethod === 'Online Gateway'
                    ? `<span style="background: rgba(16,185,129,0.15); color: var(--color-secondary); padding: 0.2rem 0.5rem; border-radius: 4px; font-size: 0.75rem; font-weight: bold;"><i class="fas fa-credit-card"></i> Online Gateway</span>`
                    : `<span style="background: rgba(79,70,229,0.15); color: #4f46e5; padding: 0.2rem 0.5rem; border-radius: 4px; font-size: 0.75rem; font-weight: bold;"><i class="fas fa-file-invoice"></i> Bank Slip</span>`;

                return `
                <div class="slip-card" style="background: var(--bg-surface-elevated); border-radius: 12px; padding: 1.25rem; border-left: 4px solid ${statusColor}; margin-bottom: 1rem; display: flex; justify-content: space-between; align-items: center; gap: 1.25rem; flex-wrap: wrap;">
                    <div style="width: 80px; height: 80px; border-radius: 8px; overflow: hidden; background: #000; flex-shrink: 0; border: 1px solid var(--border-color); cursor: pointer;" onclick="window.AdminTabFinance.openSlipInspector('${slip.id}')" title="Click to inspect slip image">
                        <img src="${slipImg}" alt="Receipt" style="width: 100%; height: 100%; object-fit: cover;">
                    </div>
                    <div class="slip-info" style="flex: 1; min-width: 220px;">
                        <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 0.25rem;">
                            <span style="font-weight: 700; color: var(--text-primary); font-size: 1.1rem;">${window.uiUtils.escapeHtml(slip.studentName || 'Unknown')}</span>
                            ${methodBadge}
                        </div>
                        <div style="color: var(--text-muted); font-size: 0.85rem; margin-bottom: 0.25rem;">📧 ${window.uiUtils.escapeHtml(slip.user || '')} ${slip.phone ? '| 📞 ' + window.uiUtils.escapeHtml(slip.phone) : ''}</div>
                        <div style="color: var(--text-primary); font-weight: 600; margin-bottom: 0.25rem;">📚 ${window.uiUtils.escapeHtml(slip.courseTitle || 'Unknown Course')} (${slip.month || ''})</div>
                        <div style="color: var(--color-secondary); font-weight: bold; margin-bottom: 0.25rem;">LKR ${Number(slip.amount).toLocaleString()}</div>
                        <div style="color: var(--text-muted); font-size: 0.825rem;">Ref: ${window.uiUtils.escapeHtml(slip.notes || slip.ref || '-')} | Date: ${window.uiUtils.escapeHtml(slip.date || '-')}</div>
                        <div style="margin-top: 0.5rem; display: inline-block; padding: 0.2rem 0.6rem; border-radius: 4px; background: ${statusColor}33; color: ${statusColor}; font-size: 0.75rem; text-transform: uppercase; font-weight: bold;">${slip.status}</div>
                    </div>
                    <div class="slip-actions" style="display: flex; flex-direction: column; gap: 0.5rem; min-width: 130px;">
                        <button class="view-slip-btn" data-id="${slip.id}" onclick="window.AdminTabFinance.openSlipInspector('${slip.id}')" style="background: var(--bg-surface); color: var(--text-primary); border: 1px solid var(--border-color); padding: 0.5rem 1rem; border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 0.85rem;">🖼️ View Details</button>
                        ${slip.status === 'approved' ? `
                        <button onclick="window.AdminTabFinance.downloadReceipt('${slip.id}')" style="background: var(--bg-surface); color: var(--color-primary); border: 1px solid var(--border-color); padding: 0.5rem 1rem; border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 0.85rem;">📄 Download Receipt</button>
                        ` : ''}
                        ${slip.status === 'pending' ? `
                        <button class="approve-btn" data-id="${slip.id}" style="background: var(--color-secondary); color: white; padding: 0.5rem 1rem; border-radius: 6px; border: none; cursor: pointer; font-weight: bold; font-size: 0.85rem;">Approve</button>
                        <button onclick="window.AdminTabFinance.showRejectModal('${slip.id}')" style="background: var(--color-danger); color: white; padding: 0.5rem 1rem; border-radius: 6px; border: none; cursor: pointer; font-weight: bold; font-size: 0.85rem;">Reject</button>
                        ` : ''}
                    </div>
                </div>
                `;
            }).join('');
        }

        // Ledger HTML
        const ledgerHtml = slips.map(s => {
            const statusColor = s.status === 'approved' ? 'var(--color-secondary)' : (s.status === 'rejected' ? 'var(--color-danger)' : 'var(--color-accent)');
            return `
            <tr style="border-bottom: 1px solid var(--border-color);">
                <td style="padding: 0.75rem;">${s.date}</td>
                <td style="padding: 0.75rem; font-weight: 600;">${s.studentName}</td>
                <td style="padding: 0.75rem;">${s.courseTitle} (${s.month || ''})</td>
                <td style="padding: 0.75rem; color: var(--color-secondary); font-weight: bold;">LKR ${Number(s.amount).toLocaleString()}</td>
                <td style="padding: 0.75rem; font-size: 0.85rem;">${s.notes || '-'}</td>
                <td style="padding: 0.75rem;"><span style="background:${statusColor}33; color:${statusColor}; padding: 0.25rem 0.5rem; border-radius: 4px; font-size:0.8rem; font-weight: bold; text-transform: uppercase;">${s.status}</span></td>
                <td style="padding: 0.75rem;"><button onclick="window.AdminTabFinance.openSlipInspector('${s.id}')" style="background:var(--bg-surface-elevated); border:1px solid var(--border-color); color:var(--text-primary); padding: 0.3rem 0.7rem; border-radius: 6px; cursor:pointer; font-weight: 600; font-size: 0.8rem;">🖼️ Inspect</button></td>
            </tr>
            `;
        }).join('');

        // Coupons HTML
        const couponsHtml = coupons.map(c => {
            const isExpired = new Date(c.expiry) < new Date();
            const status = isExpired ? 'Expired' : 'Active';
            return `
            <tr style="border-bottom: 1px solid var(--border-color);">
                <td style="padding: 0.75rem; font-weight:bold;">${c.code}</td>
                <td style="padding: 0.75rem;">${c.discount}%</td>
                <td style="padding: 0.75rem;">${c.maxUses}</td>
                <td style="padding: 0.75rem;">${c.used || 0}</td>
                <td style="padding: 0.75rem;">${c.expiry}</td>
                <td style="padding: 0.75rem;">${status}</td>
                <td style="padding: 0.75rem;"><button class="del-coupon-btn" data-code="${c.code}" style="background:var(--color-danger); border:none; color:white; padding: 0.25rem 0.5rem; border-radius:4px; cursor:pointer;">Delete</button></td>
            </tr>
            `;
        }).join('');

        // Chart Data
        const approvedSlips = slips.filter(s => s.status === 'approved');
        const courseRevenue = {};
        const monthlyRevenue = {};
        approvedSlips.forEach(s => {
            courseRevenue[s.courseTitle] = (courseRevenue[s.courseTitle] || 0) + Number(s.amount);
            const dateObj = new Date(s.date);
            if (!isNaN(dateObj)) {
                const monthYear = dateObj.toLocaleString('default', { month: 'short', year: 'numeric' });
                monthlyRevenue[monthYear] = (monthlyRevenue[monthYear] || 0) + Number(s.amount);
            }
        });
        const courses = Object.keys(courseRevenue);
        const maxRev = Math.max(...Object.values(courseRevenue), 1);
        const colors = ['var(--color-primary)', 'var(--color-secondary)', 'var(--color-accent)', 'var(--color-purple)', 'var(--color-gold)'];

        const barsHtml = courses.map((course, i) => {
            const rev = courseRevenue[course];
            const width = (rev / maxRev) * 350;
            const y = 20 + i * 40;
            const color = colors[i % colors.length];
            return `
                <text x="10" y="${y + 15}" fill="var(--text-primary)" font-size="12">${course.substring(0, 15)}...</text>
                <rect x="150" y="${y}" width="${width}" height="20" fill="${color}" rx="4" />
                <text x="${150 + width + 10}" y="${y + 15}" fill="var(--text-muted)" font-size="12">LKR ${rev.toLocaleString()}</text>
            `;
        }).join('');

        // Last 6 months revenue
        const monthKeys = Object.keys(monthlyRevenue).sort((a,b) => new Date(a) - new Date(b)).slice(-6);
        const maxMonthRev = Math.max(...monthKeys.map(m => monthlyRevenue[m]), 1);
        const monthlyBarsHtml = monthKeys.map((month, i) => {
            const rev = monthlyRevenue[month];
            const width = (rev / maxMonthRev) * 350;
            const y = 20 + i * 40;
            const color = colors[i % colors.length];
            return `
                <text x="10" y="${y + 15}" fill="var(--text-primary)" font-size="12">${month}</text>
                <rect x="150" y="${y}" width="${width}" height="20" fill="${color}" rx="4" />
                <text x="${150 + width + 10}" y="${y + 15}" fill="var(--text-muted)" font-size="12">LKR ${rev.toLocaleString()}</text>
            `;
        }).join('');

        this.container.innerHTML = `
            <div style="padding: 1.5rem; color: var(--text-primary);">
                
                <!-- KPI Cards -->
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1.5rem; margin-bottom: 2rem;">
                    <div style="background: var(--bg-surface); border-radius: 12px; padding: 1.5rem; border-top: 3px solid var(--color-secondary);">
                        <div style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 0.5rem;">Total Revenue</div>
                        <div style="font-size: 1.5rem; font-weight: 700; color: var(--text-primary);">LKR ${totalRevenue.toLocaleString()}</div>
                    </div>
                    <div style="background: var(--bg-surface); border-radius: 12px; padding: 1.5rem; border-top: 3px solid var(--color-primary);">
                        <div style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 0.5rem;">This Month</div>
                        <div style="font-size: 1.5rem; font-weight: 700; color: var(--text-primary);">LKR ${thisMonth.toLocaleString()}</div>
                    </div>
                    <div style="background: var(--bg-surface); border-radius: 12px; padding: 1.5rem; border-top: 3px solid var(--color-accent);">
                        <div style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 0.5rem;">Pending Slips</div>
                        <div style="font-size: 1.5rem; font-weight: 700; color: var(--text-primary);">${pendingCount}</div>
                    </div>
                    <div style="background: var(--bg-surface); border-radius: 12px; padding: 1.5rem; border-top: 3px solid var(--color-danger);">
                        <div style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 0.5rem;">Rejected Slips</div>
                        <div style="font-size: 1.5rem; font-weight: 700; color: var(--text-primary);">${rejectedCount}</div>
                    </div>
                </div>

                <!-- Main Section Grid -->
                <div style="display: grid; grid-template-columns: 1fr; gap: 2rem;">
                    
                    <!-- Bank Slip Review -->
                    <div style="background: var(--bg-surface); border-radius: 12px; padding: 1.5rem;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
                            <h2 style="margin: 0; font-size: 1.25rem;">Bank Slip Review</h2>
                            <div style="display: flex; gap: 0.5rem; background: var(--bg-surface-elevated); padding: 0.25rem; border-radius: 8px;">
                                ${['pending', 'approved', 'rejected', 'all'].map(f => `
                                    <button class="filter-btn" data-filter="${f}" style="background: ${this.currentSlipFilter === f ? 'var(--color-primary)' : 'transparent'}; color: ${this.currentSlipFilter === f ? 'white' : 'var(--text-muted)'}; border: none; padding: 0.5rem 1rem; border-radius: 6px; cursor: pointer; text-transform: capitalize;">${f}</button>
                                `).join('')}
                            </div>
                        </div>
                        <div>
                            ${slipsHtml}
                        </div>
                    </div>

                    <!-- Revenue Chart -->
                    <div style="background: var(--bg-surface); border-radius: 12px; padding: 1.5rem;">
                        <h2 style="margin: 0 0 1.5rem 0; font-size: 1.25rem;">Monthly Revenue (Last 6 Months)</h2>
                        <svg viewBox="0 0 600 ${Math.max(monthKeys.length * 40 + 20, 100)}" style="width: 100%; height: auto; max-height: 300px; margin-bottom: 2rem;">
                            ${monthlyBarsHtml || '<text x="300" y="50" fill="var(--text-muted)" text-anchor="middle">No data</text>'}
                        </svg>
                        <h2 style="margin: 0 0 1.5rem 0; font-size: 1.25rem;">Revenue by Course</h2>
                        <svg viewBox="0 0 600 ${Math.max(courses.length * 40 + 20, 100)}" style="width: 100%; height: auto; max-height: 300px;">
                            ${barsHtml || '<text x="300" y="50" fill="var(--text-muted)" text-anchor="middle">No data</text>'}
                        </svg>
                    </div>

                    <!-- Ledger -->
                    <div style="background: var(--bg-surface); border-radius: 12px; padding: 1.5rem;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
                            <h2 style="margin: 0; font-size: 1.25rem;">Transactions Ledger</h2>
                            <button id="exportCsvBtn" style="background: var(--color-primary); color: white; padding: 0.5rem 1rem; border-radius: 6px; border: none; cursor: pointer;">Export CSV</button>
                        </div>
                        <div style="overflow-x: auto;">
                            <table style="width: 100%; border-collapse: collapse; text-align: left;">
                                <thead>
                                    <tr style="border-bottom: 2px solid var(--border-color); color: var(--text-muted);">
                                        <th style="padding: 0.75rem;">Date</th>
                                        <th style="padding: 0.75rem;">Student</th>
                                        <th style="padding: 0.75rem;">Course</th>
                                        <th style="padding: 0.75rem;">Amount (LKR)</th>
                                        <th style="padding: 0.75rem;">Notes</th>
                                        <th style="padding: 0.75rem;">Status</th>
                                        <th style="padding: 0.75rem;">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${ledgerHtml || '<tr><td colspan="7" style="padding: 1rem; text-align:center; color:var(--text-muted);">No transactions found.</td></tr>'}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <!-- Coupon Manager -->
                    <div style="background: var(--bg-surface); border-radius: 12px; padding: 1.5rem;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
                            <h2 style="margin: 0; font-size: 1.25rem;">Coupon Manager</h2>
                        </div>
                        
                        <div style="display: flex; gap: 1rem; margin-bottom: 1.5rem; flex-wrap: wrap;">
                            <input type="text" id="couponCode" placeholder="Code" style="flex:1; min-width:150px; background:var(--bg-surface-elevated); color:var(--text-primary); border:1px solid var(--border-color); padding:0.5rem 1rem; border-radius:6px;">
                            <input type="number" id="couponDisc" placeholder="Discount %" min="0" max="100" style="width:100px; background:var(--bg-surface-elevated); color:var(--text-primary); border:1px solid var(--border-color); padding:0.5rem; border-radius:6px;">
                            <input type="number" id="couponUses" placeholder="Max Uses" style="width:100px; background:var(--bg-surface-elevated); color:var(--text-primary); border:1px solid var(--border-color); padding:0.5rem; border-radius:6px;">
                            <input type="date" id="couponExp" style="background:var(--bg-surface-elevated); color:var(--text-primary); border:1px solid var(--border-color); padding:0.5rem; border-radius:6px;">
                            <button id="addCouponBtn" style="background: var(--color-primary); color: white; padding: 0.5rem 1.5rem; border-radius: 6px; border: none; cursor: pointer;">Add</button>
                        </div>

                        <div style="overflow-x: auto;">
                            <table style="width: 100%; border-collapse: collapse; text-align: left;">
                                <thead>
                                    <tr style="border-bottom: 2px solid var(--border-color); color: var(--text-muted);">
                                        <th style="padding: 0.75rem;">Code</th>
                                        <th style="padding: 0.75rem;">Discount %</th>
                                        <th style="padding: 0.75rem;">Max Uses</th>
                                        <th style="padding: 0.75rem;">Used</th>
                                        <th style="padding: 0.75rem;">Expiry</th>
                                        <th style="padding: 0.75rem;">Status</th>
                                        <th style="padding: 0.75rem;">Delete</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${couponsHtml || '<tr><td colspan="7" style="padding: 1rem; text-align:center; color:var(--text-muted);">No coupons found.</td></tr>'}
                                </tbody>
                            </table>
                        </div>
                    </div>

                </div>
            </div>
        `;

        this.bindEvents();
    },

    bindEvents() {
        // Tab Filters
        const filterBtns = this.container.querySelectorAll('.filter-btn');
        filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.currentSlipFilter = e.target.dataset.filter;
                this.render();
                if(window.audioEngine) window.audioEngine.play('click');
            });
        });

        // Approve
        const approveBtns = this.container.querySelectorAll('.approve-btn');
        approveBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.closest('[data-id]') ? e.target.closest('[data-id]').dataset.id : e.target.dataset.id;
                const slips = window.db.getData('slips');
                const users = window.db.getData('users') || [];
                const slipIndex = slips.findIndex(s => s.id == id);
                if(slipIndex !== -1) {
                    const slip = slips[slipIndex];
                    slip.status = 'approved';
                    window.db.setData('slips', slips);
                    
                    // Unlock the specific month module for the student
                    const userIndex = users.findIndex(u => u.email === slip.user);
                    if(userIndex !== -1) {
                        users[userIndex].xp = (users[userIndex].xp || 0) + 50;
                        if (!users[userIndex].unlockedModules) {
                            users[userIndex].unlockedModules = [];
                        }
                        // Only add if not already unlocked
                        const alreadyUnlocked = users[userIndex].unlockedModules.some(
                            m => m.courseId === slip.courseId && m.month === slip.month
                        );
                        if (!alreadyUnlocked && slip.courseId && slip.month) {
                            users[userIndex].unlockedModules.push({ courseId: slip.courseId, month: slip.month });
                        }
                        window.db.setData('users', users);
                    }

                    // Log the action
                    const logs = window.db.getData('activityLogs') || [];
                    logs.unshift({ id: Date.now(), user: 'admin@apexict.lk', action: 'Approved Payment Slip', details: `${slip.month} module unlocked for ${slip.studentName || slip.user}`, timestamp: new Date().toISOString() });
                    window.db.setData('activityLogs', logs);

                    if(window.uiUtils) window.uiUtils.showToast(`✅ Payment approved! ${slip.month} module unlocked for ${slip.studentName || slip.user}`, 'success');
                    if(window.audioEngine) window.audioEngine.play('success');
                    if(window.refreshAdminBadges) window.refreshAdminBadges();
                    this.render();
                }
            });
        });


        // Request Info
        const infoBtns = this.container.querySelectorAll('.info-btn');
        infoBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const msg = prompt("Message to student:");
                if(msg && window.uiUtils) {
                    window.uiUtils.showToast('Info request noted', 'info');
                    if(window.audioEngine) window.audioEngine.play('click');
                }
            });
        });

        // Export CSV
        const exportBtn = this.container.querySelector('#exportCsvBtn');
        if(exportBtn) {
            exportBtn.addEventListener('click', () => {
                const slips = window.db.getData('slips') || [];
                const headers = ['Date','Student','Email','Course','Amount','Status'];
                const rows = slips.map(s => [s.date, s.studentName, s.user, s.courseTitle, s.amount, s.status]);
                const csv = [headers, ...rows].map(r => r.join(',')).join('\\n');
                const blob = new Blob([csv], {type:'text/csv'});
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a'); 
                a.href = url; 
                a.download = 'apex_payments.csv'; 
                a.click();
                URL.revokeObjectURL(url);
                if(window.audioEngine) window.audioEngine.play('click');
            });
        }

        // Add Coupon
        const addCouponBtn = this.container.querySelector('#addCouponBtn');
        if(addCouponBtn) {
            addCouponBtn.addEventListener('click', () => {
                const code = this.container.querySelector('#couponCode').value.trim();
                const disc = this.container.querySelector('#couponDisc').value;
                const uses = this.container.querySelector('#couponUses').value;
                const exp = this.container.querySelector('#couponExp').value;

                if(!code || !disc || !uses || !exp) {
                    if(window.uiUtils) window.uiUtils.showToast('Please fill all coupon fields', 'error');
                    return;
                }

                const coupons = window.db.getData('coupons') || [];
                if(coupons.find(c => c.code === code)) {
                    if(window.uiUtils) window.uiUtils.showToast('Coupon code already exists', 'error');
                    return;
                }

                coupons.push({
                    code,
                    discount: Number(disc),
                    maxUses: Number(uses),
                    used: 0,
                    expiry: exp
                });
                window.db.setData('coupons', coupons);
                if(window.uiUtils) window.uiUtils.showToast('Coupon added successfully', 'success');
                if(window.audioEngine) window.audioEngine.play('success');
                this.render();
            });
        }

        // Delete Coupon
        const delCoupons = this.container.querySelectorAll('.del-coupon-btn');
        delCoupons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const code = e.target.dataset.code;
                if(window.uiUtils) {
                    window.uiUtils.confirm("Delete Coupon", `Are you sure you want to delete ${code}?`).then(res => {
                        if(res) {
                            let coupons = window.db.getData('coupons') || [];
                            coupons = coupons.filter(c => c.code !== code);
                            window.db.setData('coupons', coupons);
                            window.uiUtils.showToast('Coupon deleted', 'info');
                            if(window.audioEngine) window.audioEngine.play('click');
                            this.render();
                        }
                    });
                }
            });
        });
    },

    openSlipInspector(id) {
        const slips = window.db.getData('slips') || [];
        const slip = slips.find(s => s.id == id);
        if (!slip) return;
        const slipImg = slip.imageUrl || 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?auto=format&fit=crop&w=400&q=80';

        const statusBg = slip.status === 'approved' ? 'rgba(16,185,129,0.15)' : (slip.status === 'rejected' ? 'rgba(239,68,68,0.15)' : 'rgba(245,158,11,0.15)');
        const statusColor = slip.status === 'approved' ? 'var(--color-secondary)' : (slip.status === 'rejected' ? 'var(--color-danger)' : 'var(--color-accent)');

        const modalHtml = `
            <div id="slip-inspector-modal-overlay" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.8); backdrop-filter: blur(6px); z-index: 99999; display: flex; align-items: center; justify-content: center; padding: 1.5rem; box-sizing: border-box;">
                <div style="background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: 20px; width: 100%; max-width: 800px; max-height: 90vh; overflow-y: auto; display: flex; flex-direction: column; color: var(--text-primary); box-shadow: var(--shadow-lg);">
                    <div style="padding: 1.25rem 1.75rem; background: var(--bg-surface-elevated); border-bottom: 1px solid var(--border-color); display: flex; justify-content: space-between; align-items: center;">
                        <div>
                            <h3 style="margin: 0; font-size: 1.2rem; font-weight: 800;">🖼️ Bank Slip & Payment Inspector</h3>
                            <div style="font-size: 0.8rem; color: var(--text-muted); margin-top: 0.1rem;">Review uploaded receipt image & approve course unlock</div>
                        </div>
                        <button onclick="document.getElementById('slip-inspector-modal-overlay').remove()" style="background: none; border: none; color: var(--text-muted); font-size: 1.5rem; cursor: pointer;">&times;</button>
                    </div>

                    <div style="padding: 1.5rem; display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem;">
                        <div style="text-align: center; background: #000; padding: 0.75rem; border-radius: 12px; border: 1px solid var(--border-color); display: flex; align-items: center; justify-content: center; min-height: 300px;">
                            <img src="${slipImg}" alt="Slip Image" style="max-width: 100%; max-height: 420px; object-fit: contain; border-radius: 8px;">
                        </div>

                        <div style="display: flex; flex-direction: column; justify-content: space-between;">
                            <div>
                                <div style="background: ${statusBg}; color: ${statusColor}; padding: 0.35rem 0.75rem; border-radius: 6px; font-weight: 800; font-size: 0.85rem; display: inline-block; text-transform: uppercase; margin-bottom: 1rem;">
                                    Status: ${slip.status}
                                </div>

                                <div style="display: flex; flex-direction: column; gap: 0.75rem; font-size: 0.9rem;">
                                    <div>
                                        <div style="font-size: 0.75rem; color: var(--text-muted); font-weight: 600; text-transform: uppercase;">Student Name</div>
                                        <div style="font-weight: 700; color: var(--text-primary); font-size: 1.05rem;">${window.uiUtils.escapeHtml(slip.studentName || 'Student')}</div>
                                    </div>
                                    <div>
                                        <div style="font-size: 0.75rem; color: var(--text-muted); font-weight: 600; text-transform: uppercase;">Student Email</div>
                                        <div style="color: var(--text-primary); font-weight: 500;">${window.uiUtils.escapeHtml(slip.user)}</div>
                                    </div>
                                    <div>
                                        <div style="font-size: 0.75rem; color: var(--text-muted); font-weight: 600; text-transform: uppercase;">Course & Month Module</div>
                                        <div style="font-weight: 700; color: var(--color-primary);">${window.uiUtils.escapeHtml(slip.courseTitle)} (${slip.month || ''})</div>
                                    </div>
                                    <div>
                                        <div style="font-size: 0.75rem; color: var(--text-muted); font-weight: 600; text-transform: uppercase;">Amount Paid</div>
                                        <div style="font-weight: 800; color: var(--color-secondary); font-size: 1.2rem;">LKR ${(slip.amount || 0).toLocaleString()}</div>
                                    </div>
                                    <div>
                                        <div style="font-size: 0.75rem; color: var(--text-muted); font-weight: 600; text-transform: uppercase;">Bank Ref / Notes</div>
                                        <div style="color: var(--text-primary);">${window.uiUtils.escapeHtml(slip.notes || slip.ref || 'No notes provided')}</div>
                                    </div>
                                    <div>
                                        <div style="font-size: 0.75rem; color: var(--text-muted); font-weight: 600; text-transform: uppercase;">Submission Date</div>
                                        <div style="color: var(--text-muted);">${slip.date || '-'}</div>
                                    </div>
                                </div>
                            </div>

                            <div style="margin-top: 1.5rem; display: flex; flex-direction: column; gap: 0.6rem;">
                                ${slip.status === 'pending' ? `
                                    <button onclick="window.AdminTabFinance.approveSlipFromInspector('${slip.id}')" style="width: 100%; padding: 0.8rem; background: linear-gradient(135deg, #10b981, #059669); color: white; border: none; border-radius: 8px; font-weight: 800; font-size: 0.95rem; cursor: pointer; box-shadow: 0 4px 12px rgba(16,185,129,0.3);">
                                        ✅ Approve Payment & Unlock Course
                                    </button>
                                    <button onclick="window.AdminTabFinance.rejectSlipFromInspector('${slip.id}')" style="width: 100%; padding: 0.8rem; background: rgba(239,68,68,0.15); color: var(--color-danger); border: 1px solid var(--color-danger); border-radius: 8px; font-weight: 700; font-size: 0.9rem; cursor: pointer;">
                                        ❌ Reject Payment Slip
                                    </button>
                                ` : `
                                    <div style="text-align: center; padding: 0.6rem; background: var(--bg-surface-elevated); border-radius: 8px; color: var(--text-muted); font-weight: 600; font-size: 0.85rem;">
                                        Transaction ${slip.status.toUpperCase()}
                                    </div>
                                `}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHtml);
    },

    approveSlipFromInspector(id) {
        document.getElementById('slip-inspector-modal-overlay')?.remove();
        const slips = window.db.getData('slips') || [];
        const users = window.db.getData('users') || [];
        const slip = slips.find(s => s.id == id);
        if (slip) {
            slip.status = 'approved';
            window.db.setData('slips', slips);

            const userIndex = users.findIndex(u => u.email === slip.user);
            if (userIndex !== -1) {
                users[userIndex].xp = (users[userIndex].xp || 0) + 50;
                if (!users[userIndex].unlockedModules) users[userIndex].unlockedModules = [];
                const alreadyUnlocked = users[userIndex].unlockedModules.some(
                    m => m.courseId === slip.courseId && m.month === slip.month
                );
                if (!alreadyUnlocked && slip.courseId && slip.month) {
                    users[userIndex].unlockedModules.push({ courseId: slip.courseId, month: slip.month });
                }
                window.db.setData('users', users);
            }

            const logs = window.db.getData('activityLogs') || [];
            logs.unshift({ id: Date.now(), user: 'admin', action: 'Approved Slip', details: `Approved slip for ${slip.studentName || slip.user}`, timestamp: new Date().toISOString() });
            window.db.setData('activityLogs', logs);

            if (window.uiUtils) window.uiUtils.showToast(`✅ Payment approved! ${slip.month} module unlocked.`, 'success');
            if (window.audioEngine) window.audioEngine.play('success');
            if (window.refreshAdminBadges) window.refreshAdminBadges();
            this.render();
        }
    },

    rejectSlipFromInspector(id) {
        this.showRejectModal(id);
    },

    showRejectModal(id) {
        document.getElementById('slip-inspector-modal-overlay')?.remove();
        const modalHtml = `
            <div id="reject-modal-overlay" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.7); display: flex; align-items: center; justify-content: center; z-index: 99999;">
                <div style="background: var(--bg-surface); padding: 2rem; border-radius: 12px; width: 400px; max-width: 90%; border: 1px solid var(--border-color); box-shadow: var(--shadow-lg);">
                    <h3 style="margin: 0 0 1rem 0;">Reject Payment Slip</h3>
                    <textarea id="reject-reason-input" placeholder="Enter reason for rejection..." rows="4" style="width: 100%; padding: 0.75rem; background: var(--bg-surface-elevated); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-size: 0.9rem; box-sizing: border-box; resize: vertical; margin-bottom: 1rem;"></textarea>
                    <div style="display: flex; justify-content: flex-end; gap: 1rem;">
                        <button onclick="document.getElementById('reject-modal-overlay').remove()" style="padding: 0.5rem 1rem; border-radius: 6px; border: 1px solid var(--border-color); background: transparent; color: var(--text-primary); cursor: pointer;">Cancel</button>
                        <button onclick="window.AdminTabFinance.confirmReject('${id}')" style="padding: 0.5rem 1rem; border-radius: 6px; border: none; background: var(--color-danger); color: white; cursor: pointer; font-weight: bold;">Confirm Reject</button>
                    </div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHtml);
    },

    confirmReject(id) {
        const reason = document.getElementById('reject-reason-input').value.trim();
        if (!reason) {
            window.uiUtils?.showToast('Please enter a rejection reason', 'error');
            return;
        }
        document.getElementById('reject-modal-overlay').remove();
        const slips = window.db.getData('slips') || [];
        const slip = slips.find(s => s.id == id);
        if (slip) {
            slip.status = 'rejected';
            slip.rejectReason = reason;
            window.db.setData('slips', slips);
            window.uiUtils?.showToast('Payment rejected.', 'error');
            window.audioEngine?.play('click');
            window.refreshAdminBadges?.();
            this.render();
        }
    },

    downloadReceipt(id) {
        const slips = window.db.getData('slips') || [];
        const slip = slips.find(s => s.id == id);
        if (!slip) return;
        
        const receiptHtml = `
            <html>
            <head>
                <title>Receipt - ${slip.id}</title>
                <style>
                    body { font-family: 'Courier New', Courier, monospace; padding: 2rem; max-width: 400px; margin: 0 auto; color: #333; }
                    .header { text-align: center; border-bottom: 2px dashed #ccc; padding-bottom: 1rem; margin-bottom: 1rem; }
                    .row { display: flex; justify-content: space-between; margin-bottom: 0.5rem; }
                    .total { border-top: 2px dashed #ccc; padding-top: 1rem; margin-top: 1rem; font-weight: bold; font-size: 1.2rem; }
                </style>
            </head>
            <body>
                <div class="header">
                    <h2>Apex ICT Academy</h2>
                    <p>Payment Receipt</p>
                </div>
                <div class="row"><span>Date:</span> <span>${slip.date || new Date().toISOString().split('T')[0]}</span></div>
                <div class="row"><span>Ref:</span> <span>${slip.id}</span></div>
                <div class="row"><span>Status:</span> <span>${slip.status.toUpperCase()}</span></div>
                <hr style="border: 1px dashed #eee; margin: 1rem 0;" />
                <div class="row"><span>Student:</span> <span>${slip.studentName || slip.user}</span></div>
                <div class="row"><span>Course:</span> <span>${slip.courseTitle}</span></div>
                <div class="row"><span>Month:</span> <span>${slip.month || 'N/A'}</span></div>
                <div class="total row"><span>Total Paid:</span> <span>LKR ${Number(slip.amount).toLocaleString()}</span></div>
                <div style="text-align: center; margin-top: 2rem; font-size: 0.8rem; color: #777;">
                    Thank you for learning with us!
                </div>
                <script>window.onload = function() { window.print(); }</script>
            </body>
            </html>
        `;
        const newWin = window.open('', '_blank');
        newWin.document.write(receiptHtml);
        newWin.document.close();
    }
};
