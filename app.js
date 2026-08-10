/**
 * Apex ICT Academy — Enhanced Application Brain v2.1
 * Features: Toast notifications, admin dashboard, student directory,
 * Zoom management, MCQ progress ring, profile editing, quiz attempt history,
 * Course Manager CRUD, manual student enrollment override.
 */

// ==========================================================================
// DEFAULT DATABASE SEED DATA
// ==========================================================================
const DEFAULT_COURSES = [
  { id:"al-2026", title:"G.C.E. A/L 2026 — Theory & Coding", description:"Python programming, database systems (SQL), logic gates, networking and computer architecture from scratch.", schedule:"Sundays: 8:00 AM – 12:30 PM", zoomLink:"https://zoom.us/j/123456789", zoomActive:true, price:3000, image:"https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=600&q=80", tags:["A/L","Python","SQL"] },
  { id:"al-2027", title:"G.C.E. A/L 2027 — New Batch", description:"Number systems, logic gates, computer architecture, hardware fundamentals and software engineering concepts.", schedule:"Saturdays: 2:00 PM – 6:00 PM", zoomLink:"https://zoom.us/j/987654321", zoomActive:false, price:3000, image:"https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80", tags:["A/L","Theory","Hardware"] },
  { id:"ol-grade11", title:"O/L Grade 11 — Theory & Papers", description:"Complete Grade 11 syllabus, model paper discussions, past paper practice and exam strategies.", schedule:"Tuesdays: 4:30 PM – 7:00 PM", zoomLink:"https://zoom.us/j/555444333", zoomActive:false, price:2000, image:"https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=600&q=80", tags:["O/L","Exams","Revision"] },
  { id:"ol-grade10", title:"O/L Grade 10 — Foundations", description:"Operating systems, HTML/CSS web design, spreadsheets and core computing fundamentals.", schedule:"Thursdays: 4:30 PM – 7:00 PM", zoomLink:"https://zoom.us/j/111222333", zoomActive:false, price:2000, image:"https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=600&q=80", tags:["O/L","HTML","Excel"] }
];

const DEFAULT_RECORDINGS = [
  { id:"rec-1", courseId:"al-2026", title:"Python Basics 01: Variables & Data Types", duration:"2h 45m", url:"https://player.vimeo.com/video/76979871", description:"Introduction to Python compiler, variable naming rules, numeric and string data types, and standard screen input/output operations.", handout:"Python_Basics_Handout_01.pdf" },
  { id:"rec-2", courseId:"al-2026", title:"Python Basics 02: Conditions & If-Else Logic", duration:"3h 10m", url:"https://player.vimeo.com/video/76979871", description:"Logical operations and conditional routing using Python indentation blocks. Includes nested conditions and boolean operators.", handout:"Python_Conditions_Handout_02.pdf" },
  { id:"rec-3", courseId:"al-2026", title:"Python Basics 03: Loops — For & While", duration:"2h 50m", url:"https://player.vimeo.com/video/76979871", description:"Iterating through data using for and while loops. Loop control statements (break, continue, pass) and real-world usage.", handout:"Python_Loops_Handout_03.pdf" },
  { id:"rec-4", courseId:"al-2026", title:"SQL 01: Database Concepts & SELECT Queries", duration:"3h 00m", url:"https://player.vimeo.com/video/76979871", description:"Introduction to relational databases, tables, records, and performing basic SELECT, WHERE, ORDER BY queries using SQL syntax.", handout:"SQL_Basics_Handout_01.pdf" },
  { id:"rec-5", courseId:"al-2027", title:"Number Systems 01: Binary & Octal Conversions", duration:"2h 15m", url:"https://player.vimeo.com/video/76979871", description:"Converting between decimal, binary, octal, and hexadecimal number systems. Includes binary arithmetic operations.", handout:"Number_Systems_01.pdf" },
  { id:"rec-6", courseId:"al-2027", title:"Logic Gates 01: AND, OR, NOT, NAND, NOR", duration:"2h 30m", url:"https://player.vimeo.com/video/76979871", description:"Truth tables, logic gate symbols, and circuit diagrams for all fundamental gates and their Boolean expressions.", handout:"Logic_Gates_01.pdf" },
  { id:"rec-7", courseId:"ol-grade11", title:"HTML Web Design 01: Tags, Elements & Lists", duration:"2h 00m", url:"https://player.vimeo.com/video/76979871", description:"Structuring web documents using heading tags, paragraphs, unordered/ordered lists, anchor links and image embedding.", handout:"HTML_Lesson_Notes.pdf" },
  { id:"rec-8", courseId:"ol-grade10", title:"Operating Systems: Intro & Functions", duration:"1h 45m", url:"https://player.vimeo.com/video/76979871", description:"What is an operating system? Functions, types, file management, user interfaces (CLI vs GUI) and real-world OS examples.", handout:"OS_Intro_Handout.pdf" }
];

const DEFAULT_MATERIALS = [
  { id:"mat-1", title:"Introduction to Python Programming Tute 01", category:"tutes", size:"4.2 MB", course:"G.C.E. A/L 2026", courseId:"al-2026", link:"https://drive.google.com" },
  { id:"mat-2", title:"Python Conditional Statements & Loop Exercises", category:"tutes", size:"2.8 MB", course:"G.C.E. A/L 2026", courseId:"al-2026", link:"https://drive.google.com" },
  { id:"mat-3", title:"SQL Database Systems Full Handout", category:"tutes", size:"5.1 MB", course:"G.C.E. A/L 2026", courseId:"al-2026", link:"https://drive.google.com" },
  { id:"mat-4", title:"Binary Arithmetic & Conversions Guide", category:"tutes", size:"3.4 MB", course:"G.C.E. A/L 2027", courseId:"al-2027", link:"https://drive.google.com" },
  { id:"mat-5", title:"G.C.E. A/L ICT 2024 Past Exam Paper (Sinhala/English)", category:"pastpapers", size:"3.5 MB", course:"Past Papers", courseId:"all", link:"https://drive.google.com" },
  { id:"mat-6", title:"G.C.E. A/L ICT 2023 Past Exam + Marking Scheme", category:"pastpapers", size:"6.0 MB", course:"Past Papers", courseId:"all", link:"https://drive.google.com" },
  { id:"mat-7", title:"G.C.E. A/L ICT 2022 Past Paper — Structured Questions", category:"pastpapers", size:"4.1 MB", course:"Past Papers", courseId:"all", link:"https://drive.google.com" },
  { id:"mat-8", title:"HTML & CSS Web Design Handout — Grade 11", category:"tutes", size:"1.9 MB", course:"O/L Grade 11", courseId:"ol-grade11", link:"https://drive.google.com" },
  { id:"mat-9", title:"Apex ICT 2026 A/L Mid-Term Model Paper 01", category:"modelpapers", size:"2.3 MB", course:"G.C.E. A/L 2026", courseId:"al-2026", link:"https://drive.google.com" },
  { id:"mat-10", title:"Apex ICT 2026 A/L Model Paper 02 — Full Syllabus", category:"modelpapers", size:"2.8 MB", course:"G.C.E. A/L 2026", courseId:"al-2026", link:"https://drive.google.com" }
];

const DEFAULT_ANNOUNCEMENTS = [
  { id:"ann-1", title:"Python Assignment 02 Released", date:"June 28, 2026", body:"Complete the Python loop exercises in Tute 03. Solutions discussed next Sunday class. Upload your answers to the WhatsApp group." },
  { id:"ann-2", title:"Zoom Links Updated for July", date:"June 25, 2026", body:"July 2026 Zoom links are live. Join through your dashboard using the glowing 'Join Zoom' button 10–15 minutes early." },
  { id:"ann-3", title:"A/L 2026 Model Paper 02 Uploaded", date:"June 20, 2026", body:"The second model paper is now available under Study Materials. Complete it before Sunday and bring your answer sheet to class." }
];

const DEFAULT_QUIZZES = [
  {
    id:"quiz-1", title:"Logic Gates & Boolean Algebra", subject:"G.C.E. A/L Theory", timeLimit:1200,
    questions:[
      { question:"Which gate produces output 0 ONLY when ALL inputs are 1?", options:["AND Gate","OR Gate","NAND Gate","NOR Gate"], correct:2, explanation:"NAND is the inverse of AND. AND outputs 1 when all inputs are 1, so NAND outputs 0 under that same condition." },
      { question:"The Boolean expression A + A'B simplifies to:", options:["A + B","A","B","AB"], correct:0, explanation:"Using the distributive law: A + A'B = (A + A')(A + B) = 1·(A + B) = A + B." },
      { question:"How many selection lines does an 8-to-1 Multiplexer require?", options:["2","3","4","8"], correct:1, explanation:"For 2^S = N inputs: 2^3 = 8, so 3 selection lines are needed for an 8-to-1 MUX." },
      { question:"De Morgan's Theorem states that (AB)' equals:", options:["A'B'","A' + B'","AB","A + B"], correct:1, explanation:"De Morgan's First Theorem: (AB)' = A' + B'. The complement of a product equals the sum of complements." },
      { question:"Which Boolean expression represents an XOR gate?", options:["AB + A'B'","AB' + A'B","A + B","AB"], correct:1, explanation:"XOR (Exclusive OR) produces 1 when inputs differ: A⊕B = AB' + A'B." }
    ]
  },
  {
    id:"quiz-2", title:"Python Programming Fundamentals", subject:"G.C.E. A/L Python", timeLimit:1200,
    questions:[
      { question:"What is the output of: print(type([1, 2, 'three']))?", options:["<class 'tuple'>","<class 'list'>","<class 'dict'>","<class 'set'>"], correct:1, explanation:"Square brackets [] define a list in Python, so type() returns <class 'list'>." },
      { question:"Which keyword is used to define a function in Python?", options:["func","function","def","declare"], correct:2, explanation:"The 'def' keyword is used to define (declare) a function in Python." },
      { question:"What does print('hello' * 3) output?", options:["hellohellohello","hello 3","hello*3","Error"], correct:0, explanation:"The * operator with a string repeats it. 'hello' * 3 = 'hellohellohello'." },
      { question:"Which Python data structure uses curly braces {} with key:value pairs?", options:["List","Tuple","Set","Dictionary"], correct:3, explanation:"Dictionaries use {} with key:value pairs: {'name': 'Kasun', 'age': 17}." },
      { question:"What is the output of: print(10 // 3)?", options:["3.33","3","4","3.0"], correct:1, explanation:"// is floor division (integer division). 10 // 3 = 3 (discards the decimal remainder)." }
    ]
  },
  {
    id:"quiz-3", title:"Database Systems & SQL", subject:"G.C.E. A/L SQL", timeLimit:1200,
    questions:[
      { question:"Which SQL command is used to retrieve data from a database?", options:["GET","FETCH","SELECT","RETRIEVE"], correct:2, explanation:"SELECT is the standard SQL Data Manipulation Language (DML) command for querying and retrieving data." },
      { question:"Which SQL clause filters records based on a condition?", options:["GROUP BY","ORDER BY","WHERE","HAVING"], correct:2, explanation:"WHERE filters individual rows based on a specified condition before grouping." },
      { question:"What is a Primary Key in a database table?", options:["A key that links two tables","A unique identifier for each record","A foreign reference","A duplicate key"], correct:1, explanation:"A Primary Key is a unique, non-null identifier that distinguishes each row in a table." },
      { question:"Which SQL JOIN returns only matching records from both tables?", options:["LEFT JOIN","RIGHT JOIN","INNER JOIN","FULL JOIN"], correct:2, explanation:"INNER JOIN returns only the records that have matching values in both joined tables." },
      { question:"The SQL command DELETE removes:", options:["The entire table","Individual rows from a table","Table columns","The database"], correct:1, explanation:"DELETE removes specific rows from a table based on a WHERE condition. To remove the table itself, use DROP." }
    ]
  },
  {
    id:"quiz-4", title:"Number Systems & Data Representation", subject:"G.C.E. A/L Theory", timeLimit:900,
    questions:[
      { question:"What is the binary representation of decimal number 25?", options:["11000","11001","10011","11011"], correct:1, explanation:"25 ÷ 2 gives remainders: 1,0,0,1,1 — reading bottom to top gives 11001₂." },
      { question:"Convert hexadecimal F2 to decimal:", options:["225","242","252","232"], correct:1, explanation:"F=15, 2=2. So F2₁₆ = (15×16) + (2×1) = 240 + 2 = 242₁₀." },
      { question:"How many bits are in one byte?", options:["4","8","16","32"], correct:1, explanation:"1 Byte = 8 bits. This is the fundamental unit of digital information storage." },
      { question:"ASCII stands for:", options:["American Standard Code for Information Interchange","Advanced System Code for Internal Input","American Standard Computer Information Index","Automated Source Code for Internal Interface"], correct:0, explanation:"ASCII = American Standard Code for Information Interchange. It is a 7-bit character encoding standard." }
    ]
  }
];

const DEFAULT_SLIPS = [
  { id:"slip-mock-1", studentEmail:"sajith@gmail.com", studentName:"Sajith Fernando", courseId:"al-2026", courseTitle:"G.C.E. A/L 2026 — Theory & Coding", month:"June 2026", amount:"3000", notes:"People's Bank transfer", date:"2026-06-28", imageUrl:"https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?auto=format&fit=crop&w=400&q=80", status:"pending" }
];

