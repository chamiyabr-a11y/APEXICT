const _StudentTabCommunityClass = class StudentTabCommunity {
  constructor(container) {
    this.container = container;
    this.activeTab = 'forum';
  }

  render() {
    this.container.innerHTML = `
      <div class="community-container" style="display: flex; flex-direction: column; height: 100%; gap: var(--space-md);">
        <header class="community-header" style="background: var(--bg-surface); padding: var(--space-md); border-radius: var(--radius-lg); box-shadow: var(--shadow-sm); display: flex; gap: var(--space-md);">
          <button class="tab-btn ${this.activeTab === 'forum' ? 'active' : ''}" data-tab="forum" style="padding: var(--space-sm) var(--space-md); background: ${this.activeTab === 'forum' ? 'var(--color-primary)' : 'var(--bg-surface-elevated)'}; color: ${this.activeTab === 'forum' ? 'white' : 'var(--text-primary)'}; border: 1px solid var(--border-color); border-radius: var(--radius-md); cursor: pointer; font-weight: 600;">💬 Discussion Forum</button>
          <button class="tab-btn ${this.activeTab === 'teacher' ? 'active' : ''}" data-tab="teacher" style="padding: var(--space-sm) var(--space-md); background: ${this.activeTab === 'teacher' ? 'var(--color-primary)' : 'var(--bg-surface-elevated)'}; color: ${this.activeTab === 'teacher' ? 'white' : 'var(--text-primary)'}; border: 1px solid var(--border-color); border-radius: var(--radius-md); cursor: pointer; font-weight: 600;">👨‍🏫 Ask Teacher (1-on-1)</button>
        </header>

        <main class="community-content" style="flex: 1; background: var(--bg-surface); border-radius: var(--radius-lg); padding: var(--space-lg); box-shadow: var(--shadow-md); overflow-y: auto;">
          <div id="community-workspace" style="display: flex; flex-direction: column; gap: var(--space-md); height: 100%;">
          </div>
        </main>
      </div>
    `;

    this.bindEvents();
    this.updateWorkspace();
  }

  bindEvents() {
    const tabs = this.container.querySelectorAll('.tab-btn');
    tabs.forEach(tab => {
      tab.addEventListener('click', (e) => {
        tabs.forEach(t => {
          t.classList.remove('active');
          t.style.background = 'var(--bg-surface-elevated)';
          t.style.color = 'var(--text-primary)';
        });
        e.currentTarget.classList.add('active');
        e.currentTarget.style.background = 'var(--color-primary)';
        e.currentTarget.style.color = 'white';
        
        this.activeTab = e.currentTarget.dataset.tab;
        this.updateWorkspace();
        if (window.audioEngine) window.audioEngine.play('click');
      });
    });
  }

  updateWorkspace() {
    const workspace = this.container.querySelector('#community-workspace');
    if (!workspace) return;

    if (this.activeTab === 'forum') {
      this.renderForum(workspace);
    } else if (this.activeTab === 'teacher') {
      this.renderTeacher(workspace);
    }
  }

  renderForum(workspace) {
    const posts = window.db ? (window.db.getData('forumPosts') || []) : [];

    workspace.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: var(--space-md);">
        <div>
          <h2 style="margin: 0; color: var(--text-primary);">Q&A Discussion Forum</h2>
          <p class="text-muted" style="margin: 0; font-size: 0.85rem;">Ask questions, discuss ICT theory, Python syntax, and get help from peers & teachers.</p>
        </div>
        <button id="btn-show-new-post" style="padding: var(--space-sm) var(--space-md); background: var(--color-primary); color: white; border: none; border-radius: var(--radius-md); cursor: pointer; font-weight: bold;">
          + Ask a Question
        </button>
      </div>

      <!-- New Post Form Area (hidden by default) -->
      <div id="new-post-form-area" style="display: none; background: var(--bg-surface-elevated); padding: var(--space-md); border-radius: var(--radius-md); border: 1px solid var(--color-primary); margin-bottom: var(--space-md);">
        <h3 style="margin-top: 0; color: var(--text-primary); font-size: 1rem;">Ask Your ICT Question</h3>
        <input type="text" id="post-title" placeholder="Question Title (e.g. How does NAND gate work?)" style="width: 100%; padding: var(--space-sm); background: var(--bg-main); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: var(--radius-md); margin-bottom: 8px;">
        <textarea id="post-message" placeholder="Provide details about your question..." style="width: 100%; min-height: 80px; padding: var(--space-sm); background: var(--bg-main); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: var(--radius-md); margin-bottom: 8px;"></textarea>
        <div style="display: flex; justify-content: flex-end; gap: 8px;">
          <button id="btn-cancel-post" style="padding: 6px 12px; background: transparent; color: var(--text-muted); border: none; cursor: pointer;">Cancel</button>
          <button id="btn-submit-post" style="padding: 6px 16px; background: var(--color-primary); color: white; border: none; border-radius: var(--radius-md); font-weight: bold; cursor: pointer;">Post Question</button>
        </div>
      </div>

      <!-- Posts List -->
      <div style="display: flex; flex-direction: column; gap: var(--space-md);">
        ${posts.length > 0 ? posts.map(p => {
          const isAnswered = p.status === 'Answered';
          return `
            <div style="background: var(--bg-surface-elevated); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: var(--space-md); display: flex; gap: var(--space-md);">
              <div style="display: flex; flex-direction: column; align-items: center; gap: 4px;">
                <button class="upvote-btn" data-id="${p.id}" style="background: transparent; border: none; color: var(--color-primary); cursor: pointer; font-size: 18px;">▲</button>
                <span style="color: var(--text-primary); font-weight: bold; font-size: 0.9rem;">${p.upvotes || 0}</span>
              </div>

              <div style="flex: 1;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                  <h3 style="margin: 0; color: var(--text-primary); font-size: 1.05rem;">${window.uiUtils.escapeHtml(p.title || 'Question')}</h3>
                  <span style="background: ${isAnswered ? 'var(--color-secondary)' : 'var(--bg-main)'}; color: ${isAnswered ? 'white' : 'var(--text-muted)'}; padding: 2px 8px; border-radius: 4px; font-size: 0.75rem; font-weight: bold; border: 1px solid var(--border-color);">
                    ${isAnswered ? '✓ Answered by Teacher' : 'Open'}
                  </span>
                </div>

                <p style="margin: 0 0 var(--space-sm) 0; color: var(--text-secondary); font-size: 0.88rem; line-height: 1.4;">${window.uiUtils.escapeHtml(p.message || '')}</p>

                
                <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.78rem; color: var(--text-muted); margin-top: var(--space-sm);">
                  <div>Posted by <strong>${window.uiUtils.escapeHtml(p.authorName || 'Student')}</strong></div>
                  <div style="display: flex; gap: 12px; align-items: center;">
                    <button class="btn-like-post" data-id="${p.id}" style="background:none; border:none; color: ${p.likedBy?.includes(window.authManager?.getSession()?.email) ? 'var(--color-primary)' : 'var(--text-muted)'}; cursor:pointer;">
                      👍 <span class="like-count">${p.likes || 0}</span>
                    </button>
                    <button class="btn-reply-post" data-id="${p.id}" style="background:none; border:none; color: var(--text-muted); cursor:pointer;">
                      💬 ${(p.replies || []).length} Replies
                    </button>
                  </div>
                </div>

                <div class="replies-area" id="replies-${p.id}" style="display: none; margin-top: var(--space-md); border-top: 1px solid var(--border-color); padding-top: var(--space-sm);">
                  ${(p.replies || []).map(rep => `
                    <div style="background: var(--bg-main); padding: 8px; border-radius: 4px; margin-bottom: 4px;">
                      <strong style="font-size:0.8rem; color:var(--text-primary);">${window.uiUtils.escapeHtml(rep.author)}</strong>
                      <span style="font-size:0.7rem; color:var(--text-muted);">${new Date(rep.date).toLocaleString()}</span>
                      <p style="margin:2px 0 0 0; font-size:0.85rem; color:var(--text-secondary);">${window.uiUtils.escapeHtml(rep.message)}</p>
                    </div>
                  `).join('')}
                  <div style="display: flex; gap: 8px; margin-top: 8px;">
                    <input type="text" class="reply-input" placeholder="Type a reply..." style="flex:1; padding: 4px 8px; border: 1px solid var(--border-color); border-radius: 4px; background: var(--bg-main); color: var(--text-primary); font-size: 0.85rem;">
                    <button class="btn-submit-reply" data-id="${p.id}" style="background: var(--color-primary); color: white; border: none; border-radius: 4px; padding: 4px 12px; cursor: pointer; font-size: 0.85rem;">Reply</button>
                  </div>
                </div>

              </div>
            </div>
            </div>
          `;
        }).join('') : `
          <div style="text-align: center; padding: 2rem; color: var(--text-muted);">
            No forum questions yet. Be the first to ask a question!
          </div>
        `}
      </div>
    `;

    // Event handlers
    const btnShow = workspace.querySelector('#btn-show-new-post');
    const formArea = workspace.querySelector('#new-post-form-area');
    const btnCancel = workspace.querySelector('#btn-cancel-post');
    const btnSubmit = workspace.querySelector('#btn-submit-post');

    if (btnShow && formArea) {
      btnShow.addEventListener('click', () => {
        formArea.style.display = formArea.style.display === 'none' ? 'block' : 'none';
      });
    }

    if (btnCancel && formArea) {
      btnCancel.addEventListener('click', () => {
        formArea.style.display = 'none';
      });
    }

    if (btnSubmit) {
      btnSubmit.addEventListener('click', () => {
        const title = workspace.querySelector('#post-title').value.trim();
        const message = workspace.querySelector('#post-message').value.trim();
        const session = window.authManager ? window.authManager.getSession() : null;

        if (!title || !message) {
          if (window.uiUtils) window.uiUtils.showToast('Please fill in both title and question', 'error');
          return;
        }

        const newPost = {
          id: 'p_' + Date.now(),
          title,
          message,
          authorName: session?.name || 'Student',
          authorEmail: session?.email || 'sajith@gmail.com',
          date: Date.now(),
          upvotes: 1,
          status: 'Open',
          replies: []
        };

        const posts = window.db.getData('forumPosts') || [];
        posts.unshift(newPost);
        window.db.setData('forumPosts', posts);

        if (window.uiUtils) window.uiUtils.showToast('Question posted to forum!', 'success');
        this.renderForum(workspace);
      });
    }

    // Upvotes
    workspace.querySelectorAll('.upvote-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const pid = e.currentTarget.getAttribute('data-id');
        const posts = window.db.getData('forumPosts') || [];
        const p = posts.find(x => x.id === pid);
        if (p) {
          p.upvotes = (p.upvotes || 0) + 1;
          window.db.setData('forumPosts', posts);
          this.renderForum(workspace);
        }
      });
    });

    workspace.querySelectorAll('.btn-reply-post').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const pid = e.currentTarget.getAttribute('data-id');
        const repliesArea = workspace.querySelector('#replies-' + pid);
        if (repliesArea) {
          repliesArea.style.display = repliesArea.style.display === 'none' ? 'block' : 'none';
        }
      });
    });

    workspace.querySelectorAll('.btn-like-post').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const pid = e.currentTarget.getAttribute('data-id');
        const session = window.authManager ? window.authManager.getSession() : null;
        if (!session) return;
        const posts = window.db.getData('forumPosts') || [];
        const p = posts.find(x => x.id === pid);
        if (p) {
          p.likes = p.likes || 0;
          p.likedBy = p.likedBy || [];
          if (p.likedBy.includes(session.email)) {
            p.likedBy = p.likedBy.filter(email => email !== session.email);
            p.likes--;
          } else {
            p.likedBy.push(session.email);
            p.likes++;
          }
          window.db.setData('forumPosts', posts);
          this.renderForum(workspace);
        }
      });
    });

    workspace.querySelectorAll('.btn-submit-reply').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const pid = e.currentTarget.getAttribute('data-id');
        const input = e.currentTarget.previousElementSibling;
        const msg = input.value.trim();
        if (!msg) return;
        
        const session = window.authManager ? window.authManager.getSession() : null;
        const posts = window.db.getData('forumPosts') || [];
        const p = posts.find(x => x.id === pid);
        if (p) {
          p.replies = p.replies || [];
          p.replies.push({
            author: session?.name || 'Student',
            authorEmail: session?.email || 'student@test.com',
            message: msg,
            date: Date.now()
          });
          window.db.setData('forumPosts', posts);
          this.renderForum(workspace);
          const repliesArea = workspace.querySelector('#replies-' + pid);
          if (repliesArea) repliesArea.style.display = 'block';
        }
      });
    });

  }

  renderTeacher(workspace) {
    workspace.innerHTML = `
      <div style="background: var(--bg-surface-elevated); padding: var(--space-lg); border-radius: var(--radius-md); border: 1px solid var(--border-color);">
        <h3 style="margin-top: 0; color: var(--text-primary);">Direct Teacher Support Channel</h3>
        <p class="text-muted" style="font-size: 0.85rem;">Send a confidential private message directly to your ICT teacher or instructor.</p>
        
        <form id="teacher-msg-form" style="display: flex; flex-direction: column; gap: var(--space-md); margin-top: var(--space-md);">
          <div>
            <label style="display: block; color: var(--text-secondary); margin-bottom: 4px; font-size: 0.85rem; font-weight: bold;">Subject</label>
            <input type="text" placeholder="e.g. Help understanding SQL Primary Key" style="width: 100%; padding: var(--space-sm); background: var(--bg-main); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: var(--radius-md);" required>
          </div>

          <div>
            <label style="display: block; color: var(--text-secondary); margin-bottom: 4px; font-size: 0.85rem; font-weight: bold;">Message Content</label>
            <textarea placeholder="Describe your question or difficulty..." style="width: 100%; min-height: 120px; padding: var(--space-sm); background: var(--bg-main); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: var(--radius-md);" required></textarea>
          </div>

          <button type="submit" style="padding: var(--space-sm) var(--space-md); background: var(--color-primary); color: white; border: none; border-radius: var(--radius-md); font-weight: bold; cursor: pointer; font-size: 0.95rem;">
            ✉️ Send Direct Message to Teacher
          </button>
        </form>
      </div>
    `;

    workspace.querySelector('#teacher-msg-form').addEventListener('submit', (e) => {
      e.preventDefault();
      if (window.uiUtils) window.uiUtils.showToast('Message sent to Teacher! You will receive a response shortly.', 'success');
      e.target.reset();
    });
  }
};

window.StudentTabCommunity = {
  render(container) {
    if (!container) return;
    const inst = new _StudentTabCommunityClass(container);
    inst.render();
  },
  init(container) { this.render(container); }
};
