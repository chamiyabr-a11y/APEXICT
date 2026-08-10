/* ═══════════════════════════════════════════════════════════════
   APEX ICT — SUPER ANIMATIONS ENGINE v2.0
   Opening Splash · Particles · Scroll Reveal · Page Titles
   ═══════════════════════════════════════════════════════════════ */

(function ApexAnimations() {
  'use strict';

  /* ─────────────────────────────────────────
     UTILITY
  ───────────────────────────────────────── */
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const rand = (min, max) => Math.random() * (max - min) + min;

  /* ─────────────────────────────────────────
     1. OPENING SPLASH SCREEN
  ───────────────────────────────────────── */
  function createSplash() {
    // Don't show if already seen this session
    if (sessionStorage.getItem('apex-splash-shown')) return;

    const splash = document.createElement('div');
    splash.id = 'apex-splash';

    // Matrix / Cyber Rain Canvas Background
    const canvas = document.createElement('canvas');
    canvas.className = 'splash-cyber-canvas';
    splash.appendChild(canvas);

    // Create particles
    const particles = Array.from({ length: 40 }, () => {
      const p = document.createElement('div');
      p.className = 'splash-particle';
      const size = rand(2, 6);
      p.style.cssText = `
        width:${size}px; height:${size}px;
        left:${rand(3, 97)}%;
        top:${rand(15, 95)}%;
        --dur:${rand(3, 7)}s;
        --delay:${rand(0, 3.5)}s;
        --drift:${rand(-100, 100)}px;
        background: ${['#00E5A0', '#7C6FFF', '#FFB020', '#00E5A0'][Math.floor(Math.random()*4)]};
        box-shadow: 0 0 10px currentColor;
        opacity: 0;
      `;
      return p;
    });

    splash.insertAdjacentHTML('beforeend', `
      <div class="splash-logo-wrap">
        <div class="splash-shockwave"></div>
        <div class="splash-orbit-ring"></div>
        <div class="splash-icon">&gt;_</div>
        <div style="text-align:center">
          <div class="splash-title">
            <span class="accent">APEX</span> ICT
          </div>
          <div class="splash-subtitle">Premier ICT Education · Sri Lanka</div>
        </div>
        <div class="splash-progress-track">
          <div class="splash-progress-fill"></div>
        </div>
        <div class="splash-status-text" id="splash-status-msg">&gt; INITIALIZING CORE ENGINE...</div>
      </div>
    `);

    particles.forEach(p => splash.appendChild(p));
    document.body.prepend(splash);

    // Play cyber boot chime after logo pops in
    setTimeout(() => {
      if (window.audioEngine) window.audioEngine.play('levelup');
    }, 600);

    // Dynamic Status Messages
    const statusMsg = splash.querySelector('#splash-status-msg');
    const msgs = [
      '> INITIALIZING APEX ENGINE v3.0...',
      '> LOADING ICT MODULES [O/L & A/L]...',
      '> MOUNTING INTERACTIVE CODE SANDBOX...',
      '> COMPILING FUTURE IN ICT...'
    ];
    let msgIdx = 0;
    const msgInterval = setInterval(() => {
      msgIdx = (msgIdx + 1) % msgs.length;
      if (statusMsg) statusMsg.textContent = msgs[msgIdx];
    }, 700);

    // Cyber Rain Canvas Animation
    const ctx = canvas.getContext('2d');
    let cW, cH, columns, drops;
    const chars = '01<>/_APEX_ICT_PYTHON_SQL_LOGIC_GATES_';

    function resizeCanvas() {
      cW = canvas.width = window.innerWidth;
      cH = canvas.height = window.innerHeight;
      columns = Math.floor(cW / 20);
      drops = Array(columns).fill(1);
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    let matrixAnimId;
    function drawMatrix() {
      ctx.fillStyle = 'rgba(10, 14, 20, 0.12)';
      ctx.fillRect(0, 0, cW, cH);
      ctx.fillStyle = '#00E5A0';
      ctx.font = '12px "JetBrains Mono", monospace';

      for (let i = 0; i < drops.length; i++) {
        const char = chars[Math.floor(Math.random() * chars.length)];
        const x = i * 20;
        const y = drops[i] * 20;
        ctx.fillStyle = Math.random() > 0.8 ? '#7C6FFF' : '#00E5A0';
        ctx.fillText(char, x, y);

        if (y > cH && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i]++;
      }
      matrixAnimId = requestAnimationFrame(drawMatrix);
    }
    drawMatrix();

    // Exit after 3.5s
    setTimeout(() => {
      clearInterval(msgInterval);
      cancelAnimationFrame(matrixAnimId);
      splash.classList.add('splash-exit');
      setTimeout(() => {
        splash.classList.add('splash-gone');
        sessionStorage.setItem('apex-splash-shown', '1');
      }, 1000);
    }, 3400);
  }

  /* ─────────────────────────────────────────
     2. FLOATING PARTICLE CANVAS
  ───────────────────────────────────────── */
  function initParticleCanvas() {
    const canvas = document.createElement('canvas');
    canvas.id = 'particle-canvas';
    document.body.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    let W, H, particles;

    function resize() {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
    }

    class Particle {
      constructor() { this.reset(true); }
      reset(init = false) {
        this.x = rand(0, W);
        this.y = init ? rand(0, H) : H + 10;
        this.size = rand(0.8, 2.5);
        this.speedY = rand(0.2, 0.8);
        this.speedX = rand(-0.3, 0.3);
        this.opacity = rand(0.1, 0.45);
        this.color = Math.random() > 0.5
          ? `rgba(0,229,160,${this.opacity})`
          : `rgba(124,111,255,${this.opacity})`;
        this.life = 0;
        this.maxLife = rand(200, 600);
      }
      update() {
        this.y -= this.speedY;
        this.x += this.speedX;
        this.life++;
        if (this.y < -10 || this.life > this.maxLife) this.reset();
      }
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
      }
    }

    function init() {
      resize();
      particles = Array.from({ length: 60 }, () => new Particle());
    }

    function animate() {
      ctx.clearRect(0, 0, W, H);
      particles.forEach(p => { p.update(); p.draw(); });
      requestAnimationFrame(animate);
    }

    window.addEventListener('resize', resize);
    init();
    animate();
  }

  /* ─────────────────────────────────────────
     3. SCROLL PROGRESS BAR
  ───────────────────────────────────────── */
  function initScrollProgress() {
    const bar = document.createElement('div');
    bar.id = 'scroll-progress';
    document.body.appendChild(bar);

    const update = () => {
      const scrollTop = window.scrollY;
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (docH > 0 ? (scrollTop / docH) * 100 : 0) + '%';
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  /* ─────────────────────────────────────────
     4. INTERSECTION OBSERVER — REVEAL
  ───────────────────────────────────────── */
  function initReveal() {
    const classes = ['.reveal', '.reveal-left', '.reveal-right', '.reveal-scale', '.stagger-children'];
    const targets = $$(classes.join(','));
    if (!targets.length) return;

    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          en.target.classList.add('visible');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -50px 0px' });

    targets.forEach(el => io.observe(el));
  }

  /* ─────────────────────────────────────────
     5. CARD MOUSE GLOW EFFECT
  ───────────────────────────────────────── */
  function initCardGlow() {
    $$('.feat-card, .course-card, .test-card, .calc-card, .modal-card').forEach(card => {
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width) * 100;
        const y = ((e.clientY - r.top) / r.height) * 100;
        card.style.setProperty('--mx', x + '%');
        card.style.setProperty('--my', y + '%');
      });
    });
  }

  /* ─────────────────────────────────────────
     6. COUNTER NUMBER ANIMATION
  ───────────────────────────────────────── */
  function animateCounter(el, target, duration = 1800) {
    const suffix = el.querySelector('.unit')?.textContent || '';
    let start = 0;
    const startTime = performance.now();
    const update = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(ease * target);
      const unit = el.querySelector('.unit');
      if (unit) {
        el.childNodes[0].textContent = value;
      } else {
        el.textContent = value + suffix;
      }
      if (progress < 1) requestAnimationFrame(update);
    };
    requestAnimationFrame(update);
  }

  function initCounters() {
    const stats = $$('.h-stat .num');
    const observer = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          const el = en.target;
          const text = el.childNodes[0]?.textContent || el.textContent;
          const target = parseInt(text.replace(/\D/g, ''), 10);
          if (!isNaN(target)) animateCounter(el, target, 1600);
          observer.unobserve(el);
        }
      });
    }, { threshold: 0.5 });
    stats.forEach(s => observer.observe(s));
  }

  /* ─────────────────────────────────────────
     7. GLITCH TEXT SETUP
  ───────────────────────────────────────── */
  function initGlitch() {
    $$('.glitch-text').forEach(el => {
      if (!el.dataset.text) el.dataset.text = el.textContent;
    });
  }

  /* ─────────────────────────────────────────
     8. PAGE TITLE BANNER HELPER (exported)
     Call: ApexUI.pageTitle(panelEl, icon, label, title, badge)
  ───────────────────────────────────────── */
  window.ApexUI = window.ApexUI || {};

  window.ApexUI.renderPageTitle = function(container, { icon = 'fa-solid fa-code', label = 'apex.ict', title = 'Dashboard', badge = '' } = {}) {
    // Remove existing banner if re-rendered
    const existing = container.querySelector('.page-title-banner');
    if (existing) existing.remove();

    const banner = document.createElement('div');
    banner.className = 'page-title-banner';
    banner.innerHTML = `
      <div class="page-title-icon">
        <i class="${icon}"></i>
      </div>
      <div class="page-title-text">
        <div class="page-title-label">${label}</div>
        <div class="page-title-heading">${title}</div>
      </div>
      ${badge ? `<div class="page-title-badge">${badge}</div>` : ''}
    `;
    container.insertBefore(banner, container.firstChild);

    // Trigger re-animation by forcing reflow
    banner.style.animation = 'none';
    banner.offsetHeight; // reflow
    banner.style.animation = '';
  };

  /* ─────────────────────────────────────────
     9. TYPING EFFECT FOR HEADER TITLE
  ───────────────────────────────────────── */
  function initTypingTitle() {
    const title = $('#admin-page-title') || $('.header-title');
    if (!title) return;
    const original = title.textContent;
    title.textContent = '';
    title.style.borderRight = '2px solid #00E5A0';
    let i = 0;
    const type = () => {
      if (i < original.length) {
        title.textContent += original[i++];
        setTimeout(type, 60 + rand(0, 40));
      } else {
        // Blink 3 times then remove cursor
        let blinks = 0;
        const blink = setInterval(() => {
          title.style.borderRightColor = blinks % 2 ? '#00E5A0' : 'transparent';
          if (++blinks > 5) { clearInterval(blink); title.style.borderRight = 'none'; }
        }, 300);
      }
    };
    setTimeout(type, 400);
  }

  /* ─────────────────────────────────────────
     10. TOAST NOTIFICATION SYSTEM (exported)
  ───────────────────────────────────────── */
  window.ApexUI.showToast = function(message, type = 'success', duration = 3000) {
    let toast = $('#apex-toast-global');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'apex-toast-global';
      toast.className = 'apex-toast';
      document.body.appendChild(toast);
    }
    const colors = {
      success: '#00E5A0',
      error: '#FF5D5D',
      info: '#7C6FFF',
      warning: '#FFB020'
    };
    toast.style.borderColor = `rgba(${type === 'success' ? '0,229,160' : type === 'error' ? '255,93,93' : type === 'info' ? '124,111,255' : '255,176,32'},.3)`;
    toast.innerHTML = `<span class="toast-dot" style="background:${colors[type]||colors.success}"></span>${message}`;
    toast.classList.add('show');
    clearTimeout(toast._timeout);
    toast._timeout = setTimeout(() => toast.classList.remove('show'), duration);
  };

  /* ─────────────────────────────────────────
     11. RIPPLE ON BUTTONS
  ───────────────────────────────────────── */
  function initRipple() {
    document.addEventListener('click', e => {
      const btn = e.target.closest('.cta-primary, .form-btn, .btn-register, .glow-btn-danger');
      if (!btn) return;
      const r = btn.getBoundingClientRect();
      const ripple = document.createElement('span');
      const size = Math.max(r.width, r.height);
      ripple.style.cssText = `
        position:absolute; width:${size}px; height:${size}px;
        left:${e.clientX - r.left - size/2}px;
        top:${e.clientY - r.top - size/2}px;
        border-radius:50%;
        background:rgba(255,255,255,.25);
        transform:scale(0); pointer-events:none;
        animation:rippleAnim .55s ease-out forwards;
      `;
      // Inject keyframes if not already
      if (!document.getElementById('apex-ripple-kf')) {
        const style = document.createElement('style');
        style.id = 'apex-ripple-kf';
        style.textContent = `@keyframes rippleAnim{to{transform:scale(2.5);opacity:0}}`;
        document.head.appendChild(style);
      }
      btn.style.position = 'relative';
      btn.style.overflow = 'hidden';
      btn.appendChild(ripple);
      setTimeout(() => ripple.remove(), 600);
    });
  }

  /* ─────────────────────────────────────────
     12. PCB TRACE ANIMATE ON SCROLL
  ───────────────────────────────────────── */
  function initTraces() {
    const traces = $$('.pcb-trace');
    if (!traces.length) return;
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          const line = en.target.querySelector('.trace-line');
          if (line) {
            line.style.strokeDasharray = '1200';
            line.style.strokeDashoffset = '1200';
            line.style.animation = 'none';
            line.offsetHeight;
            line.style.animation = 'traceFlow 1.8s ease forwards';
          }
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.4 });
    traces.forEach(t => io.observe(t));
  }

  /* ─────────────────────────────────────────
     13. SECTION TAG GLITCH REFRESH
  ───────────────────────────────────────── */
  function initSectionTags() {
    $$('.section-tag').forEach(tag => {
      tag.dataset.text = tag.textContent;
    });
  }

  /* ─────────────────────────────────────────
     14. PAGE VISIBILITY — PAUSE WHEN HIDDEN
  ───────────────────────────────────────── */
  document.addEventListener('visibilitychange', () => {
    const canvas = $('#particle-canvas');
    if (canvas) canvas.style.opacity = document.hidden ? '0' : '.45';
  });

  /* ─────────────────────────────────────────
     BOOT
  ───────────────────────────────────────── */
  function boot() {
    const isLanding = !document.querySelector('.dash-layout');

    // Splash only on landing page
    if (isLanding) {
      createSplash();
    }

    // Particle canvas on all pages
    initParticleCanvas();

    // Scroll progress on landing
    if (isLanding) {
      initScrollProgress();
    }

    // Scroll reveal
    initReveal();

    // Card glow
    initCardGlow();

    // Counter animation
    initCounters();

    // Glitch text
    initGlitch();

    // Ripple
    initRipple();

    // Circuit traces
    initTraces();

    // Section tags
    initSectionTags();

    // Typing title for admin/student dash
    if (document.querySelector('.dash-layout')) {
      initTypingTitle();
    }
  }

  // Boot immediately or after DOM
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

})();
