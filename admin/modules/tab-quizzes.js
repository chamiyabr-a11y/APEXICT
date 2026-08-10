window.AdminTabQuizzes = {
    init(container) {
        this.render(container);
    },
    
    render(container) {
        const targetContainer = container || document.getElementById('panel-quizzes');
        if (!targetContainer) return;

        const quizzes = window.db.getData('quizzes') || [];

        const html = `
            <div class="flex justify-between items-center mb-4">
                <h2>Quiz & Assessment Engine</h2>
                <button id="btn-add-quiz" class="btn btn-primary">
                    <i class="fa-solid fa-plus"></i> Create Quiz
                </button>
            </div>

            <div class="grid grid-cols-2 gap-4 mb-6">
                ${quizzes.map(q => `
                    <div class="card">
                        <div class="card-header flex justify-between items-center">
                            <h3 class="card-title mb-0">${window.uiUtils ? window.uiUtils.escapeHtml(q.title) : q.title}</h3>
                            <span class="badge badge-primary">${(q.questions || []).length} Questions</span>
                        </div>
                        <div class="card-body">
                            <p class="text-sm text-muted mb-3">Subject: ${q.subject || 'ICT'} • Time Limit: ${(q.timeLimit || 1200) / 60} mins</p>
                            <div class="flex gap-2">
                                <button class="btn btn-sm btn-outline btn-edit-quiz" data-id="${q.id}">
                                    <i class="fa-solid fa-pen-to-square"></i> Edit Questions
                                </button>
                                <button class="btn btn-sm btn-outline-danger btn-delete-quiz" data-id="${q.id}">
                                    <i class="fa-solid fa-trash"></i> Delete
                                </button>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;

        targetContainer.innerHTML = html;
        this.attachEvents();
    },

    attachEvents() {
        const btnAdd = document.getElementById('btn-add-quiz');
        if (btnAdd) {
            btnAdd.addEventListener('click', () => {
                const title = prompt("Enter Quiz Title:");
                if (title) {
                    const quizzes = window.db.getData('quizzes') || [];
                    quizzes.push({
                        id: 'q' + (quizzes.length + 1),
                        title: title,
                        subject: 'ICT',
                        timeLimit: 1200,
                        questions: [
                            { q: 'Sample Question 1', options: ['Option A', 'Option B', 'Option C', 'Option D'], ans: 0 }
                        ]
                    });
                    window.db.setData('quizzes', quizzes);
                    if (window.audioEngine) window.audioEngine.play('success');
                    if (window.uiUtils) window.uiUtils.showToast('Quiz created!', 'success');
                    this.render();
                }
            });
        }

        document.querySelectorAll('.btn-delete-quiz').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                if (window.uiUtils && window.uiUtils.confirm("Are you sure you want to delete this quiz?")) {
                    const quizzes = window.db.getData('quizzes') || [];
                    window.db.setData('quizzes', quizzes.filter(q => q.id !== id));
                    if (window.audioEngine) window.audioEngine.play('click');
                    if (window.uiUtils) window.uiUtils.showToast('Quiz deleted.', 'info');
                    this.render();
                }
            });
        });
    }
};