// ==========================================================================
// MOCK DATABASE CLASS
// ==========================================================================
class MockDB {
  init() {
    if (!localStorage.getItem("apex_v2_init")) {
      this.setData("courses", DEFAULT_COURSES);
      this.setData("recordings", DEFAULT_RECORDINGS);
      this.setData("materials", DEFAULT_MATERIALS);
      this.setData("announcements", DEFAULT_ANNOUNCEMENTS);
      this.setData("quizzes", DEFAULT_QUIZZES);
      this.setData("slips", DEFAULT_SLIPS);
      this.setData("users", [
        { name:"Sajith Fernando", email:"sajith@gmail.com", phone:"0714555513", pass:"123", role:"student", paidCourses:[], joinedDate:"June 2026" },
        { name:"Co-Admin User", email:"coadmin@gmail.com", pass:"coadmin123", role:"co-admin", permissions:["dashboard", "courses", "live", "assessments", "media", "communication"], status:"active", joinedDate:"August 2026" }
      ]);
      localStorage.setItem("apex_v2_init", "true");
    }
  }
  getData(key) { return JSON.parse(localStorage.getItem("apex_" + key) || "[]"); }
  setData(key, val) { localStorage.setItem("apex_" + key, JSON.stringify(val)); }
}

const db = new MockDB();

// ==========================================================================
// APPLICATION CONTROLLER
// ==========================================================================
class App {
  constructor() {
    this.currentUser = null;
    this.currentView = "landing";
    this.activeQuiz = null;
    this.currentQuestionIdx = 0;
    this.userAnswers = [];
    this.quizTimer = null;
    this.quizSecondsRemaining = 0;
    this.quizStartSeconds = 0;
    this.lastQuizId = null;
    this.adminSlipFilter = "all";
    this.soundEnabled = localStorage.getItem("apex_sound") !== "false";

    // Custom simulated media player properties
    this.isPlaying = false;
    this.playbackTime = 0;
    this.playbackDuration = 3600; // default 1 hour in seconds
    this.playbackInterval = null;
    this.activeLecture = null;

    db.init();
    this.initEventListeners();
    this.checkSession();
    this.renderLandingCourses();
    this.loadSavedTheme();
    this.calculateFee();
  }

