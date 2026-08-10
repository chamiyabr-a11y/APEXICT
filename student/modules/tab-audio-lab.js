window.StudentTabAudioLab = {
    init(container) {
        this.render(container);
    },
    render(container) {
        const targetContainer = container || document.getElementById('panel-audio-lab');
        if (!targetContainer) return;

        const html = `
            <div class="mb-4">
                <h2>Interactive Audio & Waveform Synthesizer</h2>
                <p class="text-muted">Experiment with sound waves, frequency synthesis, and Web Audio API oscillators.</p>
            </div>

            <div class="grid grid-cols-2 gap-4 mb-6">
                <div class="card">
                    <div class="card-header">
                        <h3 class="card-title">Oscillator Synthesizer Controls</h3>
                    </div>
                    <div class="card-body">
                        <div class="form-group mb-3">
                            <label class="form-label">Frequency: <span id="freqValue" class="font-bold text-primary">440 Hz</span></label>
                            <input type="range" id="freqSlider" min="100" max="1500" value="440" class="w-full">
                        </div>
                        <div class="form-group mb-3">
                            <label class="form-label">Waveform</label>
                            <select id="waveType" class="form-select">
                                <option value="sine">Sine Wave (Smooth Tone)</option>
                                <option value="square">Square Wave (Retro Arcade)</option>
                                <option value="sawtooth">Sawtooth Wave (Synth Lead)</option>
                                <option value="triangle">Triangle Wave (Flute Tone)</option>
                            </select>
                        </div>
                        <div class="flex gap-2 mt-4">
                            <button class="btn btn-primary" id="btnPlayAudio"><i class="fa-solid fa-play"></i> Play Tone</button>
                            <button class="btn btn-outline" id="btnLevelUpSound"><i class="fa-solid fa-trophy"></i> Test Level Up Fanfare</button>
                        </div>
                    </div>
                </div>

                <div class="card">
                    <div class="card-header">
                        <h3 class="card-title">Audio Presets & FX</h3>
                    </div>
                    <div class="card-body flex flex-col gap-2">
                        <button class="btn btn-outline w-full" onclick="if(window.audioEngine) window.audioEngine.play('success')">
                            <i class="fa-solid fa-check"></i> Play Success Cue
                        </button>
                        <button class="btn btn-outline w-full" onclick="if(window.audioEngine) window.audioEngine.play('error')">
                            <i class="fa-solid fa-triangle-exclamation"></i> Play Error Cue
                        </button>
                        <button class="btn btn-outline w-full" onclick="if(window.audioEngine) window.audioEngine.play('fanfare')">
                            <i class="fa-solid fa-bullhorn"></i> Play Fanfare Chime
                        </button>
                    </div>
                </div>
            </div>
        `;
        targetContainer.innerHTML = html;

        const slider = targetContainer.querySelector('#freqSlider');
        const freqVal = targetContainer.querySelector('#freqValue');
        const playBtn = targetContainer.querySelector('#btnPlayAudio');
        const fanfareBtn = targetContainer.querySelector('#btnLevelUpSound');

        if (slider) {
            slider.addEventListener('input', (e) => {
                freqVal.textContent = e.target.value + ' Hz';
            });
        }

        if (playBtn) {
            playBtn.addEventListener('click', () => {
                const freq = Number(slider.value) || 440;
                const wave = targetContainer.querySelector('#waveType').value || 'sine';
                try {
                    const ctx = new (window.AudioContext || window.webkitAudioContext)();
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.type = wave;
                    osc.frequency.setValueAtTime(freq, ctx.currentTime);
                    gain.gain.setValueAtTime(0.2, ctx.currentTime);
                    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
                    osc.connect(gain);
                    gain.connect(ctx.destination);
                    osc.start();
                    osc.stop(ctx.currentTime + 0.5);
                    if (window.uiUtils) window.uiUtils.showToast(`Played ${freq}Hz ${wave} wave!`, 'success');
                } catch(e) {}
            });
        }

        if (fanfareBtn) {
            fanfareBtn.addEventListener('click', () => {
                if (window.audioEngine) window.audioEngine.play('fanfare');
            });
        }
    }
};
