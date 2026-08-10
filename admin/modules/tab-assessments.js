window.AdminTabAssessments = {
    init(container) {
        this.container = container;
        this.viewState = 'list'; // list, create, results
        this.activeQuizId = null;
        this.editingQuiz = null;
        this.questionsDraft = [];
        this.render();
    },

    render() {
        if (!this.container) return;
        if (this.viewState === 'list') {
            this.renderList();
        } else if (this.viewState === 'create' || this.viewState === 'edit') {
            this.renderQuizBuilder();
        } else if (this.viewState === 'results') {
            this.renderResults();
        }
    },

    renderList() {
        const quizzes = window.db ? (window.db.getData('quizzes') || []) : [];
        const autoCert = window.db ? (window.db.getData('autoCertificate') || false) : false;

        let rowsHtml = quizzes.map((q, i) => {
            const qCount = (q.questions || []).length;
            return `
                <tr style="border-bottom: 1px solid var(--border-color);">
                    <td style="padding: 1rem; color: var(--text-muted); font-weight: 700;">#${i + 1}</td>
                    <td style="padding: 1rem; color: var(--text-primary); font-weight: 700;">${window.uiUtils.escapeHtml(q.title || 'Untitled Quiz')}</td>
                    <td style="padding: 1rem;">
                        <span style="background: var(--bg-surface-elevated); color: var(--color-primary); padding: 0.25rem 0.6rem; border-radius: 6px; font-size: 0.8rem; font-weight: 700; border: 1px solid var(--color-primary);">
                            ${window.uiUtils.escapeHtml(q.subject || 'General')}
                        </span>
                    </td>
                    <td style="padding: 1rem; color: var(--text-muted); font-weight: 600;">${qCount} Questions</td>
                    <td style="padding: 1rem; color: var(--text-muted);">${q.timeLimit || 15} mins</td>
                    <td style="padding: 1rem; color: var(--color-secondary); font-weight: 700;">${q.passScore || 60}%</td>
                    <td style="padding: 1rem;">
                        <button onclick="window.AdminTabAssessments.editQuiz('${q.id}')" style="padding: 0.4rem 0.8rem; background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 6px; cursor: pointer; margin-right: 0.4rem; font-weight: 600; font-size: 0.8rem;">✏️ Edit</button>
                        <button onclick="window.AdminTabAssessments.viewResults('${q.id}')" style="padding: 0.4rem 0.8rem; background: rgba(16,185,129,0.15); color: var(--color-secondary); border: 1px solid var(--color-secondary); border-radius: 6px; cursor: pointer; margin-right: 0.4rem; font-weight: 600; font-size: 0.8rem;">📊 Results</button>
                        <button onclick="window.AdminTabAssessments.deleteQuiz('${q.id}')" style="padding: 0.4rem 0.8rem; background: rgba(239,68,68,0.15); color: var(--color-danger); border: 1px solid var(--color-danger); border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 0.8rem;">🗑️ Delete</button>
                    </td>
                </tr>
            `;
        }).join('');

        this.container.innerHTML = `
            <div style="padding: 2rem; color: var(--text-primary);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
                    <div>
                        <h2 style="font-size: 1.8rem; font-weight: 700; margin: 0 0 0.25rem 0;">Assessments & Quizzes</h2>
                        <p style="color: var(--text-muted); margin: 0; font-size: 0.875rem;">Create online exams, manage question banks, and review student grades.</p>
                    </div>
                    <button onclick="window.AdminTabAssessments.startNewQuiz()" style="padding: 0.75rem 1.5rem; background: linear-gradient(135deg, var(--color-secondary), #059669); color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 700; font-size: 0.95rem; box-shadow: var(--shadow-sm);">+ Create Quiz</button>
                </div>

                <div style="background: var(--bg-surface); padding: 1.5rem; border-radius: 14px; border: 1px solid var(--border-color); box-shadow: var(--shadow-md); margin-bottom: 2rem;">
                    <div style="overflow-x: auto;">
                        <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 0.9rem;">
                            <thead>
                                <tr style="background: var(--bg-surface-elevated); color: var(--text-muted);">
                                    <th style="padding: 0.875rem 1rem;">#</th>
                                    <th style="padding: 0.875rem 1rem;">Quiz Title</th>
                                    <th style="padding: 0.875rem 1rem;">Subject</th>
                                    <th style="padding: 0.875rem 1rem;">Questions</th>
                                    <th style="padding: 0.875rem 1rem;">Time Limit</th>
                                    <th style="padding: 0.875rem 1rem;">Pass Score</th>
                                    <th style="padding: 0.875rem 1rem;">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${rowsHtml || '<tr><td colspan="7" style="padding: 2rem; text-align: center; color: var(--text-muted);">No quizzes created yet. Click "+ Create Quiz" to build one.</td></tr>'}
                            </tbody>
                        </table>
                    </div>
                </div>

                <!-- Digital Certificate Settings Card -->
                <div style="background: var(--bg-surface); border-radius: 14px; padding: 1.5rem; border: 1px solid var(--border-color); box-shadow: var(--shadow-md);">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                        <div>
                            <h3 style="margin: 0 0 0.25rem 0; font-size: 1.1rem; font-weight: 700;">🎓 Automatic Course Certificates</h3>
                            <p style="color: var(--text-muted); margin: 0; font-size: 0.85rem;">Automatically generate a digital certificate when a student passes with ≥ 60%.</p>
                        </div>
                        <label class="switch" style="position: relative; display: inline-block; width: 44px; height: 24px;">
                            <input type="checkbox" id="toggle-cert" ${autoCert ? 'checked' : ''} style="opacity: 0; width: 0; height: 0;" onchange="window.AdminTabAssessments.toggleCert(this.checked)">
                            <span style="position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; background-color: ${autoCert ? 'var(--color-secondary)' : 'var(--bg-surface-elevated)'}; border-radius: 24px; transition: .3s; border: 1px solid var(--border-color);">
                                <span style="position: absolute; content: ''; height: 18px; width: 18px; left: ${autoCert ? '22px' : '3px'}; bottom: 2px; background-color: white; border-radius: 50%; transition: .3s;"></span>
                            </span>
                        </label>
                    </div>

                    <button onclick="window.AdminTabAssessments.previewCert()" style="padding: 0.5rem 1rem; background: var(--bg-surface-elevated); color: var(--color-gold); border: 1px solid var(--color-gold); border-radius: 6px; font-weight: 700; font-size: 0.85rem; cursor: pointer;">
                        📜 Preview Certificate Template
                    </button>
                </div>
            </div>

            <div id="cert-modal-container"></div>
        `;
    },

    startNewQuiz() {
        this.editingQuiz = null;
        this.questionsDraft = [
            { q: '', options: ['', '', '', ''], ans: 0, exp: '' }
        ];
        this.viewState = 'create';
        this.render();
    },

    editQuiz(id) {
        const quizzes = window.db.getData('quizzes') || [];
        const q = quizzes.find(x => x.id === id);
        if (!q) return;

        this.editingQuiz = q;
        this.questionsDraft = JSON.parse(JSON.stringify(q.questions || [
            { q: '', options: ['', '', '', ''], ans: 0, exp: '' }
        ]));
        this.viewState = 'edit';
        this.render();
    },

    deleteQuiz(id) {
        if (!confirm('Are you sure you want to delete this quiz?')) return;
        let quizzes = window.db.getData('quizzes') || [];
        quizzes = quizzes.filter(q => q.id !== id);
        window.db.setData('quizzes', quizzes);
        window.audioEngine?.play('click');
        window.uiUtils.showToast('Quiz deleted.', 'info');
        this.renderList();
    },

    viewResults(id) {
        this.activeQuizId = id;
        this.viewState = 'results';
        this.render();
    },

    renderQuizBuilder() {
        const isEdit = !!this.editingQuiz;
        const q = this.editingQuiz || {};

        this.container.innerHTML = `
            <div style="padding: 2rem; color: var(--text-primary);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
                    <div>
                        <h2 style="font-size: 1.8rem; font-weight: 700; margin: 0 0 0.25rem 0;">${isEdit ? '✏️ Edit Quiz' : '📝 Create New Assessment'}</h2>
                        <p style="color: var(--text-muted); margin: 0; font-size: 0.875rem;">Define quiz settings and add multiple choice questions.</p>
                    </div>
                    <button onclick="window.AdminTabAssessments.viewState='list'; window.AdminTabAssessments.render();" style="padding: 0.5rem 1rem; background: var(--bg-surface); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 8px; cursor: pointer; font-weight: 600;">← Back to Quizzes</button>
                </div>

                <!-- Quiz Settings Card -->
                <div style="background: var(--bg-surface); padding: 1.5rem; border-radius: 14px; border: 1px solid var(--border-color); box-shadow: var(--shadow-md); margin-bottom: 2rem;">
                    <h3 style="margin: 0 0 1.25rem 0; font-size: 1.1rem; font-weight: 700;">1. General Settings</h3>
                    <div style="display: grid; grid-template-columns: 2fr 1fr 1fr 1fr; gap: 1rem;">
                        <div>
                            <label style="display: block; font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.4rem; text-transform: uppercase;">Quiz Title</label>
                            <input type="text" id="builder-title" value="${window.uiUtils.escapeHtml(q.title || '')}" placeholder="e.g. Python Control Structures Quiz" style="width: 100%; padding: 0.75rem; background: var(--bg-surface-elevated); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-size: 0.95rem; box-sizing: border-box;">
                        </div>
                        <div>
                            <label style="display: block; font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.4rem; text-transform: uppercase;">Subject / Category</label>
                            <input type="text" id="builder-subject" value="${window.uiUtils.escapeHtml(q.subject || 'Python')}" placeholder="Python, SQL, Logic Gates" style="width: 100%; padding: 0.75rem; background: var(--bg-surface-elevated); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-size: 0.95rem; box-sizing: border-box;">
                        </div>
                        <div>
                            <label style="display: block; font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.4rem; text-transform: uppercase;">Time Limit (Mins)</label>
                            <input type="number" id="builder-time" value="${q.timeLimit || 15}" style="width: 100%; padding: 0.75rem; background: var(--bg-surface-elevated); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-size: 0.95rem; box-sizing: border-box;">
                        </div>
                        <div>
                            <label style="display: block; font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.4rem; text-transform: uppercase;">Pass Score (%)</label>
                            <input type="number" id="builder-pass" value="${q.passScore || 60}" style="width: 100%; padding: 0.75rem; background: var(--bg-surface-elevated); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-size: 0.95rem; box-sizing: border-box;">
                        </div>
                    </div>
                </div>

                <!-- Question Builder List -->
                <div style="background: var(--bg-surface); padding: 1.5rem; border-radius: 14px; border: 1px solid var(--border-color); box-shadow: var(--shadow-md); margin-bottom: 2rem;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
                        <h3 style="margin: 0; font-size: 1.1rem; font-weight: 700;">2. Questions (${this.questionsDraft.length})</h3>
                        <button onclick="window.AdminTabAssessments.addQuestionDraft()" style="padding: 0.5rem 1rem; background: var(--bg-surface-elevated); color: var(--color-primary); border: 1px solid var(--color-primary); border-radius: 8px; cursor: pointer; font-weight: 700; font-size: 0.875rem;">+ Add Question</button>
                    </div>

                    <div id="questions-container" style="display: flex; flex-direction: column; gap: 1.5rem;">
                        ${this.questionsDraft.map((item, qIdx) => `
                            <div style="background: var(--bg-surface-elevated); border-radius: 10px; padding: 1.25rem; border: 1px solid var(--border-color); position: relative;">
                                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                                    <span style="font-weight: 800; color: var(--color-primary); font-size: 1rem;">Question #${qIdx + 1}</span>
                                    ${this.questionsDraft.length > 1 ? `<button onclick="window.AdminTabAssessments.removeQuestionDraft(${qIdx})" style="padding: 0.3rem 0.6rem; background: rgba(239,68,68,0.15); color: var(--color-danger); border: 1px solid var(--color-danger); border-radius: 6px; cursor: pointer; font-size: 0.8rem; font-weight: 700;">Remove</button>` : ''}
                                </div>

                                <div style="margin-bottom: 1rem;">
                                    <label style="display: block; font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.4rem;">Question Text</label>
                                    <input type="text" class="q-text" data-qidx="${qIdx}" value="${window.uiUtils.escapeHtml(item.q)}" placeholder="e.g. What is the output of print(2 ** 3)?" style="width: 100%; padding: 0.6rem; background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: 6px; color: var(--text-primary); font-size: 0.9rem; box-sizing: border-box;">
                                </div>

                                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; margin-bottom: 1rem;">
                                    ${[0, 1, 2, 3].map(optIdx => `
                                        <div>
                                            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem;">
                                                <input type="radio" name="ans-${qIdx}" value="${optIdx}" ${item.ans === optIdx ? 'checked' : ''} onchange="window.AdminTabAssessments.questionsDraft[${qIdx}].ans = ${optIdx}">
                                                <label style="font-size: 0.8rem; font-weight: 700; color: ${item.ans === optIdx ? 'var(--color-secondary)' : 'var(--text-muted)'};">Option ${['A','B','C','D'][optIdx]} ${item.ans === optIdx ? '(Correct)' : ''}</label>
                                            </div>
                                            <input type="text" class="q-opt" data-qidx="${qIdx}" data-optidx="${optIdx}" value="${window.uiUtils.escapeHtml(item.options[optIdx] || '')}" placeholder="Option ${['A','B','C','D'][optIdx]}" style="width: 100%; padding: 0.5rem; background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: 6px; color: var(--text-primary); font-size: 0.875rem; box-sizing: border-box;">
                                        </div>
                                    `).join('')}
                                </div>

                                <div>
                                    <label style="display: block; font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.3rem;">Explanation (Optional)</label>
                                    <input type="text" class="q-exp" data-qidx="${qIdx}" value="${window.uiUtils.escapeHtml(item.exp || '')}" placeholder="Why is option ${['A','B','C','D'][item.ans]} correct?" style="width: 100%; padding: 0.5rem; background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: 6px; color: var(--text-muted); font-size: 0.85rem; box-sizing: border-box;">
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <div style="display: flex; justify-content: flex-end; gap: 1rem;">
                    <button onclick="window.AdminTabAssessments.viewState='list'; window.AdminTabAssessments.render();" style="padding: 0.75rem 1.5rem; background: var(--bg-surface); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 8px; cursor: pointer; font-weight: 600;">Cancel</button>
                    <button onclick="window.AdminTabAssessments.saveQuiz()" style="padding: 0.75rem 2rem; background: linear-gradient(135deg, var(--color-primary), var(--color-purple)); color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 700; font-size: 1rem;">💾 Save Quiz</button>
                </div>
            </div>
        `;

        this.syncInputs();
    },

    syncInputs() {
        this.container.querySelectorAll('.q-text').forEach(input => {
            input.addEventListener('input', (e) => {
                const idx = parseInt(e.target.getAttribute('data-qidx'));
                this.questionsDraft[idx].q = e.target.value;
            });
        });

        this.container.querySelectorAll('.q-opt').forEach(input => {
            input.addEventListener('input', (e) => {
                const qIdx = parseInt(e.target.getAttribute('data-qidx'));
                const optIdx = parseInt(e.target.getAttribute('data-optidx'));
                this.questionsDraft[qIdx].options[optIdx] = e.target.value;
            });
        });

        this.container.querySelectorAll('.q-exp').forEach(input => {
            input.addEventListener('input', (e) => {
                const idx = parseInt(e.target.getAttribute('data-qidx'));
                this.questionsDraft[idx].exp = e.target.value;
            });
        });
    },

    addQuestionDraft() {
        this.questionsDraft.push({ q: '', options: ['', '', '', ''], ans: 0, exp: '' });
        this.renderQuizBuilder();
    },

    removeQuestionDraft(idx) {
        this.questionsDraft.splice(idx, 1);
        this.renderQuizBuilder();
    },

    saveQuiz() {
        const title = document.getElementById('builder-title').value.trim();
        const subject = document.getElementById('builder-subject').value.trim();
        const timeLimit = parseInt(document.getElementById('builder-time').value) || 15;
        const passScore = parseInt(document.getElementById('builder-pass').value) || 60;

        if (!title) {
            window.uiUtils.showToast('Quiz Title is required.', 'error');
            return;
        }

        if (this.questionsDraft.some(item => !item.q.trim())) {
            window.uiUtils.showToast('All questions must have question text.', 'error');
            return;
        }

        let quizzes = window.db.getData('quizzes') || [];
        const isEdit = !!this.editingQuiz;

        const newQuiz = {
            id: isEdit ? this.editingQuiz.id : window.uiUtils.generateId(),
            title,
            subject: subject || 'General',
            timeLimit,
            passScore,
            questions: this.questionsDraft
        };

        if (isEdit) {
            const idx = quizzes.findIndex(x => x.id === this.editingQuiz.id);
            if (idx > -1) quizzes[idx] = newQuiz;
        } else {
            quizzes.push(newQuiz);
        }

        window.db.setData('quizzes', quizzes);
        window.audioEngine?.play('success');
        window.uiUtils.showToast('Quiz saved successfully!', 'success');
        this.viewState = 'list';
        this.render();
    },

    renderResults(quizId = this.activeQuizId) {
        const quizzes = window.db.getData('quizzes') || [];
        const quiz = quizzes.find(q => q.id === quizId) || { title: 'Quiz' };
        const results = (window.db.getData('quizResults') || []).filter(r => r.quizId === quizId);

        let rowsHtml = results.map(r => {
            const isPass = r.score >= (quiz.passScore || 60);
            return `
                <tr style="border-bottom: 1px solid var(--border-color);">
                    <td style="padding: 1rem; color: var(--text-primary); font-weight: 600;">${window.uiUtils.escapeHtml(r.studentName || r.user || 'Student')}</td>
                    <td style="padding: 1rem; font-weight: 700; color: ${isPass ? 'var(--color-secondary)' : 'var(--color-danger)'};">${r.score}%</td>
                    <td style="padding: 1rem;">
                        <span style="padding: 0.25rem 0.6rem; border-radius: 6px; font-size: 0.75rem; font-weight: 800; background: ${isPass ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)'}; color: ${isPass ? 'var(--color-secondary)' : 'var(--color-danger)'};">
                            ${isPass ? '✓ PASSED' : '✕ FAILED'}
                        </span>
                    </td>
                    <td style="padding: 1rem; color: var(--text-muted); font-size: 0.85rem;">${new Date(r.date || Date.now()).toLocaleString()}</td>
                </tr>
            `;
        }).join('');

        this.container.innerHTML = `
            <div style="padding: 2rem; color: var(--text-primary);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
                    <div>
                        <h2 style="font-size: 1.8rem; font-weight: 700; margin: 0 0 0.25rem 0;">Student Results: ${window.uiUtils.escapeHtml(quiz.title)}</h2>
                        <p style="color: var(--text-muted); margin: 0; font-size: 0.875rem;">Attempt history and score summary for this quiz.</p>
                    </div>
                    <button onclick="window.AdminTabAssessments.viewState='list'; window.AdminTabAssessments.render();" style="padding: 0.5rem 1rem; background: var(--bg-surface); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 8px; cursor: pointer; font-weight: 600;">← Back to Quizzes</button>
                </div>

                <div style="background: var(--bg-surface); padding: 1.5rem; border-radius: 14px; border: 1px solid var(--border-color); box-shadow: var(--shadow-md);">
                    <div style="overflow-x: auto;">
                        <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 0.9rem;">
                            <thead>
                                <tr style="background: var(--bg-surface-elevated); color: var(--text-muted);">
                                    <th style="padding: 0.875rem 1rem;">Student</th>
                                    <th style="padding: 0.875rem 1rem;">Score</th>
                                    <th style="padding: 0.875rem 1rem;">Status</th>
                                    <th style="padding: 0.875rem 1rem;">Attempted At</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${rowsHtml || '<tr><td colspan="4" style="padding: 2rem; text-align: center; color: var(--text-muted);">No student attempt records found for this quiz yet.</td></tr>'}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;
    },

    toggleCert(checked) {
        window.db.setData('autoCertificate', checked);
        window.audioEngine?.play('click');
        window.uiUtils.showToast(checked ? 'Automatic Certificate enabled!' : 'Automatic Certificate disabled', 'info');
    },

    previewCert() {
        const modalHtml = `
            <div id="cert-preview-overlay" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.85); z-index: 9999; display: flex; align-items: center; justify-content: center; padding: 1.5rem; box-sizing: border-box;">
                <div style="background: #0f172a; border: 6px double var(--color-gold); padding: 3rem; border-radius: 16px; width: 100%; max-width: 680px; text-align: center; color: #f8fafc; position: relative; box-shadow: 0 0 30px rgba(234,179,8,0.3);">
                    <button onclick="document.getElementById('cert-preview-overlay').remove()" style="position: absolute; top: 1rem; right: 1rem; background: none; border: none; color: var(--text-muted); font-size: 1.5rem; cursor: pointer;">&times;</button>
                    
                    <div style="font-size: 2.5rem; margin-bottom: 0.5rem;">⚡ APEX ICT ACADEMY</div>
                    <div style="font-size: 0.9rem; letter-spacing: 0.2em; color: var(--color-gold); text-transform: uppercase; margin-bottom: 2rem;">Certificate of Achievement</div>
                    
                    <p style="font-size: 1rem; color: #cbd5e1; margin-bottom: 1rem;">This is to certify that</p>
                    <h2 style="font-size: 2.2rem; color: #ffffff; font-family: serif; margin: 0 0 1rem 0; text-decoration: underline var(--color-gold);">SAJITH FERNANDO</h2>
                    <p style="font-size: 1rem; color: #cbd5e1; margin-bottom: 2rem;">has successfully passed the examination for<br/><strong style="color: var(--color-gold);">G.C.E. A/L ICT Theory & Programming</strong> with a score of 95%.</p>
                    
                    <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-top: 3rem; padding-top: 1.5rem; border-top: 1px solid rgba(255,255,255,0.1);">
                        <div style="text-align: left; font-size: 0.8rem; color: var(--text-muted);">
                            Issue Date: ${new Date().toLocaleDateString()}<br/>
                            ID: APEX-CERT-2026-992
                        </div>
                        <div style="text-align: right;">
                            <div style="font-family: cursive; font-size: 1.4rem; color: var(--color-gold);">Chamika Perera</div>
                            <div style="font-size: 0.75rem; color: var(--text-muted);">Head of Academy</div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.getElementById('cert-modal-container').innerHTML = modalHtml;
    }
};
