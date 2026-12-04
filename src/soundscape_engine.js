      /* ============================================================
         STUDIO-GRADE 4-LAYER CALMING PROCEDURAL SOUNDSCAPE ENGINE
         100% Offline Web Audio API (zero external audio files):
         - Midnight Sanctuary: Stereo Voss pink-noise rain wash with
           breathing LFO swells, warm shelter brown-noise eaves,
           stereo raindrop plinks, rare distant thunder rolls, and
           optional warm low-passed Lo-Fi seventh-chord ambient pad.
         - Nordic Golden Morning: Stereo foliage breeze, gentle
           courtyard stream trickle, musical woodland songbirds,
           pentatonic bamboo/brass wind chimes, and optional warm pad.
         ============================================================ */
      let rainAudioCtx = null;
      let rainMasterGain = null;
      let rainPadGain = null;
      let rainTimers = [];
      let rainAudioPlaying = false;
      let voiceDuckActive = false;
      let ambientSwitchTimer = null;
      let sfxAudioCtx = null;

      function createPinkNoiseBuffer(actx, seconds) {
        const len = Math.floor(actx.sampleRate * seconds);
        const buf = actx.createBuffer(2, len, actx.sampleRate);
        for (let ch = 0; ch < 2; ch++) {
          const out = buf.getChannelData(ch);
          let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
          for (let i = 0; i < len; i++) {
            const w = Math.random() * 2 - 1;
            b0 = 0.99886 * b0 + w * 0.0555179;
            b1 = 0.99332 * b1 + w * 0.0750759;
            b2 = 0.96900 * b2 + w * 0.1538520;
            b3 = 0.86650 * b3 + w * 0.3104856;
            b4 = 0.55000 * b4 + w * 0.5329522;
            b5 = -0.7616 * b5 - w * 0.0168980;
            out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.048;
            b6 = w * 0.115926;
          }
          // Crossfade buffer edges for seamless looping
          const fade = Math.min(2048, Math.floor(len * 0.05));
          for (let i = 0; i < fade; i++) {
            const t = i / fade;
            out[i] = out[i] * t + out[len - fade + i] * (1 - t);
          }
        }
        return buf;
      }

      function createBrownNoiseBuffer(actx, seconds) {
        const len = Math.floor(actx.sampleRate * seconds);
        const buf = actx.createBuffer(2, len, actx.sampleRate);
        for (let ch = 0; ch < 2; ch++) {
          const out = buf.getChannelData(ch);
          let last = 0;
          for (let i = 0; i < len; i++) {
            const w = Math.random() * 2 - 1;
            last = (last + 0.022 * w) / 1.022;
            out[i] = last * 2.4;
          }
          const fade = Math.min(2048, Math.floor(len * 0.05));
          for (let i = 0; i < fade; i++) {
            const t = i / fade;
            out[i] = out[i] * t + out[len - fade + i] * (1 - t);
          }
        }
        return buf;
      }

      function setVoiceoverDucking(active) {
        const next = Boolean(active);
        if (voiceDuckActive === next) return;
        voiceDuckActive = next;
        applyAudioMixerSettings(next ? 0.45 : 0.65);
      }

      function applyAudioMixerSettings(rampSec) {
        const vol = Math.max(0.05, Math.min(1.0, state.audioVolume || 0.72));
        const duckMult = (voiceDuckActive && state.voDuckAudio !== false) ? 0.25 : 1.0;
        const ramp = typeof rampSec === "number" ? rampSec : 0.18;
        if (rainAudioCtx && rainMasterGain && rainAudioPlaying) {
          rainMasterGain.gain.cancelScheduledValues(rainAudioCtx.currentTime);
          rainMasterGain.gain.linearRampToValueAtTime(0.32 * vol * duckMult, rainAudioCtx.currentTime + ramp);
        }
        if (rainAudioCtx && rainPadGain && rainAudioPlaying) {
          rainPadGain.gain.cancelScheduledValues(rainAudioCtx.currentTime);
          rainPadGain.gain.linearRampToValueAtTime(state.audioPadOn ? (0.14 * (duckMult < 1 ? 0.55 : 1.0)) : 0.0001, rainAudioCtx.currentTime + 0.35);
        }
      }

      function getSfxAudioDestination(userInitiated) {
        if (!state.audioSfxOn) return null;
        const vol = Math.max(0.1, Math.min(1.0, state.audioVolume || 0.72));
        if (rainAudioPlaying && rainAudioCtx && rainMasterGain) {
          return { actx: rainAudioCtx, dest: rainMasterGain, scale: 1.0 };
        }
        if (!userInitiated) return null;
        try {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (!AudioCtx) return null;
          if (!sfxAudioCtx || sfxAudioCtx.state === "closed") sfxAudioCtx = new AudioCtx();
          if (sfxAudioCtx.state === "suspended") sfxAudioCtx.resume();
          return { actx: sfxAudioCtx, dest: sfxAudioCtx.destination, scale: 0.48 * vol };
        } catch (e) {
          return null;
        }
      }

      function updateRainAudioBtnUI() {
        const btn = document.getElementById("rainAudioBtn");
        const lbl = document.getElementById("rainAudioLabel");
        if (!btn) return;
        btn.classList.toggle("border-sky-500", rainAudioPlaying);
        btn.classList.toggle("dark:border-amber-300/60", rainAudioPlaying);
        btn.classList.toggle("bg-sky-600", rainAudioPlaying);
        btn.classList.toggle("dark:bg-amber-500/20", rainAudioPlaying);
        btn.classList.toggle("text-white", rainAudioPlaying);
        btn.classList.toggle("dark:text-amber-200", rainAudioPlaying);
        if (lbl) {
          lbl.textContent = state.darkMode
            ? (rainAudioPlaying ? "Rain On" : "Rain")
            : (rainAudioPlaying ? "Breeze On" : "Breeze");
        }
      }

      function createStereoNode(actx, pan) {
        if (typeof actx.createStereoPanner === "function") {
          const p = actx.createStereoPanner();
          p.pan.value = Math.max(-0.9, Math.min(0.9, pan));
          return p;
        }
        return actx.createGain();
      }

      function playRaindropPlink() {
        if (!rainAudioPlaying || !rainAudioCtx || !rainMasterGain) return;
        try {
          const actx = rainAudioCtx;
          const now = actx.currentTime;
          const osc = actx.createOscillator();
          const g = actx.createGain();
          const pan = createStereoNode(actx, (Math.random() - 0.5) * 1.4);
          const fStart = 950 + Math.random() * 1450;
          osc.type = "sine";
          osc.frequency.setValueAtTime(fStart, now);
          osc.frequency.exponentialRampToValueAtTime(fStart * 0.42, now + 0.055);
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.011 + Math.random() * 0.010, now + 0.005);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
          osc.connect(g); g.connect(pan); pan.connect(rainMasterGain);
          osc.start(now);
          osc.stop(now + 0.09);
        } catch (e) {}
      }

      function playSoftThunderSwell(userInitiated) {
        const audio = getSfxAudioDestination(Boolean(userInitiated));
        if (!audio) return;
        try {
          const { actx, dest, scale } = audio;
          const now = actx.currentTime;
          const buf = createBrownNoiseBuffer(actx, 3.8);
          const src = actx.createBufferSource();
          src.buffer = buf;
          const lpf = actx.createBiquadFilter();
          lpf.type = "lowpass";
          lpf.frequency.setValueAtTime(115, now);
          lpf.frequency.exponentialRampToValueAtTime(52, now + 3.4);
          const g = actx.createGain();
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.20 * scale, now + 0.65);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 3.6);
          src.connect(lpf); lpf.connect(g); g.connect(dest);
          src.start(now);
          src.stop(now + 3.7);
        } catch (e) {}
      }

      function playSoftBirdChirp() {
        if (!rainAudioPlaying || !rainAudioCtx || !rainMasterGain) return;
        try {
          const actx = rainAudioCtx;
          const now = actx.currentTime;
          const pan = createStereoNode(actx, (Math.random() - 0.5) * 1.3);
          const lpf = actx.createBiquadFilter();
          lpf.type = "lowpass";
          lpf.frequency.value = 3400;
          lpf.connect(pan);
          pan.connect(rainMasterGain);
          const base = 1480 + Math.random() * 480;
          const phrase = Math.random() < 0.5
            ? [
                { t: 0.00, dur: 0.14, f0: base, f1: base * 1.18, amp: 0.015 },
                { t: 0.18, dur: 0.18, f0: base * 1.24, f1: base * 1.04, amp: 0.013 }
              ]
            : [
                { t: 0.00, dur: 0.11, f0: base * 1.1, f1: base * 1.32, amp: 0.013 },
                { t: 0.15, dur: 0.12, f0: base * 1.28, f1: base * 1.14, amp: 0.012 },
                { t: 0.31, dur: 0.19, f0: base * 1.18, f1: base * 0.96, amp: 0.011 }
              ];
          phrase.forEach(n => {
            const osc = actx.createOscillator();
            const g = actx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(n.f0, now + n.t);
            osc.frequency.exponentialRampToValueAtTime(n.f1, now + n.t + n.dur);
            g.gain.setValueAtTime(0.0001, now + n.t);
            g.gain.linearRampToValueAtTime(n.amp, now + n.t + n.dur * 0.32);
            g.gain.exponentialRampToValueAtTime(0.0001, now + n.t + n.dur);
            osc.connect(g); g.connect(lpf);
            osc.start(now + n.t);
            osc.stop(now + n.t + n.dur + 0.03);
          });
        } catch (e) {}
      }

      function playWindChimeChord(userInitiated) {
        const audio = getSfxAudioDestination(Boolean(userInitiated));
        if (!audio) return;
        try {
          const { actx, dest, scale } = audio;
          const now = actx.currentTime;
          // Serene D-major pentatonic chime partials
          const pool = [587.33, 659.25, 783.99, 880.00, 987.77, 1174.66];
          const picks = userInitiated ? 3 : 2;
          for (let i = 0; i < picks; i++) {
            const freq = pool[Math.floor(Math.random() * pool.length)];
            const t0 = now + i * (0.09 + Math.random() * 0.08);
            const osc = actx.createOscillator();
            const harm = actx.createOscillator();
            const g = actx.createGain();
            const pan = createStereoNode(actx, (Math.random() - 0.5) * 0.9);
            osc.type = "sine";
            osc.frequency.setValueAtTime(freq, t0);
            harm.type = "sine";
            harm.frequency.setValueAtTime(freq * 2.756, t0); // Gentle metallic bell overtone
            const hg = actx.createGain();
            hg.gain.value = 0.14;
            g.gain.setValueAtTime(0.0001, t0);
            g.gain.linearRampToValueAtTime(0.022 * scale, t0 + 0.015);
            g.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.2);
            osc.connect(g);
            harm.connect(hg); hg.connect(g);
            g.connect(pan); pan.connect(dest);
            osc.start(t0); harm.start(t0);
            osc.stop(t0 + 2.3); harm.stop(t0 + 2.3);
          }
        } catch (e) {}
      }

      function playTeaClink(userInitiated) {
        const audio = getSfxAudioDestination(Boolean(userInitiated));
        if (!audio) return;
        try {
          const { actx, dest, scale } = audio;
          const now = actx.currentTime;
          [1920, 2680].forEach((freq, idx) => {
            const osc = actx.createOscillator();
            const g = actx.createGain();
            const t0 = now + idx * 0.06;
            osc.type = "sine";
            osc.frequency.setValueAtTime(freq, t0);
            g.gain.setValueAtTime(0.0001, t0);
            g.gain.linearRampToValueAtTime(0.020 * scale, t0 + 0.006);
            g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.24);
            osc.connect(g); g.connect(dest);
            osc.start(t0); osc.stop(t0 + 0.28);
          });
        } catch (e) {}
      }

      function playAmbientPadChord(actx, padDest, chordFreqs, durSec) {
        const now = actx.currentTime;
        const lpf = actx.createBiquadFilter();
        lpf.type = "lowpass";
        lpf.frequency.value = 390;
        lpf.connect(padDest);
        chordFreqs.forEach((f, idx) => {
          const osc = actx.createOscillator();
          const g = actx.createGain();
          osc.type = idx % 2 === 0 ? "sine" : "triangle";
          osc.frequency.setValueAtTime(f, now);
          osc.detune.setValueAtTime((idx - 1.5) * 3.5, now);
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.042, now + 2.4);
          g.gain.setValueAtTime(0.036, now + durSec - 2.6);
          g.gain.exponentialRampToValueAtTime(0.0001, now + durSec);
          osc.connect(g); g.connect(lpf);
          osc.start(now);
          osc.stop(now + durSec + 0.15);
        });
      }

      function switchAmbientAudioMode() {
        const wasPlaying = rainAudioPlaying || Boolean(ambientSwitchTimer);
        clearTimeout(ambientSwitchTimer);
        ambientSwitchTimer = null;
        if (!wasPlaying) { updateRainAudioBtnUI(); return; }
        stopRainAudio();
        ambientSwitchTimer = setTimeout(() => {
          ambientSwitchTimer = null;
          if (!rainAudioPlaying && state.mode === "study") toggleRainAudio(true);
        }, 440);
      }

      function playSoftOwlHoot(userInitiated) {
        const audio = getSfxAudioDestination(Boolean(userInitiated));
        if (!audio) return;
        try {
          const { actx, dest, scale } = audio;
          const now = actx.currentTime;
          const notes = [
            { t: 0.00, dur: 0.24, f0: 415, f1: 370, amp: 0.030 * scale },
            { t: 0.34, dur: 0.16, f0: 395, f1: 380, amp: 0.024 * scale },
            { t: 0.56, dur: 0.36, f0: 385, f1: 325, amp: 0.032 * scale }
          ];
          notes.forEach(n => {
            const osc = actx.createOscillator();
            const lpf = actx.createBiquadFilter();
            const g = actx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(n.f0, now + n.t);
            osc.frequency.exponentialRampToValueAtTime(n.f1, now + n.t + n.dur);
            lpf.type = "lowpass";
            lpf.frequency.value = 640;
            g.gain.setValueAtTime(0.0001, now + n.t);
            g.gain.linearRampToValueAtTime(n.amp, now + n.t + n.dur * 0.28);
            g.gain.exponentialRampToValueAtTime(0.0001, now + n.t + n.dur);
            osc.connect(lpf); lpf.connect(g); g.connect(dest);
            osc.start(now + n.t);
            osc.stop(now + n.t + n.dur + 0.03);
          });
        } catch (e) {}
      }

      function playSoftCatPurr(userInitiated) {
        const audio = getSfxAudioDestination(Boolean(userInitiated));
        if (!audio) return;
        try {
          const { actx, dest, scale } = audio;
          const now = actx.currentTime;
          const osc = actx.createOscillator();
          const lfo = actx.createOscillator();
          const lfoGain = actx.createGain();
          const lpf = actx.createBiquadFilter();
          const g = actx.createGain();
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(28, now);
          lfo.type = "sine";
          lfo.frequency.setValueAtTime(24, now);
          lfoGain.gain.setValueAtTime(0.020 * scale, now);
          lpf.type = "lowpass";
          lpf.frequency.setValueAtTime(160, now);
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.036 * scale, now + 0.28);
          g.gain.setValueAtTime(0.032 * scale, now + 1.45);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
          lfo.connect(lfoGain);
          lfoGain.connect(g.gain);
          osc.connect(lpf);
          lpf.connect(g);
          g.connect(dest);
          osc.start(now); lfo.start(now);
          osc.stop(now + 2.25); lfo.stop(now + 2.25);
        } catch (e) {}
      }

      // Soft studio harmonic chapter chime for voiceover transitions (100% offline Web Audio)
      function playVoiceoverChapterChime(isComplete) {
        const sfx = getSfxAudioDestination(true);
        if (!sfx) return;
        try {
          const { actx, dest, scale } = sfx;
          const now = actx.currentTime;
          const notes = isComplete ? [523.25, 659.25, 783.99] : [440.00, 554.37];
          notes.forEach((freq, i) => {
            const osc = actx.createOscillator();
            const g = actx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(freq, now + i * 0.11);
            const t0 = now + i * 0.11;
            g.gain.setValueAtTime(0.0001, t0);
            g.gain.linearRampToValueAtTime(0.024 * scale, t0 + 0.025);
            g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.55);
            osc.connect(g); g.connect(dest);
            osc.start(t0); osc.stop(t0 + 0.58);
          });
        } catch (e) {}
      }

      // Gentle non-jarring Practice Mode feedback cue (SFX-gated)
      function playPracticeAnswerCue(isCorrect) {
        const sfx = getSfxAudioDestination(true);
        if (!sfx) return;
        try {
          const { actx, dest, scale } = sfx;
          const now = actx.currentTime;
          const notes = isCorrect ? [523.25, 659.25] : [261.63, 220.00];
          notes.forEach((freq, i) => {
            const osc = actx.createOscillator();
            const g = actx.createGain();
            osc.type = isCorrect ? "sine" : "triangle";
            const t0 = now + i * 0.085;
            osc.frequency.setValueAtTime(freq, t0);
            g.gain.setValueAtTime(0.0001, t0);
            g.gain.linearRampToValueAtTime((isCorrect ? 0.028 : 0.018) * scale, t0 + 0.02);
            g.gain.exponentialRampToValueAtTime(0.0001, t0 + (isCorrect ? 0.42 : 0.24));
            osc.connect(g); g.connect(dest);
            osc.start(t0); osc.stop(t0 + 0.45);
          });
        } catch (e) {}
      }

      function stopRainAudio() {
        clearTimeout(ambientSwitchTimer);
        ambientSwitchTimer = null;
        if (!rainAudioPlaying) return;
        rainAudioPlaying = false;
        rainTimers.forEach(t => { clearInterval(t); clearTimeout(t); });
        rainTimers = [];
        try {
          if (rainMasterGain && rainAudioCtx) {
            rainMasterGain.gain.cancelScheduledValues(rainAudioCtx.currentTime);
            rainMasterGain.gain.linearRampToValueAtTime(0.0001, rainAudioCtx.currentTime + 0.35);
          }
          const oldCtx = rainAudioCtx;
          setTimeout(() => { try { if (oldCtx) oldCtx.close(); } catch (e) {} }, 420);
        } catch (e) {}
        rainAudioCtx = null;
        rainMasterGain = null;
        rainPadGain = null;
        updateRainAudioBtnUI();
      }

      function toggleRainAudio(silentToast) {
        if (rainAudioPlaying) {
          stopRainAudio();
          if (!silentToast) showToast(state.darkMode ? "Midnight rain ambience off" : "Morning ambience off");
          return;
        }
        try {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (!AudioCtx) { showToast("Web Audio unavailable in this browser."); return; }
          const actx = new AudioCtx();
          const master = actx.createGain();
          const vol = Math.max(0.1, Math.min(1.0, state.audioVolume || 0.72));
          const duckMult = (voiceDuckActive && state.voDuckAudio !== false) ? 0.25 : 1.0;
          master.gain.setValueAtTime(0.0001, actx.currentTime);
          master.gain.linearRampToValueAtTime(0.32 * vol * duckMult, actx.currentTime + 1.2);
          master.connect(actx.destination);

          const padGain = actx.createGain();
          padGain.gain.value = state.audioPadOn ? (0.14 * (duckMult < 1 ? 0.55 : 1.0)) : 0.0001;
          padGain.connect(master);

          const pinkBuf = createPinkNoiseBuffer(actx, 6);
          const brownBuf = createBrownNoiseBuffer(actx, 6);

          if (state.darkMode) {
            // LAYER 1: Lush Stereo Pink-Noise Rain Wash with slow breathing filter swell
            const srcRain = actx.createBufferSource();
            srcRain.buffer = pinkBuf;
            srcRain.loop = true;
            const rainBP = actx.createBiquadFilter();
            rainBP.type = "bandpass";
            rainBP.frequency.value = 1150;
            rainBP.Q.value = 0.42;
            const lfo = actx.createOscillator();
            const lfoDepth = actx.createGain();
            lfo.frequency.value = 0.085;
            lfoDepth.gain.value = 320;
            lfo.connect(lfoDepth); lfoDepth.connect(rainBP.frequency);
            const rainGain = actx.createGain();
            rainGain.gain.value = 0.56;
            srcRain.connect(rainBP); rainBP.connect(rainGain); rainGain.connect(master);
            srcRain.start(); lfo.start();

            // LAYER 2: Cozy Rain-on-Eaves / Shelter Low Warmth
            const srcWarm = actx.createBufferSource();
            srcWarm.buffer = brownBuf;
            srcWarm.loop = true;
            const warmLP = actx.createBiquadFilter();
            warmLP.type = "lowpass";
            warmLP.frequency.value = 185;
            const warmGain = actx.createGain();
            warmGain.gain.value = 0.42;
            srcWarm.connect(warmLP); warmLP.connect(warmGain); warmGain.connect(master);
            srcWarm.start();

            // LAYER 3: Organic Stereo Windowpane Droplets + Rare Gentle Distant Thunder
            rainTimers.push(setInterval(() => {
              if (!rainAudioPlaying || Math.random() > 0.62) return;
              playRaindropPlink();
              if (Math.random() < 0.28) setTimeout(playRaindropPlink, 95 + Math.random() * 140);
            }, 460));
            rainTimers.push(setInterval(() => {
              if (!rainAudioPlaying || Math.random() > 0.35) return;
              playSoftThunderSwell(false);
            }, 26000));

            // LAYER 4: Optional Warm Midnight Lo-Fi Seventh-Chord Pad
            const nightChords = [
              [130.81, 164.81, 196.00, 246.94, 293.66], // Cmaj9
              [110.00, 130.81, 164.81, 196.00, 246.94], // Am9
              [87.31,  130.81, 164.81, 196.00, 220.00], // Fmaj9
              [98.00,  146.83, 196.00, 220.00, 246.94]  // G6
            ];
            let chordIdx = 0;
            const triggerPad = () => {
              if (!rainAudioPlaying || !rainAudioCtx || !rainPadGain) return;
              if (state.audioPadOn) playAmbientPadChord(rainAudioCtx, rainPadGain, nightChords[chordIdx % nightChords.length], 9.2);
              chordIdx++;
            };
            rainTimers.push(setTimeout(triggerPad, 900));
            rainTimers.push(setInterval(triggerPad, 8800));
          } else {
            // NORDIC MORNING LAYER 1: Stereo Rustling Leaves & Warm Breeze
            const srcBreeze = actx.createBufferSource();
            srcBreeze.buffer = pinkBuf;
            srcBreeze.loop = true;
            const breezeBP = actx.createBiquadFilter();
            breezeBP.type = "bandpass";
            breezeBP.frequency.value = 390;
            breezeBP.Q.value = 0.65;
            const bLfo = actx.createOscillator();
            const bDepth = actx.createGain();
            bLfo.frequency.value = 0.07;
            bDepth.gain.value = 165;
            bLfo.connect(bDepth); bDepth.connect(breezeBP.frequency);
            const gainBreeze = actx.createGain();
            gainBreeze.gain.value = 0.44;
            srcBreeze.connect(breezeBP); breezeBP.connect(gainBreeze); gainBreeze.connect(master);
            srcBreeze.start(); bLfo.start();

            // LAYER 2: Gentle Courtyard Stream / Distant Fountain Shimmer
            const srcStream = actx.createBufferSource();
            srcStream.buffer = pinkBuf;
            srcStream.loop = true;
            const streamHP = actx.createBiquadFilter();
            streamHP.type = "bandpass";
            streamHP.frequency.value = 1900;
            streamHP.Q.value = 0.9;
            const streamGain = actx.createGain();
            streamGain.gain.value = 0.14;
            srcStream.connect(streamHP); streamHP.connect(streamGain); streamGain.connect(master);
            srcStream.start();

            // LAYER 3: Musical Morning Songbirds + Rare Pentatonic Wind Chimes
            rainTimers.push(setInterval(() => {
              if (!rainAudioPlaying || Math.random() > 0.48) return;
              playSoftBirdChirp();
            }, 2800));
            rainTimers.push(setTimeout(() => playSoftBirdChirp(), 550));

            rainTimers.push(setInterval(() => {
              if (!rainAudioPlaying || Math.random() > 0.36) return;
              playWindChimeChord(false);
            }, 9500));

            // LAYER 4: Optional Warm Sunlit Morning Pad
            const dayChords = [
              [174.61, 220.00, 261.63, 329.63, 392.00], // Fmaj9
              [146.83, 174.61, 220.00, 261.63, 329.63], // Dm9
              [116.54, 174.61, 220.00, 261.63, 293.66], // Bbmaj7
              [130.81, 164.81, 196.00, 220.00, 293.66]  // C6/9
            ];
            let chordIdx = 0;
            const triggerDayPad = () => {
              if (!rainAudioPlaying || !rainAudioCtx || !rainPadGain) return;
              if (state.audioPadOn) playAmbientPadChord(rainAudioCtx, rainPadGain, dayChords[chordIdx % dayChords.length], 9.2);
              chordIdx++;
            };
            rainTimers.push(setTimeout(triggerDayPad, 900));
            rainTimers.push(setInterval(triggerDayPad, 8800));
          }

          rainAudioCtx = actx;
          rainMasterGain = master;
          rainPadGain = padGain;
          rainAudioPlaying = true;
          updateRainAudioBtnUI();
          if (!silentToast) showToast(state.darkMode ? "Midnight rain & lo-fi soundscape on" : "Nordic morning breeze, stream & birdsong on");
        } catch (err) {
          showToast("Could not start ambient audio");
        }
      }

      const rainBtnEl = document.getElementById("rainAudioBtn");
      if (rainBtnEl) rainBtnEl.addEventListener("click", () => toggleRainAudio(false));

