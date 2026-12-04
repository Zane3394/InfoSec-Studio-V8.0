      /* ============================================================
         AIR-GAPPED STUDIO HUMAN MENTOR VOICEOVER ENGINE (100% OFFLINE)
         - Primary Engine: Pre-rendered local studio human neural MP3s
           (Ava — warm, sincere, kind female mentor) in audio/vo/*.mp3
           with exact millisecond beat sync & zero external requests!
         - Graceful Fallback: Local OS SpeechSynthesis if audio/ folder
           is absent, or Guided Transcript Mode if no OS voices exist.
         - Soft studio chapter chimes + automatic Rain/Breeze ducking.
         ============================================================ */
      const STUDIO_VOICE_ID = "studio-ava";
      const voState = {
        mode: "lesson",        // "lesson" | "domain"
        targetKey: "I.A",      // compId ("I.A".."IV.C") or domainNum (1..4)
        beats: [],             // flattened [{ chIdx, chLabel, beatIdx, text }]
        idx: 0,
        lastChSpoken: -1,
        beatMemory: {},
        playing: false,
        paused: false,
        transcriptOpen: false,
        localVoices: [],
        studioAvailable: (typeof VOICEOVER_AUDIO_MAP === "object" && VOICEOVER_AUDIO_MAP !== null),
        studioAudio: null,
        studioLoadedFile: "",
        studioChIdx: -1,
        runToken: 0,
        fallbackTimer: null,
        watchdogTimer: null
      };

      const VO_FEMALE_NATURAL_RE = /\b(aria|jenny|emma|ava|sonia|libby|michelle|samantha|allison|victoria|karen|moira|serena|tessa|siri|veena|fiona|claire|natasha|clara|molly|amber|ashley|cora|elizabeth|monica|sara|zoey)\b/i;
      const VO_FEMALE_CLASSIC_RE = /\b(zira|hazel|susan|heera|catherine|linda|eva|helena|sabina|hortense|elsa|haruka|female|woman)\b/i;
      const VO_MALE_RE = /\b(david|mark|george|daniel|guy|ryan|richard|james|sean|alex|fred|oliver|eric|christopher|andrew|brian|steffan|male|man)\b/i;

      function isFemaleVoiceName(name) {
        const n = String(name || "");
        return VO_FEMALE_NATURAL_RE.test(n) || VO_FEMALE_CLASSIC_RE.test(n);
      }

      function isUsingStudioHumanVoice() {
        return voState.studioAvailable && (!state.voVoiceURI || state.voVoiceURI === STUDIO_VOICE_ID);
      }

      function getLocalOfflineVoices() {
        if (typeof window === "undefined" || !("speechSynthesis" in window)) return [];
        try {
          const all = window.speechSynthesis.getVoices() || [];
          const localOnly = all.filter(v => v && v.localService === true);
          const eng = localOnly.filter(v => /^en\b/i.test(v.lang || ""));
          const pool = eng.length ? eng : localOnly;
          const scoreVoice = (v) => {
            const n = (v.name || "").toLowerCase();
            let s = 0;
            if (/en-us/i.test(v.lang || "")) s += 12;
            else if (/en-gb/i.test(v.lang || "")) s += 10;
            else if (/^en/i.test(v.lang || "")) s += 6;
            if (VO_FEMALE_NATURAL_RE.test(n)) s += 60;
            else if (VO_FEMALE_CLASSIC_RE.test(n)) s += 46;
            else if (!VO_MALE_RE.test(n)) s += 16;
            return s;
          };
          return pool.slice().sort((a, b) => scoreVoice(b) - scoreVoice(a));
        } catch (e) {
          return [];
        }
      }

      function refreshVoVoices() {
        voState.localVoices = getLocalOfflineVoices();
        const sel = document.getElementById("voVoiceSel");
        const badge = document.getElementById("voPrivacyBadge");
        if (sel) {
          sel.innerHTML = "";
          if (voState.studioAvailable) {
            const optStudio = document.createElement("option");
            optStudio.value = STUDIO_VOICE_ID;
            optStudio.textContent = "Ava · Studio Human";
            sel.appendChild(optStudio);
          }
          voState.localVoices.forEach(v => {
            const opt = document.createElement("option");
            opt.value = v.voiceURI || v.name;
            const cleanName = v.name
              .replace(/^Microsoft\s+/i, "")
              .replace(/\s*-\s*English.*$/i, "")
              .replace(/\s+Desktop$/i, "")
              .trim();
            opt.textContent = `${cleanName} (${v.lang})`;
            sel.appendChild(opt);
          });

          if (sel.options.length === 0) {
            const opt = document.createElement("option");
            opt.value = "";
            opt.textContent = "Guided Transcript Mode";
            sel.appendChild(opt);
            sel.disabled = true;
          } else {
            sel.disabled = false;
            const saved = state.voVoiceURI || "";
            const hasSaved = Array.from(sel.options).some(o => o.value === saved);
            // Always upgrade auto-selected robotic voice to Studio Human Ava unless user explicitly chose another voice after Studio Ava existed
            if (voState.studioAvailable && (!hasSaved || (!state.voVoiceManual || saved !== STUDIO_VOICE_ID && !state.voStudioOptOut))) {
              state.voVoiceURI = STUDIO_VOICE_ID;
              sel.value = STUDIO_VOICE_ID;
            } else if (hasSaved) {
              sel.value = saved;
            } else {
              state.voVoiceURI = sel.options[0].value;
              sel.value = state.voVoiceURI;
            }
          }
        }
        if (badge) {
          if (isUsingStudioHumanVoice()) badge.textContent = "Studio Human · Offline";
          else if (voState.localVoices.length) badge.textContent = "Offline Local Voice";
          else badge.textContent = "Offline Transcript";
        }
      }

      function getSelectedLocalVoice() {
        if (!voState.localVoices.length) voState.localVoices = getLocalOfflineVoices();
        if (!voState.localVoices.length) return null;
        if (state.voVoiceURI && state.voVoiceURI !== STUDIO_VOICE_ID) {
          const found = voState.localVoices.find(v => (v.voiceURI || v.name) === state.voVoiceURI);
          if (found) return found;
        }
        return voState.localVoices[0];
      }

      function getActiveVoiceoverScript() {
        if (voState.mode === "domain") {
          const dNum = Number(voState.targetKey) || 1;
          return VOICEOVER_DOMAINS[dNum] || VOICEOVER_DOMAINS[1];
        }
        const comp = COMPETENCIES.find(c => c.id === voState.targetKey) || COMPETENCIES[0];
        const raw = VOICEOVER_LESSONS[comp.id] || VOICEOVER_LESSONS["I.A"];
        return {
          id: comp.id,
          domainNum: comp.domainNum,
          title: `${comp.id} Mentor Walkthrough · ${comp.title.replace(/^[IV]+\.[A-D]\s*·\s*/, "")}`,
          durationLabel: raw.durationLabel || "~3 min walkthrough",
          chapters: raw.chapters || []
        };
      }

      function getVoMemoryKey() {
        return `${voState.mode}:${voState.targetKey}`;
      }

      function rebuildVoBeats() {
        const script = getActiveVoiceoverScript();
        const flat = [];
        (script.chapters || []).forEach((ch, chIdx) => {
          (ch.beats || []).forEach((text, beatIdx) => {
            flat.push({ chIdx, chLabel: ch.label, beatIdx, text });
          });
        });
        voState.beats = flat;
        if (voState.idx >= flat.length) voState.idx = 0;
        return script;
      }

      function formatForSpeech(txt) {
        return String(txt || "")
          .replace(/\*([^*]+)\*/g, "$1")
          .replace(/\bBoK\b/g, "Body of Knowledge")
          .replace(/\bISO\s*42001\b/g, "ISO forty-two thousand one")
          .replace(/\bISO\s*42005\b/g, "ISO forty-two thousand five")
          .replace(/\bISO\s*23894\b/g, "ISO twenty-three eight ninety-four")
          .replace(/\bISO\s*22989\b/g, "ISO twenty-two nine eighty-nine")
          .replace(/\bISO\s*23053\b/g, "ISO twenty-three zero fifty-three")
          .replace(/\bNIST\s+AI\s+RMF\b/g, "NIST A I Risk Management Framework")
          .replace(/\bNIST\s+AI\s+600-1\b/g, "NIST A I six hundred dash one")
          .replace(/\bEU\s+AI\s+Act\b/g, "E U A I Act")
          .replace(/\bAIGP\b/g, "A I G P")
          .replace(/\bIAPP\b/g, "I A P P")
          .replace(/\bGDPR\b/g, "G D P R")
          .replace(/\bCCPA\b/g, "C C P A")
          .replace(/\bCPRA\b/g, "C P R A")
          .replace(/\bHIPAA\b/g, "HIPPA")
          .replace(/\bECOA\b/g, "E C O A")
          .replace(/\bEEOC\b/g, "E E O C")
          .replace(/\bFTC\b/g, "F T C")
          .replace(/\bFDA\b/g, "F D A")
          .replace(/\bOECD\b/g, "O E C D")
          .replace(/\bGPAI\b/g, "G P A I")
          .replace(/\bMSIT\b/g, "M S I T")
          .replace(/\bRACI\b/g, "racy")
          .replace(/\bQMS\b/g, "Q M S")
          .replace(/\bTPRM\b/g, "third-party risk management")
          .replace(/\bSaaS\b/g, "sass")
          .replace(/\bRAG\b/g, "rag")
          .replace(/\bFLOPs\b/g, "flops")
          .replace(/\bHITL\b/g, "human in the loop")
          .replace(/\s+—\s+/g, ", ")
          .replace(/—/g, ", ")
          .replace(/\s+/g, " ")
          .trim();
      }

      function clearVoTimers() {
        if (voState.fallbackTimer) { clearTimeout(voState.fallbackTimer); voState.fallbackTimer = null; }
        if (voState.watchdogTimer) { clearTimeout(voState.watchdogTimer); voState.watchdogTimer = null; }
      }

      function stopStudioAudioElement() {
        if (voState.studioAudio) {
          try { voState.studioAudio.pause(); } catch (e) {}
        }
      }

      function stopVoiceover(silent) {
        voState.runToken++;
        voState.playing = false;
        voState.paused = false;
        voState.lastChSpoken = -1;
        clearVoTimers();
        stopStudioAudioElement();
        if (typeof window !== "undefined" && "speechSynthesis" in window) {
          try { window.speechSynthesis.cancel(); } catch (e) {}
        }
        if (typeof setVoiceoverDucking === "function") setVoiceoverDucking(false);
        if (!silent) renderVoiceoverPanel();
      }

      function syncVoiceoverToActiveComp(comp, keepIfDomainMatch) {
        if (!comp) return;
        const sameDomainBriefing = keepIfDomainMatch && voState.mode === "domain" && Number(voState.targetKey) === comp.domainNum;
        if (sameDomainBriefing) {
          renderVoiceoverPanel();
          return;
        }
        const changed = (voState.mode !== "lesson") || (voState.targetKey !== comp.id);
        if (changed) {
          stopVoiceover(true);
          voState.mode = "lesson";
          voState.targetKey = comp.id;
          voState.idx = voState.beatMemory[`lesson:${comp.id}`] || 0;
        }
        renderVoiceoverPanel();
      }

      function playDomainBriefing(domainNum, autoOpenTranscript) {
        const dNum = Number(domainNum) || 1;
        const curComp = COMPETENCIES.find(c => c.id === state.activeCompId);
        if (!curComp || curComp.domainNum !== dNum) {
          const firstInDom = COMPETENCIES.find(c => c.domainNum === dNum);
          if (firstInDom) {
            state.activeCompId = firstInDom.id;
            state.activeStep = 0;
            saveState();
          }
        }
        stopVoiceover(true);
        voState.mode = "domain";
        voState.targetKey = dNum;
        voState.idx = 0;
        if (autoOpenTranscript) voState.transcriptOpen = true;
        renderCourse();
        startVoiceoverAt(0);
        const panel = document.getElementById("voiceoverBar");
        if (panel && typeof panel.scrollIntoView === "function") {
          panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      }

      function handleVoFinishedAll() {
        voState.playing = false;
        voState.paused = false;
        voState.lastChSpoken = -1;
        voState.beatMemory[getVoMemoryKey()] = 0;
        clearVoTimers();
        stopStudioAudioElement();
        if (typeof setVoiceoverDucking === "function") setVoiceoverDucking(false);
        if (typeof playVoiceoverChapterChime === "function") playVoiceoverChapterChime(true);
        if (state.voAutoAdvance && state.view === "learn" && state.mode === "study") {
          if (voState.mode === "domain") {
            const firstInDom = COMPETENCIES.find(c => c.domainNum === Number(voState.targetKey));
            if (firstInDom) {
              state.activeCompId = firstInDom.id;
              state.activeStep = 0;
              saveState();
              voState.mode = "lesson";
              voState.targetKey = firstInDom.id;
              voState.idx = 0;
              renderCourse();
              showToast(`Domain briefing finished — starting ${firstInDom.id} walkthrough`);
              startVoiceoverAt(0);
              return;
            }
          } else {
            const ci = COMPETENCIES.findIndex(c => c.id === voState.targetKey);
            if (ci >= 0 && ci + 1 < COMPETENCIES.length) {
              const nextComp = COMPETENCIES[ci + 1];
              state.activeCompId = nextComp.id;
              state.activeStep = 0;
              saveState();
              voState.mode = "lesson";
              voState.targetKey = nextComp.id;
              voState.idx = 0;
              renderCourse();
              showToast(`Auto-advancing to ${nextComp.id} walkthrough`);
              startVoiceoverAt(0);
              return;
            }
          }
        }
        voState.idx = 0;
        renderVoiceoverPanel();
        showToast("Voiceover walkthrough finished.");
      }

      function ensureStudioAudio() {
        if (voState.studioAudio) return voState.studioAudio;
        const a = new Audio();
        a.preload = "auto";
        a.addEventListener("timeupdate", () => {
          if (!voState.playing || voState.paused || !isUsingStudioHumanVoice()) return;
          const mapList = (typeof VOICEOVER_AUDIO_MAP === "object" && VOICEOVER_AUDIO_MAP) ? VOICEOVER_AUDIO_MAP[getVoMemoryKey()] : null;
          const chMeta = mapList && mapList[voState.studioChIdx];
          if (!chMeta || !Array.isArray(chMeta.beats)) return;
          const t = a.currentTime || 0;
          let localBeatIdx = 0;
          for (let i = 0; i < chMeta.beats.length; i++) {
            if (t >= chMeta.beats[i][0] - 0.12) localBeatIdx = i;
          }
          const flatIdx = voState.beats.findIndex(b => b.chIdx === voState.studioChIdx && b.beatIdx === localBeatIdx);
          if (flatIdx >= 0 && flatIdx !== voState.idx) {
            voState.idx = flatIdx;
            voState.beatMemory[getVoMemoryKey()] = flatIdx;
            renderVoiceoverPanel();
            scrollActiveBeatIntoView();
          }
        });
        a.addEventListener("ended", () => {
          if (!voState.playing || voState.paused || !isUsingStudioHumanVoice()) return;
          const nextChIdx = voState.studioChIdx + 1;
          const nextFlatIdx = voState.beats.findIndex(b => b.chIdx === nextChIdx);
          if (nextFlatIdx >= 0) {
            if (typeof playVoiceoverChapterChime === "function") playVoiceoverChapterChime(false);
            const tok = voState.runToken;
            clearVoTimers();
            voState.fallbackTimer = setTimeout(() => {
              if (tok !== voState.runToken || !voState.playing || voState.paused) return;
              voState.idx = nextFlatIdx;
              playStudioChapterBeat(tok);
            }, 460);
          } else {
            handleVoFinishedAll();
          }
        });
        a.addEventListener("error", () => {
          if (!voState.playing || !isUsingStudioHumanVoice()) return;
          // Graceful fallback if local audio/ folder was moved or omitted
          voState.studioAvailable = false;
          refreshVoVoices();
          showToast("Local studio audio folder not found — falling back to offline OS voice.");
          speakCurrentBeatFallback(voState.runToken);
        });
        voState.studioAudio = a;
        return a;
      }

      function playStudioChapterBeat(token) {
        if (token !== voState.runToken || !voState.playing || voState.paused) return;
        rebuildVoBeats();
        if (voState.idx >= voState.beats.length) { handleVoFinishedAll(); return; }
        const beat = voState.beats[voState.idx];
        const mapList = (typeof VOICEOVER_AUDIO_MAP === "object" && VOICEOVER_AUDIO_MAP) ? VOICEOVER_AUDIO_MAP[getVoMemoryKey()] : null;
        const chMeta = mapList && mapList[beat.chIdx];
        if (!chMeta || !chMeta.file) {
          speakCurrentBeatFallback(token);
          return;
        }

        voState.studioChIdx = beat.chIdx;
        voState.beatMemory[getVoMemoryKey()] = voState.idx;
        renderVoiceoverPanel();
        scrollActiveBeatIntoView();

        const a = ensureStudioAudio();
        const rate = Math.max(0.75, Math.min(1.5, Number(state.voRate) || 1.0));
        const seekTo = (chMeta.beats && chMeta.beats[beat.beatIdx]) ? chMeta.beats[beat.beatIdx][0] : 0;

        const startAtSeek = () => {
          if (token !== voState.runToken || !voState.playing || voState.paused) return;
          try {
            a.playbackRate = rate;
            if ("preservesPitch" in a) a.preservesPitch = true;
            if (Math.abs((a.currentTime || 0) - seekTo) > 0.25) a.currentTime = seekTo;
            const p = a.play();
            if (p && typeof p.catch === "function") {
              p.catch(() => {
                if (token !== voState.runToken) return;
                voState.studioAvailable = false;
                refreshVoVoices();
                speakCurrentBeatFallback(token);
              });
            }
          } catch (e) {
            speakCurrentBeatFallback(token);
          }
        };

        if (voState.studioLoadedFile !== chMeta.file) {
          voState.studioLoadedFile = chMeta.file;
          a.src = chMeta.file;
          const onReady = () => {
            a.removeEventListener("loadedmetadata", onReady);
            startAtSeek();
          };
          a.addEventListener("loadedmetadata", onReady);
          a.load();
        } else {
          startAtSeek();
        }
      }

      function speakCurrentBeatFallback(token) {
        if (token !== voState.runToken || !voState.playing || voState.paused) return;
        rebuildVoBeats();
        if (voState.idx >= voState.beats.length) {
          handleVoFinishedAll();
          return;
        }
        const beat = voState.beats[voState.idx];
        voState.beatMemory[getVoMemoryKey()] = voState.idx;

        const enteredNewChapter = voState.lastChSpoken >= 0 && beat.chIdx !== voState.lastChSpoken;
        voState.lastChSpoken = beat.chIdx;
        if (enteredNewChapter && typeof playVoiceoverChapterChime === "function") {
          playVoiceoverChapterChime(false);
        }

        renderVoiceoverPanel();
        scrollActiveBeatIntoView();

        const voice = getSelectedLocalVoice();
        const rate = Math.max(0.75, Math.min(1.5, Number(state.voRate) || 1.0));

        if (voice && typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined") {
          try {
            window.speechSynthesis.cancel();
            const spoken = formatForSpeech(beat.text);
            const utt = new SpeechSynthesisUtterance(spoken);
            utt.voice = voice;
            utt.lang = voice.lang || "en-US";
            utt.rate = rate;
            utt.pitch = isFemaleVoiceName(voice.name) ? 1.03 : 1.0;
            utt.volume = 1.0;

            const estMs = Math.max(6500, Math.min(38000, Math.round((spoken.split(/\s+/).length / (2.1 * rate)) * 1000) + 5500));
            clearVoTimers();
            voState.watchdogTimer = setTimeout(() => {
              if (token !== voState.runToken || !voState.playing || voState.paused) return;
              voState.idx++;
              speakCurrentBeatFallback(token);
            }, estMs);

            utt.onend = () => {
              clearVoTimers();
              if (token !== voState.runToken || !voState.playing || voState.paused) return;
              const nextBeat = voState.beats[voState.idx + 1];
              const chapterPause = nextBeat && nextBeat.chIdx !== beat.chIdx ? 480 : 240;
              voState.idx++;
              voState.fallbackTimer = setTimeout(() => speakCurrentBeatFallback(token), chapterPause);
            };
            utt.onerror = (ev) => {
              clearVoTimers();
              if (token !== voState.runToken) return;
              if (ev && (ev.error === "canceled" || ev.error === "interrupted")) return;
              voState.idx++;
              voState.fallbackTimer = setTimeout(() => speakCurrentBeatFallback(token), 240);
            };
            window.speechSynthesis.speak(utt);
            return;
          } catch (e) {}
        }

        // Guided Transcript auto-pacing fallback
        voState.transcriptOpen = true;
        renderVoiceoverPanel();
        scrollActiveBeatIntoView();
        const words = beat.text.split(/\s+/).length;
        const ms = Math.max(3200, Math.round((words / (2.8 * rate)) * 1000));
        clearVoTimers();
        voState.fallbackTimer = setTimeout(() => {
          if (token !== voState.runToken || !voState.playing || voState.paused) return;
          voState.idx++;
          speakCurrentBeatFallback(token);
        }, ms);
      }

      function startVoiceoverAt(beatIndex) {
        rebuildVoBeats();
        if (!voState.beats.length) return;
        voState.runToken++;
        clearVoTimers();
        stopStudioAudioElement();
        if (typeof window !== "undefined" && "speechSynthesis" in window) {
          try { window.speechSynthesis.cancel(); } catch (e) {}
        }
        voState.idx = Math.max(0, Math.min(voState.beats.length - 1, beatIndex));
        voState.lastChSpoken = voState.beats[voState.idx] ? voState.beats[voState.idx].chIdx : -1;
        voState.playing = true;
        voState.paused = false;
        if (typeof setVoiceoverDucking === "function") setVoiceoverDucking(true);
        const token = voState.runToken;
        if (isUsingStudioHumanVoice()) playStudioChapterBeat(token);
        else speakCurrentBeatFallback(token);
      }

      function toggleVoiceoverPlayPause() {
        if (voState.playing && !voState.paused) {
          voState.paused = true;
          clearVoTimers();
          if (isUsingStudioHumanVoice() && voState.studioAudio) {
            try { voState.studioAudio.pause(); } catch (e) {}
          } else if (typeof window !== "undefined" && "speechSynthesis" in window) {
            try { window.speechSynthesis.cancel(); } catch (e) {}
          }
          if (typeof setVoiceoverDucking === "function") setVoiceoverDucking(false);
          renderVoiceoverPanel();
          return;
        }
        if (voState.playing && voState.paused) {
          voState.paused = false;
          voState.runToken++;
          if (typeof setVoiceoverDucking === "function") setVoiceoverDucking(true);
          if (isUsingStudioHumanVoice() && voState.studioAudio && voState.studioLoadedFile) {
            voState.studioAudio.playbackRate = Math.max(0.75, Math.min(1.5, Number(state.voRate) || 1.0));
            const p = voState.studioAudio.play();
            if (p && typeof p.catch === "function") p.catch(() => playStudioChapterBeat(voState.runToken));
            renderVoiceoverPanel();
          } else if (isUsingStudioHumanVoice()) {
            playStudioChapterBeat(voState.runToken);
          } else {
            speakCurrentBeatFallback(voState.runToken);
          }
          return;
        }
        startVoiceoverAt(voState.idx || 0);
      }

      function scrollActiveBeatIntoView() {
        const activeEl = document.querySelector("#voTranscriptList .vo-beat-active");
        if (activeEl && typeof activeEl.scrollIntoView === "function") {
          activeEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      }

      function renderVoiceoverPanel() {
        const bar = document.getElementById("voiceoverBar");
        if (!bar) return;
        const script = rebuildVoBeats();
        const comp = COMPETENCIES.find(c => c.id === state.activeCompId) || COMPETENCIES[0];
        const total = voState.beats.length || 1;
        const activeBeat = voState.beats[voState.idx] || voState.beats[0];
        const activeChIdx = activeBeat ? activeBeat.chIdx : 0;
        const pct = voState.playing || voState.paused || voState.idx > 0 ? Math.round(((voState.idx + 1) / total) * 100) : 0;

        const playBtn = document.getElementById("voPlayBtn");
        const playLbl = document.getElementById("voPlayLbl");
        const eq = document.getElementById("voEqBars");
        const titleEl = document.getElementById("voTitle");
        const metaEl = document.getElementById("voMeta");
        const progEl = document.getElementById("voProgressBar");
        const modeLessonBtn = document.getElementById("voModeLessonBtn");
        const modeDomBtn = document.getElementById("voModeDomainBtn");
        const chWrap = document.getElementById("voChapterPills");
        const trBtn = document.getElementById("voTranscriptToggle");
        const trBox = document.getElementById("voTranscriptBox");
        const trList = document.getElementById("voTranscriptList");
        const rateSel = document.getElementById("voRateSel");
        const duckChk = document.getElementById("voDuckToggle");
        const autoChk = document.getElementById("voAutoNextToggle");

        if (titleEl) titleEl.textContent = script.title;
        if (metaEl) {
          const statusTxt = voState.playing
            ? (voState.paused ? `Paused · Part ${voState.idx + 1} of ${total}` : `Speaking · Part ${voState.idx + 1} of ${total}`)
            : (voState.idx > 0 ? `Resume at Part ${voState.idx + 1} of ${total} · ${script.durationLabel}` : `${script.durationLabel} · 4 chapters`);
          metaEl.textContent = statusTxt;
        }
        if (progEl) progEl.style.width = `${pct}%`;

        const isActivelySpeaking = voState.playing && !voState.paused;
        if (playLbl) playLbl.textContent = isActivelySpeaking ? "Pause" : ((voState.paused || voState.idx > 0) ? "Resume" : "Listen");
        if (playBtn) {
          playBtn.setAttribute("aria-pressed", isActivelySpeaking ? "true" : "false");
          playBtn.classList.toggle("bg-emerald-600", isActivelySpeaking);
          playBtn.classList.toggle("hover:bg-emerald-500", isActivelySpeaking);
          playBtn.classList.toggle("bg-sky-600", !isActivelySpeaking);
          playBtn.classList.toggle("hover:bg-sky-500", !isActivelySpeaking);
        }
        if (eq) eq.classList.toggle("vo-eq-on", isActivelySpeaking);

        const dRoman = ["", "I", "II", "III", "IV"][comp.domainNum] || "I";
        if (modeLessonBtn) {
          modeLessonBtn.textContent = `${comp.id} Guide`;
          modeLessonBtn.className = `px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${voState.mode === "lesson" ? "bg-sky-600 text-white shadow-sm" : "text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/10"}`;
        }
        if (modeDomBtn) {
          modeDomBtn.textContent = `Domain ${dRoman} Overview`;
          modeDomBtn.className = `px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${voState.mode === "domain" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/10"}`;
        }

        if (chWrap) {
          chWrap.innerHTML = "";
          (script.chapters || []).forEach((ch, cIdx) => {
            const firstBeatIdx = voState.beats.findIndex(b => b.chIdx === cIdx);
            const btn = document.createElement("button");
            btn.type = "button";
            const isCur = cIdx === activeChIdx && (voState.playing || voState.paused);
            btn.className = `px-2.5 py-1.5 rounded-xl border text-[11px] font-bold transition text-left truncate ${isCur ? "border-sky-500 bg-sky-500/15 text-sky-800 dark:text-sky-200" : "border-slate-200/90 dark:border-white/10 bg-white/70 dark:bg-white/[0.04] text-slate-600 dark:text-slate-300 hover:border-sky-400/60"}`;
            btn.textContent = ch.label;
            btn.addEventListener("click", () => {
              if (firstBeatIdx >= 0) startVoiceoverAt(firstBeatIdx);
            });
            chWrap.appendChild(btn);
          });
        }

        if (trBtn) trBtn.textContent = voState.transcriptOpen ? "Hide Transcript" : "Follow-Along Transcript";
        if (trBox) trBox.classList.toggle("hidden", !voState.transcriptOpen);

        if (trList && voState.transcriptOpen) {
          trList.innerHTML = "";
          let lastCh = -1;
          voState.beats.forEach((b, bIdx) => {
            if (b.chIdx !== lastCh) {
              lastCh = b.chIdx;
              const h = document.createElement("div");
              h.className = "text-[10px] font-mono font-extrabold uppercase tracking-wider text-sky-600 dark:text-sky-400 pt-2 first:pt-0";
              h.textContent = b.chLabel;
              trList.appendChild(h);
            }
            const pBtn = document.createElement("button");
            pBtn.type = "button";
            const isCurBeat = bIdx === voState.idx && (voState.playing || voState.paused);
            pBtn.className = `w-full text-left px-3 py-2 rounded-xl border text-xs sm:text-[13px] leading-relaxed transition ${isCurBeat ? "vo-beat-active border-sky-500/60 bg-sky-500/15 text-slate-900 dark:text-white font-semibold shadow-sm" : "border-transparent hover:border-slate-200 dark:hover:border-white/10 hover:bg-white/70 dark:hover:bg-white/[0.04] text-slate-600 dark:text-slate-300"}`;
            pBtn.textContent = b.text.replace(/\*([^*]+)\*/g, "$1");
            pBtn.addEventListener("click", () => startVoiceoverAt(bIdx));
            trList.appendChild(pBtn);
          });
        }

        if (rateSel) rateSel.value = String(state.voRate || 1);
        if (duckChk) duckChk.checked = state.voDuckAudio !== false;
        if (autoChk) autoChk.checked = Boolean(state.voAutoAdvance);
      }

      function initVoiceoverEngine() {
        refreshVoVoices();
        if (typeof window !== "undefined" && "speechSynthesis" in window) {
          try { window.speechSynthesis.addEventListener("voiceschanged", refreshVoVoices); } catch (e) {}
          window.addEventListener("beforeunload", () => stopVoiceover(true));
        }

        const bind = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener("click", fn); };
        bind("voPlayBtn", toggleVoiceoverPlayPause);
        bind("voStopBtn", () => {
          stopVoiceover(true);
          voState.idx = 0;
          voState.beatMemory[getVoMemoryKey()] = 0;
          renderVoiceoverPanel();
        });
        bind("voPrevBtn", () => {
          const prev = Math.max(0, voState.idx - 1);
          startVoiceoverAt(prev);
        });
        bind("voNextBtn", () => {
          rebuildVoBeats();
          const next = Math.min(voState.beats.length - 1, voState.idx + 1);
          startVoiceoverAt(next);
        });
        bind("voModeLessonBtn", () => {
          const comp = COMPETENCIES.find(c => c.id === state.activeCompId) || COMPETENCIES[0];
          stopVoiceover(true);
          voState.mode = "lesson";
          voState.targetKey = comp.id;
          voState.idx = voState.beatMemory[`lesson:${comp.id}`] || 0;
          renderVoiceoverPanel();
        });
        bind("voModeDomainBtn", () => {
          const comp = COMPETENCIES.find(c => c.id === state.activeCompId) || COMPETENCIES[0];
          stopVoiceover(true);
          voState.mode = "domain";
          voState.targetKey = comp.domainNum;
          voState.idx = voState.beatMemory[`domain:${comp.domainNum}`] || 0;
          renderVoiceoverPanel();
        });
        bind("voTranscriptToggle", () => {
          voState.transcriptOpen = !voState.transcriptOpen;
          renderVoiceoverPanel();
        });

        const rateSel = document.getElementById("voRateSel");
        if (rateSel) {
          rateSel.addEventListener("change", () => {
            state.voRate = Number(rateSel.value) || 1;
            saveState();
            if (voState.playing && !voState.paused) {
              if (isUsingStudioHumanVoice() && voState.studioAudio) {
                voState.studioAudio.playbackRate = Math.max(0.75, Math.min(1.5, state.voRate));
              } else {
                startVoiceoverAt(voState.idx);
              }
            }
          });
        }
        const voiceSel = document.getElementById("voVoiceSel");
        if (voiceSel) {
          voiceSel.addEventListener("change", () => {
            state.voVoiceURI = voiceSel.value || "";
            state.voVoiceManual = true;
            state.voStudioOptOut = (state.voVoiceURI !== STUDIO_VOICE_ID);
            saveState();
            refreshVoVoices();
            if (voState.playing && !voState.paused) startVoiceoverAt(voState.idx);
          });
        }
        const duckChk = document.getElementById("voDuckToggle");
        if (duckChk) {
          duckChk.addEventListener("change", () => {
            state.voDuckAudio = duckChk.checked;
            saveState();
            if (typeof applyAudioMixerSettings === "function") applyAudioMixerSettings(0.3);
          });
        }
        const autoChk = document.getElementById("voAutoNextToggle");
        if (autoChk) {
          autoChk.addEventListener("change", () => {
            state.voAutoAdvance = autoChk.checked;
            saveState();
          });
        }

        renderVoiceoverPanel();
      }