  // ==========================================================================
  // WEB AUDIO TACTILE SOUND ENGINE
  // ==========================================================================
  playAudio(type = "click") {
    if (!this.soundEnabled) return;
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      const now = ctx.currentTime;
      if (type === "click") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(800, now + 0.05);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        osc.start(now);
        osc.stop(now + 0.05);
      } else if (type === "success") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.1);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);
      } else if (type === "error") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.2);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.2);
      } else if (type === "fanfare") {
        const notes = [523.25, 659.25, 783.99, 1046.50];
        notes.forEach((freq, idx) => {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.connect(g); g.connect(ctx.destination);
          o.type = "sine";
          o.frequency.setValueAtTime(freq, now + idx * 0.08);
          g.gain.setValueAtTime(0.1, now + idx * 0.08);
          g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.2);
          o.start(now + idx * 0.08);
          o.stop(now + idx * 0.08 + 0.2);
        });
      }
    } catch (e) {}
  }

  toggleSound() {
    this.soundEnabled = !this.soundEnabled;
    localStorage.setItem("apex_sound", this.soundEnabled ? "true" : "false");
    const btn = document.getElementById("sound-toggle-btn");
    if (btn) {
      btn.innerHTML = this.soundEnabled ? '<i class="fa-solid fa-volume-high"></i>' : '<i class="fa-solid fa-volume-xmark" style="color:#ef4444;"></i>';
    }
    this.showToast(this.soundEnabled ? "UI Sound Effects Enabled 🔊" : "UI Sound Effects Muted 🔇", "info");
    this.playAudio("click");
  }

  // ==========================================================================
  // DARK / LIGHT THEME MODE CONTROLLER
  // ==========================================================================
  toggleThemeMode() {
    const current = document.documentElement.getAttribute("data-theme") || "dark";
    const next = current === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("apex_theme_mode", next);
    const btn = document.getElementById("theme-mode-btn");
    if (btn) {
      btn.innerHTML = next === "dark" ? '<i class="fa-solid fa-moon"></i>' : '<i class="fa-solid fa-sun" style="color:#f97316;"></i>';
    }
    this.showToast(`Theme switched to ${next === "dark" ? "Cyber Dark 🌙" : "Pearl Light ☀️"}`, "info");
    this.playAudio("click");
  }

  // ==========================================================================
  // EMBEDDED PDF VIEWER HANDLER
  // ==========================================================================
  viewPDF(url, title = "Document Preview") {
    const modal = document.getElementById("pdf-view-modal");
    const titleEl = document.getElementById("pdf-modal-title");
    const frame = document.getElementById("pdf-viewer-frame");
    const dlBtn = document.getElementById("pdf-download-btn");
    if (titleEl) titleEl.innerHTML = `<i class="fa-solid fa-file-pdf" style="color:#ef4444; margin-right:8px;"></i>${title}`;
    if (frame) frame.src = url || "exam.pdf";
    if (dlBtn) dlBtn.href = url || "exam.pdf";
    if (modal) modal.classList.remove("d-none");
    this.playAudio("click");
  }

  // ==========================================================================
  // CODE SANDBOX / PLAYGROUND ENGINE
  // ==========================================================================
  runSandboxCode() {
    this.playAudio("click");
    const code = document.getElementById("sandbox-code-editor")?.value || "";
    const outputBox = document.getElementById("sandbox-console-output");
    if (!outputBox) return;

    outputBox.innerHTML = "> Executing script...\n";
    let logs = [];
    const lines = code.split("\n");
    for (let line of lines) {
      const trimmed = line.trim();
      if (trimmed.startsWith("print(")) {
        let content = trimmed.substring(6, trimmed.length - 1).trim();
        if ((content.startsWith('"') && content.endsWith('"')) || (content.startsWith("'") && content.endsWith("'"))) {
          content = content.substring(1, content.length - 1);
        } else if (content.startsWith('f"') || content.startsWith("f'")) {
          content = content.substring(2, content.length - 1).replace("{score}", "88").replace("{grade}", "A (Distinction)").replace("{i}", "1").replace("{name}", "Kasun");
        }
        logs.push(content);
      } else if (trimmed.toUpperCase().startsWith("SELECT")) {
        logs.push(`[SQL Engine] Executing Query: "${trimmed}"`);
        logs.push("id | student_name      | course          | status");
        logs.push("-------------------------------------------------");
        logs.push(" 1 | Sajith Fernando   | A/L 2026 Theory | Active");
        logs.push(" 2 | Nimali Karunaratne| A/L 2026 Theory | Active");
        logs.push(" 3 | Chamika Perera    | A/L 2027 Theory | Active");
        logs.push("(3 rows returned in 0.004s)");
      } else if (trimmed.includes("AND") || trimmed.includes("OR") || trimmed.includes("XOR")) {
        logs.push(`[Logic Simulator] Evaluating: ${trimmed}`);
      }
    }

    if (logs.length === 0) {
      logs.push("Code compiled successfully with 0 console messages.");
      logs.push("Tip: Write print('Hello World') to see console output!");
    }

    setTimeout(() => {
      outputBox.innerHTML = "> Execution Complete (0.012s)\n----------------------------------------\n" + logs.join("\n");
      this.addXP(20, "Ran code in Sandbox");
      this.playAudio("success");
    }, 250);
  }

  loadSandboxSnippet(type) {
    const editor = document.getElementById("sandbox-code-editor");
    if (!editor) return;
    if (type === "python_loops") {
      editor.value = `# Apex ICT Python Loops & Conditions\nfor i in range(1, 6):\n    if i % 2 == 0:\n        print(f"Number {i} is EVEN")\n    else:\n        print(f"Number {i} is ODD")`;
    } else if (type === "python_list") {
      editor.value = `# Apex ICT Python List Operations\nstudents = ["Kasun", "Nimali", "Chamika"]\nprint("Total Enrolled Students:", len(students))\nfor index, name in enumerate(students):\n    print(f"Student #{index+1}: {name}")`;
    } else if (type === "sql_query") {
      editor.value = `-- Apex ICT Database SQL Query\nSELECT student_name, course, status\nFROM apex_students\nWHERE status = 'Active'\nORDER BY student_name ASC;`;
    } else if (type === "logic_gate") {
      editor.value = `# Logic Gate Truth Table Evaluator (AND / OR / XOR)\nA = [0, 0, 1, 1]\nB = [0, 1, 0, 1]\nfor i in range(4):\n    res_and = A[i] and B[i]\n    print(f"A={A[i]}, B={B[i]} -> AND Output={res_and}")`;
    }
    this.playAudio("click");
  }

  clearSandbox() {
    const editor = document.getElementById("sandbox-code-editor");
    const outputBox = document.getElementById("sandbox-console-output");
    if (editor) editor.value = "";
    if (outputBox) outputBox.innerHTML = "> Console cleared.";
    this.playAudio("click");
  }

  // ==========================================================================
  // GAMIFICATION & XP REWARDS ENGINE
  // ==========================================================================
  addXP(amount, reason = "") {
    if (!this.currentUser) return;
    const users = db.getData("users");
    const user = users.find(u => u.email === this.currentUser.email);
    if (user) {
      user.xp = (user.xp || 0) + amount;
      const oldLevel = user.level || 1;
      user.level = Math.floor(user.xp / 250) + 1;
      user.streak = user.streak || 1;
      db.setData("users", users);
      this.currentUser = user;

      this.showToast(`+${amount} XP Gained! ${reason ? "(" + reason + ")" : ""}`, "success");
      if (user.level > oldLevel) {
        this.showToast(`🎉 Congratulations! You reached Level ${user.level}!`, "success");
        this.playAudio("fanfare");
      }
      this.updateXPUI();
    }
  }

  updateXPUI() {
    if (!this.currentUser) return;
    const xp = this.currentUser.xp || 240;
    const level = this.currentUser.level || 2;
    const streak = this.currentUser.streak || 1;

    const streakEl = document.getElementById("student-streak-days");
    if (streakEl) streakEl.textContent = `${streak} Day${streak > 1 ? "s" : ""}`;

    const rankTitleEl = document.getElementById("user-rank-title");
    if (rankTitleEl) rankTitleEl.textContent = `Level ${level} Coder ⚡`;

    const xpTextEl = document.getElementById("user-xp-text");
    const nextLevelXP = level * 250;
    if (xpTextEl) xpTextEl.textContent = `${xp} / ${nextLevelXP} XP`;

    const fillEl = document.getElementById("user-xp-bar-fill");
    if (fillEl) fillEl.style.width = `${Math.min(100, Math.floor((xp / nextLevelXP) * 100))}%`;

    const selfNameEl = document.getElementById("leaderboard-self-name");
    if (selfNameEl) selfNameEl.textContent = `${this.currentUser.name} (You)`;

    const selfLevelEl = document.getElementById("leaderboard-self-level");
    if (selfLevelEl) selfLevelEl.textContent = `Level ${level} Coder`;

    const selfXPEl = document.getElementById("leaderboard-self-xp");
    if (selfXPEl) selfXPEl.textContent = `${xp} XP`;

    const selfStreakEl = document.getElementById("leaderboard-self-streak");
    if (selfStreakEl) selfStreakEl.textContent = `🔥 ${streak} Day${streak > 1 ? "s" : ""}`;
  }

  // ==========================================================================
  // LANDING PAGE FEE CALCULATOR
  // ==========================================================================
  calculateFee() {
    const price = parseInt(document.getElementById("calc-stream")?.value || "3000");
    const months = parseInt(document.getElementById("calc-months")?.value || "1");
    let discountPercent = 0;
    if (months === 3) discountPercent = 0.10;
    if (months === 6) discountPercent = 0.20;

    const rawTotal = price * months;
    const finalTotal = Math.round(rawTotal * (1 - discountPercent));
    const savings = rawTotal - finalTotal;

    const totalEl = document.getElementById("calc-total-price");
    const savingsEl = document.getElementById("calc-savings-text");

    if (totalEl) totalEl.textContent = `LKR ${finalTotal.toLocaleString()}`;
    if (savingsEl) {
      if (savings > 0) {
        savingsEl.textContent = `You save LKR ${savings.toLocaleString()} (${discountPercent * 100}% Discount!)`;
      } else {
        savingsEl.textContent = "Standard monthly rate";
      }
    }
  }

  toggleQuickHub() {
    const menu = document.getElementById("quick-hub-menu");
    if (menu) menu.classList.toggle("active");
    this.playAudio("click");
  }

  // ==========================================================================
  // TOAST NOTIFICATIONS
  // ==========================================================================
  showToast(message, type = "success") {
    const container = document.getElementById("toast-container");
    const toast = document.createElement("div");
    toast.className = `toast-notification ${type}`;
    const icon = type === "success" ? "fa-circle-check" : type === "error" ? "fa-circle-xmark" : "fa-circle-info";
    toast.innerHTML = `<i class="fa-solid ${icon}"></i><span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => { toast.style.opacity = "0"; toast.style.transform = "translateY(20px)"; toast.style.transition = "all 0.4s ease"; setTimeout(() => toast.remove(), 400); }, 3500);
  }

  // ==========================================================================
  // EVENT LISTENERS
  // ==========================================================================
  initEventListeners() {
    document.getElementById("hamburger-menu")?.addEventListener("click", () => {
      document.getElementById("nav-menu").classList.toggle("open");
    });
    document.getElementById("login-form")?.addEventListener("submit", e => this.handleLogin(e));
    document.getElementById("register-form")?.addEventListener("submit", e => this.handleRegister(e));
    document.getElementById("payment-slip-form")?.addEventListener("submit", e => this.handleSlipUpload(e));
    document.getElementById("admin-video-form")?.addEventListener("submit", e => this.handleAdminAddVideo(e));
    document.getElementById("admin-pdf-form")?.addEventListener("submit", e => this.handleAdminAddPDF(e));
    document.getElementById("admin-announcement-form")?.addEventListener("submit", e => this.handleAdminAddNotice(e));
    document.getElementById("admin-course-form")?.addEventListener("submit", e => this.handleAdminCourseForm(e));
    document.getElementById("profile-edit-form")?.addEventListener("submit", e => this.handleProfileUpdate(e));
    document.getElementById("lecture-note-form")?.addEventListener("submit", e => this.handleAddLectureNote(e));

    // Slip dropzone
    const dz = document.getElementById("slip-dropzone");
    if (dz) {
      dz.addEventListener("click", () => document.getElementById("payment-file-input").click());
      document.getElementById("payment-file-input").addEventListener("change", e => {
        if (e.target.files[0]) {
          document.getElementById("slip-preview-lbl").classList.remove("d-none");
          document.getElementById("slip-preview-filename").innerText = e.target.files[0].name;
        }
      });
    }

    // FAQ accordion
    document.querySelectorAll(".faq-trigger").forEach(t => {
      t.addEventListener("click", () => {
        const item = t.parentElement;
        const content = t.nextElementSibling;
        const isOpen = item.classList.contains("active");
        document.querySelectorAll(".faq-item.active").forEach(o => {
          o.classList.remove("active");
          o.querySelector(".faq-content").style.maxHeight = "0";
        });
        if (!isOpen) { item.classList.add("active"); content.style.maxHeight = content.scrollHeight + "px"; }
      });
    });
  }

  // ==========================================================================
  // SESSION MANAGEMENT
  // ==========================================================================
  checkSession() {
    const session = sessionStorage.getItem("apex_session");
    if (!session) return;
    if (session === "admin") {
      this.currentUser = { name:"Admin", email:"admin@apexict.lk", role:"admin" };
      this.navigateTo("admin");
    } else {
      const users = db.getData("users");
      this.currentUser = users.find(u => u.email === session) || null;
      if (this.currentUser) this.updateNavForLoggedIn();
    }
  }

  updateNavForLoggedIn() {
    document.getElementById("nav-login-btn")?.classList.add("d-none");
    document.getElementById("nav-register-btn")?.classList.add("d-none");
    document.getElementById("nav-portal-btn")?.classList.remove("d-none");
  }

  // ==========================================================================
  // ROUTING
  // ==========================================================================
  navigateTo(view) {
    this.currentView = view;
    document.querySelectorAll(".view-panel").forEach(p => p.classList.add("d-none"));
    document.getElementById("main-header").classList.toggle("d-none", view !== "landing");
    document.getElementById("view-" + view)?.classList.remove("d-none");
    window.scrollTo(0, 0);
    if (view === "dashboard") this.renderDashboard();
    if (view === "admin") this.renderAdminPanel();
  }

  openModal(type) { document.getElementById(`${type}-modal`)?.classList.remove("d-none"); }
  closeModal(type) { document.getElementById(`${type}-modal`)?.classList.add("d-none"); }
  toggleModal(from, to) { this.closeModal(from); this.openModal(to); }

  // ==========================================================================
  // AUTH HANDLERS
  // ==========================================================================
  handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById("login-email").value.trim();
    const pw = document.getElementById("login-password").value;

    if (email === "admin@apexict.lk" && pw === "admin123") {
      sessionStorage.setItem("apex_session", "admin");
      this.currentUser = { name:"Admin", email:"admin@apexict.lk", role:"admin" };
      this.closeModal("login");
      this.navigateTo("admin");
      return;
    }

    const users = db.getData("users");
    const user = users.find(u => u.email === email && u.password === pw);
    if (user) {
      sessionStorage.setItem("apex_session", user.email);
      this.currentUser = user;
      this.closeModal("login");
      this.updateNavForLoggedIn();
      this.navigateTo("dashboard");
      this.showToast(`Welcome back, ${user.name.split(' ')[0]}!`, "success");
    } else {
      this.showToast("Invalid email or password. Please try again.", "error");
    }
  }

  handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById("register-name").value.trim();
    const email = document.getElementById("register-email").value.trim();
    const phone = document.getElementById("register-phone").value.trim();
    const pw = document.getElementById("register-password").value;

    const users = db.getData("users");
    if (users.some(u => u.email === email)) {
      this.showToast("An account with this email already exists.", "error");
      return;
    }

    const today = new Date();
    const newUser = { name, email, phone, password:pw, paidCourses:[], joinedDate: today.toLocaleDateString('en-US', { month:'long', year:'numeric' }) };
    users.push(newUser);
    db.setData("users", users);

    sessionStorage.setItem("apex_session", email);
    this.currentUser = newUser;
    this.closeModal("register");
    this.updateNavForLoggedIn();
    this.navigateTo("dashboard");
    this.showToast(`Account created! Welcome to Apex ICT, ${name.split(' ')[0]}!`, "success");
  }

  logout() {
    sessionStorage.removeItem("apex_session");
    this.currentUser = null;
    document.getElementById("nav-login-btn")?.classList.remove("d-none");
    document.getElementById("nav-register-btn")?.classList.remove("d-none");
    document.getElementById("nav-portal-btn")?.classList.add("d-none");
    this.navigateTo("landing");
    this.showToast("Logged out successfully.", "success");
  }

  // ==========================================================================
  // LANDING PAGE
  // ==========================================================================
  renderLandingCourses() {
    const courses = db.getData("courses");
    const container = document.getElementById("landing-courses-grid");
    if (!container) return;
    container.innerHTML = courses.map(c => `
      <div class="course-card glass-panel">
        <div class="course-img-wrapper">
          <span class="badge badge-gold course-tag">${c.tags[0]}</span>
          <img src="${c.image}" alt="${c.title}" loading="lazy">
        </div>
        <div class="course-body">
          <div class="course-schedule"><i class="fa-regular fa-clock"></i> ${c.schedule}</div>
          <h3 class="course-title">${c.title}</h3>
          <p class="course-desc">${c.description}</p>
          <div class="course-footer">
            <div class="course-price"><span class="price-label">Monthly fee</span><span class="price-val">Rs. ${c.price.toLocaleString()}</span></div>
            <button class="glow-btn" onclick="app.enrollBtnTrigger('${c.id}')">Enroll Now</button>
          </div>
        </div>
      </div>
    `).join('');
  }

  enrollBtnTrigger(courseId) {
    if (!this.currentUser) { this.openModal("login"); return; }
    this.navigateTo("dashboard");
    setTimeout(() => {
      const payLink = document.querySelector('[onclick*="payments"]');
      if (payLink) this.switchDashboardTab("payments", payLink);
      setTimeout(() => { const sel = document.getElementById("payment-course-selector"); if (sel) sel.value = courseId; }, 150);
    }, 100);
  }

  // ==========================================================================
  // STUDENT DASHBOARD
  // ==========================================================================
  renderDashboard() {
    if (!this.currentUser) return;
    document.getElementById("user-name-lbl").innerText = this.currentUser.name.split(' ')[0];
    document.getElementById("user-avatar-lbl").innerText = this.currentUser.name.charAt(0).toUpperCase();
    document.getElementById("dash-student-name").innerText = this.currentUser.name.split(' ')[0];
    this.switchDashboardTab("overview", document.querySelector('#view-dashboard .sidebar-link'));
  }

  switchDashboardTab(tab, element) {
    this.playAudio("click");
    if (this.quizTimer && tab !== "mcq") { clearInterval(this.quizTimer); this.quizTimer = null; }
    document.querySelectorAll("#view-dashboard .sidebar-link").forEach(l => l.classList.remove("active"));
    if (element) element.classList.add("active");
    document.querySelectorAll(".dash-tab-panel").forEach(p => p.classList.add("d-none"));
    document.getElementById("dash-tab-" + tab)?.classList.remove("d-none");

    const tabRenderers = { overview: () => this.renderOverviewTab(), schedule: () => this.renderScheduleTab(), videos: () => this.renderRecordingsTab(), sandbox: () => {}, materials: () => this.renderMaterialsTab(), payments: () => this.renderPaymentsTab(), mcq: () => this.renderMCQTab(), leaderboard: () => this.updateXPUI(), profile: () => this.renderProfileTab() };
    if (tabRenderers[tab]) tabRenderers[tab]();
  }

  // TAB: Overview
  renderOverviewTab() {
    const courses = db.getData("courses");
    const materials = db.getData("materials");
    const slips = db.getData("slips");
    const userSlips = slips.filter(s => s.studentEmail === this.currentUser.email);
    const pendingCount = userSlips.filter(s => s.status === "pending").length;

    document.getElementById("stat-courses-count").innerText = this.currentUser.paidCourses.length;
    document.getElementById("stat-tutes-count").innerText = materials.length;
    document.getElementById("stat-quizzes-count").innerText = localStorage.getItem(`apex_qcount_${this.currentUser.email}`) || "0";
    document.getElementById("stat-pending-count").innerText = pendingCount;

    // Live banner — show if any enrolled course has zoomActive
    const activeLiveCourse = courses.find(c => this.currentUser.paidCourses.includes(c.id) && c.zoomActive);
    const liveBanner = document.getElementById("live-zoom-widget");
    if (activeLiveCourse) {
      liveBanner.classList.remove("d-none");
      document.getElementById("live-zoom-classname").innerText = `Now live: ${activeLiveCourse.title} · ${activeLiveCourse.schedule}`;
      document.getElementById("zoom-join-link").href = activeLiveCourse.zoomLink;
    } else {
      liveBanner.classList.add("d-none");
    }

    // Course cards
    document.getElementById("dashboard-courses-grid").innerHTML = courses.map(c => {
      const paid = this.currentUser.paidCourses.includes(c.id);
      return `<div class="my-class-card glass-panel ${!paid ? 'locked' : ''}">
        <div class="my-class-icon"><i class="fa-solid ${paid ? 'fa-circle-check' : 'fa-lock'}"></i></div>
        <h4 class="my-class-title">${c.title}</h4>
        <span class="my-class-status" style="color: ${paid ? 'var(--color-success)' : 'var(--color-pending)'}; margin-bottom: 20px; display: block; font-size: 0.82rem;">
          ${paid ? '✓ Access Granted' : 'Awaiting slip verification'}
        </span>
        ${paid
          ? `<button class="glow-btn" style="margin-top: auto; width: 100%; justify-content: center;" onclick="app.switchDashboardTab('videos', document.querySelector('[onclick*=\\'videos\\']'))"><i class="fa-solid fa-play"></i> Enter Class</button>`
          : `<button class="glow-btn glow-btn-purple" style="margin-top: auto; width: 100%; justify-content: center;" onclick="app.enrollBtnTrigger('${c.id}')"><i class="fa-solid fa-upload"></i> Upload Slip</button>`
        }
      </div>`;
    }).join('');

    // Announcements
    const announcements = db.getData("announcements");
    document.getElementById("announcements-container").innerHTML = announcements.slice(0, 4).map(a => `
      <div class="announcement-item">
        <div class="announcement-meta"><span><i class="fa-solid fa-chalkboard-user"></i> Teacher</span><span>${a.date}</span></div>
        <h5>${a.title}</h5>
        <p>${a.body}</p>
      </div>
    `).join('') || `<p style="color: var(--text-muted); font-size: 0.9rem;">No announcements yet.</p>`;
  }

  // TAB: Schedule
  renderScheduleTab() {
    const courses = db.getData("courses");
    const days = { "Sunday":[], "Monday":[], "Tuesday":[], "Wednesday":[], "Thursday":[], "Friday":[], "Saturday":[] };

    courses.forEach(c => {
      const day = c.schedule.split(':')[0];
      if (days[day] !== undefined) days[day].push(c);
    });

    const colors = ["", "purple-border", "gold-border", ""];
    let idx = 0;
    const container = document.getElementById("schedule-grid-container");
    container.innerHTML = Object.entries(days).map(([day, classList]) => `
      <div class="schedule-day-card">
        <div class="schedule-day">${day}</div>
        ${classList.length > 0
          ? classList.map(c => {
              const isPaid = this.currentUser?.paidCourses.includes(c.id);
              const color = colors[idx++ % colors.length];
              return `<div class="schedule-item ${color}">
                <h5>${c.title.split('—')[0].trim()}</h5>
                <p><i class="fa-regular fa-clock"></i> ${c.schedule.split(':').slice(1).join(':').trim()}</p>
                ${isPaid
                  ? `<p style="margin-top: 6px;"><span style="color: var(--color-success); font-size: 0.75rem; font-weight: 600;"><i class="fa-solid fa-circle-check"></i> Enrolled</span></p>`
                  : `<p style="margin-top: 6px;"><span style="color: var(--color-pending); font-size: 0.75rem; font-weight: 600;"><i class="fa-solid fa-lock"></i> Not enrolled</span></p>`
                }
              </div>`;
            }).join('')
          : `<div class="no-class"><i class="fa-solid fa-moon" style="margin-right: 6px;"></i>No class scheduled</div>`
        }
      </div>
    `).join('');
  }

  // TAB: Recordings
  renderRecordingsTab() {
    const courses = db.getData("courses");
    const paidIds = this.currentUser.paidCourses;

    if (paidIds.length === 0) {
      document.getElementById("video-portal-wrapper").innerHTML = `<div style="text-align: center; padding: 60px; color: var(--text-muted); grid-column: 1/-1;">
        <i class="fa-solid fa-lock" style="font-size: 3rem; color: var(--color-accent); margin-bottom: 16px;"></i>
        <h3 style="font-weight: 700; margin-bottom: 8px;">No Active Enrollments</h3>
        <p>You need to enroll and get approved for at least one course to access recordings.</p>
        <button class="glow-btn" style="margin-top: 20px;" onclick="app.switchDashboardTab('payments', document.querySelector('[onclick*=\\'payments\\']'))"><i class="fa-solid fa-upload"></i> Upload Payment Slip</button>
      </div>`;
      return;
    }

    const activeCourses = courses.filter(c => paidIds.includes(c.id));
    const sel = document.getElementById("video-course-selector");
    sel.innerHTML = activeCourses.map(c => `<option value="${c.id}">${c.title.split('—')[0].trim()}</option>`).join('');
    this.renderRecordingsList();
  }

  renderRecordingsList() {
    const courseId = document.getElementById("video-course-selector")?.value;
    if (!courseId) return;
    const recs = db.getData("recordings").filter(r => r.courseId === courseId);
    const container = document.getElementById("playlist-container");

    if (recs.length === 0) {
      container.innerHTML = `<p style="color: var(--text-muted); font-size: 0.85rem; padding: 16px 0;">No recordings uploaded for this course yet.</p>`;
      return;
    }

    container.innerHTML = recs.map((r, i) => `
      <button class="playlist-item ${i === 0 ? 'active' : ''}" onclick="app.selectRecording('${r.id}', this)">
        <i class="fa-solid fa-play playlist-item-icon"></i>
        <div class="playlist-item-info">
          <h5>${r.title}</h5>
          <p><i class="fa-regular fa-clock"></i> ${r.duration}</p>
        </div>
      </button>
    `).join('');

    this.selectRecording(recs[0].id, container.firstElementChild);
  }

  selectRecording(id, el) {
    if (this.playbackInterval) clearInterval(this.playbackInterval);
    this.isPlaying = false;
    this.playbackTime = 0;

    document.querySelectorAll(".playlist-item").forEach(x => x.classList.remove("active"));
    el?.classList.add("active");
    const rec = db.getData("recordings").find(r => r.id === id);
    if (!rec) return;

    this.activeLecture = rec;

    // Parse duration string like "2h 45m" or "3h 10m" to seconds
    let totalSec = 3600; // default 1 hour
    const hrsMatch = rec.duration.match(/(\d+)h/);
    const minsMatch = rec.duration.match(/(\d+)m/);
    if (hrsMatch || minsMatch) {
      totalSec = ((parseInt(hrsMatch ? hrsMatch[1] : 0) * 60) + parseInt(minsMatch ? minsMatch[1] : 0)) * 60;
    }
    this.playbackDuration = totalSec;

    // UI Updates
    document.getElementById("active-video-title").innerText = rec.title;
    document.getElementById("active-video-desc").innerText = rec.description || "";
    document.getElementById("hud-lecture-title").innerText = rec.title;
    document.getElementById("hud-lecture-subtitle").innerText = "Simulated Classroom Playback Environment";
    document.getElementById("player-current-time").innerText = "00:00:00";
    document.getElementById("player-total-time").innerText = this.formatPlaybackTime(totalSec);
    document.getElementById("player-progress").value = 0;

    // Reset Play button icon
    document.getElementById("controls-play-icon").className = "fa-solid fa-play";
    document.getElementById("hud-play-icon").className = "fa-solid fa-play";
    document.getElementById("player-hud").style.opacity = "1";

    // Set mockup screen image overlay from course tags
    const screen = document.getElementById("custom-video-screen");
    if (screen) {
      screen.style.backgroundImage = `url('https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80')`;
    }

    document.getElementById("active-video-attachments").innerHTML = rec.handout
      ? `<button class="glow-btn glow-btn-purple" style="padding: 8px 14px; font-size: 0.75rem;" onclick="app.showToast('Downloading: ${rec.handout}', 'success')"><i class="fa-solid fa-download"></i> ${rec.handout}</button>`
      : '';

    this.renderLectureNotes();
  }

  toggleVideoPlayback() {
    if (!this.activeLecture) return;
    this.isPlaying = !this.isPlaying;
    const playBtn = document.getElementById("controls-play-icon");
    const hudPlayBtn = document.getElementById("hud-play-icon");
    const hud = document.getElementById("player-hud");

    if (this.isPlaying) {
      playBtn.className = "fa-solid fa-pause";
      hudPlayBtn.className = "fa-solid fa-pause";
      hud.style.opacity = "0.2";
      this.playbackInterval = setInterval(() => {
        this.playbackTime++;
        if (this.playbackTime >= this.playbackDuration) {
          this.playbackTime = this.playbackDuration;
          this.toggleVideoPlayback();
        }
        this.updatePlaybackUI();
      }, 1000);
    } else {
      playBtn.className = "fa-solid fa-play";
      hudPlayBtn.className = "fa-solid fa-play";
      hud.style.opacity = "1";
      if (this.playbackInterval) clearInterval(this.playbackInterval);
    }
  }

  seekVideoPlayback(secs) {
    if (!this.activeLecture) return;
    this.playbackTime += secs;
    if (this.playbackTime < 0) this.playbackTime = 0;
    if (this.playbackTime > this.playbackDuration) this.playbackTime = this.playbackDuration;
    this.updatePlaybackUI();
  }

  onProgressChange(percent) {
    if (!this.activeLecture) return;
    this.playbackTime = Math.round((percent / 100) * this.playbackDuration);
    this.updatePlaybackUI();
  }

  updatePlaybackUI() {
    document.getElementById("player-current-time").innerText = this.formatPlaybackTime(this.playbackTime);
    const progress = (this.playbackTime / this.playbackDuration) * 100;
    document.getElementById("player-progress").value = progress;
  }

  formatPlaybackTime(totalSeconds) {
    const hrs = Math.floor(totalSeconds / 3600).toString().padStart(2, '0');
    const mins = Math.floor((totalSeconds % 3600) / 60).toString().padStart(2, '0');
    const secs = (totalSeconds % 60).toString().padStart(2, '0');
    return `${hrs}:${mins}:${secs}`;
  }

  // Study notes logic
  renderLectureNotes() {
    if (!this.activeLecture || !this.currentUser) return;
    const noteKey = `apex_notes_${this.currentUser.email}_${this.activeLecture.id}`;
    const notes = JSON.parse(localStorage.getItem(noteKey) || "[]");
    const list = document.getElementById("lecture-notes-list");
    if (!list) return;

    list.innerHTML = notes.length ? notes.map(n => {
      const timeStr = this.formatPlaybackTime(n.timestamp);
      return `<div class="stamped-note-item">
        <div style="flex: 1; min-width: 0; padding-right: 12px;">
          <p style="font-size:0.83rem; font-weight:600; line-height:1.4;">${n.text}</p>
        </div>
        <div style="display:flex; align-items:center; gap:8px;">
          <button class="note-timestamp-btn" onclick="app.jumpToVideoTime(${n.timestamp})"><i class="fa-regular fa-clock"></i> ${timeStr}</button>
          <button class="note-delete-btn" onclick="app.deleteLectureNote('${n.id}')"><i class="fa-regular fa-trash-can"></i></button>
        </div>
      </div>`;
    }).join('') : `<p style="color: var(--text-muted); font-size: 0.82rem; text-align: center; padding: 12px 0;">No notes saved for this lecture yet.</p>`;
  }

  handleAddLectureNote(e) {
    e.preventDefault();
    if (!this.activeLecture || !this.currentUser) return;
    const input = document.getElementById("lecture-note-input");
    const noteText = input.value.trim();
    if (!noteText) return;

    const noteKey = `apex_notes_${this.currentUser.email}_${this.activeLecture.id}`;
    const notes = JSON.parse(localStorage.getItem(noteKey) || "[]");
    notes.unshift({
      id: "note-" + Date.now(),
      text: noteText,
      timestamp: this.playbackTime
    });
    localStorage.setItem(noteKey, JSON.stringify(notes));
    input.value = "";
    this.showToast(`Saved note at ${this.formatPlaybackTime(this.playbackTime)}`, "success");
    this.renderLectureNotes();
  }

  jumpToVideoTime(secs) {
    this.playbackTime = secs;
    this.updatePlaybackUI();
    this.showToast(`Jumped to time ${this.formatPlaybackTime(secs)}`, "info");
  }

  deleteLectureNote(noteId) {
    if (!this.activeLecture || !this.currentUser) return;
    const noteKey = `apex_notes_${this.currentUser.email}_${this.activeLecture.id}`;
    let notes = JSON.parse(localStorage.getItem(noteKey) || "[]");
    notes = notes.filter(n => n.id !== noteId);
    localStorage.setItem(noteKey, JSON.stringify(notes));
    this.showToast("Note deleted.", "error");
    this.renderLectureNotes();
  }

  // TAB: Materials
  renderMaterialsTab() { this.filterMaterials(); }

  filterMaterials() {
    const q = (document.getElementById("material-search-input")?.value || "").toLowerCase();
    const activeTab = document.querySelector(".filter-tab.active")?.innerText.toLowerCase().replace(/\s+/g,'') || "allfiles";
    const materials = db.getData("materials");
    const container = document.getElementById("materials-container");

    const filtered = materials.filter(m => {
      const matchQ = m.title.toLowerCase().includes(q) || m.course.toLowerCase().includes(q);
      let matchCat = true;
      if (activeTab === "classhandouts") matchCat = m.category === "tutes";
      if (activeTab === "pastpapers") matchCat = m.category === "pastpapers";
      if (activeTab === "modelpapers") matchCat = m.category === "modelpapers";
      return matchQ && matchCat;
    });

    if (!filtered.length) { container.innerHTML = `<div style="text-align:center; padding:48px; color:var(--text-muted);">No materials found matching your search.</div>`; return; }

    container.innerHTML = filtered.map(m => {
      const icons = { tutes:"fa-file-signature doc", pastpapers:"fa-file-pdf", modelpapers:"fa-file-circle-check" };
      const [iconName, iconClass] = (icons[m.category] || "fa-file").split(' ');
      return `<div class="material-item glass-panel">
        <div class="material-left">
          <div class="material-icon-box flex-center ${iconClass || ''}"><i class="fa-solid ${iconName}"></i></div>
          <div class="material-info">
            <h4>${m.title}</h4>
            <p><span class="badge badge-gold" style="padding:2px 8px; font-size:0.65rem;">${m.course}</span> &bull; ${m.size}</p>
          </div>
        </div>
        <div style="display: flex; gap: 10px;">
          <button class="glow-btn" style="padding:8px 14px; font-size:0.78rem; border-radius:8px;" onclick="app.viewPDF('exam.pdf', '${m.title}')">
            <i class="fa-solid fa-eye"></i> Preview PDF
          </button>
          <a href="${m.link}" target="_blank" class="outline-btn" style="padding:8px 14px; font-size:0.78rem; border-radius:8px;" onclick="app.showToast('Download started: ${m.title}', 'success'); app.playAudio('click'); return false;">
            <i class="fa-solid fa-arrow-down-to-bracket"></i> Download
          </a>
        </div>
      </div>`;
    }).join('');
  }

  filterMaterialsCategory(cat, btn) {
    document.querySelectorAll(".filter-tab").forEach(t => t.classList.remove("active"));
    btn.classList.add("active");
    this.filterMaterials();
  }

  // TAB: Payments
  renderPaymentsTab() {
    const courses = db.getData("courses");
    document.getElementById("payment-course-selector").innerHTML = courses.map(c => `<option value="${c.id}">${c.title.split('—')[0].trim()} (Rs. ${c.price})</option>`).join('');
    this.renderPaymentHistory();
  }

  handleSlipUpload(e) {
    e.preventDefault();
    const courseId = document.getElementById("payment-course-selector").value;
    const month = document.getElementById("payment-month").value;
    const amount = document.getElementById("payment-amount").value;
    const notes = document.getElementById("payment-notes").value;
    const courses = db.getData("courses");
    const course = courses.find(c => c.id === courseId);
    const slips = db.getData("slips");

    slips.push({ id:"slip-" + Date.now(), studentEmail:this.currentUser.email, studentName:this.currentUser.name, courseId, courseTitle:course?.title || "ICT Class", month, amount, notes, date:new Date().toISOString().split('T')[0], imageUrl:"https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?auto=format&fit=crop&w=400&q=80", status:"pending" });
    db.setData("slips", slips);

    e.target.reset();
    document.getElementById("slip-preview-lbl").classList.add("d-none");
    this.showToast("Payment slip submitted! Awaiting teacher verification.", "success");
    this.renderPaymentHistory();
  }

  renderPaymentHistory() {
    const slips = db.getData("slips").filter(s => s.studentEmail === this.currentUser.email);
    const pendingCount = slips.filter(s => s.status === "pending").length;

    document.getElementById("pending-count-badge").innerText = `${pendingCount} Pending`;
    const tbody = document.getElementById("payment-history-tbody");

    if (!slips.length) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:var(--text-muted); padding: 32px;">No payment records found. Upload your first slip to enroll!</td></tr>`;
      return;
    }

    tbody.innerHTML = slips.map(s => {
      const badge = { pending:`<span class="badge badge-pending">Pending</span>`, approved:`<span class="badge badge-approved">Approved</span>`, rejected:`<span class="badge badge-rejected">Rejected</span>` }[s.status] || '';
      return `<tr>
        <td>${s.date}</td>
        <td style="font-weight:600;">${s.courseTitle}</td>
        <td>${s.month}</td>
        <td style="font-family:var(--font-mono); font-weight:700; color:var(--color-primary);">Rs. ${s.amount}</td>
        <td style="color:var(--text-muted); font-size:0.85rem;">${s.notes || '—'}</td>
        <td><button onclick="app.viewSlip('${s.id}')" class="outline-btn" style="padding:6px 12px; font-size:0.75rem;"><i class="fa-regular fa-image"></i> View</button></td>
        <td>${badge}</td>
      </tr>`;
    }).join('');
  }

  viewSlip(slipId) {
    const slip = db.getData("slips").find(s => s.id === slipId);
    if (!slip) return;
    document.getElementById("slip-view-img").src = slip.imageUrl;
    document.getElementById("slip-view-details").innerHTML = `
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 16px;">
        <div><strong>Course:</strong> ${slip.courseTitle}</div>
        <div><strong>Month:</strong> ${slip.month}</div>
        <div><strong>Amount:</strong> Rs. ${slip.amount}</div>
        <div><strong>Submitted:</strong> ${slip.date}</div>
        <div style="grid-column: 1/-1;"><strong>Notes:</strong> ${slip.notes || 'N/A'}</div>
      </div>
    `;
    this.openModal("slip-view");
  }

  copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => this.showToast(`Copied: ${text}`, "success"));
  }

  // TAB: MCQ
  renderMCQTab() {
    this.resetMCQPortal();
    const quizzes = db.getData("quizzes");
    document.getElementById("quizzes-container").innerHTML = quizzes.map(q => {
      const mins = Math.floor(q.timeLimit / 60);
      return `<div class="quiz-card glass-panel">
        <div class="quiz-meta">
          <span><i class="fa-regular fa-circle-question"></i> ${q.questions.length} Questions</span>
          <span><i class="fa-regular fa-clock"></i> ${mins} Mins</span>
        </div>
        <h3>${q.title}</h3>
        <p style="font-size:0.85rem; color:var(--text-muted); margin-bottom:24px;">${q.subject}</p>
        <button class="glow-btn" style="justify-content: center;" onclick="app.startQuiz('${q.id}')"><i class="fa-solid fa-play"></i> Start Quiz</button>
      </div>`;
    }).join('');
    this.renderQuizHistory();
    this.renderLeaderboard();
    this.renderBadges();
  }

  resetMCQPortal() {
    document.getElementById("mcq-select-panel").classList.remove("d-none");
    document.getElementById("mcq-runner-panel").classList.add("d-none");
    document.getElementById("mcq-results-panel").classList.add("d-none");
    if (this.quizTimer) { clearInterval(this.quizTimer); this.quizTimer = null; }
    this.activeQuiz = null; this.currentQuestionIdx = 0; this.userAnswers = [];
  }

  startQuiz(quizId) {
    const quizzes = db.getData("quizzes");
    this.activeQuiz = quizzes.find(q => q.id === quizId);
    if (!this.activeQuiz) return;
    this.lastQuizId = quizId;
    this.currentQuestionIdx = 0;
    this.userAnswers = new Array(this.activeQuiz.questions.length).fill(null);

    document.getElementById("mcq-select-panel").classList.add("d-none");
    document.getElementById("mcq-runner-panel").classList.remove("d-none");
    document.getElementById("runner-quiz-title").innerText = this.activeQuiz.title;
    document.getElementById("runner-quiz-subtitle").innerText = this.activeQuiz.subject;

    this.quizSecondsRemaining = this.activeQuiz.timeLimit;
    this.quizStartSeconds = this.activeQuiz.timeLimit;
    this.updateTimerDisplay();
    if (this.quizTimer) clearInterval(this.quizTimer);
    this.quizTimer = setInterval(() => {
      this.quizSecondsRemaining--;
      this.updateTimerDisplay();
      if (this.quizSecondsRemaining <= 0) { clearInterval(this.quizTimer); this.showToast("Time's up! Submitting exam.", "error"); this.submitQuiz(); }
    }, 1000);

    this.renderQuestion();
  }

  updateTimerDisplay() {
    const m = Math.floor(this.quizSecondsRemaining / 60).toString().padStart(2, '0');
    const s = (this.quizSecondsRemaining % 60).toString().padStart(2, '0');
    const el = document.getElementById("runner-timer");
    if (el) {
      el.innerText = `${m}:${s}`;
      el.parentElement.style.color = this.quizSecondsRemaining <= 60 ? 'var(--color-error)' : '';
    }
  }

  renderQuestion() {
    const q = this.activeQuiz.questions[this.currentQuestionIdx];
    const total = this.activeQuiz.questions.length;
    const idx = this.currentQuestionIdx;

    document.getElementById("runner-question-num").innerText = `Question ${idx + 1} of ${total}`;
    document.getElementById("runner-question-counter").innerText = `${idx + 1} / ${total}`;
    document.getElementById("runner-question-text").innerText = q.question;
    document.getElementById("runner-progress-bar").style.width = `${((idx + 1) / total) * 100}%`;

    document.getElementById("runner-options-container").innerHTML = q.options.map((opt, i) => {
      const letter = String.fromCharCode(65 + i);
      return `<button class="option-btn ${this.userAnswers[idx] === i ? 'selected' : ''}" onclick="app.selectAnswer(${i})">
        <span class="option-letter flex-center">${letter}</span><span>${opt}</span>
      </button>`;
    }).join('');

    const prevBtn = document.getElementById("runner-prev-btn");
    const nextBtn = document.getElementById("runner-next-btn");
    const submitBtn = document.getElementById("runner-submit-btn");

    prevBtn.classList.toggle("d-none", idx === 0);
    nextBtn.classList.toggle("d-none", idx === total - 1);
    submitBtn.classList.toggle("d-none", idx !== total - 1);
  }

  selectAnswer(i) { this.userAnswers[this.currentQuestionIdx] = i; this.renderQuestion(); }
  prevQuestion() { if (this.currentQuestionIdx > 0) { this.currentQuestionIdx--; this.renderQuestion(); } }
  nextQuestion() { if (this.currentQuestionIdx < this.activeQuiz.questions.length - 1) { this.currentQuestionIdx++; this.renderQuestion(); } }

  submitQuiz() {
    clearInterval(this.quizTimer);
    const total = this.activeQuiz.questions.length;
    let correct = 0;
    this.activeQuiz.questions.forEach((q, i) => { if (this.userAnswers[i] === q.correct) correct++; });
    const accuracy = Math.round((correct / total) * 100);
    const timeUsed = this.quizStartSeconds - this.quizSecondsRemaining;
    const timeUsedMin = Math.floor(timeUsed / 60).toString().padStart(2,'0');
    const timeUsedSec = (timeUsed % 60).toString().padStart(2,'0');

    // Save score count
    const cnt = parseInt(localStorage.getItem(`apex_qcount_${this.currentUser.email}`) || "0") + 1;
    localStorage.setItem(`apex_qcount_${this.currentUser.email}`, cnt.toString());

    // Save full attempt for history
    const attemptKey = `apex_attempts_${this.currentUser.email}`;
    const attempts = JSON.parse(localStorage.getItem(attemptKey) || "[]");
    const now = new Date();
    attempts.unshift({
      id: "att-" + Date.now(),
      quizId: this.activeQuiz.id,
      quizTitle: this.activeQuiz.title,
      subject: this.activeQuiz.subject,
      correct,
      total,
      accuracy,
      timeUsed,
      answers: [...this.userAnswers],
      date: now.toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' }),
      time: now.toLocaleTimeString('en-US', { hour:'2-digit', minute:'2-digit' })
    });
    localStorage.setItem(attemptKey, JSON.stringify(attempts));

    document.getElementById("mcq-runner-panel").classList.add("d-none");
    document.getElementById("mcq-results-panel").classList.remove("d-none");
    document.getElementById("results-score-lbl").innerText = correct;
    document.getElementById("results-score-total").innerText = `/ ${total}`;
    document.getElementById("results-accuracy-lbl").innerText = accuracy + "%";
    document.getElementById("results-correct-lbl").innerText = correct;
    document.getElementById("results-wrong-lbl").innerText = total - correct;
    document.getElementById("results-time-lbl").innerText = `${timeUsedMin}:${timeUsedSec}`;

    let feedback = accuracy >= 80 ? "🏆 Excellent! Outstanding performance!" : accuracy >= 60 ? "👍 Good work! Keep revising." : accuracy >= 40 ? "📚 Fair result. Focus on theory." : "❗ Keep practising. Review the notes!";
    document.getElementById("results-feedback-lbl").innerText = feedback;

    // Claim Certificate button visibility
    const certBtn = document.getElementById("results-cert-btn");
    if (certBtn) {
      if (accuracy >= 80) {
        certBtn.classList.remove("d-none");
        this.eligibleCert = {
          studentName: this.currentUser.name,
          quizTitle: this.activeQuiz.title,
          accuracy: accuracy,
          date: now.toLocaleDateString('en-US', { month:'long', day:'numeric', year:'numeric' })
        };
      } else {
        certBtn.classList.add("d-none");
        this.eligibleCert = null;
      }
    }

    // Animate SVG ring
    const ring = document.getElementById("result-ring");
    if (ring) {
      const circumference = 408.41;
      const offset = circumference - (accuracy / 100) * circumference;
      ring.style.stroke = accuracy >= 75 ? "var(--color-primary)" : accuracy >= 45 ? "var(--color-gold)" : "var(--color-error)";
      setTimeout(() => { ring.style.strokeDashoffset = offset; }, 200);
    }

    // Review list
    document.getElementById("results-review-container").innerHTML = this.activeQuiz.questions.map((q, i) => {
      const stu = this.userAnswers[i];
      const correct_i = q.correct;
      const isRight = stu === correct_i;
      return `<div class="review-item ${isRight ? 'correct' : 'incorrect'}">
        <div class="review-question">Q${i+1}: ${q.question}</div>
        <div class="review-choices">
          ${q.options.map((opt, oi) => {
            let cls = "review-choice";
            let suffix = "";
            if (oi === correct_i) { cls += " correct-ans"; suffix = " ✓ Correct Answer"; }
            else if (oi === stu && !isRight) { cls += " selected-wrong"; suffix = " ✗ Your Answer"; }
            return `<div class="${cls}">${String.fromCharCode(65+oi)}. ${opt}${suffix}</div>`;
          }).join('')}
        </div>
        <div class="review-explanation"><strong>Explanation:</strong> ${q.explanation}</div>
      </div>`;
    }).join('');
  }

  retakeQuiz() {
    if (this.lastQuizId) this.startQuiz(this.lastQuizId);
  }

  renderQuizHistory() {
    if (!this.currentUser) return;
    const attemptKey = `apex_attempts_${this.currentUser.email}`;
    const attempts = JSON.parse(localStorage.getItem(attemptKey) || "[]");
    const badge = document.getElementById("quiz-attempt-count-badge");
    if (badge) badge.innerText = `${attempts.length} Attempt${attempts.length !== 1 ? 's' : ''}`;
    const tbody = document.getElementById("quiz-history-tbody");
    if (!tbody) return;
    tbody.innerHTML = attempts.length ? attempts.map(a => {
      const timeMin = Math.floor(a.timeUsed / 60).toString().padStart(2,'0');
      const timeSec = (a.timeUsed % 60).toString().padStart(2,'0');
      const color = a.accuracy >= 75 ? 'var(--color-success)' : a.accuracy >= 45 ? 'var(--color-gold)' : 'var(--color-error)';
      return `<tr>
        <td style="font-size:0.82rem; color:var(--text-muted);">${a.date} ${a.time}</td>
        <td style="font-weight:600; font-size:0.88rem;">${a.quizTitle}</td>
        <td style="font-family:var(--font-mono); font-weight:700; color:${color};">${a.correct}/${a.total}</td>
        <td><span style="font-weight:700; color:${color};">${a.accuracy}%</span></td>
        <td style="font-family:var(--font-mono); font-size:0.85rem;">${timeMin}:${timeSec}</td>
        <td><button class="outline-btn" style="padding:5px 10px; font-size:0.75rem;" onclick="app.viewPastAttempt('${a.id}')"><i class="fa-solid fa-eye"></i> Review</button></td>
      </tr>`;
    }).join('') : `<tr><td colspan="6" style="text-align:center; color:var(--text-muted); padding:24px;">No exam attempts yet. Start a quiz above!</td></tr>`;
  }

  viewPastAttempt(attemptId) {
    const attemptKey = `apex_attempts_${this.currentUser.email}`;
    const attempts = JSON.parse(localStorage.getItem(attemptKey) || "[]");
    const a = attempts.find(att => att.id === attemptId);
    if (!a) return;
    const quiz = db.getData("quizzes").find(q => q.id === a.quizId);
    if (!quiz) return;
    this.activeQuiz = quiz;
    this.userAnswers = a.answers;
    document.getElementById("mcq-select-panel").classList.add("d-none");
    document.getElementById("mcq-results-panel").classList.remove("d-none");
    document.getElementById("results-score-lbl").innerText = a.correct;
    document.getElementById("results-score-total").innerText = `/ ${a.total}`;
    document.getElementById("results-accuracy-lbl").innerText = a.accuracy + "%";
    document.getElementById("results-correct-lbl").innerText = a.correct;
    document.getElementById("results-wrong-lbl").innerText = a.total - a.correct;
    const tMin = Math.floor(a.timeUsed/60).toString().padStart(2,'0');
    const tSec = (a.timeUsed%60).toString().padStart(2,'0');
    document.getElementById("results-time-lbl").innerText = `${tMin}:${tSec}`;
    document.getElementById("results-feedback-lbl").innerText = `📋 Reviewing attempt from ${a.date} at ${a.time}`;

    // Claim Certificate button visibility for past high score
    const certBtn = document.getElementById("results-cert-btn");
    if (certBtn) {
      if (a.accuracy >= 80) {
        certBtn.classList.remove("d-none");
        this.eligibleCert = {
          studentName: this.currentUser.name,
          quizTitle: quiz.title,
          accuracy: a.accuracy,
          date: a.date
        };
      } else {
        certBtn.classList.add("d-none");
        this.eligibleCert = null;
      }
    }

    const ring = document.getElementById("result-ring");
    if (ring) {
      const circumference = 408.41;
      ring.style.stroke = a.accuracy >= 75 ? "var(--color-primary)" : a.accuracy >= 45 ? "var(--color-gold)" : "var(--color-error)";
      setTimeout(() => { ring.style.strokeDashoffset = circumference - (a.accuracy / 100) * circumference; }, 200);
    }
    document.getElementById("results-review-container").innerHTML = quiz.questions.map((q, i) => {
      const stu = a.answers[i]; const isRight = stu === q.correct;
      return `<div class="review-item ${isRight ? 'correct' : 'incorrect'}">
        <div class="review-question">Q${i+1}: ${q.question}</div>
        <div class="review-choices">${q.options.map((opt, oi) => {
          let cls = "review-choice"; let suffix = "";
          if (oi === q.correct) { cls += " correct-ans"; suffix = " ✓"; }
          else if (oi === stu && !isRight) { cls += " selected-wrong"; suffix = " ✗"; }
          return `<div class="${cls}">${String.fromCharCode(65+oi)}. ${opt}${suffix}</div>`;
        }).join('')}</div>
        <div class="review-explanation"><strong>Explanation:</strong> ${q.explanation}</div>
      </div>`;
    }).join('');
  }

  // TAB: Profile
  renderProfileTab() {
    const courses = db.getData("courses");
    document.getElementById("profile-big-avatar").innerText = this.currentUser.name.charAt(0).toUpperCase();
    document.getElementById("profile-name").innerText = this.currentUser.name;
    document.getElementById("profile-email").innerText = this.currentUser.email;
    document.getElementById("profile-info-name").innerText = this.currentUser.name;
    document.getElementById("profile-info-email").innerText = this.currentUser.email;
    document.getElementById("profile-info-phone").innerText = this.currentUser.phone || "Not provided";
    document.getElementById("profile-info-joined").innerText = this.currentUser.joinedDate || "2026";
    document.getElementById("profile-info-courses").innerText = `${this.currentUser.paidCourses.length} Course(s)`;
    document.getElementById("profile-info-quizzes").innerText = `${localStorage.getItem(`apex_qcount_${this.currentUser.email}`) || 0} Exam(s)`;

    const activeCourses = courses.filter(c => this.currentUser.paidCourses.includes(c.id));
    document.getElementById("profile-enrolled-list").innerHTML = activeCourses.length
      ? activeCourses.map(c => `
          <div style="display: flex; align-items: center; gap: 12px; padding: 12px 16px; background: rgba(79,70,229,0.05); border: 1px solid var(--border-glass); border-radius: var(--radius-sm);">
            <i class="fa-solid fa-graduation-cap" style="color: var(--color-primary);"></i>
            <div>
              <p style="font-weight: 600; font-size: 0.9rem;">${c.title}</p>
              <p style="font-size: 0.78rem; color: var(--text-muted);">${c.schedule}</p>
            </div>
            <span class="badge badge-approved" style="margin-left: auto;">Active</span>
          </div>
        `).join('')
      : `<p style="color: var(--text-muted); font-size: 0.9rem;">No enrolled courses yet. Upload a payment slip to get started!</p>`;

    // Profile badges
    const badges = [];
    if (this.currentUser.paidCourses.length > 0) badges.push(`<span class="badge badge-approved">Enrolled Student</span>`);
    const quizCount = parseInt(localStorage.getItem(`apex_qcount_${this.currentUser.email}`) || "0");
    if (quizCount >= 1) badges.push(`<span class="badge badge-gold">Quiz Taker</span>`);
    document.getElementById("profile-badges").innerHTML = badges.join('') || `<span class="badge badge-pending">New Student</span>`;
    this.toggleProfileEdit(false);
  }

  toggleProfileEdit(editing) {
    document.getElementById("profile-view-mode").classList.toggle("d-none", editing);
    document.getElementById("profile-edit-mode").classList.toggle("d-none", !editing);
    const editBtn = document.getElementById("profile-edit-btn");
    if (editBtn) editBtn.classList.toggle("d-none", editing);
    if (editing) {
      document.getElementById("edit-profile-name").value = this.currentUser.name;
      document.getElementById("edit-profile-phone").value = this.currentUser.phone || "";
      document.getElementById("edit-profile-new-pw").value = "";
      document.getElementById("edit-profile-confirm-pw").value = "";
    }
  }

  handleProfileUpdate(e) {
    e.preventDefault();
    const newName = document.getElementById("edit-profile-name").value.trim();
    const newPhone = document.getElementById("edit-profile-phone").value.trim();
    const newPw = document.getElementById("edit-profile-new-pw").value;
    const confirmPw = document.getElementById("edit-profile-confirm-pw").value;
    if (!newName) { this.showToast("Name cannot be empty.", "error"); return; }
    if (newPw && newPw !== confirmPw) { this.showToast("Passwords do not match!", "error"); return; }
    if (newPw && newPw.length < 4) { this.showToast("Password must be at least 4 characters.", "error"); return; }
    const users = db.getData("users");
    const userIdx = users.findIndex(u => u.email === this.currentUser.email);
    if (userIdx === -1) { this.showToast("Account not found.", "error"); return; }
    users[userIdx].name = newName;
    users[userIdx].phone = newPhone;
    if (newPw) users[userIdx].password = newPw;
    db.setData("users", users);
    this.currentUser.name = newName;
    this.currentUser.phone = newPhone;
    if (newPw) this.currentUser.password = newPw;
    document.getElementById("user-name-lbl").innerText = newName.split(' ')[0];
    document.getElementById("user-avatar-lbl").innerText = newName.charAt(0).toUpperCase();
    document.getElementById("dash-student-name").innerText = newName.split(' ')[0];
    this.showToast("Profile updated successfully!", "success");
    this.renderProfileTab();
  }

  // ==========================================================================
  // ADMIN CONSOLE
  // ==========================================================================
  renderAdminPanel() {
    const firstLink = document.querySelector('#view-admin .sidebar-link');
    this.switchAdminTab("overview", firstLink);
  }

  switchAdminTab(tab, element) {
    document.querySelectorAll("#view-admin .sidebar-link").forEach(l => l.classList.remove("active"));
    if (element) element.classList.add("active");
    document.querySelectorAll(".admin-tab-panel").forEach(p => p.classList.add("d-none"));
    document.getElementById("admin-tab-" + tab)?.classList.remove("d-none");

    this.updateAdminPendingBadge();

    const tabFns = { overview: () => this.renderAdminOverview(), slips: () => this.renderAdminSlips(), students: () => this.renderStudentTable(), courses: () => this.renderAdminCourseManager(), zoom: () => this.renderAdminZoom(), "upload-resource": () => this.renderAdminUploadSelectors(), notices: () => this.renderAdminNotices() };
    if (tabFns[tab]) tabFns[tab]();
  }

  updateAdminPendingBadge() {
    const pending = db.getData("slips").filter(s => s.status === "pending").length;
    const badge = document.getElementById("admin-pending-badge");
    if (badge) badge.innerText = pending;
  }

  renderAdminOverview() {
    const users = db.getData("users");
    const slips = db.getData("slips");
    const materials = db.getData("materials");
    const pending = slips.filter(s => s.status === "pending").length;
    const approved = slips.filter(s => s.status === "approved").length;

    document.getElementById("admin-stat-total-students").innerText = users.length;
    document.getElementById("admin-stat-pending-slips").innerText = pending;
    document.getElementById("admin-stat-approved-slips").innerText = approved;
    document.getElementById("admin-stat-total-materials").innerText = materials.length;

    // Recent slips (last 5)
    const recent = [...slips].sort((a,b) => b.date.localeCompare(a.date)).slice(0, 5);
    const tbody = document.getElementById("admin-recent-slips-tbody");
    tbody.innerHTML = recent.length
      ? recent.map(s => {
          const badge = { pending:`<span class="badge badge-pending">Pending</span>`, approved:`<span class="badge badge-approved">Approved</span>`, rejected:`<span class="badge badge-rejected">Rejected</span>` }[s.status];
          const action = s.status === "pending"
            ? `<div style="display:flex; gap:6px;">
                <button class="admin-btn admin-btn-approve" onclick="app.approveSlip('${s.id}')"><i class="fa-solid fa-check"></i></button>
                <button class="admin-btn admin-btn-reject" onclick="app.rejectSlip('${s.id}')"><i class="fa-solid fa-xmark"></i></button>
              </div>` : '—';
          return `<tr>
            <td><div class="student-row-info"><div class="student-row-avatar">${s.studentName.charAt(0)}</div><div><p style="font-weight:600; font-size:0.9rem;">${s.studentName}</p><p style="font-size:0.75rem; color:var(--text-muted);">${s.studentEmail}</p></div></div></td>
            <td style="font-size:0.85rem;">${s.courseTitle}</td>
            <td>${s.month}</td>
            <td style="font-family:var(--font-mono); font-weight:700; color:var(--color-primary);">Rs. ${s.amount}</td>
            <td>${badge}</td>
            <td>${action}</td>
          </tr>`;
        }).join('')
      : `<tr><td colspan="6" style="text-align:center; color:var(--text-muted); padding:32px;">No payment activity yet.</td></tr>`;
  }

  renderAdminSlips() {
    const allSlips = db.getData("slips");
    const filter = this.adminSlipFilter || "all";
    const slips = filter === "all" ? allSlips : allSlips.filter(s => s.status === filter);
    const tbody = document.getElementById("admin-slips-tbody");

    if (!slips.length) {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; color:var(--text-muted); padding:32px;">No slips found for this filter.</td></tr>`;
      return;
    }

    tbody.innerHTML = slips.map(s => {
      const badge = { pending:`<span class="badge badge-pending">Pending</span>`, approved:`<span class="badge badge-approved">Approved</span>`, rejected:`<span class="badge badge-rejected">Rejected</span>` }[s.status];
      const actionBtns = s.status === "pending"
        ? `<div class="admin-action-btns">
            <button class="admin-btn admin-btn-approve" onclick="app.approveSlip('${s.id}')"><i class="fa-solid fa-check"></i> Approve</button>
            <button class="admin-btn admin-btn-reject" onclick="app.rejectSlip('${s.id}')"><i class="fa-solid fa-xmark"></i> Reject</button>
           </div>`
        : `<span style="color:var(--text-muted); font-size:0.8rem;">${s.status === 'approved' ? 'Already Approved' : 'Rejected'}</span>`;

      return `<tr>
        <td><div class="student-row-info"><div class="student-row-avatar">${s.studentName.charAt(0)}</div><div><p style="font-weight:600; font-size:0.9rem;">${s.studentName}</p><p style="font-size:0.75rem; color:var(--text-muted);">${s.studentEmail}</p></div></div></td>
        <td style="font-size:0.85rem; max-width: 160px;">${s.courseTitle}</td>
        <td>${s.month}</td>
        <td style="font-family:var(--font-mono); font-weight:700; color:var(--color-primary);">Rs. ${s.amount}</td>
        <td style="font-size:0.82rem; color:var(--text-muted);">${s.notes || '—'}</td>
        <td><button onclick="app.viewSlip('${s.id}')" class="outline-btn" style="padding:6px 10px; font-size:0.72rem;"><i class="fa-regular fa-eye"></i> View</button></td>
        <td style="font-size:0.82rem;">${s.date}</td>
        <td>${s.status === "pending" ? actionBtns : badge}</td>
      </tr>`;
    }).join('');
  }

  filterAdminSlips(filter, btn) {
    this.adminSlipFilter = filter;
    document.querySelectorAll(".slip-filter-row .filter-tab").forEach(t => t.classList.remove("active"));
    btn.classList.add("active");
    this.renderAdminSlips();
  }

  approveSlip(slipId) {
    const slips = db.getData("slips");
    const slip = slips.find(s => s.id === slipId);
    if (!slip) return;
    slip.status = "approved";
    db.setData("slips", slips);

    const users = db.getData("users");
    const user = users.find(u => u.email === slip.studentEmail);
    if (user && !user.paidCourses.includes(slip.courseId)) {
      user.paidCourses.push(slip.courseId);
      db.setData("users", users);
      if (this.currentUser && this.currentUser.email === slip.studentEmail) this.currentUser.paidCourses.push(slip.courseId);
    }

    this.showToast(`✓ Approved slip for ${slip.studentName}. Course unlocked!`, "success");
    this.updateAdminPendingBadge();
    this.renderAdminSlips();
    this.renderAdminOverview();
  }

  rejectSlip(slipId) {
    const slips = db.getData("slips");
    const slip = slips.find(s => s.id === slipId);
    if (!slip) return;
    slip.status = "rejected";
    db.setData("slips", slips);
    this.showToast(`Receipt from ${slip.studentName} has been rejected.`, "error");
    this.updateAdminPendingBadge();
    this.renderAdminSlips();
    this.renderAdminOverview();
  }

  // Admin: Student Directory
  renderStudentTable() {
    const q = (document.getElementById("admin-student-search")?.value || "").toLowerCase();
    const users = db.getData("users");
    const slips = db.getData("slips");
    const courses = db.getData("courses");
    const filtered = users.filter(u => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
    document.getElementById("student-count-label").innerText = `${filtered.length} student(s) found`;
    const tbody = document.getElementById("admin-students-tbody");
    tbody.innerHTML = filtered.length ? filtered.map(u => {
      const userSlips = slips.filter(s => s.studentEmail === u.email);
      const approvedCourses = courses.filter(c => u.paidCourses?.includes(c.id));
      const hasActive = approvedCourses.length > 0;
      return `<tr>
        <td><div class="student-row-info"><div class="student-row-avatar">${u.name.charAt(0)}</div><p style="font-weight:600;">${u.name}</p></div></td>
        <td style="font-family:var(--font-mono); font-size:0.85rem;">${u.email}</td>
        <td style="font-family:var(--font-mono); font-size:0.85rem;">${u.phone || '—'}</td>
        <td>${approvedCourses.length > 0
          ? approvedCourses.map(c => `<span class="badge badge-approved" style="margin:2px; font-size:0.65rem;">${c.title.split('—')[0].trim()}</span>`).join('')
          : `<span style="color:var(--text-muted); font-size:0.85rem;">None enrolled</span>`
        }</td>
        <td><span style="font-weight:700;">${userSlips.length}</span> <span style="color:var(--text-muted); font-size:0.8rem;">(${userSlips.filter(s=>s.status==='pending').length} pending)</span></td>
        <td><span class="status-dot ${hasActive ? 'dot-active' : 'dot-inactive'}"></span>${hasActive ? 'Active' : 'Pending'}</td>
        <td><button class="admin-btn admin-btn-approve" onclick="app.openManageAccess('${u.email}')"><i class="fa-solid fa-user-gear"></i> Manage</button></td>
      </tr>`;
    }).join('') : `<tr><td colspan="7" style="text-align:center; color:var(--text-muted); padding:32px;">No students found.</td></tr>`;
  }

  // Admin: Course Manager
  renderAdminCourseManager() {
    const courses = db.getData("courses");
    const container = document.getElementById("admin-course-list");
    if (!container) return;
    container.innerHTML = courses.map(c => `
      <div style="padding: 16px; background: rgba(0,0,0,0.1); border: 1px solid var(--border-glass); border-radius: var(--radius-sm); display: flex; justify-content: space-between; align-items: flex-start; gap: 12px;">
        <div style="flex: 1; min-width: 0;">
          <p style="font-weight: 700; font-size: 0.92rem; margin-bottom: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${c.title}</p>
          <p style="font-size: 0.78rem; color: var(--text-muted); margin-bottom: 6px;">${c.schedule}</p>
          <div style="display: flex; gap: 6px; flex-wrap: wrap;">
            <span class="badge badge-gold" style="font-size:0.65rem;">Rs. ${c.price.toLocaleString()}/mo</span>
            ${(c.tags||[]).map(t => `<span class="badge badge-pending" style="font-size:0.65rem;">${t}</span>`).join('')}
          </div>
        </div>
        <div style="display: flex; gap: 6px; flex-shrink: 0;">
          <button class="admin-btn admin-btn-approve" onclick="app.editCourse('${c.id}')"><i class="fa-solid fa-pen"></i></button>
          <button class="admin-btn admin-btn-reject" onclick="app.deleteCourse('${c.id}')"><i class="fa-solid fa-trash"></i></button>
        </div>
      </div>
    `).join('');
  }

  handleAdminCourseForm(e) {
    e.preventDefault();
    const editId = document.getElementById("edit-course-id").value;
    const title = document.getElementById("course-form-title").value.trim();
    const desc = document.getElementById("course-form-desc").value.trim();
    const fee = parseInt(document.getElementById("course-form-fee").value) || 0;
    const schedule = document.getElementById("course-form-schedule").value.trim();
    const tagsRaw = document.getElementById("course-form-tags").value.trim();
    const tags = tagsRaw ? tagsRaw.split(',').map(t => t.trim()).filter(Boolean) : [];
    const courses = db.getData("courses");
    if (editId) {
      const idx = courses.findIndex(c => c.id === editId);
      if (idx !== -1) { courses[idx] = { ...courses[idx], title, description: desc, price: fee, schedule, tags }; }
      db.setData("courses", courses);
      this.showToast("Course updated successfully!", "success");
    } else {
      courses.push({ id: "course-" + Date.now(), title, description: desc, schedule, zoomLink:"", zoomActive: false, price: fee, image: "https://images.unsplash.com/photo-1580927752452-89d86da3fa0a?auto=format&fit=crop&w=600&q=80", tags });
      db.setData("courses", courses);
      this.showToast("New course added to the platform!", "success");
    }
    e.target.reset();
    document.getElementById("edit-course-id").value = "";
    document.getElementById("course-form-cancel-btn").style.display = "none";
    document.getElementById("course-form-heading").innerHTML = '<i class="fa-solid fa-circle-plus" style="color: var(--color-primary);"></i> Add New Course';
    this.renderAdminCourseManager();
    this.renderLandingCourses();
  }

  editCourse(courseId) {
    const course = db.getData("courses").find(c => c.id === courseId);
    if (!course) return;
    document.getElementById("edit-course-id").value = courseId;
    document.getElementById("course-form-title").value = course.title;
    document.getElementById("course-form-desc").value = course.description;
    document.getElementById("course-form-fee").value = course.price;
    document.getElementById("course-form-schedule").value = course.schedule;
    document.getElementById("course-form-tags").value = (course.tags || []).join(', ');
    document.getElementById("course-form-cancel-btn").style.display = "flex";
    document.getElementById("course-form-heading").innerHTML = '<i class="fa-solid fa-pen" style="color: var(--color-gold);"></i> Edit Course';
    document.getElementById("course-form-title").scrollIntoView({ behavior: 'smooth' });
    this.showToast("Editing course — modify fields and save.", "info");
  }

  deleteCourse(courseId) {
    if (!confirm("Delete this course? Students enrolled in it will lose access.")) return;
    const courses = db.getData("courses").filter(c => c.id !== courseId);
    db.setData("courses", courses);
    const users = db.getData("users");
    users.forEach(u => { u.paidCourses = (u.paidCourses || []).filter(id => id !== courseId); });
    db.setData("users", users);
    this.showToast("Course deleted.", "error");
    this.renderAdminCourseManager();
    this.renderLandingCourses();
  }

  cancelEditCourse() {
    document.getElementById("admin-course-form").reset();
    document.getElementById("edit-course-id").value = "";
    document.getElementById("course-form-cancel-btn").style.display = "none";
    document.getElementById("course-form-heading").innerHTML = '<i class="fa-solid fa-circle-plus" style="color: var(--color-primary);"></i> Add New Course';
  }

  openManageAccess(studentEmail) {
    const student = db.getData("users").find(u => u.email === studentEmail);
    if (!student) return;
    this._manageAccessEmail = studentEmail;
    document.getElementById("manage-access-student-name").innerText = `${student.name} (${student.email})`;
    const courses = db.getData("courses");
    document.getElementById("manage-access-courses-list").innerHTML = courses.map(c => {
      const enrolled = (student.paidCourses || []).includes(c.id);
      return `<label style="display:flex; align-items:center; gap:12px; padding:12px 16px; border:1px solid var(--border-glass); border-radius:var(--radius-sm); cursor:pointer; background:${enrolled ? 'rgba(16,185,129,0.06)' : 'rgba(79,70,229,0.03)'}; transition:var(--transition-fast);">
        <input type="checkbox" id="access-course-${c.id}" ${enrolled ? 'checked' : ''} style="width:18px; height:18px; accent-color:var(--color-primary);">
        <div><p style="font-weight:700; font-size:0.9rem;">${c.title}</p><p style="font-size:0.75rem; color:var(--text-muted);">Rs. ${c.price.toLocaleString()}/month &bull; ${c.schedule}</p></div>
      </label>`;
    }).join('');
    this.openModal("manage-access");
  }

  saveManualAccess() {
    const email = this._manageAccessEmail;
    if (!email) return;
    const courses = db.getData("courses");
    const users = db.getData("users");
    const userIdx = users.findIndex(u => u.email === email);
    if (userIdx === -1) return;
    users[userIdx].paidCourses = courses.filter(c => document.getElementById(`access-course-${c.id}`)?.checked).map(c => c.id);
    db.setData("users", users);
    this.closeModal("manage-access");
    this.showToast(`Access updated for ${users[userIdx].name}!`, "success");
    this.renderStudentTable();
  }

  // Admin: Zoom Management
  renderAdminZoom() {
    const courses = db.getData("courses");
    const container = document.getElementById("admin-zoom-cards-container");
    container.innerHTML = courses.map(c => `
      <div class="zoom-link-card glass-panel">
        <div class="zoom-live-indicator">
          <div class="zoom-pulsing-dot" style="background: ${c.zoomActive ? 'var(--color-error)' : 'var(--text-muted)'};"></div>
          <div>
            <p style="font-weight: 700; font-size: 0.9rem;">${c.title.split('—')[0].trim()}</p>
            <p style="font-size: 0.78rem; color: var(--text-muted);">Status: <strong style="color: ${c.zoomActive ? 'var(--color-error)' : 'var(--text-muted)'};">${c.zoomActive ? 'LIVE NOW' : 'Offline'}</strong></p>
          </div>
        </div>
        <div class="form-group">
          <label>Zoom Meeting Link</label>
          <input type="url" class="form-input" id="zoom-link-${c.id}" value="${c.zoomLink || ''}" placeholder="https://zoom.us/j/...">
        </div>
        <div style="display: flex; gap: 12px; margin-top: 16px;">
          <button class="glow-btn ${c.zoomActive ? '' : 'glow-btn-purple'}" style="flex: 1; justify-content: center;" onclick="app.toggleZoomActive('${c.id}', ${!c.zoomActive})">
            <i class="fa-solid fa-${c.zoomActive ? 'circle-stop' : 'circle-play'}"></i> ${c.zoomActive ? 'Stop Session' : 'Go Live'}
          </button>
          <button class="outline-btn" style="flex: 1; justify-content: center;" onclick="app.saveZoomLink('${c.id}')">
            <i class="fa-solid fa-floppy-disk"></i> Save Link
          </button>
        </div>
      </div>
    `).join('');
  }

  saveZoomLink(courseId) {
    const link = document.getElementById(`zoom-link-${courseId}`)?.value;
    if (!link) return;
    const courses = db.getData("courses");
    const course = courses.find(c => c.id === courseId);
    if (course) { course.zoomLink = link; db.setData("courses", courses); this.showToast("Zoom link updated successfully!", "success"); }
  }

  toggleZoomActive(courseId, active) {
    const courses = db.getData("courses");
    const course = courses.find(c => c.id === courseId);
    if (course) {
      // Only one course can be live at a time
      courses.forEach(c => c.zoomActive = false);
      if (active) course.zoomActive = true;
      db.setData("courses", courses);
      this.showToast(active ? `🎥 ${course.title.split('—')[0].trim()} is now LIVE!` : "Session ended.", active ? "success" : "error");
      this.renderAdminZoom();
    }
  }

  // Admin: Upload selectors
  renderAdminUploadSelectors() {
    const courses = db.getData("courses");
    const opts = courses.map(c => `<option value="${c.id}">${c.title}</option>`).join('');
    document.getElementById("admin-video-course").innerHTML = opts;
    document.getElementById("admin-pdf-course").innerHTML = opts;
    this.renderAdminMaterialsTable();
  }

  handleAdminAddVideo(e) {
    e.preventDefault();
    const courseId = document.getElementById("admin-video-course").value;
    const title = document.getElementById("admin-video-title").value.trim();
    const url = document.getElementById("admin-video-url").value;
    const duration = document.getElementById("admin-video-duration").value.trim();
    const handout = document.getElementById("admin-video-handout").value.trim();
    const desc = document.getElementById("admin-video-desc").value.trim();

    const recs = db.getData("recordings");
    recs.push({ id:"rec-"+Date.now(), courseId, title, duration, url, description:desc || "Recorded class session.", handout: handout || null });
    db.setData("recordings", recs);
    e.target.reset();
    this.showToast("Lecture published to student portal!", "success");
  }

  handleAdminAddPDF(e) {
    e.preventDefault();
    const courseId = document.getElementById("admin-pdf-course").value;
    const title = document.getElementById("admin-pdf-title").value.trim();
    const type = document.getElementById("admin-pdf-type").value;
    const size = document.getElementById("admin-pdf-size").value.trim();
    const link = document.getElementById("admin-pdf-link").value;
    const courses = db.getData("courses");
    const course = courses.find(c => c.id === courseId);

    const mats = db.getData("materials");
    mats.push({ id:"mat-"+Date.now(), title, category:type, size, course:course?.title.split('—')[0].trim() || "ICT", courseId, link });
    db.setData("materials", mats);
    e.target.reset();
    this.showToast("Study material published successfully!", "success");
    this.renderAdminMaterialsTable();
    document.getElementById("admin-stat-total-materials").innerText = mats.length;
  }

  renderAdminMaterialsTable() {
    const mats = db.getData("materials");
    const tbody = document.getElementById("admin-materials-tbody");
    if (!tbody) return;
    tbody.innerHTML = mats.map(m => `<tr>
      <td style="font-weight:600; font-size:0.9rem;">${m.title}</td>
      <td><span class="badge badge-gold" style="font-size:0.65rem;">${m.course}</span></td>
      <td><span class="badge badge-pending" style="font-size:0.65rem;">${m.category}</span></td>
      <td style="font-size:0.85rem;">${m.size}</td>
      <td><button class="admin-btn admin-btn-reject" onclick="app.deleteMaterial('${m.id}')"><i class="fa-solid fa-trash"></i></button></td>
    </tr>`).join('');
  }

  deleteMaterial(id) {
    if (!confirm("Delete this material from the student portal?")) return;
    const mats = db.getData("materials").filter(m => m.id !== id);
    db.setData("materials", mats);
    this.showToast("Material removed from portal.", "error");
    this.renderAdminMaterialsTable();
    document.getElementById("admin-stat-total-materials").innerText = mats.length;
  }

  // Admin: Notices
  handleAdminAddNotice(e) {
    e.preventDefault();
    const title = document.getElementById("admin-notice-title").value.trim();
    const body = document.getElementById("admin-notice-body").value.trim();
    const announcements = db.getData("announcements");
    announcements.unshift({ id:"ann-"+Date.now(), title, date:new Date().toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'}), body });
    db.setData("announcements", announcements);
    e.target.reset();
    this.showToast("Announcement sent to all students!", "success");
    this.renderAdminNotices();
  }

  renderAdminNotices() {
    const notices = db.getData("announcements");
    const container = document.getElementById("admin-notices-list");
    if (!container) return;
    container.innerHTML = notices.map(n => `
      <div class="announcement-item" style="position: relative;">
        <div class="announcement-meta"><span><i class="fa-solid fa-bullhorn"></i> Published</span><span>${n.date}</span></div>
        <h5>${n.title}</h5>
        <p>${n.body}</p>
        <button onclick="app.deleteNotice('${n.id}')" style="position: absolute; top: 12px; right: 12px; background: transparent; border: none; color: var(--color-error); cursor: pointer; font-size: 0.85rem;"><i class="fa-solid fa-trash"></i></button>
      </div>
    `).join('') || `<p style="color: var(--text-muted);">No notices published yet.</p>`;
  }

  deleteNotice(id) {
    const notices = db.getData("announcements").filter(a => a.id !== id);
    db.setData("announcements", notices);
    this.showToast("Notice deleted.", "error");
    this.renderAdminNotices();
  }

  // ==========================================================================
  // v2.2 10X Ultra-Premium LMS Custom Features
  // ==========================================================================

  // 1. Dynamic Theme Accent Swapper
  loadSavedTheme() {
    const savedMode = localStorage.getItem("apex_theme_mode") || "dark";
    document.documentElement.setAttribute("data-theme", savedMode);
    const modeBtn = document.getElementById("theme-mode-btn");
    if (modeBtn) {
      modeBtn.innerHTML = savedMode === "dark" ? '<i class="fa-solid fa-moon"></i>' : '<i class="fa-solid fa-sun" style="color:#f97316;"></i>';
    }
    const soundState = localStorage.getItem("apex_sound") !== "false";
    const soundBtn = document.getElementById("sound-toggle-btn");
    if (soundBtn) {
      soundBtn.innerHTML = soundState ? '<i class="fa-solid fa-volume-high"></i>' : '<i class="fa-solid fa-volume-xmark" style="color:#ef4444;"></i>';
    }
    const saved = localStorage.getItem("apex_theme_accent") || "cyber";
    this.setThemeAccent(saved);
  }

  setThemeAccent(accent) {
    localStorage.setItem("apex_theme_accent", accent);

    const presets = {
      cyber: { primary: "#4f46e5", secondary: "#7c3aed", glow: "rgba(79, 70, 229, 0.15)" },
      purple: { primary: "#7c3aed", secondary: "#a78bfa", glow: "rgba(124, 58, 237, 0.15)" },
      gold: { primary: "#f97316", secondary: "#eab308", glow: "rgba(249, 115, 22, 0.15)" },
      emerald: { primary: "#10b981", secondary: "#059669", glow: "rgba(16, 185, 129, 0.15)" }
    };

    const choice = presets[accent] || presets.cyber;

    document.documentElement.style.setProperty('--color-primary', choice.primary);
    document.documentElement.style.setProperty('--color-secondary', choice.secondary);
    document.documentElement.style.setProperty('--primary-glow', choice.glow);

    // Update active class on selectors
    document.querySelectorAll(".theme-dot").forEach(dot => {
      const isSelected = dot.getAttribute("data-accent") === accent;
      dot.classList.toggle("active", isSelected);
      dot.style.border = isSelected ? "2px solid #fff" : "1.5px solid rgba(255,255,255,0.25)";
    });

    // Sync state visual adjustments
    const ring = document.getElementById("result-ring");
    if (ring && this.eligibleCert) {
      ring.style.stroke = choice.primary;
    }
  }

  // 2. MCQ Competitive Leaderboard logic
  renderLeaderboard() {
    const tbody = document.getElementById("leaderboard-tbody");
    if (!tbody) return;

    // Calculate dynamic user average accuracy index
    let userAvg = 0;
    if (this.currentUser) {
      const attemptKey = `apex_attempts_${this.currentUser.email}`;
      const attempts = JSON.parse(localStorage.getItem(attemptKey) || "[]");
      if (attempts.length > 0) {
        const sum = attempts.reduce((acc, att) => acc + att.accuracy, 0);
        userAvg = Math.round(sum / attempts.length);
      }
    }

    const leaderboardMockData = [
      { name: "Kasun Perera", accuracy: 95, isCurrentUser: false },
      { name: "Nimali Karunaratne", accuracy: 90, isCurrentUser: false },
      { name: this.currentUser ? this.currentUser.name : "Sajith Fernando", accuracy: userAvg || 0, isCurrentUser: true },
      { name: "Chamika Perera", accuracy: 82, isCurrentUser: false },
      { name: "Dilshan Silva", accuracy: 75, isCurrentUser: false }
    ];

    // Sort by accuracy descending
    leaderboardMockData.sort((a, b) => b.accuracy - a.accuracy);

    tbody.innerHTML = leaderboardMockData.map((s, index) => {
      const rank = index + 1;
      const rankClass = rank === 1 ? 'rank-1' : rank === 2 ? 'rank-2' : rank === 3 ? 'rank-3' : '';
      const activeHighlight = s.isCurrentUser ? 'background: rgba(79,70,229,0.08); font-weight:700;' : '';

      return `<tr class="leaderboard-row" style="${activeHighlight}">
        <td><span class="leaderboard-rank ${rankClass}">${rank}</span></td>
        <td><div style="display:flex; align-items:center; gap:8px;">
          <div style="width:24px; height:24px; border-radius:50%; background:rgba(255,255,255,0.05); font-size:0.75rem; font-weight:700;" class="flex-center">${s.name.charAt(0)}</div>
          <span>${s.name} ${s.isCurrentUser ? '<span style="font-size:0.65rem; color:var(--color-primary);">(You)</span>' : ''}</span>
        </div></td>
        <td style="text-align:right; font-weight:700; color:${userAvg >= 75 && s.isCurrentUser ? 'var(--color-primary)' : ''}">${s.accuracy}%</td>
      </tr>`;
    }).join('');
  }

  // 3. Unlockable badges logic
  renderBadges() {
    const container = document.getElementById("badges-container");
    if (!container || !this.currentUser) return;

    const attemptKey = `apex_attempts_${this.currentUser.email}`;
    const attempts = JSON.parse(localStorage.getItem(attemptKey) || "[]");

    const badgeList = [
      { id: "badge-wizard", name: "Logic wizard", desc: "Get >= 80% on Logic Gates quiz", icon: "⚡", condition: attempts.some(a => a.quizId === "quiz-1" && a.accuracy >= 80) },
      { id: "badge-python", name: "Python Coder", desc: "Get >= 80% on Python quiz", icon: "🐍", condition: attempts.some(a => a.quizId === "quiz-2" && a.accuracy >= 80) },
      { id: "badge-sql", name: "SQL Architect", desc: "Get >= 80% on Database quiz", icon: "💾", condition: attempts.some(a => a.quizId === "quiz-3" && a.accuracy >= 80) },
      { id: "badge-achiever", name: "High Achiever", desc: "Average quiz score >= 75%", icon: "🏆", condition: (() => {
          if (attempts.length === 0) return false;
          const sum = attempts.reduce((acc, a) => acc + a.accuracy, 0);
          return (sum / attempts.length) >= 75;
        })()
      }
    ];

    container.innerHTML = badgeList.map(b => {
      const cls = b.condition ? 'unlocked' : 'locked';
      return `<div class="badge-card ${cls}">
        <span class="badge-icon">${b.icon}</span>
        <span class="badge-name">${b.name}</span>
        <span class="badge-desc">${b.desc}</span>
      </div>`;
    }).join('');
  }

  // 4. HTML5 Canvas Certificate Generator
  claimCertificate() {
    if (!this.eligibleCert) {
      this.showToast("Complete the exam with >= 80% accuracy first!", "error");
      this.playAudio("error");
      return;
    }

    this.playAudio("fanfare");
    const info = this.eligibleCert;
    const canvas = document.createElement("canvas");
    canvas.width = 800;
    canvas.height = 600;
    const ctx = canvas.getContext("2d");

    // Draw dark base background
    ctx.fillStyle = "#1e1b4b";
    ctx.fillRect(0, 0, 800, 600);

    // Draw linear neon outer frame gradient border
    const accentColor = localStorage.getItem("apex_theme_accent") || "cyber";
    const primaryAccent = accentColor === "purple" ? "#7c3aed" : accentColor === "gold" ? "#f97316" : accentColor === "emerald" ? "#10b981" : "#4f46e5";
    const secondaryAccent = accentColor === "purple" ? "#a78bfa" : accentColor === "gold" ? "#eab308" : accentColor === "emerald" ? "#059669" : "#7c3aed";

    const frameGrd = ctx.createLinearGradient(0, 0, 800, 600);
    frameGrd.addColorStop(0, primaryAccent);
    frameGrd.addColorStop(0.5, secondaryAccent);
    frameGrd.addColorStop(1, primaryAccent);

    ctx.strokeStyle = frameGrd;
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, 786, 586);

    // Draw clean inner margin border line
    ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 28, 744, 544);

    // Add glowing background vector overlay grids
    ctx.fillStyle = "rgba(255, 255, 255, 0.01)";
    for (let i = 40; i < 760; i += 40) {
      ctx.fillRect(i, 40, 2, 520);
    }
    for (let j = 40; j < 560; j += 40) {
      ctx.fillRect(40, j, 720, 2);
    }

    // Title branding
    ctx.font = "bold 26px sans-serif";
    ctx.fillStyle = primaryAccent;
    ctx.textAlign = "center";
    ctx.fillText("APEX ICT ACADEMY", 400, 100);

    ctx.font = "italic 16px serif";
    ctx.fillStyle = "#a5f3fc";
    ctx.fillText("Sri Lanka's Premier ICT Learning Platform", 400, 130);

    // Header title
    ctx.font = "800 38px sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("CERTIFICATE OF ACHIEVEMENT", 400, 210);

    ctx.font = "16px sans-serif";
    ctx.fillStyle = "#8b949e";
    ctx.fillText("This document certifies that candidate", 400, 265);

    // Candidate Name
    ctx.font = "bold 32px sans-serif";
    ctx.fillStyle = primaryAccent;
    ctx.fillText(info.studentName.toUpperCase(), 400, 320);

    // Achievement text body details
    ctx.font = "16px sans-serif";
    ctx.fillStyle = "#f5f6fa";
    ctx.fillText(`has successfully completed the exam for:`, 400, 370);

    ctx.font = "bold 20px sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(info.quizTitle, 400, 410);

    ctx.font = "16px sans-serif";
    ctx.fillStyle = "#a5f3fc";
    ctx.fillText(`Passed with a score of: ${info.accuracy}% Accuracy`, 400, 450);

    // Date
    ctx.font = "14px sans-serif";
    ctx.fillStyle = "#8b949e";
    ctx.fillText(`Issued Timestamp Vector: ${info.date}`, 200, 520);

    // Signature Line
    ctx.strokeStyle = "#8b949e";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(500, 505);
    ctx.lineTo(700, 505);
    ctx.stroke();

    ctx.font = "bold 13px sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("R. BANDARANAYAKE", 600, 525);
    ctx.font = "11px sans-serif";
    ctx.fillStyle = "#8b949e";
    ctx.fillText("Senior Director & Instructor", 600, 540);

    // Trigger image payload download
    const dataURL = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.download = `Certificate_${info.quizTitle.replace(/\s+/g, "_")}.png`;
    link.href = dataURL;
    link.click();
    this.showToast("🏆 Certificate PNG download initialized successfully!", "success");
  }
}

// Boot Application
let app;
window.addEventListener("DOMContentLoaded", () => { app = new App(); });
