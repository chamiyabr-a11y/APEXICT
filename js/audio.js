window.audioEngine = (function() {
    let audioCtx = null;
    
    // Read saved settings from storageManager or localStorage
    const savedEnabled = window.storageManager ? window.storageManager.getItem('sound_enabled') : null;
    let enabled = savedEnabled !== null ? Boolean(savedEnabled) : window.AppConfig.SOUND_ENABLED;

    const savedVol = window.storageManager ? window.storageManager.getItem('sound_volume') : null;
    let mainVolume = savedVol !== null && savedVol !== undefined ? parseFloat(savedVol) : 0.5;

    // Resume context on user interaction
    function initContext() {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
    }

    document.addEventListener('click', initContext, { once: true });
    document.addEventListener('keydown', initContext, { once: true });

    function playTone(freq, type, duration, vol = 1) {
        if (!enabled || !audioCtx) return;
        try {
            const osc = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            
            osc.type = type;
            osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
            
            const effectiveVol = Math.max(0.001, vol * mainVolume);
            gainNode.gain.setValueAtTime(effectiveVol, audioCtx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
            
            osc.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            
            osc.start();
            osc.stop(audioCtx.currentTime + duration);
        } catch(e) {
            // AudioContext not ready or browser policy blocked
        }
    }

    function getDynamicIcon() {
        if (!enabled || mainVolume === 0) return 'fa-solid fa-volume-xmark';
        if (mainVolume < 0.35) return 'fa-solid fa-volume-off';
        if (mainVolume < 0.7) return 'fa-solid fa-volume-low';
        return 'fa-solid fa-volume-high';
    }

    function syncUI() {
        const pct = Math.round(mainVolume * 100);
        const iconClass = getDynamicIcon();

        // Update all volume sliders on page
        document.querySelectorAll('.volume-slider').forEach(slider => {
            slider.value = pct;
        });

        // Update percentage texts
        document.querySelectorAll('.volume-percent').forEach(el => {
            el.textContent = enabled ? `${pct}%` : 'Muted';
        });

        // Update icon buttons (#btnSoundToggle, #btn-sound-toggle)
        const btnIds = ['btnSoundToggle', 'btn-sound-toggle'];
        btnIds.forEach(id => {
            const btn = document.getElementById(id);
            if (btn) {
                const icon = btn.querySelector('i');
                if (icon) icon.className = iconClass;
            }
        });
    }

    return {
        play: function(type) {
            switch(type) {
                case 'click':
                    playTone(600, 'sine', 0.08, 0.4);
                    break;
                case 'success':
                    playTone(800, 'sine', 0.1, 0.5);
                    setTimeout(() => playTone(1200, 'sine', 0.2, 0.5), 90);
                    break;
                case 'error':
                    playTone(300, 'sawtooth', 0.25, 0.5);
                    break;
                case 'fanfare':
                    playTone(400, 'square', 0.18, 0.3);
                    setTimeout(() => playTone(600, 'square', 0.18, 0.3), 180);
                    setTimeout(() => playTone(800, 'square', 0.35, 0.3), 360);
                    break;
                case 'levelup':
                    playTone(523.25, 'sine', 0.1);
                    setTimeout(() => playTone(659.25, 'sine', 0.1), 100);
                    setTimeout(() => playTone(783.99, 'sine', 0.3), 200);
                    break;
                case 'hover':
                    playTone(400, 'sine', 0.04, 0.1);
                    break;
                case 'toggle':
                    playTone(500, 'triangle', 0.08, 0.3);
                    break;
            }
        },
        toggle: function() {
            enabled = !enabled;
            if (window.storageManager) window.storageManager.setItem('sound_enabled', enabled);
            syncUI();
            return enabled;
        },
        isEnabled: function() {
            return enabled && mainVolume > 0;
        },
        getVolume: function() {
            return mainVolume;
        },
        setVolume: function(v, playPreview = false) {
            mainVolume = Math.max(0, Math.min(1, parseFloat(v)));
            if (mainVolume > 0) enabled = true;
            if (window.storageManager) {
                window.storageManager.setItem('sound_volume', mainVolume);
                window.storageManager.setItem('sound_enabled', enabled);
            }
            syncUI();
            if (playPreview && enabled) {
                playTone(600, 'sine', 0.06, 0.4);
            }
        },
        attachVolumeControl: function(buttonId) {
            const btn = document.getElementById(buttonId);
            if (!btn || btn.dataset.hasVolumePopover) return;

            btn.dataset.hasVolumePopover = 'true';

            // Ensure parent container has relative positioning
            const parent = btn.parentElement;
            if (parent && getComputedStyle(parent).position === 'static') {
                parent.style.position = 'relative';
            }

            // Create Popover Element
            const popover = document.createElement('div');
            popover.className = 'volume-popover';
            popover.innerHTML = `
                <button class="icon-btn volume-mute-btn" title="Toggle Mute" style="width:28px;height:28px;font-size:0.85rem;padding:0;">
                    <i class="${getDynamicIcon()}"></i>
                </button>
                <input type="range" class="volume-slider" min="0" max="100" value="${Math.round(mainVolume * 100)}" title="Adjust Volume">
                <span class="volume-percent">${enabled ? Math.round(mainVolume * 100) + '%' : 'Muted'}</span>
            `;

            if (parent) parent.appendChild(popover);

            const slider = popover.querySelector('.volume-slider');
            const muteBtn = popover.querySelector('.volume-mute-btn');

            // Handle slider input
            slider.addEventListener('input', (e) => {
                const val = parseFloat(e.target.value) / 100;
                window.audioEngine.setVolume(val, true);
            });

            // Handle Mute button inside popover
            muteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                window.audioEngine.toggle();
            });

            // Toggle popover on sound button click
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                // Close any other open popovers
                document.querySelectorAll('.volume-popover.active').forEach(p => {
                    if (p !== popover) p.classList.remove('active');
                });
                popover.classList.toggle('active');
            });

            // Close popover when clicking outside
            document.addEventListener('click', (e) => {
                if (!popover.contains(e.target) && !btn.contains(e.target)) {
                    popover.classList.remove('active');
                }
            });
        },
        initAllControls: function() {
            ['btnSoundToggle', 'btn-sound-toggle'].forEach(id => this.attachVolumeControl(id));
            syncUI();
        }
    };
})();

// Auto-attach on DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
    window.audioEngine.initAllControls();
});
