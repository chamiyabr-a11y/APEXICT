window.StudentTabAnalytics = (function() {
  function renderAnalytics() {
    const session = window.authManager ? window.authManager.getSession() : null;
    const allResults = window.db ? (window.db.getData('quizResults') || []) : [];
    const myResults = allResults.filter(r => r.user === (session?.email));

    const totalQuizzes = myResults.length;
    const avgScore = totalQuizzes > 0 ? Math.round(myResults.reduce((sum, r) => sum + (r.score || 0), 0) / totalQuizzes) : 85;

    const chartHeight = 150;
    const chartWidth = 300;
    let quizChartHtml = '<p class="text-muted" style="font-size:0.85rem;">No quiz results yet.</p>';
    if (myResults.length > 0) {
        const barWidth = Math.max(20, Math.floor((chartWidth - 20) / myResults.length));
        let points = [];
        let barsHtml = myResults.map((r, i) => {
            const x = 10 + i * barWidth;
            const h = (r.score / 100) * (chartHeight - 30);
            const y = chartHeight - 20 - h;
            points.push(`${x + barWidth/2},${y}`);
            return `
              <rect x="${x}" y="${y}" width="${barWidth - 4}" height="${h}" fill="var(--color-primary)" opacity="0.7" rx="2" title="${window.uiUtils.escapeHtml(r.quizTitle || 'Quiz')}: ${r.score}%"></rect>
              <text x="${x + (barWidth - 4)/2}" y="${chartHeight - 5}" font-size="8" fill="var(--text-muted)" text-anchor="middle">${window.uiUtils.escapeHtml((r.quizTitle || 'Quiz').substring(0, 5))}</text>
            `;
        }).join('');
        const lineHtml = `<polyline points="${points.join(' ')}" fill="none" stroke="var(--color-secondary)" stroke-width="2" />`;
        
        quizChartHtml = `
          <svg width="100%" height="${chartHeight}" viewBox="0 0 ${chartWidth} ${chartHeight}">
            <line x1="10" y1="${chartHeight-20}" x2="${chartWidth}" y2="${chartHeight-20}" stroke="var(--border-color)" stroke-width="1"/>
            <line x1="10" y1="10" x2="10" y2="${chartHeight-20}" stroke="var(--border-color)" stroke-width="1"/>
            ${barsHtml}
            ${lineHtml}
          </svg>
        `;
    }

    let weakAreaHtml = '';
    if (myResults.length > 0) {
        const subjectScores = {};
        myResults.forEach(r => {
            const sub = r.subject || 'Theory';
            if (!subjectScores[sub]) subjectScores[sub] = [];
            subjectScores[sub].push(r.score);
        });
        let lowestSub = '';
        let lowestAvg = 101;
        for (let sub in subjectScores) {
            let avg = subjectScores[sub].reduce((a,b)=>a+b,0)/subjectScores[sub].length;
            if (avg < lowestAvg) {
                lowestAvg = avg;
                lowestSub = sub;
            }
        }
        
        if (lowestSub) {
            weakAreaHtml = `
              <div style="margin-top: var(--space-md); border: 2px solid var(--color-gold); border-radius: var(--radius-md); padding: var(--space-md); background: rgba(234, 179, 8, 0.1);">
                <h3 style="margin: 0 0 4px 0; color: var(--color-gold); font-size: 1.05rem;">🎯 Focus Area Alert</h3>
                <p style="margin: 0; color: var(--text-primary); font-size: 0.9rem;">
                  Your lowest scores are in <strong>${window.uiUtils.escapeHtml(lowestSub)}</strong> (${Math.round(lowestAvg)}%).<br>
                  <span style="color: var(--text-muted); font-size: 0.8rem;">Review ${window.uiUtils.escapeHtml(lowestSub)} materials in your course tab.</span>
                </p>
              </div>
            `;
        }
    }


    return `
      <div style="display: grid; grid-template-columns: 1fr; gap: var(--space-xl);">
        
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: var(--space-md);">
          <!-- Study Hours -->
          <div style="background: var(--bg-surface); border-radius: var(--radius-lg); padding: var(--space-xl); box-shadow: var(--shadow-md); display: flex; align-items: center; gap: var(--space-lg);">
             <div style="background: var(--bg-main); width: 70px; height: 70px; border-radius: var(--radius-full); display: flex; justify-content: center; align-items: center; font-size: 2rem; color: var(--color-primary); border: 3px solid var(--color-primary); flex-shrink: 0;">
               ⏱️
             </div>
             <div>
               <div style="color: var(--text-muted); font-size: 0.9rem;">Total Study Hours</div>
               <div style="color: var(--text-primary); font-size: 2.2rem; font-weight: bold; font-family: var(--font-mono);">142.5</div>
               <div style="color: var(--color-secondary); font-size: 0.85rem;">↑ Active learning</div>
             </div>
          </div>

          <!-- Quiz Score -->
          <div style="background: var(--bg-surface); border-radius: var(--radius-lg); padding: var(--space-xl); box-shadow: var(--shadow-md); display: flex; align-items: center; gap: var(--space-lg);">
             <div style="background: var(--bg-main); width: 70px; height: 70px; border-radius: var(--radius-full); display: flex; justify-content: center; align-items: center; font-size: 1.5rem; font-weight: 800; color: var(--color-secondary); border: 3px solid var(--color-secondary); flex-shrink: 0;">
               ${avgScore}%
             </div>
             <div>
               <div style="color: var(--text-muted); font-size: 0.9rem;">Average Quiz Score</div>
               <div style="color: var(--text-primary); font-size: 1.4rem; font-weight: bold;">${totalQuizzes} Quizzes Taken</div>
               <div style="color: var(--color-secondary); font-size: 0.85rem;">Synced with Admin DB</div>
             </div>
          </div>
        
          <!-- Quiz Score History -->
          <div style="background: var(--bg-surface); border-radius: var(--radius-lg); padding: var(--space-xl); box-shadow: var(--shadow-md); grid-column: 1 / -1;">
            <h2 style="margin: 0 0 var(--space-md) 0; color: var(--text-primary); font-size: 1.1rem;">📈 Quiz Score History</h2>
            ${quizChartHtml}
          </div>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(380px, 1fr)); gap: var(--space-xl);">
          <!-- Skill Radar -->
          <div style="background: var(--bg-surface); border-radius: var(--radius-lg); padding: var(--space-xl); box-shadow: var(--shadow-md); border: 1px solid var(--border-color);">
            <h2 style="margin: 0 0 var(--space-lg) 0; color: var(--text-primary); font-size: 1.25rem;">🎯 Syllabus Mastery</h2>
            <div style="display: flex; justify-content: center; align-items: center; height: 260px;">
               <svg width="220" height="220" viewBox="0 0 100 100">
                 <polygon points="50,5 95,27 95,72 50,95 5,72 5,27" fill="none" stroke="var(--border-color)" stroke-width="1"/>
                 <polygon points="50,20 80,35 80,65 50,80 20,65 20,35" fill="none" stroke="var(--border-color)" stroke-width="1"/>
                 <polygon points="50,15 85,30 90,70 50,75 15,65 30,35" fill="var(--color-primary)" opacity="0.4" stroke="var(--color-primary)" stroke-width="2"/>
                 <text x="50" y="2" font-size="4" fill="var(--text-primary)" text-anchor="middle">Python</text>
                 <text x="100" y="27" font-size="4" fill="var(--text-primary)" text-anchor="start">SQL</text>
                 <text x="100" y="75" font-size="4" fill="var(--text-primary)" text-anchor="start">Logic</text>
                 <text x="50" y="100" font-size="4" fill="var(--text-primary)" text-anchor="middle">Theory</text>
                 <text x="0" y="75" font-size="4" fill="var(--text-primary)" text-anchor="end">Hardware</text>
                 <text x="0" y="27" font-size="4" fill="var(--text-primary)" text-anchor="end">Networking</text>
               </svg>
            </div>
            ${weakAreaHtml}
          </div>

          <!-- AI Tutor Bot -->
          <div style="background: var(--bg-surface); border-radius: var(--radius-lg); display: flex; flex-direction: column; box-shadow: var(--shadow-md); border: 1px solid var(--border-color); overflow: hidden; height: 380px;">
            <div style="background: var(--bg-surface-elevated); padding: var(--space-md) var(--space-lg); display: flex; align-items: center; gap: var(--space-sm); border-bottom: 1px solid var(--border-color);">
              <div style="font-size: 1.4rem;">🤖</div>
              <div>
                <h3 style="margin: 0; color: var(--text-primary); font-size: 1rem;">AI ICT Tutor Bot</h3>
                <div style="font-size: 0.75rem; color: var(--color-secondary);">Online • Sri Lanka Syllabus</div>
              </div>
            </div>
            
            <div id="ai-chat-window" style="flex: 1; padding: var(--space-md); overflow-y: auto; display: flex; flex-direction: column; gap: var(--space-sm); background: var(--bg-main);">
              <div style="align-self: flex-start; background: var(--bg-surface); padding: 8px 12px; border-radius: var(--radius-md); color: var(--text-primary); max-width: 85%; font-size: 0.88rem; border: 1px solid var(--border-color);">
                Hello! I am your AI ICT tutor. Ask me any question about Python, SQL, Logic Gates, or A/L ICT theory!
              </div>
            </div>

            <div style="padding: var(--space-md); background: var(--bg-surface); border-top: 1px solid var(--border-color); display: flex; gap: var(--space-sm);">
              <input id="ai-chat-input" type="text" placeholder="Ask a question..." style="flex: 1; padding: var(--space-sm) var(--space-md); border-radius: var(--radius-full); border: 1px solid var(--border-color); background: var(--bg-main); color: var(--text-primary); outline: none; font-size: 0.88rem;">
              <button id="btn-send-ai-chat" style="background: var(--color-primary); color: #fff; border: none; width: 36px; height: 36px; border-radius: var(--radius-full); display: flex; justify-content: center; align-items: center; cursor: pointer;">
                <i class="fa-solid fa-paper-plane" style="font-size: 0.85rem;"></i>
              </button>
            </div>
          </div>
        </div>

      </div>
    `;
  }

  function bindEvents(container) {
    const input = container.querySelector('#ai-chat-input');
    const btn = container.querySelector('#btn-send-ai-chat');
    const windowEl = container.querySelector('#ai-chat-window');

    if (!input || !btn || !windowEl) return;

    function sendMessage() {
      const q = input.value.trim();
      if (!q) return;

      // Append user msg
      const userBubble = document.createElement('div');
      userBubble.style.cssText = 'align-self: flex-end; background: var(--color-primary); color: white; padding: 8px 12px; border-radius: var(--radius-md); max-width: 80%; font-size: 0.88rem;';
      userBubble.textContent = q;
      windowEl.appendChild(userBubble);
      input.value = '';
      windowEl.scrollTop = windowEl.scrollHeight;

      // Smart AI reply based on query keywords
      setTimeout(() => {
        let reply = "In A/L ICT, remember that clear logic and syntax are key. Review Python control flows, SQL clauses, and truth tables!";
        const lower = q.toLowerCase();

        if (lower.includes('logic gate') || lower.includes('nand') || lower.includes('nor') || lower.includes('and')) {
          reply = "Logic Gates: NAND and NOR are universal gates. NAND outputs 0 ONLY when all inputs are 1. Boolean expression for XOR is A·B' + A'·B.";
        } else if (lower.includes('python') || lower.includes('loop') || lower.includes('def') || lower.includes('list')) {
          reply = "Python Syntax: Define functions using 'def name():'. For loops iterate over sequences, e.g., 'for i in range(10):'. Lists use square brackets [].";
        } else if (lower.includes('sql') || lower.includes('select') || lower.includes('primary key')) {
          reply = "SQL Databases: SELECT retrieves columns, WHERE filters records, and Primary Keys uniquely identify every row in a relational table.";
        }

        const botBubble = document.createElement('div');
        botBubble.style.cssText = 'align-self: flex-start; background: var(--bg-surface); color: var(--text-primary); padding: 8px 12px; border-radius: var(--radius-md); max-width: 85%; font-size: 0.88rem; border: 1px solid var(--border-color);';
        botBubble.textContent = reply;
        windowEl.appendChild(botBubble);
        windowEl.scrollTop = windowEl.scrollHeight;
      }, 500);
    }

    btn.addEventListener('click', sendMessage);
    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') sendMessage();
    });
  }

  return {
    render: function(container) {
      if (container) {
        container.innerHTML = renderAnalytics();
        bindEvents(container);
      }
    },
    init: function(container) { this.render(container); }
  };
})();
