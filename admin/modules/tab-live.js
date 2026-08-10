window.AdminTabLive = {
    init(container) {
        this.container = container;
        this.render();
    },

    render() {
        const liveSessions = window.db.getData('liveSessions') || [];
        const recordings = window.db.getData('recordings') || [];
        const courses = window.db.getData('courses') || [];

        // Schedule Grid
        const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        const todayStr = new Date().toLocaleDateString('en-US', {weekday: 'short'}); // e.g. "Mon"
        
        const scheduleHtml = days.map(day => {
            const daySessions = liveSessions.filter(s => s.day === day);
            const isToday = day === todayStr;
            const hasSessions = daySessions.length > 0;
            const headerBg = hasSessions ? 'var(--color-primary)' : 'var(--bg-surface-elevated)';

            let sessionsListHtml = '<div style="text-align:center; color:var(--text-muted); padding: 1rem; font-size:0.9rem;">No classes</div>';
            
            if(hasSessions) {
                sessionsListHtml = daySessions.map(s => `
                    <div style="background: var(--bg-surface-elevated); margin: 0.5rem; padding: 0.75rem; border-radius: 8px; border-left: 3px solid var(--color-accent);">
                        <div style="font-weight: bold; font-size: 0.9rem; margin-bottom: 0.25rem;">${s.time}</div>
                        <div style="font-size: 0.85rem; color: var(--text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-bottom: 0.25rem;" title="${s.courseName}">${s.courseName}</div>
                        <div style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 0.5rem;">${s.duration} min</div>
                        <div style="display: flex; gap: 0.5rem;">
                            <a href="${s.zoomUrl || '#'}" target="_blank" style="flex: 1; background: linear-gradient(90deg, #00C853, #64DD17); color: white; padding: 0.25rem; border-radius: 4px; text-align: center; text-decoration: none; font-size: 0.8rem; font-weight: bold;">Join</a>
                            <button class="del-session-btn" data-id="${s.id}" style="background: var(--color-danger); color: white; border: none; border-radius: 4px; padding: 0.25rem 0.5rem; cursor: pointer; font-size: 0.8rem;">✕</button>
                        </div>
                    </div>
                `).join('');
            }

            return `
                <div style="background: var(--bg-surface); border-radius: 10px; overflow: hidden; border: ${isToday ? '2px solid var(--color-accent)' : '2px solid transparent'};">
                    <div style="background: ${headerBg}; padding: 0.5rem; text-align: center; font-weight: bold; color: white;">
                        ${day} ${isToday ? '<span style="font-size:0.75rem; background:rgba(0,0,0,0.2); padding:0.1rem 0.4rem; border-radius:10px; margin-left:0.25rem;">Today</span>' : ''}
                    </div>
                    <div style="padding-bottom: 0.5rem;">
                        ${sessionsListHtml}
                    </div>
                </div>
            `;
        }).join('');

        // Recordings Grid
        const recordingsHtml = recordings.map(r => {
            return `
            <div style="background: var(--bg-surface); border-radius: 10px; overflow: hidden;">
                <img src="${r.thumbnail || 'https://via.placeholder.com/300x150?text=No+Thumbnail'}" style="width: 100%; height: 150px; object-fit: cover;" alt="Thumbnail">
                <div style="padding: 1rem;">
                    <h3 style="margin: 0 0 0.5rem 0; font-size: 1rem; color: var(--text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${window.uiUtils.escapeHtml(r.title)}">${window.uiUtils.escapeHtml(r.title)}</h3>
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                        <span style="background: var(--color-primary)33; color: var(--color-primary); padding: 0.2rem 0.5rem; border-radius: 4px; font-size: 0.75rem; font-weight: bold;">${window.uiUtils.escapeHtml(r.courseName || 'General')}</span>
                        <span style="color: var(--text-muted); font-size: 0.8rem;">${r.duration || 'Unknown'}</span>
                    </div>
                    <div style="display: flex; gap: 0.5rem;">
                        <a href="${r.url || '#'}" target="_blank" style="flex: 1; background: var(--color-secondary); color: white; text-align: center; padding: 0.5rem; border-radius: 6px; text-decoration: none; font-weight: 500;">Watch</a>
                        <button class="del-rec-btn" data-id="${r.id}" style="background: var(--color-danger); color: white; border: none; padding: 0.5rem; border-radius: 6px; cursor: pointer;">Delete</button>
                    </div>
                </div>
            </div>
            `;
        }).join('');

        // Course options for selects
        const courseOptions = courses.map(c => `<option value="${c.id}">${window.uiUtils.escapeHtml(c.title)}</option>`).join('');

        const nextSession = liveSessions.slice().sort((a,b) => {
            const daysMap = { 'Sun':0, 'Mon':1, 'Tue':2, 'Wed':3, 'Thu':4, 'Fri':5, 'Sat':6 };
            const now = new Date();
            const todayIdx = now.getDay();
            let d1 = daysMap[a.day] - todayIdx;
            if(d1 < 0) d1 += 7;
            let d2 = daysMap[b.day] - todayIdx;
            if(d2 < 0) d2 += 7;
            if (d1 === d2) return (a.time || '').localeCompare(b.time || '');
            return d1 - d2;
        })[0];

        let countdownHtml = '';
        if (nextSession) {
            countdownHtml = `
            <div style="background: linear-gradient(135deg, var(--color-primary), var(--color-purple)); color: white; padding: 1.5rem; border-radius: 12px; margin-bottom: 2rem; display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <h2 style="margin: 0 0 0.5rem 0; font-size: 1.5rem;">Next Scheduled Session</h2>
                    <p style="margin: 0; font-size: 1rem; opacity: 0.9;">${window.uiUtils.escapeHtml(nextSession.courseName)} - ${nextSession.day} at ${nextSession.time} (${nextSession.duration} min)</p>
                </div>
                <div id="live-session-countdown" style="font-size: 1.5rem; font-weight: bold; font-family: monospace; background: rgba(0,0,0,0.2); padding: 0.75rem 1.5rem; border-radius: 8px;">
                    Loading...
                </div>
            </div>
            `;
            setTimeout(() => {
                const daysMap = { 'Sun':0, 'Mon':1, 'Tue':2, 'Wed':3, 'Thu':4, 'Fri':5, 'Sat':6 };
                const cEl = document.getElementById('live-session-countdown');
                if(!cEl) return;
                
                setInterval(() => {
                    const now = new Date();
                    let targetDayIdx = daysMap[nextSession.day];
                    let currentDayIdx = now.getDay();
                    let daysDiff = targetDayIdx - currentDayIdx;
                    if(daysDiff < 0) daysDiff += 7;
                    
                    const timeParts = (nextSession.time || '').match(/(\d+):(\d+)\s*(AM|PM)?/i);
                    let hours = 0, mins = 0;
                    if (timeParts) {
                        hours = parseInt(timeParts[1], 10);
                        mins = parseInt(timeParts[2], 10);
                        if (timeParts[3] && timeParts[3].toUpperCase() === 'PM' && hours < 12) hours += 12;
                        if (timeParts[3] && timeParts[3].toUpperCase() === 'AM' && hours === 12) hours = 0;
                    }
                    
                    let targetDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysDiff, hours, mins, 0);
                    if (targetDate < now && daysDiff === 0) {
                        targetDate.setDate(targetDate.getDate() + 7);
                    }
                    
                    const diff = targetDate - now;
                    if (diff <= 0) {
                        cEl.textContent = "Session is Live!";
                        return;
                    }
                    
                    const d = Math.floor(diff / (1000 * 60 * 60 * 24));
                    const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
                    const m = Math.floor((diff / 1000 / 60) % 60);
                    const s = Math.floor((diff / 1000) % 60);
                    cEl.textContent = \`\${d}d \${h}h \${m}m \${s}s remaining\`;
                }, 1000);
            }, 100);
        }

        this.container.innerHTML = `
            <div style="padding: 1.5rem; color: var(--text-primary);">
                
                <!-- Header -->
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
                    <h1 style="margin: 0; font-size: 1.75rem;">Live Classes & Webinars</h1>
                    <button id="showScheduleModal" style="background: linear-gradient(90deg, #E91E63, #F44336); color: white; padding: 0.75rem 1.5rem; border-radius: 8px; border: none; font-weight: bold; cursor: pointer; font-size: 1rem;">+ Schedule Session</button>
                </div>

                ${countdownHtml}

                <!-- Section 1: Schedule -->
                <div style="margin-bottom: 3rem;">
                    <h2 style="margin: 0 0 1rem 0; font-size: 1.25rem;">This Week's Schedule</h2>
                    <div style="display: grid; grid-template-columns: repeat(7, 1fr); gap: 0.75rem;">
                        ${scheduleHtml}
                    </div>
                </div>

                <!-- Section 2: Recordings -->
                <div style="margin-bottom: 3rem;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                        <h2 style="margin: 0; font-size: 1.25rem;">Recordings Library</h2>
                        <button id="showAddRecModal" style="background: var(--bg-surface); color: var(--color-primary); padding: 0.5rem 1rem; border-radius: 6px; border: 1px solid var(--color-primary); font-weight: 500; cursor: pointer;">+ Add Recording</button>
                    </div>
                    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 1rem;">
                        ${recordingsHtml || '<div style="grid-column: 1/-1; text-align:center; padding: 2rem; color: var(--text-muted); background: var(--bg-surface); border-radius: 10px;">No recordings available.</div>'}
                    </div>
                </div>

                <!-- Section 3: Attendance Tracking -->
                <div>
                    <h2 style="margin: 0 0 1rem 0; font-size: 1.25rem;">Attendance Tracking (Recent)</h2>
                    <div style="overflow-x: auto; background: var(--bg-surface); border-radius: 12px; padding: 1.5rem;">
                        <table style="width: 100%; border-collapse: collapse; text-align: left;">
                            <thead>
                                <tr style="border-bottom: 2px solid var(--border-color); color: var(--text-muted);">
                                    <th style="padding: 0.75rem;">Session Topic</th>
                                    <th style="padding: 0.75rem;">Date</th>
                                    <th style="padding: 0.75rem;">Registered</th>
                                    <th style="padding: 0.75rem;">Attended</th>
                                    <th style="padding: 0.75rem;">Attendance %</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr style="border-bottom: 1px solid var(--border-color);">
                                    <td style="padding: 0.75rem; font-weight:500;">JS Foundations Q&A</td>
                                    <td style="padding: 0.75rem; color:var(--text-muted);">Oct 12, 2023</td>
                                    <td style="padding: 0.75rem;">120</td>
                                    <td style="padding: 0.75rem;">105</td>
                                    <td style="padding: 0.75rem;"><span style="background: rgba(0, 200, 83, 0.2); color: #00C853; padding: 0.25rem 0.5rem; border-radius: 4px; font-weight: bold;">87.5%</span></td>
                                </tr>
                                <tr style="border-bottom: 1px solid var(--border-color);">
                                    <td style="padding: 0.75rem; font-weight:500;">React Hooks Deep Dive</td>
                                    <td style="padding: 0.75rem; color:var(--text-muted);">Oct 10, 2023</td>
                                    <td style="padding: 0.75rem;">85</td>
                                    <td style="padding: 0.75rem;">60</td>
                                    <td style="padding: 0.75rem;"><span style="background: rgba(255, 152, 0, 0.2); color: #FF9800; padding: 0.25rem 0.5rem; border-radius: 4px; font-weight: bold;">70.5%</span></td>
                                </tr>
                                <tr>
                                    <td style="padding: 0.75rem; font-weight:500;">Node.js Setup Help</td>
                                    <td style="padding: 0.75rem; color:var(--text-muted);">Oct 05, 2023</td>
                                    <td style="padding: 0.75rem;">200</td>
                                    <td style="padding: 0.75rem;">95</td>
                                    <td style="padding: 0.75rem;"><span style="background: rgba(244, 67, 54, 0.2); color: #F44336; padding: 0.25rem 0.5rem; border-radius: 4px; font-weight: bold;">47.5%</span></td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>

            <!-- Schedule Modal Overlay -->
            <div id="scheduleModal" style="display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.7); z-index: 9999; justify-content: center; align-items: center;">
                <div style="background: var(--bg-surface); padding: 2rem; border-radius: 16px; width: 90%; max-width: 500px; color: var(--text-primary); max-height: 90vh; overflow-y: auto;">
                    <h2 style="margin-top: 0;">Schedule New Session</h2>
                    
                    <div style="margin-bottom: 1rem;">
                        <label style="display:block; margin-bottom:0.5rem; color:var(--text-muted);">Course</label>
                        <select id="sessCourse" style="width:100%; padding:0.75rem; background:var(--bg-surface-elevated); border:1px solid var(--border-color); color:var(--text-primary); border-radius:6px;">
                            ${courseOptions}
                        </select>
                    </div>
                    
                    <div style="margin-bottom: 1rem;">
                        <label style="display:block; margin-bottom:0.5rem; color:var(--text-muted);">Topic / Title</label>
                        <input type="text" id="sessTopic" style="width:100%; padding:0.75rem; background:var(--bg-surface-elevated); border:1px solid var(--border-color); color:var(--text-primary); border-radius:6px;">
                    </div>

                    <div style="display: flex; gap: 1rem; margin-bottom: 1rem;">
                        <div style="flex: 1;">
                            <label style="display:block; margin-bottom:0.5rem; color:var(--text-muted);">Day</label>
                            <select id="sessDay" style="width:100%; padding:0.75rem; background:var(--bg-surface-elevated); border:1px solid var(--border-color); color:var(--text-primary); border-radius:6px;">
                                ${days.map(d => `<option value="${d}">${d}</option>`).join('')}
                            </select>
                        </div>
                        <div style="flex: 1;">
                            <label style="display:block; margin-bottom:0.5rem; color:var(--text-muted);">Start Time</label>
                            <input type="time" id="sessTime" style="width:100%; padding:0.75rem; background:var(--bg-surface-elevated); border:1px solid var(--border-color); color:var(--text-primary); border-radius:6px;">
                        </div>
                        <div style="flex: 1;">
                            <label style="display:block; margin-bottom:0.5rem; color:var(--text-muted);">Duration (min)</label>
                            <input type="number" id="sessDur" value="60" style="width:100%; padding:0.75rem; background:var(--bg-surface-elevated); border:1px solid var(--border-color); color:var(--text-primary); border-radius:6px;">
                        </div>
                    </div>

                    <div style="margin-bottom: 1rem;">
                        <label style="display:block; margin-bottom:0.5rem; color:var(--text-muted);">Zoom URL</label>
                        <input type="url" id="sessZoom" style="width:100%; padding:0.75rem; background:var(--bg-surface-elevated); border:1px solid var(--border-color); color:var(--text-primary); border-radius:6px;">
                    </div>
                    
                    <div style="margin-bottom: 1.5rem;">
                        <label style="display:block; margin-bottom:0.5rem; color:var(--text-muted);">Notes (optional)</label>
                        <textarea id="sessNotes" rows="3" style="width:100%; padding:0.75rem; background:var(--bg-surface-elevated); border:1px solid var(--border-color); color:var(--text-primary); border-radius:6px; resize:vertical;"></textarea>
                    </div>

                    <div style="display: flex; justify-content: flex-end; gap: 1rem;">
                        <button id="cancelSessBtn" style="background: transparent; color: var(--text-muted); border: 1px solid var(--border-color); padding: 0.75rem 1.5rem; border-radius: 6px; cursor: pointer;">Cancel</button>
                        <button id="saveSessBtn" style="background: var(--color-primary); color: white; border: none; padding: 0.75rem 1.5rem; border-radius: 6px; cursor: pointer; font-weight: bold;">Save Session</button>
                    </div>
                </div>
            </div>

            <!-- Add Recording Modal -->
            <div id="addRecModal" style="display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.7); z-index: 9999; justify-content: center; align-items: center;">
                <div style="background: var(--bg-surface); padding: 2rem; border-radius: 16px; width: 90%; max-width: 500px; color: var(--text-primary);">
                    <h2 style="margin-top: 0;">Add Recording</h2>
                    
                    <div style="margin-bottom: 1rem;">
                        <label style="display:block; margin-bottom:0.5rem; color:var(--text-muted);">Title</label>
                        <input type="text" id="recTitle" style="width:100%; padding:0.75rem; background:var(--bg-surface-elevated); border:1px solid var(--border-color); color:var(--text-primary); border-radius:6px;">
                    </div>

                    <div style="margin-bottom: 1rem;">
                        <label style="display:block; margin-bottom:0.5rem; color:var(--text-muted);">YouTube URL</label>
                        <input type="url" id="recUrl" placeholder="https://youtube.com/watch?v=..." style="width:100%; padding:0.75rem; background:var(--bg-surface-elevated); border:1px solid var(--border-color); color:var(--text-primary); border-radius:6px;">
                    </div>
                    
                    <div style="margin-bottom: 1rem;">
                        <label style="display:block; margin-bottom:0.5rem; color:var(--text-muted);">Course</label>
                        <select id="recCourse" style="width:100%; padding:0.75rem; background:var(--bg-surface-elevated); border:1px solid var(--border-color); color:var(--text-primary); border-radius:6px;">
                            ${courseOptions}
                        </select>
                    </div>

                    <div style="display: flex; gap: 1rem; margin-bottom: 1.5rem;">
                        <div style="flex: 1;">
                            <label style="display:block; margin-bottom:0.5rem; color:var(--text-muted);">Duration</label>
                            <input type="text" id="recDur" placeholder="e.g. 1h 30m" style="width:100%; padding:0.75rem; background:var(--bg-surface-elevated); border:1px solid var(--border-color); color:var(--text-primary); border-radius:6px;">
                        </div>
                        <div style="flex: 1;">
                            <label style="display:block; margin-bottom:0.5rem; color:var(--text-muted);">Date</label>
                            <input type="date" id="recDate" style="width:100%; padding:0.75rem; background:var(--bg-surface-elevated); border:1px solid var(--border-color); color:var(--text-primary); border-radius:6px;">
                        </div>
                    </div>

                    <div style="display: flex; justify-content: flex-end; gap: 1rem;">
                        <button id="cancelRecBtn" style="background: transparent; color: var(--text-muted); border: 1px solid var(--border-color); padding: 0.75rem 1.5rem; border-radius: 6px; cursor: pointer;">Cancel</button>
                        <button id="saveRecBtn" style="background: var(--color-primary); color: white; border: none; padding: 0.75rem 1.5rem; border-radius: 6px; cursor: pointer; font-weight: bold;">Add Recording</button>
                    </div>
                </div>
            </div>
        `;

        this.bindEvents();
    },

    bindEvents() {
        // Schedule Session Modal
        const schedModal = this.container.querySelector('#scheduleModal');
        const showSchedBtn = this.container.querySelector('#showScheduleModal');
        const cancelSessBtn = this.container.querySelector('#cancelSessBtn');
        const saveSessBtn = this.container.querySelector('#saveSessBtn');

        if(showSchedBtn) showSchedBtn.addEventListener('click', () => {
            schedModal.style.display = 'flex';
            if(window.audioEngine) window.audioEngine.play('click');
        });
        
        if(cancelSessBtn) cancelSessBtn.addEventListener('click', () => {
            schedModal.style.display = 'none';
        });

        if(saveSessBtn) saveSessBtn.addEventListener('click', () => {
            const courseId = this.container.querySelector('#sessCourse').value;
            const courseSelect = this.container.querySelector('#sessCourse');
            const courseName = courseSelect.options[courseSelect.selectedIndex]?.text || 'Unknown';
            const topic = this.container.querySelector('#sessTopic').value;
            const day = this.container.querySelector('#sessDay').value;
            const time = this.container.querySelector('#sessTime').value;
            const dur = this.container.querySelector('#sessDur').value;
            const zoomUrl = this.container.querySelector('#sessZoom').value;
            const notes = this.container.querySelector('#sessNotes').value;

            if(!topic || !time) {
                if(window.uiUtils) window.uiUtils.showToast('Topic and Time are required', 'error');
                return;
            }

            const sessions = window.db.getData('liveSessions') || [];
            sessions.push({
                id: window.uiUtils ? window.uiUtils.generateId() : Date.now().toString(),
                courseId,
                courseName,
                topic,
                day,
                time,
                duration: dur,
                zoomUrl,
                notes
            });
            window.db.setData('liveSessions', sessions);
            
            if(window.uiUtils) window.uiUtils.showToast('Session scheduled successfully', 'success');
            if(window.audioEngine) window.audioEngine.play('success');
            schedModal.style.display = 'none';
            this.render();
        });

        // Delete Session
        const delSessBtns = this.container.querySelectorAll('.del-session-btn');
        delSessBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.dataset.id;
                if(window.uiUtils) {
                    window.uiUtils.confirm("Delete Session", "Are you sure?").then(res => {
                        if(res) {
                            let sessions = window.db.getData('liveSessions') || [];
                            sessions = sessions.filter(s => s.id !== id);
                            window.db.setData('liveSessions', sessions);
                            window.uiUtils.showToast('Session deleted', 'info');
                            if(window.audioEngine) window.audioEngine.play('click');
                            this.render();
                        }
                    });
                }
            });
        });

        // Add Recording Modal
        const recModal = this.container.querySelector('#addRecModal');
        const showRecBtn = this.container.querySelector('#showAddRecModal');
        const cancelRecBtn = this.container.querySelector('#cancelRecBtn');
        const saveRecBtn = this.container.querySelector('#saveRecBtn');

        if(showRecBtn) showRecBtn.addEventListener('click', () => {
            recModal.style.display = 'flex';
            if(window.audioEngine) window.audioEngine.play('click');
        });

        if(cancelRecBtn) cancelRecBtn.addEventListener('click', () => {
            recModal.style.display = 'none';
        });

        if(saveRecBtn) saveRecBtn.addEventListener('click', () => {
            const title = this.container.querySelector('#recTitle').value;
            const url = this.container.querySelector('#recUrl').value;
            const courseId = this.container.querySelector('#recCourse').value;
            const courseSelect = this.container.querySelector('#recCourse');
            const courseName = courseSelect.options[courseSelect.selectedIndex]?.text || 'Unknown';
            const dur = this.container.querySelector('#recDur').value;
            const date = this.container.querySelector('#recDate').value;

            if(!title || !url) {
                if(window.uiUtils) window.uiUtils.showToast('Title and URL are required', 'error');
                return;
            }

            // Extract YouTube ID
            let videoId = '';
            const ytMatch = url.match(/(?:youtu\.be\/|youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/);
            if(ytMatch && ytMatch[1]) {
                videoId = ytMatch[1];
            }
            const thumbnail = videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : '';

            const recordings = window.db.getData('recordings') || [];
            recordings.push({
                id: window.uiUtils ? window.uiUtils.generateId() : Date.now().toString(),
                title,
                url,
                courseId,
                courseName,
                duration: dur,
                date,
                thumbnail
            });
            window.db.setData('recordings', recordings);

            if(window.uiUtils) window.uiUtils.showToast('Recording added successfully', 'success');
            if(window.audioEngine) window.audioEngine.play('success');
            recModal.style.display = 'none';
            this.render();
        });

        // Delete Recording
        const delRecBtns = this.container.querySelectorAll('.del-rec-btn');
        delRecBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.dataset.id;
                if(window.uiUtils) {
                    window.uiUtils.confirm("Delete Recording", "Are you sure?").then(res => {
                        if(res) {
                            let recs = window.db.getData('recordings') || [];
                            recs = recs.filter(r => r.id !== id);
                            window.db.setData('recordings', recs);
                            window.uiUtils.showToast('Recording deleted', 'info');
                            if(window.audioEngine) window.audioEngine.play('click');
                            this.render();
                        }
                    });
                }
            });
        });
    }
};
