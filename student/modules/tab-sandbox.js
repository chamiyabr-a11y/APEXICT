const _StudentTabSandboxClass = class StudentTabSandbox {
  constructor(container) {
    this.container = container;
    this.activeTab = 'python';
  }

  render() {
    this.container.innerHTML = `
      <div class="sandbox-container" style="display: flex; flex-direction: column; height: 100%; gap: var(--space-md);">
        <header class="sandbox-header" style="background: var(--bg-surface); padding: var(--space-md); border-radius: var(--radius-lg); box-shadow: var(--shadow-sm); display: flex; gap: var(--space-md); overflow-x: auto;">
          <button class="tab-btn active" data-tab="python" style="padding: var(--space-sm) var(--space-md); background: var(--color-primary); color: white; border: none; border-radius: var(--radius-md); cursor: pointer; font-weight: 600;">Python</button>
          <button class="tab-btn" data-tab="web" style="padding: var(--space-sm) var(--space-md); background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: var(--radius-md); cursor: pointer;">HTML/CSS/JS</button>
          <button class="tab-btn" data-tab="cpp" style="padding: var(--space-sm) var(--space-md); background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: var(--radius-md); cursor: pointer;">C++</button>
          <button class="tab-btn" data-tab="sql" style="padding: var(--space-sm) var(--space-md); background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: var(--radius-md); cursor: pointer;">SQL Workbench</button>
          <button class="tab-btn" data-tab="logic" style="padding: var(--space-sm) var(--space-md); background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: var(--radius-md); cursor: pointer;">Logic Gates</button>
          <button class="tab-btn" data-tab="audio" style="padding: var(--space-sm) var(--space-md); background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: var(--radius-md); cursor: pointer;">Audio Lab</button>
        </header>

        <main class="sandbox-content" style="flex: 1; background: var(--bg-surface); border-radius: var(--radius-lg); padding: var(--space-lg); box-shadow: var(--shadow-md); overflow-y: auto;">
          <!-- Content injected here based on tab -->
          <div id="sandbox-workspace" style="display: flex; flex-direction: column; height: 100%; gap: var(--space-md);">
            <!-- Default Python view -->
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <h2 style="margin: 0; color: var(--text-primary);">Python Editor</h2>
                        <div style="display: flex; gap: var(--space-sm);">
            <select class="snippet-select" style="padding: var(--space-sm); background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: var(--radius-md);">
              <option value="">Load Snippet...</option>
            </select>
            <button class="btn-save-snippet" style="padding: var(--space-sm) var(--space-md); background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: var(--radius-md); cursor: pointer;">💾 Save</button>
            <button style="padding: var(--space-sm) var(--space-md); background: var(--color-secondary); color: white; border: none; border-radius: var(--radius-md); cursor: pointer; font-weight: 600;" onclick="alert('Code Running! +20 XP')">▶ Run</button>
            <button style="padding: var(--space-sm) var(--space-md); background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: var(--radius-md); cursor: pointer;">Clear</button>
            <button class="btn-copy-output" style="padding: var(--space-sm) var(--space-md); background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: var(--radius-md); cursor: pointer;">📋 Copy</button>
          </div>
            </div>
            <div style="flex: 1; display: flex; border: 1px solid var(--border-color); border-radius: var(--radius-md); overflow: hidden;">
              <div style="background: var(--bg-surface-elevated); color: var(--text-muted); padding: var(--space-sm); font-family: var(--font-mono); text-align: right; user-select: none; border-right: 1px solid var(--border-color);">
                1<br>2<br>3
              </div>
              <textarea style="flex: 1; background: var(--bg-deep); color: var(--text-primary); padding: var(--space-sm); border: none; font-family: var(--font-mono); resize: none; outline: none;">def hello_world():\n    print("Hello from Apex ICT Sandbox!")\nhello_world()</textarea>
            </div>
          </div>
        </main>
      </div>
    `;

    this.bindEvents();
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
        e.target.classList.add('active');
        e.target.style.background = 'var(--color-primary)';
        e.target.style.color = 'white';
        
        this.activeTab = e.target.dataset.tab;
        this.updateWorkspace();
      });
    });
  }

  updateWorkspace() {
    const workspace = this.container.querySelector('#sandbox-workspace');
    
    if (['python', 'web', 'cpp'].includes(this.activeTab)) {
      const titles = { python: 'Python', web: 'HTML/CSS/JS', cpp: 'C++' };
      const snippets = {
        python: 'print("Hello Python!")',
        web: '<h1>Hello Web!</h1>\n<style>h1 { color: var(--color-primary); }</style>',
        cpp: '#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello C++!" << endl;\n    return 0;\n}'
      };
      
      workspace.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <h2 style="margin: 0; color: var(--text-primary);">${titles[this.activeTab]} Editor</h2>
          <div style="display: flex; gap: var(--space-sm);">
            <button style="padding: var(--space-sm) var(--space-md); background: var(--color-secondary); color: white; border: none; border-radius: var(--radius-md); cursor: pointer; font-weight: 600;" onclick="alert('Code Running! +20 XP')">▶ Run Code (+20 XP)</button>
            <button style="padding: var(--space-sm) var(--space-md); background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: var(--radius-md); cursor: pointer;">Clear</button>
            <button style="padding: var(--space-sm) var(--space-md); background: var(--color-primary); color: white; border: none; border-radius: var(--radius-md); cursor: pointer;">Submit to Assignment</button>
          </div>
        </div>
        <div style="flex: 1; display: flex; border: 1px solid var(--border-color); border-radius: var(--radius-md); overflow: hidden;">
          <div style="background: var(--bg-surface-elevated); color: var(--text-muted); padding: var(--space-sm); font-family: var(--font-mono); text-align: right; user-select: none; border-right: 1px solid var(--border-color);">
            1<br>2<br>3<br>4<br>5
          </div>
          <textarea style="flex: 1; background: var(--bg-deep); color: var(--text-primary); padding: var(--space-sm); border: none; font-family: var(--font-mono); resize: none; outline: none;">${snippets[this.activeTab]}</textarea>
        </div>
      `;

      const lang = this.activeTab;
      const select = workspace.querySelector('.snippet-select');
      const btnSave = workspace.querySelector('.btn-save-snippet');
      const textarea = workspace.querySelector('textarea');
      const btnCopy = workspace.querySelector('.btn-copy-output');

      if (select && btnSave && textarea) {
        let snippets = [];
        try {
          snippets = JSON.parse(localStorage.getItem('apex_snippets')) || [];
        } catch(e) {}
        
        const langSnippets = snippets.filter(s => s.lang === lang);
        langSnippets.forEach(s => {
          const opt = document.createElement('option');
          opt.value = s.name;
          opt.textContent = s.name;
          select.appendChild(opt);
        });

        select.addEventListener('change', () => {
          const s = langSnippets.find(x => x.name === select.value);
          if (s) textarea.value = s.code;
        });

        btnSave.addEventListener('click', () => {
          const name = prompt('Enter snippet name:');
          if (name) {
            const newSnip = { name, code: textarea.value, lang, date: Date.now() };
            snippets.push(newSnip);
            localStorage.setItem('apex_snippets', JSON.stringify(snippets));
            const opt = document.createElement('option');
            opt.value = name;
            opt.textContent = name;
            select.appendChild(opt);
            select.value = name;
            if (window.uiUtils) window.uiUtils.showToast('Snippet saved!', 'success');
          }
        });
      }

      if (btnCopy && textarea) {
        btnCopy.addEventListener('click', () => {
          navigator.clipboard.writeText(textarea.value).then(() => {
            if (window.uiUtils) window.uiUtils.showToast('Copied to clipboard!', 'success');
          });
        });
      }

    } else if (this.activeTab === 'sql') {
      workspace.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <h2 style="margin: 0; color: var(--text-primary);">Interactive SQL Workbench</h2>
          <select style="padding: var(--space-sm) var(--space-md); background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: var(--radius-md); outline: none;">
            <option>SchoolDB</option>
            <option>E-CommerceDB</option>
          </select>
        </div>
        <textarea style="height: 120px; background: var(--bg-deep); color: var(--text-primary); padding: var(--space-sm); border: 1px solid var(--border-color); border-radius: var(--radius-md); font-family: var(--font-mono); resize: none; outline: none;">SELECT * FROM Students WHERE Grade = 'A';</textarea>
        <button style="align-self: flex-start; padding: var(--space-sm) var(--space-md); background: var(--color-secondary); color: white; border: none; border-radius: var(--radius-md); cursor: pointer; font-weight: 600;">Execute Query</button>
        <div style="flex: 1; background: var(--bg-deep); border: 1px solid var(--border-color); border-radius: var(--radius-md); overflow: hidden;">
          <table style="width: 100%; border-collapse: collapse; color: var(--text-primary); text-align: left;">
            <thead style="background: var(--bg-surface-elevated);">
              <tr><th style="padding: var(--space-sm); border-bottom: 1px solid var(--border-color);">ID</th><th style="padding: var(--space-sm); border-bottom: 1px solid var(--border-color);">Name</th><th style="padding: var(--space-sm); border-bottom: 1px solid var(--border-color);">Grade</th></tr>
            </thead>
            <tbody>
              <tr><td style="padding: var(--space-sm); border-bottom: 1px solid var(--border-color);">1</td><td style="padding: var(--space-sm); border-bottom: 1px solid var(--border-color);">Alice</td><td style="padding: var(--space-sm); border-bottom: 1px solid var(--border-color);">A</td></tr>
              <tr><td style="padding: var(--space-sm); border-bottom: 1px solid var(--border-color);">2</td><td style="padding: var(--space-sm); border-bottom: 1px solid var(--border-color);">Bob</td><td style="padding: var(--space-sm); border-bottom: 1px solid var(--border-color);">A</td></tr>
            </tbody>
          </table>
        </div>
      `;
    } else if (this.activeTab === 'logic') {
      workspace.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <h2 style="margin: 0; color: var(--text-primary);">Logic Gate & Hardware Simulator</h2>
          <button style="padding: var(--space-sm) var(--space-md); background: var(--color-primary); color: white; border: none; border-radius: var(--radius-md); cursor: pointer;">Generate Truth Table</button>
        </div>
        <div style="display: flex; gap: var(--space-md); height: 100%;">
          <div style="width: 150px; background: var(--bg-surface-elevated); border-radius: var(--radius-md); padding: var(--space-sm); display: flex; flex-direction: column; gap: var(--space-sm);">
            <h4 style="margin: 0; color: var(--text-secondary); text-align: center;">Components</h4>
            <div style="background: var(--bg-deep); padding: var(--space-sm); text-align: center; border-radius: var(--radius-sm); border: 1px solid var(--border-color); cursor: grab;">AND Gate</div>
            <div style="background: var(--bg-deep); padding: var(--space-sm); text-align: center; border-radius: var(--radius-sm); border: 1px solid var(--border-color); cursor: grab;">OR Gate</div>
            <div style="background: var(--bg-deep); padding: var(--space-sm); text-align: center; border-radius: var(--radius-sm); border: 1px solid var(--border-color); cursor: grab;">NOT Gate</div>
            <div style="background: var(--bg-deep); padding: var(--space-sm); text-align: center; border-radius: var(--radius-sm); border: 1px solid var(--border-color); cursor: grab;">NAND Gate</div>
            <div style="background: var(--bg-deep); padding: var(--space-sm); text-align: center; border-radius: var(--radius-sm); border: 1px solid var(--border-color); cursor: grab;">XOR Gate</div>
          </div>
          <div style="flex: 1; background: var(--bg-deep); border-radius: var(--radius-md); border: 2px dashed var(--border-color); display: flex; align-items: center; justify-content: center; position: relative;">
            <p style="color: var(--text-muted);">Drag components here to build circuit</p>
            <!-- Mock Circuit Elements -->
            <div style="position: absolute; top: 30%; left: 20%; background: var(--color-primary); color: white; padding: 10px; border-radius: 4px;">Input A</div>
            <div style="position: absolute; top: 60%; left: 20%; background: var(--color-primary); color: white; padding: 10px; border-radius: 4px;">Input B</div>
            <div style="position: absolute; top: 45%; left: 50%; background: var(--color-purple); color: white; padding: 15px; border-radius: 8px; box-shadow: var(--shadow-sm);">AND Gate</div>
            <div style="position: absolute; top: 45%; left: 80%; background: var(--color-secondary); color: white; padding: 10px; border-radius: 4px; box-shadow: var(--glow-primary);">Output (0)</div>
          </div>
        </div>
      `;
    } else if (this.activeTab === 'audio') {
      workspace.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <h2 style="margin: 0; color: var(--text-primary);">Audio Lab (Signals)</h2>
          <div style="display: flex; gap: var(--space-sm);">
            <button style="padding: var(--space-sm) var(--space-md); background: var(--color-secondary); color: white; border: none; border-radius: var(--radius-md); cursor: pointer;">Start Oscillator</button>
            <button style="padding: var(--space-sm) var(--space-md); background: var(--color-danger); color: white; border: none; border-radius: var(--radius-md); cursor: pointer;">Stop</button>
          </div>
        </div>
        <div style="display: flex; gap: var(--space-md); margin-bottom: var(--space-md);">
          <div style="flex: 1;">
            <label style="color: var(--text-secondary); font-size: 14px;">Frequency (Hz)</label>
            <input type="range" min="20" max="2000" value="440" style="width: 100%; accent-color: var(--color-primary);">
          </div>
          <div style="flex: 1;">
            <label style="color: var(--text-secondary); font-size: 14px;">Waveform</label>
            <select style="width: 100%; padding: 4px; background: var(--bg-surface-elevated); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: var(--radius-md);">
              <option>Sine</option>
              <option>Square</option>
              <option>Sawtooth</option>
              <option>Triangle</option>
            </select>
          </div>
        </div>
        <div style="flex: 1; background: var(--bg-deep); border-radius: var(--radius-md); border: 1px solid var(--border-color); position: relative; overflow: hidden; display: flex; align-items: center; justify-content: center;">
          <canvas id="oscilloscope" style="width: 100%; height: 100%;"></canvas>
          <div style="position: absolute; color: var(--color-primary); font-family: var(--font-mono); opacity: 0.7;">
            Waveform Visualizer Active
          </div>
        </div>
      `;
    }
  }
};

window.StudentTabSandbox = {
  render(container) {
    if (!container) return;
    const inst = new _StudentTabSandboxClass(container);
    inst.render();
  },
  init(container) { this.render(container); }
};
