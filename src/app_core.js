      const STORAGE_KEY = "aigp_learning_studio_v2";
      function triggerCompanionCelebration() {
        window.dispatchEvent(new CustomEvent("studio:streak"));
      }

      let questionBank = STARTER_BANK.slice();
      const state = {
        mode: "study",
        view: "learn",
        darkMode: true,
        highContrast: false,
        pomoMins: 25,
        autoScenicBreak: true,
        activeCompId: "I.A",
        activeStep: 0, // 0=Study Guide, 1=Hands-On Widget, 2=Make the Call, 3=Mastery Check
        completedComps: {},
        scenarioPicks: {},
        checkPicks: {},
        pracDomain: "ALL",
        pracComp: "ALL",
        pracFilter: "all", // all | unanswered | blindspots | missed | flagged | case
        pracInstant: false,
        pracHighlightQual: true,
        pracIdx: 0,
        pracOrder: [],
        pracAnswers: {},
        pracConfidence: {},
        pracFlags: {},
        pracTrapTags: {},
        pracStreak: 0,
        studyNotes: "",
        optOrders: {},
        struckOpts: {},
        showOrientation: true,
        audioVolume: 0.72,
        audioPadOn: true,
        audioSfxOn: true,
        voRate: 1,
        voVoiceURI: "",
        voVoiceManual: false,
        voStudioOptOut: false,
        voDuckAudio: true,
        voAutoAdvance: false,
        examHistory: [],
        exam: { active: false, paused: false, navOpen: false, navFilter: "all", revFilter: "missed", label: "", totalSec: 0, queue: [], idx: 0, answers: {}, flags: {}, sec: 0, timerId: null }
      };

      // Interactive widget transient states
      const wState = {
        iaRunCount: 0,
        iaActivePrin: 0,
        ibSelectedRole: 0,
        icStage: 0,
        iiaLawful: false, iiaMin: false, iiaAnon: false, iiaArt22: false,
        iibPicks: {},
        iicPicks: {},
        iidPicks: {},
        iiiaSel: 0,
        iiibDropRace: true, iiibRemoveProxy: false, iiibCleanSplit: false,
        iiicGates: { card: false, conf: false, inst: false, pmm: false },
        ivaPicks: {},
        ivbFixed: { train: false, swap: false, ip: false, sla: false },
        ivcMonth: 1, ivcKillOn: false, ivcShadowOn: false, ivcCommsOn: false
      };

      /* ============================================================
         CLIENT-SIDE SECURITY & SCHEMA HARDENING HELPERS
         - Prototype-pollution reviver (__proto__/constructor/prototype)
         - 5 MB file size & 500 custom-item DoS caps
         - Strict question & backup schema validation
         ============================================================ */
      const MAX_IMPORT_BYTES = 5 * 1024 * 1024;
      const MAX_CUSTOM_QUESTIONS = 500;
      const MAX_NOTES_CHARS = 50000;
      const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

      function safeJsonParse(raw) {
        if (typeof raw !== "string" || raw.length > MAX_IMPORT_BYTES) return null;
        return JSON.parse(raw, (key, value) => (FORBIDDEN_KEYS.has(key) ? undefined : value));
      }

      function sanitizePlainText(val, maxLen) {
        if (typeof val !== "string") return "";
        return val.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").slice(0, maxLen || 2000);
      }

      function validateAndSanitizeQuestion(item) {
        if (!item || typeof item !== "object" || Array.isArray(item)) return null;
        const id = sanitizePlainText(String(item.id || ""), 80).trim();
        const stem = sanitizePlainText(item.stem || item.question || "", 2400).trim();
        if (!id || !stem || !Array.isArray(item.options) || item.options.length < 2 || item.options.length > 6) return null;
        const cleanOpts = [];
        let corCount = 0;
        for (const o of item.options) {
          if (!o || typeof o !== "object") return null;
          const text = sanitizePlainText(o.text || "", 800).trim();
          if (!text) return null;
          const isCorrect = Boolean(o.isCorrect);
          if (isCorrect) corCount++;
          cleanOpts.push({ text, isCorrect, rationale: sanitizePlainText(o.rationale || "", 1200).trim() });
        }
        if (corCount !== 1) return null;
        const dNum = Number(item.domainNum);
        const domainNum = (dNum >= 1 && dNum <= 4) ? Math.floor(dNum) : 1;
        const validComp = typeof item.compId === "string" && COMPETENCIES.some(c => c.id === item.compId) ? item.compId : "";
        const clean = {
          id,
          domainNum,
          domainName: sanitizePlainText(item.domainName || `Domain ${domainNum}`, 120),
          compId: validComp,
          stem,
          options: cleanOpts,
          concept: sanitizePlainText(item.concept || "", 1600)
        };
        if (item.caseStudyId) {
          clean.caseStudyId = sanitizePlainText(String(item.caseStudyId), 80);
          clean.caseTitle = sanitizePlainText(item.caseTitle || "", 180);
          clean.caseBrief = sanitizePlainText(item.caseBrief || "", 2400);
        }
        return clean;
      }

      function sanitizePlainMap(obj, maxKeys, valCheck) {
        const out = Object.create(null);
        if (!obj || typeof obj !== "object" || Array.isArray(obj)) return {};
        let count = 0;
        for (const k of Object.keys(obj)) {
          if (FORBIDDEN_KEYS.has(k) || k.length > 100) continue;
          if (++count > (maxKeys || 1000)) break;
          const v = obj[k];
          if (!valCheck || valCheck(v)) out[k] = v;
        }
        return Object.assign({}, out);
      }

      function sanitizeExamHistory(arr) {
        if (!Array.isArray(arr)) return [];
        const out = [];
        for (const h of arr.slice(0, 10)) {
          if (!h || typeof h !== "object") continue;
          const total = Math.max(1, Math.min(200, Math.floor(Number(h.total) || 1)));
          const cor = Math.max(0, Math.min(total, Math.floor(Number(h.cor) || 0)));
          const pct = Math.max(0, Math.min(100, Math.round(Number(h.pct) || (cor / total) * 100)));
          const scaled = Math.max(100, Math.min(500, Math.round(Number(h.scaled) || (100 + (cor / total) * 400))));
          out.push({
            label: sanitizePlainText(h.label || "Mock Exam", 60),
            date: sanitizePlainText(h.date || "", 32),
            cor, total, pct, scaled, pass: scaled >= 300
          });
        }
        return out;
      }

      let storageWarned = false;
      function saveState() {
        try {
          const starterIds = new Set(STARTER_BANK.map(q => q.id));
          localStorage.setItem(STORAGE_KEY, JSON.stringify({
            darkMode: state.darkMode,
            highContrast: state.highContrast,
            pomoMins: state.pomoMins,
            autoScenicBreak: state.autoScenicBreak,
            activeCompId: state.activeCompId,
            activeStep: state.activeStep,
            completedComps: state.completedComps,
            scenarioPicks: state.scenarioPicks,
            checkPicks: state.checkPicks,
            pracAnswers: state.pracAnswers,
            pracConfidence: state.pracConfidence,
            pracFlags: state.pracFlags,
            pracTrapTags: state.pracTrapTags,
            pracInstant: state.pracInstant,
            pracHighlightQual: state.pracHighlightQual,
            pracStreak: state.pracStreak,
            studyNotes: sanitizePlainText(state.studyNotes, MAX_NOTES_CHARS),
            showOrientation: state.showOrientation,
            audioVolume: state.audioVolume,
            audioPadOn: state.audioPadOn,
            audioSfxOn: state.audioSfxOn,
            voRate: state.voRate,
            voVoiceURI: state.voVoiceURI,
            voVoiceManual: state.voVoiceManual,
            voStudioOptOut: state.voStudioOptOut,
            voDuckAudio: state.voDuckAudio,
            voAutoAdvance: state.voAutoAdvance,
            examHistory: state.examHistory.slice(0, 10),
            customQuestions: questionBank.filter(q => !starterIds.has(q.id)).slice(0, MAX_CUSTOM_QUESTIONS)
          }));
        } catch (e) {
          if (!storageWarned && typeof showToast === "function") {
            storageWarned = true;
            showToast("Browser localStorage is full or restricted — use Export .json to save progress.");
          }
        }
      }

      function loadState() {
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          if (raw) {
            const p = safeJsonParse(raw);
            if (p && typeof p === "object") {
              if (typeof p.darkMode === "boolean") state.darkMode = p.darkMode;
              if (typeof p.highContrast === "boolean") state.highContrast = p.highContrast;
              if (p.pomoMins === 25 || p.pomoMins === 50) state.pomoMins = p.pomoMins;
              if (typeof p.autoScenicBreak === "boolean") state.autoScenicBreak = p.autoScenicBreak;
              if (typeof p.activeCompId === "string" && COMPETENCIES.some(c => c.id === p.activeCompId)) state.activeCompId = p.activeCompId;
              if (typeof p.activeStep === "number" && p.activeStep >= 0 && p.activeStep <= 3) state.activeStep = Math.floor(p.activeStep);
              if (typeof p.showOrientation === "boolean") state.showOrientation = p.showOrientation;
              if (typeof p.audioVolume === "number") state.audioVolume = Math.max(0.1, Math.min(1.0, p.audioVolume));
              if (typeof p.audioPadOn === "boolean") state.audioPadOn = p.audioPadOn;
              if (typeof p.audioSfxOn === "boolean") state.audioSfxOn = p.audioSfxOn;
              if (typeof p.voRate === "number" && p.voRate >= 0.75 && p.voRate <= 1.5) state.voRate = p.voRate;
              if (typeof p.voVoiceURI === "string") state.voVoiceURI = sanitizePlainText(p.voVoiceURI, 160);
              if (typeof p.voVoiceManual === "boolean") state.voVoiceManual = p.voVoiceManual;
              if (typeof p.voStudioOptOut === "boolean") state.voStudioOptOut = p.voStudioOptOut;
              if (typeof p.voDuckAudio === "boolean") state.voDuckAudio = p.voDuckAudio;
              if (typeof p.voAutoAdvance === "boolean") state.voAutoAdvance = p.voAutoAdvance;
              if (typeof p.pracInstant === "boolean") state.pracInstant = p.pracInstant;
              if (typeof p.pracHighlightQual === "boolean") state.pracHighlightQual = p.pracHighlightQual;
              if (typeof p.pracStreak === "number") state.pracStreak = Math.max(0, Math.floor(p.pracStreak));
              if (typeof p.studyNotes === "string") state.studyNotes = sanitizePlainText(p.studyNotes, MAX_NOTES_CHARS);
              state.completedComps = sanitizePlainMap(p.completedComps, 40, v => typeof v === "boolean");
              state.scenarioPicks = sanitizePlainMap(p.scenarioPicks, 80, v => typeof v === "number" && v >= 0 && v < 10);
              state.checkPicks = sanitizePlainMap(p.checkPicks, 200, v => typeof v === "number" && v >= 0 && v < 10);
              state.pracAnswers = sanitizePlainMap(p.pracAnswers, 1000, v => v && typeof v === "object");
              state.pracConfidence = sanitizePlainMap(p.pracConfidence, 1000, v => v === "low" || v === "med" || v === "high" || v === "guess" || v === "unsure" || v === "confident");
              state.pracFlags = sanitizePlainMap(p.pracFlags, 1000, v => typeof v === "boolean");
              state.pracTrapTags = sanitizePlainMap(p.pracTrapTags, 2000, v => typeof v === "string" && v.length <= 40);
              state.examHistory = sanitizeExamHistory(p.examHistory);
              if (Array.isArray(p.customQuestions) && p.customQuestions.length) {
                const seen = new Set(STARTER_BANK.map(q => q.id));
                const cleaned = [];
                for (const item of p.customQuestions.slice(0, MAX_CUSTOM_QUESTIONS)) {
                  const q = validateAndSanitizeQuestion(item);
                  if (q && !seen.has(q.id)) { seen.add(q.id); cleaned.push(q); }
                }
                questionBank = STARTER_BANK.concat(cleaned);
              }
            }
          }
        } catch (e) {}
        const volEl = document.getElementById("audioVolSlider");
        const volPct = document.getElementById("audioVolPct");
        const padEl = document.getElementById("audioPadToggle");
        const sfxEl = document.getElementById("audioSfxToggle");
        const instEl = document.getElementById("pracInstantToggle");
        const qualEl = document.getElementById("pracQualToggle");
        const hcEl = document.getElementById("highContrastToggle");
        const asEl = document.getElementById("autoScenicToggle");
        const pct = Math.round(state.audioVolume * 100);
        if (volEl) volEl.value = String(pct);
        if (volPct) volPct.textContent = pct + "%";
        if (padEl) padEl.checked = state.audioPadOn;
        if (sfxEl) sfxEl.checked = state.audioSfxOn;
        if (instEl) instEl.checked = state.pracInstant;
        if (qualEl) qualEl.checked = state.pracHighlightQual;
        if (hcEl) hcEl.checked = state.highContrast;
        if (asEl) asEl.checked = state.autoScenicBreak;
        pomoSec = state.pomoMins * 60;
        if (typeof syncPomoModeUI === "function") syncPomoModeUI();
        if (typeof updatePomoUI === "function") updatePomoUI();
        syncOrientationBanner();
        applyTheme();
      }

      function applyTheme() {
        document.documentElement.classList.toggle("dark", state.darkMode && state.mode === "study");
        document.body.classList.toggle("exam-focus-mode", state.mode === "exam");
        document.body.classList.toggle("high-contrast", Boolean(state.highContrast));
        const nightSky = document.getElementById("welcomeNightSky");
        const daySky = document.getElementById("welcomeDaySky");
        if (nightSky && daySky) {
          nightSky.style.display = state.darkMode ? "" : "none";
          daySky.style.display = state.darkMode ? "none" : "";
        }
        const nightProps = document.getElementById("welcomeNightProps");
        const dayProps = document.getElementById("welcomeDayProps");
        if (nightProps && dayProps) {
          nightProps.style.display = state.darkMode ? "" : "none";
          dayProps.style.display = state.darkMode ? "none" : "";
        }
        if (typeof updateRainAudioBtnUI === "function") updateRainAudioBtnUI();
      }

      function showToast(msg) {
        const t = document.getElementById("toast");
        t.textContent = msg;
        t.classList.remove("hidden");
        clearTimeout(t._t);
        t._t = setTimeout(() => t.classList.add("hidden"), 2600);
      }

      function esc(s) {
        return String(s == null ? "" : s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
      }

      function getShuffledOrder(key, len) {
        if (!state.optOrders[key] || state.optOrders[key].length !== len) {
          const arr = Array.from({ length: len }, (_, i) => i);
          for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
          }
          state.optOrders[key] = arr;
        }
        return state.optOrders[key];
      }

      function mdBold(s) {
        return esc(s)
          .replace(/\*\*(.+?)\*\*/g, '<strong class="text-slate-900 dark:text-white">$1</strong>')
          .replace(/\*(.+?)\*/g, '<em>$1</em>')
          .replace(/`(.+?)`/g, '<code class="px-1 py-0.5 rounded bg-slate-200/80 dark:bg-white/10 font-mono text-[0.88em]">$1</code>');
      }

      // Build glossary alias regex once (sorted longest first so multi-word terms win)
      const GLOSS_MATCHERS = (() => {
        const pairs = [];
        GLOSSARY.forEach((g, idx) => {
          const list = Array.isArray(g.aliases) && g.aliases.length ? g.aliases : [g.term];
          list.forEach(a => pairs.push({ alias: a, idx }));
        });
        pairs.sort((a, b) => b.alias.length - a.alias.length);
        const map = new Map();
        const escaped = [];
        pairs.forEach(p => {
          const key = p.alias.toLowerCase();
          if (!map.has(key)) {
            map.set(key, p.idx);
            escaped.push(p.alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
          }
        });
        return {
          map,
          regex: new RegExp(`(?<![A-Za-z0-9])(${escaped.join("|")})(?![A-Za-z0-9])`, "gi")
        };
      })();

      function mdRich(s, seenSet) {
        const html = mdBold(s);
        const used = seenSet || new Set();
        // Split by HTML tags so we NEVER replace inside tag markup
        return html.split(/(<[^>]+>)/g).map(part => {
          if (!part || part.startsWith("<")) return part;
          return part.replace(GLOSS_MATCHERS.regex, (match) => {
            const idx = GLOSS_MATCHERS.map.get(match.toLowerCase());
            if (idx === undefined || used.has(idx)) return match;
            used.add(idx);
            return `<button type="button" class="gloss-term" data-gloss-idx="${idx}" title="Click for plain-English definition">${match}</button>`;
          });
        }).join("");
      }

      function showGlossPopover(idx, anchorEl) {
        const g = GLOSSARY[idx];
        if (!g) return;
        const pop = document.getElementById("glossPopover");
        document.getElementById("glossPopDomain").textContent = `BoK ${g.domain}`;
        document.getElementById("glossPopTerm").textContent = g.term;
        document.getElementById("glossPopDef").textContent = g.def;
        document.getElementById("glossPopEx").textContent = g.example || "";
        document.getElementById("glossPopExWrap").classList.toggle("hidden", !g.example);
        pop.classList.remove("hidden");
        const rect = anchorEl.getBoundingClientRect();
        const popW = Math.min(320, window.innerWidth - 24);
        const left = Math.max(12, Math.min(rect.left, window.innerWidth - popW - 12));
        const below = rect.bottom + 10 + 185 < window.innerHeight;
        const top = below ? (rect.bottom + 8) : Math.max(12, rect.top - 185);
        pop.style.left = `${left}px`;
        pop.style.top = `${top}px`;
      }

      function hideGlossPopover() {
        document.getElementById("glossPopover").classList.add("hidden");
      }

      document.addEventListener("click", (e) => {
        const gt = e.target.closest && e.target.closest(".gloss-term");
        if (gt) {
          e.stopPropagation();
          showGlossPopover(Number(gt.dataset.glossIdx), gt);
          return;
        }
        const pop = document.getElementById("glossPopover");
        if (pop && !pop.classList.contains("hidden") && !pop.contains(e.target)) {
          hideGlossPopover();
        }
        const mixPop = document.getElementById("audioMixPopover");
        const mixBtn = document.getElementById("audioMixBtn");
        if (mixPop && !mixPop.classList.contains("hidden") && !mixPop.contains(e.target) && e.target !== mixBtn) {
          mixPop.classList.add("hidden");
        }
      });
      document.getElementById("glossPopClose").onclick = hideGlossPopover;

      function syncOrientationBanner() {
        const banner = document.getElementById("orientationBanner");
        if (!banner) return;
        const show = state.showOrientation;
        banner.classList.toggle("hidden", !show);
      }

      document.getElementById("toggleOrientationBtn").onclick = () => {
        state.showOrientation = !state.showOrientation;
        saveState();
        syncOrientationBanner();
      };
      document.getElementById("closeOrientationBtn").onclick = () => {
        state.showOrientation = false;
        saveState();
        syncOrientationBanner();
      };

      function setView(v) {
        state.view = v;
        if (v === "exam" && state.exam.active) {
          state.mode = "exam";
          applyTheme();
        } else if (state.mode === "exam") {
          state.mode = "study";
          applyTheme();
        }
        document.getElementById("viewLearn").classList.toggle("hidden", v !== "learn");
        document.getElementById("viewPractice").classList.toggle("hidden", v !== "practice");
        document.getElementById("viewExam").classList.toggle("hidden", v !== "exam");
        ["Learn","Practice","Exam"].forEach(k => {
          const btn = document.getElementById("tab" + k);
          const on = v === k.toLowerCase();
          btn.classList.toggle("active", on);
          btn.classList.toggle("text-slate-700", !on);
          btn.classList.toggle("dark:text-slate-100", !on);
        });
        hideGlossPopover();
        if (v === "learn") renderCourse();
        else if (v === "practice") renderPractice();
        else if (v === "exam" && !state.exam.active) renderExamLobbyHistory();
      }

      /* ============================================================
         SLIDE-OVER 1-PAGE CRAM SHEET & SEARCHABLE A-Z GLOSSARY
         ============================================================ */
      /* ============================================================
         AIGP-UNIQUE FEATURE 1: EU AI ACT & GLOBAL AI LAW TRIAGE WORKBENCH
         AIGP-UNIQUE FEATURE 2: 5-STAGE AI LIFECYCLE & ARTIFACT MAPPER
         ============================================================ */
      let drawerTab = "cram";
      let triageCaseIdx = 0;
      let triageRole = "deployer"; // "provider" | "deployer" | "modifier"
      let triageScope = "eu";      // "eu" | "us"
      let lifecycleStageIdx = 0;
      let lifecycleRole = "all";   // "all" | "gov" | "legal" | "ml" | "proc"

      const AIGP_LAW_TRIAGE_CASES = [
        {
          id: "hr_screening",
          label: "HR Resume Screening & Hiring AI",
          tier: "HIGH-RISK",
          tierColor: "amber",
          article: "EU AI Act Annex III (4) — Employment & Worker Management",
          fine: "Up to \u20AC15M or 3% global annual turnover",
          clock: "Aug 2026 (24 months)",
          compId: "II.C",
          providerDuties: [
            "Maintain Quality Management System (QMS) & Risk Management System across lifecycle (Art. 9 & 17).",
            "Train/validate on representative, bias-tested datasets (Art. 10) and compile Annex IV technical documentation.",
            "Complete Conformity Assessment (self-assessment for Annex III HR), affix CE marking, and register in EU AI Database.",
            "Provide clear Instructions for Use so deployers understand accuracy limits, fairness metrics, and human-oversight controls."
          ],
          deployerDuties: [
            "Inform workers & worker representatives before putting the high-risk AI system into workplace use (Art. 26(7)).",
            "Assign competent human oversight with authority to override or halt automated candidate rejections (Art. 26(2)).",
            "Ensure input data is relevant & representative, keep automatically generated logs for at least 6 months, and monitor for drift.",
            "Conduct a GDPR DPIA (Art. 35) and honor GDPR Art. 22 rights (human intervention & explanation for solely automated decisions)."
          ],
          usParallel: "EEOC / Title VII disparate-impact liability (4/5ths rule), NYC Local Law 144 (annual independent bias audit + candidate notice), and Colorado AI Act (reasonable care, impact assessment & consumer appeal rights).",
          frameworks: "GDPR Art. 22 & 35 (DPIA) \u00B7 NIST AI RMF (MAP & MEASURE) \u00B7 ISO/IEC 42001 (A.6 / A.7)",
          examTrap: "A deployer cannot outsource employment-discrimination liability to an AI vendor. Even when buying off-the-shelf HR AI, the employer owns worker notice, human oversight, and disparate-impact compliance."
        },
        {
          id: "workplace_emotion",
          label: "Workplace / School Emotion Recognition AI",
          tier: "PROHIBITED",
          tierColor: "rose",
          article: "EU AI Act Art. 5(1)(f) — Unacceptable Risk Practice",
          fine: "Up to \u20AC35M or 7% global annual turnover (highest tier)",
          clock: "Feb 2025 (6 months — ALREADY IN FORCE)",
          compId: "II.C",
          providerDuties: [
            "BANNED from placing on the EU market or putting into service for workplace or educational emotion inference.",
            "Narrow statutory exception ONLY for strict medical or safety reasons (e.g., detecting pilot/driver drowsiness, not employee engagement)."
          ],
          deployerDuties: [
            "PROHIBITED from deploying emotion-inference AI on employees or students in the EU — even with employee consent (power imbalance invalidates consent).",
            "Must immediately halt/decommission any call-center tone-scoring or webcam attentiveness tracking unless strictly medical/safety."
          ],
          usParallel: "High FTC Section 5 unfair/deceptive enforcement risk, state biometric laws (Illinois BIPA consent & private right of action), and severe union/labor relations exposure.",
          frameworks: "EU AI Act Art. 5 \u00B7 GDPR Art. 6/9 (special category biometric data & invalid workplace consent) \u00B7 OECD Human-Centered Values",
          examTrap: "Do NOT classify workplace emotion recognition as merely 'High-Risk' or 'Limited Risk' — unless strictly for medical/safety purposes, Art. 5(1)(f) bans it outright in the EU."
        },
        {
          id: "credit_scoring",
          label: "Consumer Creditworthiness & Loan Scoring AI",
          tier: "HIGH-RISK",
          tierColor: "amber",
          article: "EU AI Act Annex III (5)(b) — Essential Private Services",
          fine: "Up to \u20AC15M or 3% global annual turnover",
          clock: "Aug 2026 (24 months)",
          compId: "II.C",
          providerDuties: [
            "Build & document lifecycle Risk Management (Art. 9), dataset bias/proxy testing (Art. 10), and Annex IV technical docs.",
            "Complete Conformity Assessment, affix CE mark, and provide deployers clear explainability & monitoring instructions.",
            "Note narrow carve-out: AI used solely for detecting financial fraud is NOT classified as High-Risk under Annex III (5)(b)."
          ],
          deployerDuties: [
            "MANDATORY Fundamental Rights Impact Assessment (FRIA, Art. 27) — explicitly triggered for private entities evaluating creditworthiness or life/health insurance risk!",
            "Provide affected consumers a clear right to explanation (Art. 86) plus GDPR Art. 22 human review.",
            "Assign trained human oversight, retain logs (>= 6 months), and monitor for post-deployment bias or drift."
          ],
          usParallel: "Equal Credit Opportunity Act (ECOA) & Regulation B (specific principal adverse-action reasons required — 'black box' is no defense), FCRA, FTC Act, and Colorado AI Act consequential-decision duties.",
          frameworks: "EU AI Act Art. 27 (FRIA) & Art. 86 \u00B7 GDPR Art. 22/35 \u00B7 NIST AI RMF MEASURE (explainability)",
          examTrap: "Candidates often think FRIA (Art. 27) applies ONLY to public bodies. Remember the key private-sector trigger: creditworthiness scoring and life/health insurance pricing!"
        },
        {
          id: "social_scoring",
          label: "General-Purpose Social Scoring System",
          tier: "PROHIBITED",
          tierColor: "rose",
          article: "EU AI Act Art. 5(1)(c) — Social Scoring Ban",
          fine: "Up to \u20AC35M or 7% global annual turnover",
          clock: "Feb 2025 (6 months — ALREADY IN FORCE)",
          compId: "II.C",
          providerDuties: [
            "Strictly PROHIBITED from developing for or placing on the EU market any system evaluating people by social behavior/personality to cause unjustified or disproportionate detrimental treatment."
          ],
          deployerDuties: [
            "Strictly PROHIBITED for BOTH public authorities AND private companies in the EU.",
            "Cannot be cured by transparency notices, opt-in consent, or a FRIA — the use case itself is outlawed."
          ],
          usParallel: "Severe FTC Section 5 unfairness liability, FCRA consumer-reporting violations if used for eligibility, and reputational/ethical governance veto.",
          frameworks: "EU AI Act Art. 5 \u00B7 OECD Human Rights & Democratic Values \u00B7 NIST GOVERN (organizational risk tolerance)",
          examTrap: "Unlike some earlier drafts, the final EU AI Act bans social scoring by BOTH public AND private organizations."
        },
        {
          id: "medical_device",
          label: "AI Medical Diagnostic Imaging Device",
          tier: "HIGH-RISK (ANNEX I)",
          tierColor: "amber",
          article: "EU AI Act Art. 6(1) & Annex I — Regulated Safety Component (MDR)",
          fine: "Up to \u20AC15M or 3% global annual turnover",
          clock: "Aug 2027 (36 months — extended Annex I clock!)",
          compId: "II.C",
          providerDuties: [
            "Must undergo THIRD-PARTY Notified Body conformity assessment integrated with EU Medical Device Regulation (MDR) — self-assessment is NOT enough.",
            "Maintain clinical validation, QMS, post-market monitoring plan, and serious incident reporting."
          ],
          deployerDuties: [
            "Operate strictly within clinical Instructions for Use with qualified clinician-in-the-loop oversight.",
            "Report serious incidents/malfunctions promptly to provider and competent authorities; protect special-category health data (GDPR Art. 9)."
          ],
          usParallel: "FDA SaMD (Software as a Medical Device) premarket clearance/approval, Predetermined Change Control Plan (PCCP) for adaptive updates, and HIPAA Privacy/Security Rules.",
          frameworks: "EU AI Act Annex I (36 mo) \u00B7 GDPR Art. 9 (Health Data) \u00B7 ISO 13485 & ISO/IEC 42001",
          examTrap: "Watch the TWO key Annex I exam traps: (1) Annex I safety products get 36 months (Aug 2027), not 24 months; (2) they require third-party Notified Body conformity assessment."
        },
        {
          id: "customer_chatbot",
          label: "Customer Support Chatbot / Synthetic Media",
          tier: "LIMITED RISK",
          tierColor: "sky",
          article: "EU AI Act Art. 50 — Transparency Obligations",
          fine: "Up to \u20AC15M or 3% global annual turnover",
          clock: "Aug 2026 (24 months)",
          compId: "II.C",
          providerDuties: [
            "Design the chatbot so natural persons are clearly informed they are interacting with an AI system (unless obvious from context).",
            "For synthetic audio/image/video/text generators: embed machine-readable provenance/watermark metadata (Art. 50(2))."
          ],
          deployerDuties: [
            "Clearly disclose deepfakes or AI-generated public-interest text (unless human editorial review/responsibility applies).",
            "Protect customer chat logs under GDPR (purpose limitation, retention caps, opt-out from model retraining)."
          ],
          usParallel: "FTC deceptive-practices enforcement (impersonating humans or fake endorsements), state bot-disclosure laws (e.g., California SB 1001), and copyright/IP output governance.",
          frameworks: "EU AI Act Art. 50 \u00B7 GDPR Art. 13 (Privacy Notice) \u00B7 NIST AI RMF MAP/MANAGE",
          examTrap: "A standard customer-service chatbot is Limited Risk (transparency notice), NOT High-Risk — UNLESS it makes high-risk decisions like credit denial or employment termination!"
        },
        {
          id: "gpai_standard",
          label: "General-Purpose AI (GPAI) Foundation Model",
          tier: "GPAI (STANDARD)",
          tierColor: "indigo",
          article: "EU AI Act Art. 53 — GPAI Model Provider Obligations",
          fine: "Up to \u20AC15M or 3% global annual turnover (enforced by EU AI Office)",
          clock: "Aug 2025 (12 months — ALREADY IN FORCE)",
          compId: "II.C",
          providerDuties: [
            "Maintain up-to-date technical documentation (Annex XI) for the EU AI Office and national authorities.",
            "Supply downstream integration documentation (Annex XII) so deployers/downstream providers can comply.",
            "Publish a sufficiently detailed summary of training data content AND maintain an EU Copyright Directive opt-out (TDM) policy.",
            "Open-source GPAI exemption: models under free/open-source licenses are exempt from Annex XI/XII docs (unless systemic risk), but MUST STILL publish training summary & copyright policy!"
          ],
          deployerDuties: [
            "If you integrate a GPAI model into a High-Risk use case (e.g., HR or credit), YOU become the High-Risk Provider for that downstream system!",
            "Verify vendor copyright/IP indemnification, data-retention/no-training clauses, and downstream documentation."
          ],
          usParallel: "U.S. copyright & fair-use litigation risk on training data, FTC transparency/substantiation rules, and enterprise vendor AI contract governance (BoK IV.B).",
          frameworks: "EU AI Act Art. 53 \u00B7 NIST GenAI Profile (AI 600-1) \u00B7 ISO/IEC 42001",
          examTrap: "Even open-source GPAI models are NOT exempt from publishing a training-data summary and respecting EU copyright text-and-data-mining (TDM) opt-outs!"
        },
        {
          id: "gpai_systemic",
          label: "Frontier GPAI Model (> 10\u00B2\u2075 FLOPs Compute)",
          tier: "GPAI SYSTEMIC RISK",
          tierColor: "rose",
          article: "EU AI Act Art. 51 & Art. 55 — Systemic Risk GPAI",
          fine: "Up to \u20AC15M or 3% global annual turnover (EU AI Office)",
          clock: "Aug 2025 (12 months — ALREADY IN FORCE)",
          compId: "II.C",
          providerDuties: [
            "ALL standard Art. 53 GPAI duties (docs, copyright policy, training summary) PLUS NO open-source exemption!",
            "Notify the European Commission within 2 weeks of meeting the 10^25 FLOPs compute threshold.",
            "Perform standardized model evaluations and adversarial red-teaming to assess & mitigate systemic risks.",
            "Track and report serious incidents to the EU AI Office and enforce heightened cybersecurity for model weights."
          ],
          deployerDuties: [
            "Verify provider's systemic-risk evaluation reports, acceptable-use boundaries, and downstream safety guardrails.",
            "Conduct domain-specific red-teaming and prompt-injection/jailbreak testing before enterprise rollout."
          ],
          usParallel: "NIST AI Safety Institute / GenAI Profile red-teaming norms, frontier compute & bio/cyber risk evaluations, and enterprise third-party model risk management.",
          frameworks: "EU AI Act Art. 51/55 \u00B7 NIST AI 600-1 (GenAI Profile) \u00B7 OWASP LLM Top 10",
          examTrap: "Memorize the exact statutory threshold: > 10^25 FLOPs training compute presumes Systemic Risk, triggering mandatory adversarial red-teaming and removing the open-source exemption."
        },
        {
          id: "spam_inventory",
          label: "Email Spam Filter / Warehouse Inventory Forecast",
          tier: "MINIMAL RISK",
          tierColor: "emerald",
          article: "EU AI Act — Outside High-Risk / Prohibited / Art. 50 Scopes",
          fine: "No EU AI Act mandatory fines (general laws still apply)",
          clock: "Voluntary Codes of Conduct (Art. 95) + AI Literacy (Art. 4, Feb 2025)",
          compId: "II.C",
          providerDuties: [
            "No EU AI Act conformity assessment or CE marking required.",
            "Still required under Art. 4 (Feb 2025) to ensure sufficient AI literacy for staff operating or overseeing AI systems.",
            "Voluntary adoption of Codes of Conduct (Art. 95) and ISO/IEC 42001 / NIST AI RMF best practices."
          ],
          deployerDuties: [
            "Ensure staff AI literacy (Art. 4) and include the system in your enterprise AI Inventory so scope creep is caught early.",
            "Apply baseline cybersecurity, data-minimization, and accuracy monitoring proportionate to business impact."
          ],
          usParallel: "General consumer protection, cybersecurity, and corporate governance best practices (no sector-specific high-risk AI mandate).",
          frameworks: "EU AI Act Art. 4 (AI Literacy) & Art. 95 \u00B7 ISO/IEC 42001 (AIMS Inventory)",
          examTrap: "Minimal Risk does NOT mean 'zero obligations forever' — EU AI Act Art. 4 (AI Literacy) applies broadly across providers and deployers, and GDPR still applies whenever personal data is processed."
        },
        {
          id: "south_korea_ai",
          label: "South Korea High-Impact / High-Performance AI (NEW v2.1)",
          tier: "HIGH-IMPACT / >=10\u00B2\u2076 FLOPs",
          tierColor: "indigo",
          article: "South Korea AI Basic Act (Effective Jan 2026 — MSIT Oversight)",
          fine: "Administrative fines up to 30 million KRW (~$21,000)",
          clock: "Effective January 2026 (Added in BoK v2.1)",
          compId: "II.C",
          providerDuties: [
            "Provide advance notice and synthetic-content labeling for Generative AI and High-Impact AI (healthcare, energy, transport, hiring, biometrics).",
            "For High-Performance AI (>= 10^26 cumulative training FLOPs — 10x higher than EU's 10^25 threshold!), maintain risk identification, mitigation, and safety oversight under MSIT.",
            "Foreign operators MUST appoint a Korean local agent if exceeding 1 trillion KRW total revenue, 10 billion KRW Korean AI revenue, or 1 million daily Korean users."
          ],
          deployerDuties: [
            "Ensure user protection measures, meaningful human oversight, and clear outcome explanations for High-Impact AI deployments.",
            "Confirm upstream vendors have fulfilled MSIT transparency and synthetic-labeling obligations."
          ],
          usParallel: "Contrasts with U.S. sectoral enforcement (FTC/EEOC/FDA) and state laws (Colorado AI Act, California SB 942/AB 2013/SB 53, Utah AI Policy Act, Texas TRAIGA).",
          frameworks: "South Korea AI Basic Act (MSIT) \u00B7 EU AI Act GPAI Comparison (10^25 vs 10^26 FLOPs) \u00B7 ISO/IEC 42001",
          examTrap: "Do NOT mix up the compute thresholds: EU AI Act Systemic Risk GPAI = > 10^25 FLOPs; South Korea High-Performance AI = >= 10^26 FLOPs (10x higher!)."
        }
      ];

      const AIGP_LIFECYCLE_STAGES = [
        {
          id: "plan",
          num: "1",
          title: "Plan, Scope & Inventory",
          bok: "I.B \u00B7 I.C \u00B7 III.A",
          compId: "III.A",
          nist: "GOVERN & MAP",
          iso: "ISO 42001 Cl. 4\u20136 (Context, Leadership, Risk Planning)",
          summary: "Define the business problem, decide whether AI is even the right tool, register the use case in the AI Inventory, and classify regulatory risk BEFORE writing code or signing a contract.",
          artifacts: [
            { name: "Enterprise AI Inventory Entry", role: "gov", roleLabel: "AI Governance Lead", desc: "Logs system owner, purpose, risk tier, data types, and third-party dependencies so shadow AI cannot proliferate." },
            { name: "Business Case & AI Suitability Check", role: "gov", roleLabel: "AI Governance Lead", desc: "Confirms a simpler deterministic rule-based tool would not solve the problem more safely and transparently." },
            { name: "Initial Regulatory & Risk-Tier Triage", role: "legal", roleLabel: "Legal / Privacy (DPO)", desc: "Screens for EU AI Act Art. 5 bans, Annex III High-Risk triggers, GDPR Art. 22, and sectoral laws (HIPAA, ECOA, FDA)." },
            { name: "Stakeholder Impact Scoping", role: "gov", roleLabel: "AI Governance Lead", desc: "Identifies affected populations (applicants, patients, minors) and establishes clear human-oversight design requirements." }
          ],
          examTrap: "Never wait until pre-launch to check if a use case is prohibited or high-risk. Risk classification and AI Inventory registration belong in Stage 1 (Plan & Scope)."
        },
        {
          id: "data",
          num: "2",
          title: "Data Collection & Design",
          bok: "II.A \u00B7 III.B",
          compId: "III.B",
          nist: "MAP & MEASURE",
          iso: "ISO 42001 Cl. 8 & Annex A.7 (Data for AI Systems)",
          summary: "Establish lawful basis for training data, audit for historical/proxy bias, protect privacy via minimization/anonymization, and split train/validation/test sets cleanly to prevent data leakage.",
          artifacts: [
            { name: "DPIA (Data Protection Impact Assessment)", role: "legal", roleLabel: "Legal / Privacy (DPO)", desc: "Mandatory under GDPR Art. 35 for high-risk processing/profiling; evaluates lawful basis, necessity, and data-subject rights." },
            { name: "Data Lineage & Provenance Sheet (Datasheet)", role: "ml", roleLabel: "ML Engineering", desc: "Documents dataset origins, licensing/copyright clearances, consent/opt-out status, and collection dates." },
            { name: "Proxy-Variable & Representation Bias Audit", role: "ml", roleLabel: "ML Engineering", desc: "Detects correlated proxies (e.g., ZIP code proxying for protected class) — simply dropping the sensitive column does NOT remove bias!" },
            { name: "Strict Train / Validation / Test Split Policy", role: "ml", roleLabel: "ML Engineering", desc: "Locks away holdout test data before feature scaling/imputation to prevent data leakage and inflated accuracy." }
          ],
          examTrap: "Dropping 'race' or 'gender' from training features does NOT guarantee fairness — correlated proxy variables (ZIP code, school name, gap in resume) recreate disparate impact."
        },
        {
          id: "build",
          num: "3",
          title: "Build, Test & Validate",
          bok: "III.C",
          compId: "III.C",
          nist: "MEASURE",
          iso: "ISO 42001 Annex A.6 (AI System Life Cycle & Verification)",
          summary: "Validate accuracy, subgroup fairness, robustness, security (red-teaming for prompt injection/data poisoning/inversion), and compile technical documentation before the release gate.",
          artifacts: [
            { name: "Model Card / System Card", role: "ml", roleLabel: "ML Engineering", desc: "Standardized transparency artifact summarizing intended use, out-of-scope limits, subgroup performance metrics, and known failure modes." },
            { name: "Adversarial Red-Team & Security Report", role: "ml", roleLabel: "ML Engineering", desc: "Tests prompt injection, jailbreaks, model extraction, membership inference, and RAG data-poisoning resilience." },
            { name: "EU AI Act Annex IV Technical Documentation", role: "legal", roleLabel: "Legal / Privacy (DPO)", desc: "Required for High-Risk Providers prior to Conformity Assessment and CE marking; kept updated for 10 years." },
            { name: "Independent Validation & Subgroup Disparity Report", role: "gov", roleLabel: "AI Governance Lead", desc: "Verifies disparate-impact metrics (e.g., false-negative parity across demographics) by a team independent of the builders." }
          ],
          examTrap: "High overall accuracy (e.g., 95%) can hide severe subgroup failure on minority classes. Always verify disaggregated subgroup metrics and independent validation."
        },
        {
          id: "deploy",
          num: "4",
          title: "Procure, Contract & Deploy",
          bok: "IV.A \u00B7 IV.B",
          compId: "IV.B",
          nist: "GOVERN & MANAGE",
          iso: "ISO 42001 Annex A.10 (Third-Party & Customer Relationships)",
          summary: "Execute formal Go/No-Go governance approval, complete FRIA where triggered, lock down third-party AI vendor contracts, train human reviewers, and publish user transparency notices.",
          artifacts: [
            { name: "FRIA (Fundamental Rights Impact Assessment)", role: "legal", roleLabel: "Legal / Privacy (DPO)", desc: "Mandatory under EU AI Act Art. 27 before deploying High-Risk AI by public bodies or private credit/insurance evaluators." },
            { name: "AI Vendor Addendum (DPA + No-Training + Audit Rights)", role: "proc", roleLabel: "Procurement / Risk", desc: "Prohibits vendor training on company data, mandates notice before silent model swaps, secures IP indemnity, and defines incident SLAs." },
            { name: "Go/No-Go Release Gate Sign-Off", role: "gov", roleLabel: "AI Governance Lead", desc: "Formal cross-functional approval verifying Model Card, conformity/impact assessments, human oversight SOPs, and rollback readiness." },
            { name: "User / Worker Transparency & Appeal Notice", role: "legal", roleLabel: "Legal / Privacy (DPO)", desc: "Satisfies EU AI Act Art. 26(7) worker notice, Art. 50 AI interaction disclosure, and GDPR Art. 13/22 explanation rights." }
          ],
          examTrap: "A silent upstream model update by an API vendor can invalidate your fairness tests overnight — require advance change-notification clauses and re-validation gates in procurement contracts."
        },
        {
          id: "monitor",
          num: "5",
          title: "Monitor, Incident Response & Retire",
          bok: "IV.C",
          compId: "IV.C",
          nist: "MANAGE & MEASURE",
          iso: "ISO 42001 Cl. 9\u201310 (Monitoring, Audit & Improvement)",
          summary: "Continuously monitor live data/concept drift, maintain a tested kill-switch & fallback path, report serious incidents on statutory clocks, and cleanly decommission retired models.",
          artifacts: [
            { name: "Post-Market Monitoring & Drift Telemetry Plan", role: "ml", roleLabel: "ML Engineering", desc: "Tracks data drift (input shift), concept drift (real-world target shift), hallucination rates, and human-override frequency." },
            { name: "Kill Switch & Graceful Human-Fallback Runbook", role: "ml", roleLabel: "ML Engineering", desc: "Pre-tested mechanism to halt an errant model immediately and route decisions safely to human review or deterministic fallback." },
            { name: "AI Serious Incident Reporting Playbook", role: "legal", roleLabel: "Legal / Privacy (DPO)", desc: "Tracks EU AI Act Art. 73 serious incident timelines (max 15 days; 2 days for widespread critical-infrastructure disruption; 10 days for death) + GDPR 72-hour breach clock." },
            { name: "Model Retirement & Log Archival Checklist", role: "gov", roleLabel: "AI Governance Lead", desc: "Updates AI Inventory, revokes API keys/endpoints, retains statutory audit logs (e.g., >= 6 months deployer / 10 years provider docs), and purges unneeded personal data." }
          ],
          examTrap: "Never confuse the GDPR 72-hour personal-data breach clock with the EU AI Act Art. 73 serious incident clock (generally 15 days; 10 days for death; 2 days for critical infrastructure) — an incident can trigger BOTH!"
        }
      ];

      function openDrawer(tabName) {
        drawerTab = tabName || "cram";
        const dr = document.getElementById("cramDrawer");
        dr.classList.add("open");
        renderDrawer();
      }

      function closeDrawer() {
        document.getElementById("cramDrawer").classList.remove("open");
      }

      function renderDrawer() {
        const isCram = drawerTab === "cram";
        const isGlos = drawerTab === "glossary";
        const isTriage = drawerTab === "triage";
        const isLife = drawerTab === "lifecycle";
        const isNotes = drawerTab === "notes";
        const tabCls = (on) => `px-2.5 py-1.5 rounded-lg text-xs font-bold transition ${on ? "bg-sky-600 text-white" : "text-slate-600 dark:text-slate-300"}`;
        const tCram = document.getElementById("drawerTabCram");
        const tGlos = document.getElementById("drawerTabGlossary");
        const tTri = document.getElementById("drawerTabTriage");
        const tLife = document.getElementById("drawerTabLifecycle");
        const tNotes = document.getElementById("drawerTabNotes");
        if (tCram) tCram.className = tabCls(isCram);
        if (tGlos) tGlos.className = tabCls(isGlos);
        if (tTri) tTri.className = tabCls(isTriage);
        if (tLife) tLife.className = tabCls(isLife);
        if (tNotes) tNotes.className = tabCls(isNotes);
        document.getElementById("drawerSearchWrap").classList.toggle("hidden", !isGlos);

        const body = document.getElementById("cramDrawerBody");
        if (isCram) {
          const borderMap = {
            sky: "border-sky-500/35 bg-sky-500/[0.06]",
            rose: "border-rose-500/35 bg-rose-500/[0.06]",
            indigo: "border-indigo-500/35 bg-indigo-500/[0.06]",
            amber: "border-amber-500/35 bg-amber-500/[0.06]",
            emerald: "border-emerald-500/35 bg-emerald-500/[0.06]",
            cyan: "border-cyan-500/35 bg-cyan-500/[0.06]"
          };
          body.innerHTML = CRAM_SECTIONS.map(sec => `
            <div class="p-4 rounded-2xl border ${borderMap[sec.color] || "border-slate-200 dark:border-white/10"} space-y-2">
              <div class="text-xs font-mono font-extrabold uppercase tracking-wider text-slate-800 dark:text-white">${esc(sec.title)}</div>
              <ul class="space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                ${sec.items.map(it => `<li class="flex items-start gap-2"><span class="text-sky-500 font-bold mt-0.5">&bull;</span><span>${mdBold(it)}</span></li>`).join("")}
              </ul>
            </div>
          `).join("");
        } else if (isGlos) {
          const q = (document.getElementById("glossarySearchInput").value || "").trim().toLowerCase();
          const sorted = GLOSSARY.slice().sort((a, b) => a.term.localeCompare(b.term)).filter(g => {
            if (!q) return true;
            return g.term.toLowerCase().includes(q) || g.def.toLowerCase().includes(q) || g.domain.toLowerCase().includes(q) || (g.example || "").toLowerCase().includes(q);
          });
          if (!sorted.length) {
            body.innerHTML = `<div class="text-center py-8 text-xs text-slate-500">No glossary terms match "${esc(q)}".</div>`;
            return;
          }
          body.innerHTML = `<div class="text-[11px] font-mono text-slate-500 pb-1">Showing ${sorted.length} of ${GLOSSARY.length} plain-English terms</div>` +
            sorted.map(g => `
              <div class="p-3.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.03] space-y-1.5">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">${esc(g.term)}</span>
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-sky-500/15 text-sky-700 dark:text-sky-300 shrink-0">${esc(g.domain)}</span>
                </div>
                <p class="text-xs leading-relaxed text-slate-700 dark:text-slate-200">${esc(g.def)}</p>
                ${g.example ? `<div class="text-[11px] text-slate-500 dark:text-slate-400"><strong>Ex:</strong> ${esc(g.example)}</div>` : ""}
              </div>
            `).join("");
        } else if (isTriage) {
          const c = AIGP_LAW_TRIAGE_CASES[triageCaseIdx] || AIGP_LAW_TRIAGE_CASES[0];
          const isMod = triageRole === "modifier";
          const isProv = triageRole === "provider" || isMod;
          const badgeMap = {
            rose: "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/35",
            amber: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/35",
            indigo: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/35",
            sky: "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/35",
            emerald: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35"
          };
          const duties = triageScope === "us"
            ? [c.usParallel, "Map use case to NIST AI RMF (GOVERN / MAP / MEASURE / MANAGE) and document risk tolerance.", "Maintain enterprise AI Inventory entry, vendor AI contract guardrails, and documented human oversight."]
            : (isProv ? c.providerDuties : c.deployerDuties);
          body.innerHTML = `
            <div class="space-y-4">
              <div class="p-4 rounded-2xl border border-indigo-500/30 bg-indigo-500/[0.06] space-y-2.5">
                <div class="flex items-center justify-between gap-2">
                  <div class="text-xs font-mono font-extrabold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">EU AI Act &amp; Global AI Law Triage Workbench</div>
                  <span class="text-[10px] font-mono text-slate-500 dark:text-slate-400">BoK Domain II</span>
                </div>
                <p class="text-xs text-slate-600 dark:text-slate-300">Pick an AI scenario, your organization&rsquo;s role, and market scope to instantly inspect statutory risk tier, penalty cap, effective clock, and exact AIGP exam obligations.</p>
                <div class="space-y-2 pt-1">
                  <label class="block text-[11px] font-bold text-slate-700 dark:text-slate-200">1. AI Use Case
                    <select id="triageCaseSel" class="mt-1 w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 text-xs font-semibold">
                      ${AIGP_LAW_TRIAGE_CASES.map((item, idx) => `<option value="${idx}" ${idx === triageCaseIdx ? "selected" : ""}>${esc(item.label)}</option>`).join("")}
                    </select>
                  </label>
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <div class="text-[11px] font-bold text-slate-700 dark:text-slate-200 mb-1">2. Your Role</div>
                      <div class="grid grid-cols-3 gap-1">
                        ${[
                          ["deployer", "Deployer"],
                          ["provider", "Provider"],
                          ["modifier", "Mod (Art.25)"]
                        ].map(([k, lbl]) => `<button type="button" data-triage-role="${k}" class="px-2 py-1.5 rounded-lg text-[11px] font-bold border transition ${triageRole === k ? "bg-sky-600 text-white border-sky-500" : "border-slate-300 dark:border-white/15 bg-white dark:bg-white/[0.05]"}">${lbl}</button>`).join("")}
                      </div>
                    </div>
                    <div>
                      <div class="text-[11px] font-bold text-slate-700 dark:text-slate-200 mb-1">3. Market Scope</div>
                      <div class="grid grid-cols-2 gap-1">
                        ${[
                          ["eu", "EU Market Impact"],
                          ["us", "US / Global Only"]
                        ].map(([k, lbl]) => `<button type="button" data-triage-scope="${k}" class="px-2 py-1.5 rounded-lg text-[11px] font-bold border transition ${triageScope === k ? "bg-indigo-600 text-white border-indigo-500" : "border-slate-300 dark:border-white/15 bg-white dark:bg-white/[0.05]"}">${lbl}</button>`).join("")}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              ${isMod && triageScope === "eu" ? `
                <div class="p-3.5 rounded-2xl border border-rose-500/40 bg-rose-500/10 text-xs text-rose-800 dark:text-rose-200 leading-relaxed">
                  <strong>Art. 25 Role-Upgrade Alert:</strong> When a Deployer puts its own trademark on a High-Risk AI system, changes its intended purpose into a High-Risk one, or makes a <strong>substantial modification</strong>, EU AI Act Art. 25 automatically converts the Deployer into a <strong>Provider</strong> with full Provider obligations!
                </div>` : ""}

              <div class="p-4 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.03] space-y-3">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <span class="px-2.5 py-1 rounded-full text-[11px] font-mono font-extrabold border ${badgeMap[c.tierColor] || badgeMap.sky}">${triageScope === "eu" ? esc(c.tier) : "US / GLOBAL SECTORAL SCOPE"}</span>
                  <span class="text-[11px] font-mono text-slate-500 dark:text-slate-400">${triageScope === "eu" ? esc(c.clock) : "Sectoral &amp; State Rules"}</span>
                </div>
                <div class="text-xs font-extrabold text-slate-900 dark:text-white">${esc(c.article)}</div>
                ${triageScope === "eu" ? `<div class="text-[11px] font-mono text-amber-700 dark:text-amber-300">Max EU Penalty: ${esc(c.fine)}</div>` : ""}

                <div class="space-y-1.5 pt-1">
                  <div class="text-[11px] font-mono font-bold uppercase text-sky-600 dark:text-sky-400">${triageScope === "us" ? "Key U.S. & Global Governance Duties" : (isProv ? "Mandatory Provider Obligations" : "Mandatory Deployer Obligations")}</div>
                  <ul class="space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                    ${duties.map(d => `<li class="flex items-start gap-2"><span class="text-sky-500 font-bold mt-0.5">&bull;</span><span>${esc(d)}</span></li>`).join("")}
                  </ul>
                </div>

                ${triageScope === "eu" ? `
                  <div class="p-3 rounded-xl bg-white/80 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 text-[11px] space-y-1">
                    <div class="font-bold text-slate-800 dark:text-slate-100">U.S. &amp; Parallel Global Context</div>
                    <div class="text-slate-600 dark:text-slate-300">${esc(c.usParallel)}</div>
                  </div>` : ""}

                <div class="text-[11px] text-slate-500 dark:text-slate-400"><strong>Cross-Frameworks:</strong> ${esc(c.frameworks)}</div>

                <div class="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
                  <strong>AIGP Exam Watch-Out:</strong> ${esc(c.examTrap)}
                </div>

                <div class="flex flex-wrap items-center gap-2 pt-1">
                  <button type="button" id="triageJumpGuideBtn" class="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition">Open BoK ${esc(c.compId)} Guide &rarr;</button>
                  <button type="button" id="triageJumpPracBtn" class="px-3 py-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-xs font-bold transition">Drill ${esc(c.compId)} Practice Qs &rarr;</button>
                </div>
              </div>
              <p class="text-[10px] text-slate-400">Educational BoK v2.1 exam triage aid — does not constitute legal or regulatory advice.</p>
            </div>`;
          const sel = document.getElementById("triageCaseSel");
          if (sel) sel.onchange = () => { triageCaseIdx = Number(sel.value) || 0; renderDrawer(); };
          body.querySelectorAll("[data-triage-role]").forEach(b => {
            b.onclick = () => { triageRole = b.dataset.triageRole; renderDrawer(); };
          });
          body.querySelectorAll("[data-triage-scope]").forEach(b => {
            b.onclick = () => { triageScope = b.dataset.triageScope; renderDrawer(); };
          });
          const jg = document.getElementById("triageJumpGuideBtn");
          if (jg) jg.onclick = () => { closeDrawer(); jumpToLessonForComp(c.compId); };
          const jp = document.getElementById("triageJumpPracBtn");
          if (jp) jp.onclick = () => jumpToPracticeForComp(c.compId);
        } else if (isLife) {
          const st = AIGP_LIFECYCLE_STAGES[lifecycleStageIdx] || AIGP_LIFECYCLE_STAGES[0];
          const arts = st.artifacts.filter(a => lifecycleRole === "all" || a.role === lifecycleRole);
          const roleColors = {
            gov: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
            legal: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300",
            ml: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
            proc: "bg-amber-500/15 text-amber-700 dark:text-amber-300"
          };
          body.innerHTML = `
            <div class="space-y-4">
              <div class="p-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.06] space-y-2.5">
                <div class="flex items-center justify-between gap-2">
                  <div class="text-xs font-mono font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">5-Stage AIGP Lifecycle &amp; Artifact Mapper</div>
                  <span class="text-[10px] font-mono text-slate-500 dark:text-slate-400">BoK Domains I, III &amp; IV</span>
                </div>
                <p class="text-xs text-slate-600 dark:text-slate-300">Master <strong>which governance artifact</strong> belongs at each AI lifecycle stage, <strong>who owns it</strong>, and how it maps to NIST AI RMF &amp; ISO/IEC 42001.</p>
                <div class="grid grid-cols-5 gap-1 pt-1">
                  ${AIGP_LIFECYCLE_STAGES.map((s, idx) => `
                    <button type="button" data-life-stage="${idx}" class="px-2 py-2 rounded-xl border text-center transition ${idx === lifecycleStageIdx ? "bg-emerald-600 text-white border-emerald-500 shadow" : "border-slate-300 dark:border-white/15 bg-white dark:bg-white/[0.05] text-slate-700 dark:text-slate-200"}">
                      <div class="text-[10px] font-mono font-bold opacity-80">Stage ${s.num}</div>
                      <div class="text-[11px] font-extrabold truncate">${esc(s.title.split(",")[0].split("&")[0].trim())}</div>
                    </button>
                  `).join("")}
                </div>
                <div class="flex flex-wrap items-center gap-1 pt-1">
                  ${[
                    ["all", "All Roles"],
                    ["gov", "AI Gov Lead"],
                    ["legal", "Legal / DPO"],
                    ["ml", "ML Eng"],
                    ["proc", "Procurement"]
                  ].map(([rk, rl]) => `<button type="button" data-life-role="${rk}" class="px-2.5 py-1 rounded-full text-[10px] font-bold border transition ${lifecycleRole === rk ? "bg-sky-600 text-white border-sky-500" : "border-slate-300 dark:border-white/15 bg-white/80 dark:bg-white/[0.04]"}">${rl}</button>`).join("")}
                </div>
              </div>

              <div class="p-4 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.03] space-y-3">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <h3 class="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">Stage ${esc(st.num)}: ${esc(st.title)}</h3>
                  <span class="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-sky-500/15 text-sky-700 dark:text-sky-300">BoK ${esc(st.bok)}</span>
                </div>
                <p class="text-xs leading-relaxed text-slate-700 dark:text-slate-200">${esc(st.summary)}</p>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                  <div class="p-2.5 rounded-xl bg-white/80 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10"><strong>NIST AI RMF:</strong> ${esc(st.nist)}</div>
                  <div class="p-2.5 rounded-xl bg-white/80 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10"><strong>ISO 42001:</strong> ${esc(st.iso)}</div>
                </div>

                <div class="space-y-2 pt-1">
                  <div class="text-[11px] font-mono font-bold uppercase text-emerald-700 dark:text-emerald-300">Required Governance Artifacts &amp; Controls (${arts.length})</div>
                  ${arts.length ? arts.map(a => `
                    <div class="p-3 rounded-xl bg-white/90 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 space-y-1">
                      <div class="flex flex-wrap items-center justify-between gap-2">
                        <span class="text-xs font-extrabold text-slate-900 dark:text-white">${esc(a.name)}</span>
                        <span class="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${roleColors[a.role] || roleColors.gov}">${esc(a.roleLabel)}</span>
                      </div>
                      <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">${esc(a.desc)}</p>
                    </div>
                  `).join("") : `<div class="p-3 rounded-xl border border-dashed border-slate-300 dark:border-white/15 text-xs text-slate-500">No artifacts owned primarily by this role in Stage ${st.num}. Switch to "All Roles" to view all stage deliverables.</div>`}
                </div>

                <div class="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
                  <strong>#1 Exam Trap at Stage ${esc(st.num)}:</strong> ${esc(st.examTrap)}
                </div>

                <div class="flex flex-wrap items-center gap-2 pt-1">
                  <button type="button" id="lifeJumpGuideBtn" class="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition">Open BoK ${esc(st.compId)} Guide &rarr;</button>
                  <button type="button" id="lifeJumpPracBtn" class="px-3 py-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-xs font-bold transition">Drill ${esc(st.compId)} Practice Qs &rarr;</button>
                </div>
              </div>
            </div>`;
          body.querySelectorAll("[data-life-stage]").forEach(b => {
            b.onclick = () => { lifecycleStageIdx = Number(b.dataset.lifeStage) || 0; renderDrawer(); };
          });
          body.querySelectorAll("[data-life-role]").forEach(b => {
            b.onclick = () => { lifecycleRole = b.dataset.lifeRole; renderDrawer(); };
          });
          const jg = document.getElementById("lifeJumpGuideBtn");
          if (jg) jg.onclick = () => { closeDrawer(); jumpToLessonForComp(st.compId); };
          const jp = document.getElementById("lifeJumpPracBtn");
          if (jp) jp.onclick = () => jumpToPracticeForComp(st.compId);
        } else {
          body.innerHTML = `
            <div class="space-y-3 h-full flex flex-col">
              <div class="flex items-center justify-between">
                <div class="text-xs font-mono font-bold uppercase text-sky-600 dark:text-sky-400">Personal AIGP Study Scratchpad</div>
                <span class="text-[10px] font-mono text-slate-400">Saved locally only</span>
              </div>
              <textarea id="studyNotesArea" rows="16" placeholder="Jot down EU AI Act clocks, ISO numbers, weak concepts, or exam reminders..." class="w-full flex-1 p-4 rounded-2xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-white/[0.04] text-xs sm:text-sm leading-relaxed focus:outline-none focus:border-sky-500">${esc(state.studyNotes)}</textarea>
            </div>`;
          const ta = document.getElementById("studyNotesArea");
          if (ta) {
            ta.oninput = () => { state.studyNotes = sanitizePlainText(ta.value, MAX_NOTES_CHARS); saveState(); };
          }
        }
      }

      document.getElementById("cramBtn").onclick = () => openDrawer("cram");
      document.getElementById("openGlossaryQuickBtn").onclick = () => openDrawer("glossary");
      const openLawTriageQuickEl = document.getElementById("openLawTriageQuickBtn");
      if (openLawTriageQuickEl) openLawTriageQuickEl.onclick = () => openDrawer("triage");
      const openLifecycleQuickEl = document.getElementById("openLifecycleQuickBtn");
      if (openLifecycleQuickEl) openLifecycleQuickEl.onclick = () => openDrawer("lifecycle");
      const pracLawTriageEl = document.getElementById("pracLawTriageBtn");
      if (pracLawTriageEl) pracLawTriageEl.onclick = () => openDrawer("triage");
      const pracLifecycleEl = document.getElementById("pracLifecycleBtn");
      if (pracLifecycleEl) pracLifecycleEl.onclick = () => openDrawer("lifecycle");
      document.getElementById("drawerTabCram").onclick = () => { drawerTab = "cram"; renderDrawer(); };
      document.getElementById("drawerTabGlossary").onclick = () => { drawerTab = "glossary"; renderDrawer(); setTimeout(() => document.getElementById("glossarySearchInput").focus(), 50); };
      document.getElementById("drawerTabTriage").onclick = () => { drawerTab = "triage"; renderDrawer(); };
      document.getElementById("drawerTabLifecycle").onclick = () => { drawerTab = "lifecycle"; renderDrawer(); };
      document.getElementById("drawerTabNotes").onclick = () => { drawerTab = "notes"; renderDrawer(); setTimeout(() => { const t = document.getElementById("studyNotesArea"); if (t) t.focus(); }, 50); };
      document.getElementById("glossarySearchInput").oninput = () => renderDrawer();
      document.getElementById("cramCloseBtn").onclick = closeDrawer;
      document.getElementById("cramBackdrop").onclick = closeDrawer;

      // 1-Click Local-Only .json Backup & Schema-Validated Restore
      document.getElementById("exportBackupBtn").onclick = () => {
        try {
          const starterIds = new Set(STARTER_BANK.map(q => q.id));
          const payload = {
            schema: "infosec-studio-aigp-backup-v1",
            exportedAt: new Date().toISOString(),
            data: {
              darkMode: state.darkMode,
              highContrast: state.highContrast,
              pomoMins: state.pomoMins,
              autoScenicBreak: state.autoScenicBreak,
              activeCompId: state.activeCompId,
              activeStep: state.activeStep,
              completedComps: state.completedComps,
              scenarioPicks: state.scenarioPicks,
              checkPicks: state.checkPicks,
              pracAnswers: state.pracAnswers,
              pracConfidence: state.pracConfidence,
              pracFlags: state.pracFlags,
              pracInstant: state.pracInstant,
              pracStreak: state.pracStreak,
              studyNotes: state.studyNotes,
              examHistory: state.examHistory,
              customQuestions: questionBank.filter(q => !starterIds.has(q.id))
            }
          };
          const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `infosec-studio-aigp-backup-${new Date().toISOString().slice(0, 10)}.json`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          showToast("Progress backup exported (.json)");
        } catch (e) {
          showToast("Could not export backup.");
        }
      };

      document.getElementById("restoreBackupInput").addEventListener("change", async (e) => {
        const file = e.target.files && e.target.files[0];
        e.target.value = "";
        if (!file) return;
        if (file.size > MAX_IMPORT_BYTES) {
          showToast("Backup file exceeds 5 MB security limit.");
          return;
        }
        try {
          const parsed = safeJsonParse(await file.text());
          const validSchema = parsed && (parsed.schema === "infosec-studio-aigp-backup-v1" || parsed.schema === "aigp-studio-backup-v1");
          if (!parsed || typeof parsed !== "object" || !validSchema || !parsed.data || typeof parsed.data !== "object") {
            showToast("Invalid backup file (expected infosec-studio-aigp-backup-v1).");
            return;
          }
          const d = parsed.data;
          if (typeof d.darkMode === "boolean") state.darkMode = d.darkMode;
          if (typeof d.highContrast === "boolean") state.highContrast = d.highContrast;
          if (d.pomoMins === 25 || d.pomoMins === 50) state.pomoMins = d.pomoMins;
          if (typeof d.autoScenicBreak === "boolean") state.autoScenicBreak = d.autoScenicBreak;
          if (typeof d.activeCompId === "string" && COMPETENCIES.some(c => c.id === d.activeCompId)) state.activeCompId = d.activeCompId;
          if (typeof d.activeStep === "number" && d.activeStep >= 0 && d.activeStep <= 3) state.activeStep = Math.floor(d.activeStep);
          state.completedComps = sanitizePlainMap(d.completedComps, 40, v => typeof v === "boolean");
          state.scenarioPicks = sanitizePlainMap(d.scenarioPicks, 80, v => typeof v === "number" && v >= 0 && v < 10);
          state.checkPicks = sanitizePlainMap(d.checkPicks, 200, v => typeof v === "number" && v >= 0 && v < 10);
          state.pracAnswers = sanitizePlainMap(d.pracAnswers, 1000, v => v && typeof v === "object");
          state.pracConfidence = sanitizePlainMap(d.pracConfidence, 1000, v => v === "guess" || v === "unsure" || v === "confident");
          state.pracFlags = sanitizePlainMap(d.pracFlags, 1000, v => typeof v === "boolean");
          if (typeof d.pracInstant === "boolean") state.pracInstant = d.pracInstant;
          if (typeof d.pracStreak === "number") state.pracStreak = Math.max(0, Math.floor(d.pracStreak));
          if (typeof d.studyNotes === "string") state.studyNotes = sanitizePlainText(d.studyNotes, MAX_NOTES_CHARS);
          state.examHistory = sanitizeExamHistory(d.examHistory);
          if (Array.isArray(d.customQuestions)) {
            const seen = new Set(STARTER_BANK.map(q => q.id));
            const cleaned = [];
            for (const item of d.customQuestions.slice(0, MAX_CUSTOM_QUESTIONS)) {
              const q = validateAndSanitizeQuestion(item);
              if (q && !seen.has(q.id)) { seen.add(q.id); cleaned.push(q); }
            }
            questionBank = STARTER_BANK.concat(cleaned);
          }
          saveState();
          applyTheme();
          renderCourse();
          renderPractice();
          renderExamLobbyHistory();
          renderDrawer();
          showToast("Backup validated & restored safely!");
        } catch (err) {
          showToast("Could not read backup JSON file.");
        }
      });

      // Scenic Sanctuary View (V) + Legal Modal Controls
      function setScenicMode(on, statusMsg) {
        if (state.mode === "exam" && on) {
          showToast("Exit active timed exam before entering Scenic View.");
          return;
        }
        document.body.classList.toggle("scenic-mode", Boolean(on));
        const pill = document.getElementById("scenicExitPill");
        if (pill) pill.classList.toggle("hidden", !on);
        const st = document.getElementById("scenicStatusTxt");
        if (st && statusMsg) st.textContent = statusMsg;
        else if (st && on) st.textContent = "Scenic Sanctuary — click the Cat, Owl, or sky";
        const mix = document.getElementById("audioMixPopover");
        if (mix) mix.classList.add("hidden");
      }

      document.getElementById("scenicBtn").onclick = () => setScenicMode(true);
      document.getElementById("footerScenicBtn").onclick = () => setScenicMode(true);
      document.getElementById("scenicExitBtn").onclick = () => setScenicMode(false);

      const legalModalEl = document.getElementById("legalModal");
      document.getElementById("openLegalBtn").onclick = () => legalModalEl.classList.remove("hidden");
      document.getElementById("legalCloseBtn").onclick = () => legalModalEl.classList.add("hidden");
      legalModalEl.addEventListener("click", (e) => { if (e.target === legalModalEl) legalModalEl.classList.add("hidden"); });

      function wipeAllLocalStudyData(closeLegal) {
        if (!confirm("Erase all local study progress, practice answers, notes, custom packs, and mock exam history from this browser?")) return;
        if (typeof stopVoiceover === "function") stopVoiceover(true);
        try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
        questionBank = STARTER_BANK.slice();
        state.activeCompId = "I.A"; state.activeStep = 0; state.showOrientation = true;
        state.pracDomain = "ALL"; state.pracComp = "ALL"; state.pracFilter = "all"; state.pracIdx = 0; state.pracOrder = []; state.pracStreak = 0;
        state.completedComps = {}; state.scenarioPicks = {}; state.checkPicks = {}; state.pracAnswers = {}; state.pracConfidence = {}; state.pracFlags = {}; state.pracTrapTags = {}; state.optOrders = {}; state.struckOpts = {}; state.examHistory = []; state.studyNotes = "";
        const domSel = document.getElementById("pracDomainSel");
        if (domSel) domSel.value = "ALL";
        if (closeLegal) legalModalEl.classList.add("hidden");
        syncOrientationBanner();
        renderCourse(); renderPractice(); renderExamLobbyHistory(); renderDrawer();
        showToast("All local study data erased cleanly.");
      }
      const legalWipeBtnEl = document.getElementById("legalWipeDataBtn");
      if (legalWipeBtnEl) legalWipeBtnEl.onclick = () => wipeAllLocalStudyData(true);

      document.getElementById("highContrastToggle").onchange = (e) => {
        state.highContrast = e.target.checked;
        applyTheme();
        saveState();
        showToast(state.highContrast ? "High-Contrast Mode ON" : "High-Contrast Mode OFF");
      };
      document.getElementById("autoScenicToggle").onchange = (e) => {
        state.autoScenicBreak = e.target.checked;
        saveState();
      };

      document.addEventListener("keydown", (e) => {
        const welcomeEl = document.getElementById("welcomeModal");
        if (e.key === "Escape") {
          closeDrawer();
          hideGlossPopover();
          legalModalEl.classList.add("hidden");
          if (welcomeEl && !welcomeEl.classList.contains("hidden")) closeWelcomeModal();
          if (document.body.classList.contains("scenic-mode")) setScenicMode(false);
        }
        if (!e.ctrlKey && !e.metaKey && !e.altKey) {
          const tag = (document.activeElement && document.activeElement.tagName) || "";
          if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
          if (document.getElementById("cramDrawer").classList.contains("open")) return;
          if (!legalModalEl.classList.contains("hidden")) return;
          if (welcomeEl && !welcomeEl.classList.contains("hidden")) return;
          const k = e.key.toLowerCase();
          if (k === "v") {
            setScenicMode(!document.body.classList.contains("scenic-mode"));
          } else if (k === "m" && state.mode === "study") {
            if (typeof toggleRainAudio === "function") toggleRainAudio(false);
          } else if (state.mode === "study" && state.view === "learn") {
            if (k === "l" && typeof toggleVoiceoverPlayPause === "function") {
              e.preventDefault();
              toggleVoiceoverPlayPause();
            } else if (k === "t" && typeof renderVoiceoverPanel === "function" && typeof voState === "object") {
              e.preventDefault();
              voState.transcriptOpen = !voState.transcriptOpen;
              renderVoiceoverPanel();
            } else if (e.key === "[" && typeof startVoiceoverAt === "function" && typeof voState === "object") {
              e.preventDefault();
              startVoiceoverAt(Math.max(0, voState.idx - 1));
            } else if (e.key === "]" && typeof startVoiceoverAt === "function" && typeof voState === "object") {
              e.preventDefault();
              if (typeof rebuildVoBeats === "function") rebuildVoBeats();
              startVoiceoverAt(Math.min(Math.max(0, voState.beats.length - 1), voState.idx + 1));
            }
          }
        }
      });

      /* ============================================================
         POMODORO FOCUS SPRINT TIMER (25/5 & 50/10 + AUTO-SCENIC BREAK)
         ============================================================ */
      let pomoSec = 25 * 60;
      let pomoRunning = false;
      let pomoTimer = null;

      function syncPomoModeUI() {
        const b25 = document.getElementById("pomoMode25");
        const b50 = document.getElementById("pomoMode50");
        if (b25) b25.className = `px-2 py-1 ${state.pomoMins === 25 ? "bg-sky-600 text-white" : "text-slate-600 dark:text-slate-300"}`;
        if (b50) b50.className = `px-2 py-1 ${state.pomoMins === 50 ? "bg-sky-600 text-white" : "text-slate-600 dark:text-slate-300"}`;
      }

      document.getElementById("pomoMode25").onclick = () => {
        state.pomoMins = 25;
        if (!pomoRunning) { pomoSec = 25 * 60; updatePomoUI(); }
        syncPomoModeUI(); saveState();
      };
      document.getElementById("pomoMode50").onclick = () => {
        state.pomoMins = 50;
        if (!pomoRunning) { pomoSec = 50 * 60; updatePomoUI(); }
        syncPomoModeUI(); saveState();
      };

      function updatePomoUI() {
        const lbl = document.getElementById("pomoLbl");
        const dot = document.getElementById("pomoDot");
        const m = Math.floor(pomoSec / 60), s = pomoSec % 60;
        if (lbl) lbl.textContent = `${m < 10 ? "0" : ""}${m}:${s < 10 ? "0" : ""}${s}`;
        if (dot) {
          dot.className = `w-1.5 h-1.5 rounded-full ${pomoRunning ? "bg-emerald-400 animate-pulse" : "bg-slate-400"}`;
        }
      }

      function playGentleChime() {
        try {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (!AudioCtx) return;
          const actx = new AudioCtx();
          [523.25, 659.25, 783.99].forEach((freq, i) => {
            const osc = actx.createOscillator();
            const g = actx.createGain();
            osc.type = "sine";
            osc.frequency.value = freq;
            const t0 = actx.currentTime + i * 0.14;
            g.gain.setValueAtTime(0.0001, t0);
            g.gain.linearRampToValueAtTime(0.08, t0 + 0.04);
            g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.9);
            osc.connect(g); g.connect(actx.destination);
            osc.start(t0); osc.stop(t0 + 0.95);
          });
          setTimeout(() => { try { actx.close(); } catch (e) {} }, 1600);
        } catch (e) {}
      }

      const pomoBtnEl = document.getElementById("pomoBtn");
      if (pomoBtnEl) {
        pomoBtnEl.onclick = () => {
          pomoRunning = !pomoRunning;
          if (pomoRunning) {
            if (pomoSec <= 0) pomoSec = state.pomoMins * 60;
            pomoTimer = setInterval(() => {
              pomoSec = Math.max(0, pomoSec - 1);
              updatePomoUI();
              if (pomoSec === 0) {
                clearInterval(pomoTimer);
                pomoTimer = null;
                pomoRunning = false;
                updatePomoUI();
                playGentleChime();
                const brk = state.pomoMins === 50 ? 10 : 5;
                if (state.autoScenicBreak && state.mode === "study") {
                  setScenicMode(true, `Sprint complete! Enjoy your ${brk}-min scenic break`);
                }
                showToast(`${state.pomoMins}-min focus sprint complete! Take a ${brk}-min breather.`);
              }
            }, 1000);
            showToast(`${state.pomoMins}-min focus sprint started (right-click timer to reset)`);
          } else {
            if (pomoTimer) { clearInterval(pomoTimer); pomoTimer = null; }
          }
          updatePomoUI();
        };
        pomoBtnEl.oncontextmenu = (e) => {
          e.preventDefault();
          if (pomoTimer) { clearInterval(pomoTimer); pomoTimer = null; }
          pomoRunning = false;
          pomoSec = state.pomoMins * 60;
          updatePomoUI();
          showToast(`Focus sprint timer reset to ${state.pomoMins}:00`);
        };
      }

      /* ============================================================
         RIGHT-CLICK STRIKETHROUGH HELPER
         ============================================================ */
      function toggleStrike(strikeKey, btnEl) {
        state.struckOpts[strikeKey] = !state.struckOpts[strikeKey];
        btnEl.classList.toggle("opt-struck", Boolean(state.struckOpts[strikeKey]));
      }

      /* ============================================================
         COURSE OUTLINE & 4-STEP INTERACTIVE STUDY GUIDE ENGINE
         ============================================================ */
      function renderCourse() {
        const outline = document.getElementById("courseOutline");
        const doneCount = COMPETENCIES.filter(c => state.completedComps[c.id]).length;
        document.getElementById("courseDonePill").textContent = `${doneCount} / ${COMPETENCIES.length}`;
        document.getElementById("courseProgressBar").style.width = `${Math.round((doneCount / COMPETENCIES.length) * 100)}%`;

        outline.innerHTML = "";
        [1, 2, 3, 4].forEach(d => {
          const items = COMPETENCIES.filter(c => c.domainNum === d);
          const grp = document.createElement("div");
          grp.className = "space-y-1.5";
          const dLabels = { 1: "Domain I · Foundations (16–20 Qs)", 2: "Domain II · Laws & Standards (19–23 Qs)", 3: "Domain III · Development (21–25 Qs)", 4: "Domain IV · Deployment (21–25 Qs)" };
          const hdr = document.createElement("div");
          hdr.className = "px-1 flex items-center justify-between gap-1.5";
          const lblSpan = document.createElement("span");
          lblSpan.className = "text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 truncate";
          lblSpan.textContent = dLabels[d];
          const briefBtn = document.createElement("button");
          briefBtn.type = "button";
          briefBtn.className = "shrink-0 px-1.5 py-0.5 rounded-md text-[10px] font-mono font-bold text-sky-600 dark:text-sky-400 hover:bg-sky-500/15 transition";
          briefBtn.title = `Listen to Domain ${["","I","II","III","IV"][d]} Executive Audio Briefing`;
          briefBtn.textContent = "▶ Brief";
          briefBtn.addEventListener("click", () => {
            if (typeof playDomainBriefing === "function") playDomainBriefing(d, true);
          });
          hdr.appendChild(lblSpan);
          hdr.appendChild(briefBtn);
          grp.appendChild(hdr);
          items.forEach(c => {
            const isAct = c.id === state.activeCompId;
            const isDone = Boolean(state.completedComps[c.id]);
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = `comp-item w-full text-left px-3 py-2 rounded-xl border transition flex items-center justify-between gap-2 text-xs ${isAct ? "active font-bold text-sky-700 dark:text-sky-200" : "border-transparent hover:bg-slate-100/80 dark:hover:bg-white/[0.05] text-slate-700 dark:text-slate-300"}`;
            btn.innerHTML = `<span class="truncate">${esc(c.title)}</span><span class="shrink-0 font-mono text-[11px] ${isDone ? "text-emerald-500 font-bold" : "text-slate-400"}">${isDone ? "✓" : "○"}</span>`;
            btn.addEventListener("click", () => {
              state.activeCompId = c.id;
              state.activeStep = 0;
              saveState();
              hideGlossPopover();
              renderCourse();
              window.scrollTo({ top: 0, behavior: "smooth" });
            });
            grp.appendChild(btn);
          });
          outline.appendChild(grp);
        });

        const comp = COMPETENCIES.find(c => c.id === state.activeCompId) || COMPETENCIES[0];
        document.getElementById("lessonDomainTag").textContent = `${comp.domainTitle} · ${comp.weight} on Exam`;
        document.getElementById("lessonReadTime").textContent = `~${comp.readMins || 6} min guide`;
        document.getElementById("lessonTitle").textContent = comp.title;
        document.getElementById("lessonOneLiner").textContent = comp.oneLiner || "";

        const stTag = document.getElementById("lessonStatusTag");
        if (state.completedComps[comp.id]) {
          stTag.textContent = "✓ Mastered";
          stTag.className = "px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300";
        } else {
          stTag.textContent = `Step ${state.activeStep + 1} of 4`;
          stTag.className = "px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-sky-500/15 text-sky-700 dark:text-sky-300";
        }

        const stepNames = ["1. Study Guide", "2. Hands-On Try It", "3. Make the Call", "4. Mastery Check"];
        const stepper = document.getElementById("lessonStepper");
        stepper.innerHTML = "";
        stepNames.forEach((lbl, idx) => {
          const b = document.createElement("button");
          b.type = "button";
          b.className = `step-pill px-3 py-2 rounded-xl border text-xs font-bold transition text-center ${idx === state.activeStep ? "active" : "border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 hover:border-sky-400"}`;
          b.textContent = lbl;
          b.onclick = () => { state.activeStep = idx; saveState(); hideGlossPopover(); renderCourse(); };
          stepper.appendChild(b);
        });

        const body = document.getElementById("lessonBody");
        if (typeof syncVoiceoverToActiveComp === "function") syncVoiceoverToActiveComp(comp, true);
        if (state.activeStep === 0) renderStepConcept(comp, body);
        else if (state.activeStep === 1) renderStepWidget(comp, body);
        else if (state.activeStep === 2) renderStepScenario(comp, body);
        else renderStepChecks(comp, body);

        const backBtn = document.getElementById("lessonBackBtn");
        const nextBtn = document.getElementById("lessonNextBtn");
        backBtn.disabled = state.activeStep === 0;
        backBtn.classList.toggle("opacity-40", state.activeStep === 0);
        if (state.activeStep < 3) {
          nextBtn.textContent = `Next: ${stepNames[state.activeStep + 1].slice(3)} →`;
        } else {
          const ci = COMPETENCIES.findIndex(c => c.id === comp.id);
          nextBtn.textContent = (ci >= 0 && ci + 1 < COMPETENCIES.length) ? `Next Lesson: ${COMPETENCIES[ci + 1].id} →` : "Go to Practice Mode →";
        }
      }

      function renderStepConcept(comp, body) {
        const seenGlossary = new Set();
        const conceptsHtml = (comp.concepts || []).map(sec => `
          <article class="p-5 rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white/70 dark:bg-white/[0.03] space-y-3">
            <div>
              <h3 class="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">${esc(sec.title)}</h3>
              ${sec.summary ? `<p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">${mdRich(sec.summary, seenGlossary)}</p>` : ""}
            </div>
            <ul class="space-y-2">
              ${(sec.points || []).map(pt => `<li class="flex items-start gap-2.5 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-200"><span class="text-sky-500 font-black mt-0.5">&bull;</span><span>${mdRich(pt, seenGlossary)}</span></li>`).join("")}
            </ul>
          </article>
        `).join("");

        const tableHtml = comp.quickTable ? `
          <div class="space-y-2.5">
            <div class="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">${esc(comp.quickTable.title)}</div>
            <div class="overflow-x-auto rounded-2xl border border-slate-200 dark:border-white/10">
              <table class="w-full text-left border-collapse text-xs sm:text-[13px]">
                <thead>
                  <tr class="bg-slate-100/90 dark:bg-white/[0.06] text-slate-700 dark:text-slate-200">
                    ${comp.quickTable.headers.map(h => `<th class="px-3.5 py-2.5 font-extrabold border-b border-slate-200 dark:border-white/10">${esc(h)}</th>`).join("")}
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-200/80 dark:divide-white/[0.07]">
                  ${comp.quickTable.rows.map(row => `
                    <tr class="bg-white/60 dark:bg-white/[0.015]">
                      ${row.map((cell, ci) => `<td class="px-3.5 py-2.5 align-top leading-relaxed ${ci === 0 ? "font-bold text-slate-900 dark:text-white whitespace-nowrap" : "text-slate-700 dark:text-slate-200"}">${mdRich(cell, seenGlossary)}</td>`).join("")}
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          </div>
        ` : "";

        const tipsHtml = (comp.examTips && comp.examTips.length) ? `
          <div class="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2.5">
            <div class="text-[11px] font-mono font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300">What to Watch For on the AIGP Exam</div>
            <ul class="space-y-2">
              ${comp.examTips.map(t => `<li class="flex items-start gap-2.5 text-xs sm:text-sm leading-relaxed text-slate-800 dark:text-slate-100"><span class="text-amber-600 dark:text-amber-400 font-black mt-0.5">&#9733;</span><span>${mdRich(t, seenGlossary)}</span></li>`).join("")}
            </ul>
          </div>
        ` : "";

        body.innerHTML = `
          <div class="space-y-6">
            <div class="space-y-3">
              <div class="text-[11px] font-mono font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">The Big Picture</div>
              <p class="text-sm sm:text-[16px] leading-relaxed text-slate-800 dark:text-slate-100">${mdRich(comp.plainIntro, seenGlossary)}</p>
            </div>

            <div class="p-5 rounded-2xl bg-sky-500/10 border border-sky-500/25 space-y-1.5">
              <div class="text-[11px] font-mono font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-300">Everyday Analogy</div>
              <p class="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-200">${mdRich(comp.analogy, seenGlossary)}</p>
            </div>

            <div class="space-y-3.5">
              <div class="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Core Building Blocks (Plain-English Study Guide)</div>
              ${conceptsHtml}
            </div>

            ${tableHtml}
            ${tipsHtml}

            <details class="p-4 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.02]">
              <summary class="cursor-pointer text-xs font-mono font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 select-none">Official IAPP BoK v2.1 Exam Checklist (${comp.indicators.length} objectives)</summary>
              <ul class="space-y-2 mt-3 pt-3 border-t border-slate-200/80 dark:border-white/10">
                ${comp.indicators.map(x => `<li class="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200"><span class="text-emerald-500 font-bold mt-0.5">&#10003;</span><span>${esc(x)}</span></li>`).join("")}
              </ul>
            </details>
          </div>`;
      }

      function renderStepWidget(comp, body) {
        if (comp.widgetType === "ia-probabilistic") {
          const llmOutputs = [
            "Refunds are available within 30 days with a receipt.",
            "You can request a refund within 30 days—or up to 60 days for VIP members (Wait: VIP 60-day rule was HALLUCINATED!).",
            "Generally, unused items qualify for a refund within 30 days of purchase."
          ];
          const principles = [
            { name: "Fairness", desc: "Prevents biased outputs across gender, race, age, or proxy traits like ZIP code." },
            { name: "Safety & Reliability", desc: "Ensures AI works accurately under real-world conditions without harming people." },
            { name: "Privacy & Security", desc: "Protects personal data in training/prompts and defends against adversarial attacks." },
            { name: "Transparency & Explainability", desc: "Tells people AI is used AND explains why a specific decision happened." },
            { name: "Accountability", desc: "Assigns clear human/executive owners—never blaming 'the algorithm'." },
            { name: "Human-Centricity", desc: "Keeps humans meaningfully in control instead of blind rubber-stamping." }
          ];
          const curP = principles[wState.iaActivePrin];
          body.innerHTML = `
            <div class="space-y-6">
              <div class="space-y-1">
                <div class="text-xs font-mono font-bold uppercase text-sky-600 dark:text-cyan-400">Hands-On Demo · Click to Experiment</div>
                <h3 class="text-lg font-extrabold">Deterministic Software vs. Probabilistic AI</h3>
              </div>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="p-4 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-white/[0.03] space-y-2">
                  <div class="text-xs font-mono font-bold text-slate-500">Traditional Software (Deterministic)</div>
                  <div class="text-xs font-mono bg-slate-900 text-emerald-300 p-3 rounded-xl">Input: 2 + 2<br>Run #${wState.iaRunCount + 1} Output: <strong>4</strong> (Identical every time)</div>
                </div>
                <div class="p-4 rounded-2xl border border-sky-500/35 bg-sky-500/5 space-y-2">
                  <div class="text-xs font-mono font-bold text-sky-600 dark:text-sky-300">Generative AI / LLM (Probabilistic)</div>
                  <div class="text-xs font-mono bg-slate-900 text-amber-200 p-3 rounded-xl">Input: "What is our refund policy?"<br>Run #${wState.iaRunCount + 1} Output: <strong>${esc(llmOutputs[wState.iaRunCount % llmOutputs.length])}</strong></div>
                </div>
              </div>
              <button type="button" id="wIaRunBtn" class="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold shadow">Run Exact Same Input Again</button>

              <div class="pt-4 border-t border-slate-200 dark:border-white/10 space-y-3">
                <div class="text-xs font-mono font-bold uppercase text-slate-400">Click Each Responsible AI Principle to Inspect</div>
                <div class="flex flex-wrap gap-2">
                  ${principles.map((p, i) => `<button type="button" data-ia-p="${i}" class="px-3 py-1.5 rounded-xl text-xs font-bold border transition ${i === wState.iaActivePrin ? "bg-sky-600 text-white border-sky-500" : "border-slate-300 dark:border-white/15 hover:border-sky-400"}">${p.name}</button>`).join("")}
                </div>
                <div class="p-4 rounded-2xl bg-slate-100/90 dark:bg-white/[0.04] text-sm text-slate-700 dark:text-slate-200">
                  <strong>${curP.name}:</strong> ${curP.desc}
                </div>
              </div>
            </div>`;
          document.getElementById("wIaRunBtn").onclick = () => { wState.iaRunCount++; renderCourse(); };
          body.querySelectorAll("[data-ia-p]").forEach(b => b.onclick = () => { wState.iaActivePrin = Number(b.dataset.iaP); renderCourse(); });
        } else if (comp.widgetType === "ib-roles") {
          const roles = [
            { name: "Developer / Provider", line: "Builds & places AI on the market", duties: "Heaviest technical duties: training-data quality, pre-launch testing, conformity assessment, documentation, and instructions for deployers." },
            { name: "Deployer", line: "Uses AI in business operations", duties: "Follows instructions for use, assigns meaningful human oversight, runs impact assessments (FRIA/DPIA), monitors live inputs, and keeps logs." },
            { name: "1st Line (Product/Eng)", line: "Day-to-day operational risk owner", duties: "Builds or integrates the AI, implements safety guardrails, and fixes issues flagged by monitoring." },
            { name: "2nd Line (Governance/Legal/Privacy)", line: "Policy & independent challenge", duties: "Sets enterprise AI policies, reviews impact assessments, vets vendors, and signs off at Go/No-Go gates." },
            { name: "3rd Line (Internal Audit)", line: "Independent Board assurance", duties: "Independently audits whether AI policies, bias checks, and oversight controls actually work in practice." }
          ];
          const r = roles[wState.ibSelectedRole];
          body.innerHTML = `
            <div class="space-y-5">
              <div>
                <div class="text-xs font-mono font-bold uppercase text-sky-600 dark:text-cyan-400">Hands-On Role Explorer</div>
                <h3 class="text-lg font-extrabold">Who Owns What in AI Governance?</h3>
                <p class="text-sm text-slate-600 dark:text-slate-300 mt-1">Click each role below to see its exact governance responsibilities.</p>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                ${roles.map((x, i) => `<button type="button" data-ib-r="${i}" class="p-3.5 rounded-2xl border text-left transition ${i === wState.ibSelectedRole ? "bg-sky-600 text-white border-sky-500 shadow" : "border-slate-200 dark:border-white/10 hover:border-sky-400"}"><div class="text-xs font-extrabold">${x.name}</div><div class="text-[11px] opacity-80 mt-0.5">${x.line}</div></button>`).join("")}
              </div>
              <div class="p-5 rounded-2xl bg-slate-900 text-slate-100 border border-sky-500/30 space-y-1.5">
                <div class="text-xs font-mono font-bold text-cyan-300 uppercase">${r.name}</div>
                <p class="text-sm leading-relaxed">${r.duties}</p>
              </div>
            </div>`;
          body.querySelectorAll("[data-ib-r]").forEach(b => b.onclick = () => { wState.ibSelectedRole = Number(b.dataset.ibR); renderCourse(); });
        } else if (comp.widgetType === "ic-lifecycle") {
          const stages = [
            { s: "1. Intake & Scoping", pol: "AI System Inventory + Use-Case Risk Triage", risk: "Without intake, Shadow AI launches invisibly with no risk classification." },
            { s: "2. Data Acquisition", pol: "Updated Privacy, Data Governance & IP Policies", risk: "Unvetted scraped data causes copyright lawsuits and GDPR lawful-basis violations." },
            { s: "3. Training & Testing", pol: "Bias Testing, Red-Teaming & Model Card Standards", risk: "Hidden subgroup bias or prompt injections reach customers untested." },
            { s: "4. Vendor Procurement", pol: "AI Vendor DDQ + 'No Training on Customer Data' Contract", risk: "Vendors retrain shared models on your confidential prompts or silently swap weights." },
            { s: "5. Deployment & Use", pol: "Acceptable Use Policy (AUP) + Human Oversight + Monitoring", risk: "Employees paste PII into public chatbots and models drift silently." },
            { s: "6. Incidents & Sunset", pol: "AI Incident Playbook + Kill Switch + Decommissioning Policy", risk: "Slow crisis containment, missed 72h/Art. 73 notices, and unpatched Zombie Models." }
          ];
          const cur = stages[wState.icStage];
          body.innerHTML = `
            <div class="space-y-5">
              <div>
                <div class="text-xs font-mono font-bold uppercase text-sky-600 dark:text-cyan-400">Hands-On Lifecycle Map</div>
                <h3 class="text-lg font-extrabold">Click Any AI Lifecycle Stage to See Its Required Policy</h3>
              </div>
              <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                ${stages.map((x, i) => `<button type="button" data-ic-s="${i}" class="p-3 rounded-2xl border text-left text-xs font-bold transition ${i === wState.icStage ? "bg-sky-600 text-white border-sky-500 shadow" : "border-slate-200 dark:border-white/10 hover:border-sky-400"}">${x.s}</button>`).join("")}
              </div>
              <div class="p-5 rounded-2xl bg-slate-900 text-slate-100 border border-white/10 space-y-3">
                <div><span class="text-[11px] font-mono font-bold text-emerald-400 uppercase">Required Policy / Control</span><div class="text-base font-extrabold mt-0.5">${cur.pol}</div></div>
                <div><span class="text-[11px] font-mono font-bold text-rose-400 uppercase">What Breaks If You Skip This Stage</span><p class="text-sm text-slate-300 mt-0.5">${cur.risk}</p></div>
              </div>
            </div>`;
          body.querySelectorAll("[data-ic-s]").forEach(b => b.onclick = () => { wState.icStage = Number(b.dataset.icS); renderCourse(); });
        } else if (comp.widgetType === "iia-privacy") {
          const score = [wState.iiaLawful, wState.iiaMin, wState.iiaAnon, wState.iiaArt22].filter(Boolean).length;
          body.innerHTML = `
            <div class="space-y-5">
              <div>
                <div class="text-xs font-mono font-bold uppercase text-sky-600 dark:text-cyan-400">Hands-On Privacy Simulator</div>
                <h3 class="text-lg font-extrabold">Make an EU AI Lending Project GDPR-Compliant</h3>
                <p class="text-sm text-slate-600 dark:text-slate-300 mt-1">Toggle each privacy control ON to bring the project to 100% GDPR compliance.</p>
              </div>
              <div class="space-y-2.5 text-sm">
                <label class="flex items-center justify-between p-3.5 rounded-2xl border border-slate-200 dark:border-white/10 cursor-pointer"><span>1. Document Lawful Basis (Art. 6) + Purpose Limitation notice</span><input type="checkbox" id="wIia1" class="w-4 h-4 accent-sky-600" ${wState.iiaLawful?"checked":""}></label>
                <label class="flex items-center justify-between p-3.5 rounded-2xl border border-slate-200 dark:border-white/10 cursor-pointer"><span>2. Strip unnecessary personal features (Data Minimization) + Run DPIA (Art. 35)</span><input type="checkbox" id="wIia2" class="w-4 h-4 accent-sky-600" ${wState.iiaMin?"checked":""}></label>
                <label class="flex items-center justify-between p-3.5 rounded-2xl border border-slate-200 dark:border-white/10 cursor-pointer"><span>3. Treat pseudonymized IDs as personal data (honor Art. 17 erasure in source/RAG)</span><input type="checkbox" id="wIia3" class="w-4 h-4 accent-sky-600" ${wState.iiaAnon?"checked":""}></label>
                <label class="flex items-center justify-between p-3.5 rounded-2xl border border-slate-200 dark:border-white/10 cursor-pointer"><span>4. Add human intervention &amp; contestability safeguards for automated denials (Art. 22)</span><input type="checkbox" id="wIia4" class="w-4 h-4 accent-sky-600" ${wState.iiaArt22?"checked":""}></label>
              </div>
              <div class="p-4 rounded-2xl ${score===4 ? "bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300" : "bg-slate-100 dark:bg-white/[0.04] text-slate-700 dark:text-slate-300"} text-sm font-bold flex items-center justify-between">
                <span>GDPR Readiness: ${score * 25}%</span>
                <span>${score===4 ? "✓ Ready for Launch!" : "Toggle all 4 safeguards above"}</span>
              </div>
            </div>`;
          document.getElementById("wIia1").onchange = e => { wState.iiaLawful = e.target.checked; renderCourse(); };
          document.getElementById("wIia2").onchange = e => { wState.iiaMin = e.target.checked; renderCourse(); };
          document.getElementById("wIia3").onchange = e => { wState.iiaAnon = e.target.checked; renderCourse(); };
          document.getElementById("wIia4").onchange = e => { wState.iiaArt22 = e.target.checked; renderCourse(); };
        } else if (comp.widgetType === "iib-existing-laws") {
          const cases = [
            { id: "c1", txt: "Training an image generator on paywalled copyrighted books without permission", ans: "Intellectual Property" },
            { id: "c2", txt: "An AI hiring tool rejecting female applicants at twice the rate of male applicants", ans: "Nondiscrimination" },
            { id: "c3", txt: "Advertising a basic spreadsheet rule as 'cutting-edge autonomous AI' (AI washing)", ans: "Consumer Protection" },
            { id: "c4", txt: "A defective AI-embedded medical pump delivering the wrong dosage to a patient", ans: "Product Liability" }
          ];
          const opts = ["Intellectual Property", "Nondiscrimination", "Consumer Protection", "Product Liability"];
          body.innerHTML = `
            <div class="space-y-4">
              <div>
                <div class="text-xs font-mono font-bold uppercase text-sky-600 dark:text-cyan-400">Hands-On Legal Matcher</div>
                <h3 class="text-lg font-extrabold">Match Each Real-World AI Issue to the Existing Law That Applies</h3>
              </div>
              <div class="space-y-3">
                ${cases.map(c => {
                  const pick = wState.iibPicks[c.id] || "";
                  const ok = pick === c.ans;
                  return `<div class="p-4 rounded-2xl border ${pick ? (ok ? "border-emerald-500/50 bg-emerald-500/5" : "border-rose-500/50 bg-rose-500/5") : "border-slate-200 dark:border-white/10"} flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <span class="text-sm text-slate-800 dark:text-slate-100">${c.txt}</span>
                    <select data-iib="${c.id}" class="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 text-xs font-bold shrink-0">
                      <option value="">Choose law...</option>
                      ${opts.map(o => `<option value="${o}" ${pick===o?"selected":""}>${o}</option>`).join("")}
                    </select>
                  </div>`;
                }).join("")}
              </div>
            </div>`;
          body.querySelectorAll("[data-iib]").forEach(sel => sel.onchange = e => { wState.iibPicks[sel.dataset.iib] = e.target.value; renderCourse(); });
        } else if (comp.widgetType === "iic-eu-sorter") {
          const items = [
            { id: "e1", txt: "Workplace webcam inferring employee emotions for HR reviews", ans: "Prohibited" },
            { id: "e2", txt: "AI resume screener & creditworthiness scoring engine", ans: "High-Risk" },
            { id: "e3", txt: "Customer-service order-tracking chatbot & AI marketing images", ans: "Limited Risk" },
            { id: "e4", txt: "Email spam filter & video-game enemy pathfinding", ans: "Minimal Risk" }
          ];
          const tiers = ["Prohibited", "High-Risk", "Limited Risk", "Minimal Risk"];
          body.innerHTML = `
            <div class="space-y-4">
              <div>
                <div class="text-xs font-mono font-bold uppercase text-sky-600 dark:text-cyan-400">Hands-On EU AI Act Sorter</div>
                <h3 class="text-lg font-extrabold">Sort Each Real AI System Into Its EU AI Act Risk Tier</h3>
              </div>
              <div class="space-y-3">
                ${items.map(it => {
                  const pick = wState.iicPicks[it.id] || "";
                  const ok = pick === it.ans;
                  return `<div class="p-4 rounded-2xl border ${pick ? (ok ? "border-emerald-500/50 bg-emerald-500/5" : "border-rose-500/50 bg-rose-500/5") : "border-slate-200 dark:border-white/10"} space-y-2.5">
                    <div class="flex items-center justify-between gap-2">
                      <span class="text-sm font-semibold">${it.txt}</span>
                      ${pick ? `<span class="text-xs font-mono font-bold ${ok ? "text-emerald-600 dark:text-emerald-400" : "text-rose-500"}">${ok ? "✓ Correct" : "Try again"}</span>` : ""}
                    </div>
                    <div class="flex flex-wrap gap-1.5">
                      ${tiers.map(t => `<button type="button" data-iic="${it.id}" data-tier="${t}" class="px-3 py-1 rounded-lg text-xs font-bold border transition ${pick===t ? (ok ? "bg-emerald-600 text-white border-emerald-500" : "bg-rose-600 text-white border-rose-500") : "border-slate-300 dark:border-white/15 hover:border-sky-400"}">${t}</button>`).join("")}
                    </div>
                  </div>`;
                }).join("")}
              </div>
            </div>`;
          body.querySelectorAll("[data-iic]").forEach(b => b.onclick = () => { wState.iicPicks[b.dataset.iic] = b.dataset.tier; renderCourse(); });
        } else if (comp.widgetType === "iid-standards") {
          const items = [
            { id: "s1", txt: "Global ethical baseline & standard definition of an AI system", ans: "OECD AI Principles" },
            { id: "s2", txt: "Voluntary 4-function risk playbook (GOVERN, MAP, MEASURE, MANAGE)", ans: "NIST AI RMF 1.0" },
            { id: "s3", txt: "Standardized AI concepts & terminology glossary", ans: "ISO/IEC 22989" },
            { id: "s4", txt: "Certifiable Artificial Intelligence Management System (AIMS)", ans: "ISO/IEC 42001" },
            { id: "s5", txt: "Guidance for conducting an AI System Impact Assessment", ans: "ISO/IEC 42005" }
          ];
          const opts = ["OECD AI Principles", "NIST AI RMF 1.0", "ISO/IEC 22989", "ISO/IEC 42001", "ISO/IEC 42005"];
          body.innerHTML = `
            <div class="space-y-4">
              <div>
                <div class="text-xs font-mono font-bold uppercase text-sky-600 dark:text-cyan-400">Hands-On Standards Matcher</div>
                <h3 class="text-lg font-extrabold">Match Every Official BoK v2.1 Framework &amp; ISO Standard</h3>
              </div>
              <div class="space-y-2.5">
                ${items.map(it => {
                  const pick = wState.iidPicks[it.id] || "";
                  const ok = pick === it.ans;
                  return `<div class="p-3.5 rounded-2xl border ${pick ? (ok ? "border-emerald-500/50 bg-emerald-500/5" : "border-rose-500/50 bg-rose-500/5") : "border-slate-200 dark:border-white/10"} flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <span class="text-sm">${it.txt}</span>
                    <select data-iid="${it.id}" class="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 text-xs font-bold shrink-0">
                      <option value="">Select standard...</option>
                      ${opts.map(o => `<option value="${o}" ${pick===o?"selected":""}>${o}</option>`).join("")}
                    </select>
                  </div>`;
                }).join("")}
              </div>
            </div>`;
          body.querySelectorAll("[data-iid]").forEach(sel => sel.onchange = e => { wState.iidPicks[sel.dataset.iid] = e.target.value; renderCourse(); });
        } else if (comp.widgetType === "iiia-matrix") {
          const risks = [
            { name: "Clinical Dosage Hallucination", prob: "Medium", sev: "Critical", level: "CRITICAL RISK", tier: "Eliminate / Design Out", action: "Do NOT rely on a warning label! Redesign with strict RAG grounding, deterministic clinical dosage guardrails, and mandatory physician HITL sign-off." },
            { name: "Proxy Bias in Credit Scoring", prob: "High", sev: "High", level: "HIGH RISK", tier: "Substitute / Mitigate", action: "Choose an intrinsically interpretable glass-box model, audit proxy variables (ZIP code), and run disaggregated subgroup fairness thresholds." },
            { name: "Minor Typo in Internal FAQ Bot", prob: "Medium", sev: "Low", level: "LOW RISK", tier: "Monitor / Inform", action: "Add a clear 'AI-generated — verify with HR handbook' notice and periodic content review." }
          ];
          const cur = risks[wState.iiiaSel];
          body.innerHTML = `
            <div class="space-y-5">
              <div>
                <div class="text-xs font-mono font-bold uppercase text-sky-600 dark:text-cyan-400">Hands-On Risk Design Lab</div>
                <h3 class="text-lg font-extrabold">Probability &times; Severity Harms Matrix</h3>
                <p class="text-sm text-slate-600 dark:text-slate-300 mt-1">Click each design risk to see where it lands on the Harms Matrix and which Risk Mitigation Hierarchy layer applies.</p>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                ${risks.map((r, i) => `<button type="button" data-iiia="${i}" class="p-3.5 rounded-2xl border text-left transition ${i === wState.iiiaSel ? "bg-sky-600 text-white border-sky-500 shadow" : "border-slate-200 dark:border-white/10 hover:border-sky-400"}"><div class="text-xs font-extrabold">${r.name}</div><div class="text-[11px] opacity-80 mt-1">Prob: ${r.prob} · Sev: ${r.sev}</div></button>`).join("")}
              </div>
              <div class="p-5 rounded-2xl bg-slate-900 text-slate-100 border border-white/10 space-y-2.5">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <span class="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold ${cur.level.includes("CRITICAL") || cur.level.includes("HIGH") ? "bg-rose-500/25 text-rose-300" : "bg-emerald-500/20 text-emerald-300"}">${cur.level}</span>
                  <span class="text-xs font-mono text-cyan-300">Hierarchy: ${cur.tier}</span>
                </div>
                <p class="text-sm leading-relaxed text-slate-200">${cur.action}</p>
              </div>
            </div>`;
          body.querySelectorAll("[data-iiia]").forEach(b => b.onclick = () => { wState.iiiaSel = Number(b.dataset.iiia); renderCourse(); });
        } else if (comp.widgetType === "iiib-proxy") {
          const majRate = 64;
          const minRate = wState.iiibRemoveProxy ? 61 : 34;
          const ratio = Math.round((minRate / majRate) * 100);
          const fairOk = ratio >= 80;
          const valTruth = wState.iiibCleanSplit ? "Realistic 86% (No Data Leakage)" : "Fake 99.1% (Test-Set Data Leakage!)";
          body.innerHTML = `
            <div class="space-y-5">
              <div>
                <div class="text-xs font-mono font-bold uppercase text-sky-600 dark:text-cyan-400">Hands-On Proxy Bias &amp; Data Split Lab</div>
                <h3 class="text-lg font-extrabold">See Why Dropping 'Race' Alone Fails</h3>
                <p class="text-sm text-slate-600 dark:text-slate-300 mt-1">Toggle the training controls below and watch live subgroup approval rates and validation integrity respond.</p>
              </div>
              <div class="space-y-2.5 text-sm">
                <label class="flex items-center justify-between p-3.5 rounded-2xl border border-slate-200 dark:border-white/10 cursor-pointer"><span>1. Drop 'Race' column only ('Fairness through unawareness')</span><input type="checkbox" id="wB1" class="w-4 h-4 accent-sky-600" ${wState.iiibDropRace?"checked":""}></label>
                <label class="flex items-center justify-between p-3.5 rounded-2xl border border-slate-200 dark:border-white/10 cursor-pointer"><span>2. Run Disaggregated Subgroup Audit &amp; remove correlated ZIP-code proxy</span><input type="checkbox" id="wB2" class="w-4 h-4 accent-emerald-600" ${wState.iiibRemoveProxy?"checked":""}></label>
                <label class="flex items-center justify-between p-3.5 rounded-2xl border border-slate-200 dark:border-white/10 cursor-pointer"><span>3. Isolate untouched Holdout Test split (prevent data leakage)</span><input type="checkbox" id="wB3" class="w-4 h-4 accent-emerald-600" ${wState.iiibCleanSplit?"checked":""}></label>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-xs">
                <div class="p-4 rounded-2xl bg-slate-900 text-white border ${fairOk ? "border-emerald-500/50" : "border-rose-500/50"} space-y-1">
                  <div class="text-slate-400">Subgroup Selection Ratio (80% Rule)</div>
                  <div class="text-lg font-extrabold ${fairOk ? "text-emerald-400" : "text-rose-400"}">${minRate}% / ${majRate}% = ${ratio}% ${fairOk ? "✓ PASS" : "✕ BIAS"}</div>
                  <div class="text-[11px] text-slate-300">${fairOk ? "Proxy bias mitigated!" : "ZIP code still re-encodes Race even when Race is dropped!"}</div>
                </div>
                <div class="p-4 rounded-2xl bg-slate-900 text-white border ${wState.iiibCleanSplit ? "border-emerald-500/50" : "border-amber-500/50"} space-y-1">
                  <div class="text-slate-400">Validation Reliability</div>
                  <div class="text-sm font-extrabold ${wState.iiibCleanSplit ? "text-emerald-400" : "text-amber-300"}">${valTruth}</div>
                </div>
              </div>
            </div>`;
          document.getElementById("wB1").onchange = e => { wState.iiibDropRace = e.target.checked; renderCourse(); };
          document.getElementById("wB2").onchange = e => { wState.iiibRemoveProxy = e.target.checked; renderCourse(); };
          document.getElementById("wB3").onchange = e => { wState.iiibCleanSplit = e.target.checked; renderCourse(); };
        } else if (comp.widgetType === "iiic-release") {
          const g = wState.iiicGates;
          const cnt = Object.values(g).filter(Boolean).length;
          body.innerHTML = `
            <div class="space-y-5">
              <div>
                <div class="text-xs font-mono font-bold uppercase text-sky-600 dark:text-cyan-400">Hands-On Go / No-Go Release Gate</div>
                <h3 class="text-lg font-extrabold">Clear All 4 Production Release Controls</h3>
                <p class="text-sm text-slate-600 dark:text-slate-300 mt-1">Verify every required BoK III.C release artifact before unlocking production launch.</p>
              </div>
              <div class="space-y-2.5 text-sm">
                <label class="flex items-center justify-between p-3.5 rounded-2xl border border-slate-200 dark:border-white/10 cursor-pointer"><span>1. Publish complete Model Card / System Card (intended use, limits, subgroup metrics)</span><input type="checkbox" id="wC1" class="w-4 h-4 accent-emerald-600" ${g.card?"checked":""}></label>
                <label class="flex items-center justify-between p-3.5 rounded-2xl border border-slate-200 dark:border-white/10 cursor-pointer"><span>2. Complete Conformity Assessment + Independent Red-Teaming &amp; 2nd-Line Sign-Off</span><input type="checkbox" id="wC2" class="w-4 h-4 accent-emerald-600" ${g.conf?"checked":""}></label>
                <label class="flex items-center justify-between p-3.5 rounded-2xl border border-slate-200 dark:border-white/10 cursor-pointer"><span>3. Deliver clear Instructions for Use to downstream Deployers</span><input type="checkbox" id="wC3" class="w-4 h-4 accent-emerald-600" ${g.inst?"checked":""}></label>
                <label class="flex items-center justify-between p-3.5 rounded-2xl border border-slate-200 dark:border-white/10 cursor-pointer"><span>4. Activate Continuous Monitoring, Retraining Schedule &amp; Post-Market Monitoring Plan</span><input type="checkbox" id="wC4" class="w-4 h-4 accent-emerald-600" ${g.pmm?"checked":""}></label>
              </div>
              <div class="p-4 rounded-2xl font-bold text-sm flex items-center justify-between ${cnt===4 ? "bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300" : "bg-slate-100 dark:bg-white/[0.04] text-slate-600 dark:text-slate-300"}">
                <span>Release Gate Status: ${cnt} / 4 Ready</span>
                <span>${cnt===4 ? "✓ GO FOR PRODUCTION!" : "HOLD — Complete all 4 gates"}</span>
              </div>
            </div>`;
          document.getElementById("wC1").onchange = e => { g.card = e.target.checked; renderCourse(); };
          document.getElementById("wC2").onchange = e => { g.conf = e.target.checked; renderCourse(); };
          document.getElementById("wC3").onchange = e => { g.inst = e.target.checked; renderCourse(); };
          document.getElementById("wC4").onchange = e => { g.pmm = e.target.checked; renderCourse(); };
        } else if (comp.widgetType === "iva-chooser") {
          const cases = [
            { id: "a1", txt: "Answer employee questions from HR policy PDFs that change every month without retraining weights", ans: "RAG (Retrieval-Augmented Generation)" },
            { id: "a2", txt: "Analyze surgical scans in an operating room where patient data can NEVER leave the hospital building", ans: "On-Premise / Edge Deployment" },
            { id: "a3", txt: "Predict customer churn cleanly from structured billing tables with full explainability & low cost", ans: "Classic ML / Small Interpretable Model" },
            { id: "a4", txt: "Automate multi-step invoice workflows via ERP APIs (requires strict dollar caps & HITL approval)", ans: "Agentic AI + Bounded Autonomy" }
          ];
          const opts = ["RAG (Retrieval-Augmented Generation)", "On-Premise / Edge Deployment", "Classic ML / Small Interpretable Model", "Agentic AI + Bounded Autonomy"];
          body.innerHTML = `
            <div class="space-y-4">
              <div>
                <div class="text-xs font-mono font-bold uppercase text-sky-600 dark:text-cyan-400">Hands-On Architecture Selector</div>
                <h3 class="text-lg font-extrabold">Pick the Right AI Model &amp; Deployment Pattern</h3>
              </div>
              <div class="space-y-2.5">
                ${cases.map(c => {
                  const pick = wState.ivaPicks[c.id] || "";
                  const ok = pick === c.ans;
                  return `<div class="p-3.5 rounded-2xl border ${pick ? (ok ? "border-emerald-500/50 bg-emerald-500/5" : "border-rose-500/50 bg-rose-500/5") : "border-slate-200 dark:border-white/10"} flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <span class="text-sm">${c.txt}</span>
                    <select data-iva="${c.id}" class="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 text-xs font-bold shrink-0">
                      <option value="">Choose pattern...</option>
                      ${opts.map(o => `<option value="${o}" ${pick===o?"selected":""}>${o}</option>`).join("")}
                    </select>
                  </div>`;
                }).join("")}
              </div>
            </div>`;
          body.querySelectorAll("[data-iva]").forEach(sel => sel.onchange = e => { wState.ivaPicks[sel.dataset.iva] = e.target.value; renderCourse(); });
        } else if (comp.widgetType === "ivb-contract") {
          const fx = wState.ivbFixed;
          const clauses = [
            { k: "train", bad: "Vendor may retain and use all Customer prompts to retrain Vendor's global models.", good: "REDLINED: Strict Zero Data Retention — Vendor shall NOT train shared models on Customer data." },
            { k: "swap", bad: "Vendor may silently swap underlying foundation model weights anytime without notice.", good: "REDLINED: 30-day advance written notice, version pinning, and staging re-validation right." },
            { k: "ip", bad: "Customer assumes 100% of copyright infringement liability for AI-generated outputs.", good: "REDLINED: Customer owns outputs + Vendor provides IP infringement indemnification (with filters ON)." },
            { k: "sla", bad: "Vendor has no obligation to notify Customer of AI security or privacy incidents.", good: "REDLINED: Mandatory 24–48h incident notice SLA + GDPR DPA + annual audit rights." }
          ];
          const fixedCnt = Object.values(fx).filter(Boolean).length;
          body.innerHTML = `
            <div class="space-y-4">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div class="text-xs font-mono font-bold uppercase text-sky-600 dark:text-cyan-400">Hands-On Contract Redliner</div>
                  <h3 class="text-lg font-extrabold">Click Each Risky Vendor Clause to Redline It</h3>
                </div>
                <span class="px-3 py-1 rounded-full text-xs font-mono font-bold ${fixedCnt===4 ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : "bg-rose-500/15 text-rose-700 dark:text-rose-300"}">${fixedCnt===4 ? "✓ CONTRACT SAFE" : `HIGH RISK (${4 - fixedCnt} traps left)`}</span>
              </div>
              <div class="space-y-2.5">
                ${clauses.map(cl => {
                  const ok = Boolean(fx[cl.k]);
                  return `<button type="button" data-ivb="${cl.k}" class="w-full text-left p-4 rounded-2xl border-2 transition text-sm ${ok ? "border-emerald-500/50 bg-emerald-500/10" : "border-rose-500/40 bg-rose-500/5 hover:border-rose-500"}">
                    <div class="text-[10px] font-mono font-extrabold uppercase mb-1 ${ok ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}">${ok ? "✓ Safe Clause" : "Click to Redline Risky Clause"}</div>
                    <div class="font-medium">${ok ? cl.good : cl.bad}</div>
                  </button>`;
                }).join("")}
              </div>
            </div>`;
          body.querySelectorAll("[data-ivb]").forEach(b => b.onclick = () => { fx[b.dataset.ivb] = !fx[b.dataset.ivb]; renderCourse(); });
        } else if (comp.widgetType === "ivc-drift-kill") {
          const mth = wState.ivcMonth;
          const acc = Math.max(66, 94 - (mth - 1) * 3);
          const parity = Math.max(54, 96 - (mth - 1) * 4);
          const inCrisis = mth >= 6;
          const resolved = wState.ivcKillOn && wState.ivcShadowOn && wState.ivcCommsOn;
          body.innerHTML = `
            <div class="space-y-5">
              <div>
                <div class="text-xs font-mono font-bold uppercase text-sky-600 dark:text-cyan-400">Hands-On Live Drift &amp; Kill-Switch Lab</div>
                <h3 class="text-lg font-extrabold">Watch Concept Drift Unfold — Then Contain It</h3>
                <p class="text-sm text-slate-600 dark:text-slate-300 mt-1">Slide forward through Month 1 to Month 12 after launch, then activate all 3 governance controls when drift hits.</p>
              </div>
              <div class="p-4 rounded-2xl bg-slate-100/90 dark:bg-white/[0.04] space-y-2">
                <div class="flex justify-between text-xs font-mono font-bold"><span>Months Since Launch: Month ${mth}</span><span class="${inCrisis && !resolved ? "text-rose-500" : "text-emerald-500"}">${resolved ? "✓ CONTAINED & RECOVERING" : (inCrisis ? "CONCEPT DRIFT CRISIS!" : "Healthy Operation")}</span></div>
                <input id="wIvcSlider" type="range" min="1" max="12" value="${mth}" class="w-full accent-sky-600" />
                <div class="grid grid-cols-2 gap-3 pt-1 font-mono text-xs">
                  <div class="p-2.5 rounded-xl bg-slate-900 text-white">Live Accuracy: <strong class="${acc < 80 ? "text-rose-400" : "text-emerald-400"}">${acc}%</strong></div>
                  <div class="p-2.5 rounded-xl bg-slate-900 text-white">Subgroup Parity: <strong class="${parity < 80 ? "text-rose-400" : "text-emerald-400"}">${parity}%</strong></div>
                </div>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                <button type="button" id="wIvcKill" class="p-3 rounded-xl border-2 font-bold transition ${wState.ivcKillOn ? "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : "border-slate-300 dark:border-white/15 hover:border-rose-400"}">${wState.ivcKillOn ? "✓ Kill Switch / Fallback ON" : "1. Trigger Kill Switch"}</button>
                <button type="button" id="wIvcComms" class="p-3 rounded-xl border-2 font-bold transition ${wState.ivcCommsOn ? "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : "border-slate-300 dark:border-white/15 hover:border-sky-400"}">${wState.ivcCommsOn ? "✓ External Comms & Notice" : "2. External Comms & Notice"}</button>
                <button type="button" id="wIvcShadow" class="p-3 rounded-xl border-2 font-bold transition ${wState.ivcShadowOn ? "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : "border-slate-300 dark:border-white/15 hover:border-sky-400"}">${wState.ivcShadowOn ? "✓ Shadow v2 Retrain Active" : "3. Shadow v2 Retrain"}</button>
              </div>
            </div>`;
          document.getElementById("wIvcSlider").oninput = e => { wState.ivcMonth = Number(e.target.value); renderCourse(); };
          document.getElementById("wIvcKill").onclick = () => { wState.ivcKillOn = !wState.ivcKillOn; renderCourse(); };
          document.getElementById("wIvcComms").onclick = () => { wState.ivcCommsOn = !wState.ivcCommsOn; renderCourse(); };
          document.getElementById("wIvcShadow").onclick = () => { wState.ivcShadowOn = !wState.ivcShadowOn; renderCourse(); };
        }
      }

      function renderStepScenario(comp, body) {
        const sc = comp.scenario;
        const pick = state.scenarioPicks[comp.id];
        body.innerHTML = `
          <div class="space-y-5">
            <div class="p-5 rounded-2xl bg-slate-100/90 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 space-y-1.5">
              <div class="text-[11px] font-mono font-bold uppercase text-sky-600 dark:text-cyan-400">Real-World Situation</div>
              <p class="text-sm sm:text-base leading-relaxed text-slate-800 dark:text-slate-100">${esc(sc.setup)}</p>
            </div>
            <h3 class="text-base sm:text-lg font-extrabold">${esc(sc.prompt)}</h3>
            <div class="space-y-2.5">
              ${getShuffledOrder("sc:" + comp.id, sc.choices.length).map((idx) => { const ch = sc.choices[idx];
                const isSel = pick === idx;
                let cls = "border-slate-200 dark:border-white/12 hover:border-sky-400 bg-white/70 dark:bg-white/[0.03]";
                if (pick !== undefined) {
                  if (ch.ok) cls = "border-emerald-500 bg-emerald-500/10";
                  else if (isSel && !ch.ok) cls = "border-rose-500 bg-rose-500/10";
                }
                return `<button type="button" data-sc-opt="${idx}" class="w-full text-left p-4 rounded-2xl border-2 transition text-sm leading-relaxed ${cls}">
                  <div class="font-semibold">${mdBold(ch.text)}</div>
                  ${pick !== undefined && (isSel || ch.ok) ? `<div class="mt-2 text-xs ${ch.ok ? "text-emerald-700 dark:text-emerald-300" : "text-rose-600 dark:text-rose-300"} font-medium">${mdBold(ch.why)}</div>` : ""}
                </button>`;
              }).join("")}
            </div>
          </div>`;
        body.querySelectorAll("[data-sc-opt]").forEach(btn => {
          btn.onclick = () => {
            state.scenarioPicks[comp.id] = Number(btn.dataset.scOpt);
            saveState();
            renderCourse();
          };
        });
      }

      function jumpToPracticeForComp(compId) {
        closeDrawer();
        const comp = COMPETENCIES.find(c => c.id === compId);
        state.pracDomain = comp ? String(comp.domainNum) : "ALL";
        state.pracComp = compId || "ALL";
        state.pracFilter = "all";
        state.pracIdx = 0;
        const domSel = document.getElementById("pracDomainSel");
        if (domSel) domSel.value = state.pracDomain;
        setView("practice");
        window.scrollTo({ top: 0, behavior: "smooth" });
        showToast(compId ? `Drilling Practice Mode for BoK ${compId}` : "Practice Mode ready");
      }

      function jumpToLessonForComp(compId) {
        if (!compId || !COMPETENCIES.some(c => c.id === compId)) return;
        closeDrawer();
        state.activeCompId = compId;
        state.activeStep = 0;
        saveState();
        setView("learn");
        window.scrollTo({ top: 0, behavior: "smooth" });
        showToast(`Opened Study Guide ${compId}`);
      }

      function renderStepChecks(comp, body) {
        const curPicks = state.checkPicks[comp.id] || {};
        const allCorrect = comp.checks.every((ck, i) => curPicks[i] === ck.ans);
        const compQCount = questionBank.filter(q => q.compId === comp.id).length;
        body.innerHTML = `
          <div class="space-y-6">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div class="text-xs font-mono font-bold uppercase text-sky-600 dark:text-cyan-400">Quick Mastery Check (${comp.checks.length} Questions)</div>
                <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Right-click any option to strike it out. Get all ${comp.checks.length} right to mark ${comp.id} Mastered.</div>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                ${allCorrect ? `<span class="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">&#10003; Competency ${comp.id} Mastered!</span>` : ""}
                ${compQCount ? `<button type="button" id="jumpCompPracticeBtn" class="px-3 py-1 rounded-full text-xs font-bold border border-sky-500/40 bg-sky-500/10 hover:bg-sky-500/20 text-sky-700 dark:text-sky-300 transition">Practice ${comp.id} (${compQCount} Qs) &rarr;</button>` : ""}
              </div>
            </div>
            ${comp.checks.map((ck, qi) => {
              const chosen = curPicks[qi];
              return `<div class="p-5 rounded-2xl border border-slate-200 dark:border-white/10 space-y-3">
                <div class="text-sm sm:text-base font-bold">${qi + 1}. ${mdBold(ck.q)}</div>
                <div class="space-y-2">
                  ${getShuffledOrder("ck:" + comp.id + ":" + qi, ck.opts.length).map((oi) => { const opt = ck.opts[oi];
                    const sk = `ck:${comp.id}:${qi}:${oi}`;
                    let cls = "border-slate-200 dark:border-white/10 hover:border-sky-400";
                    if (chosen !== undefined) {
                      if (oi === ck.ans) cls = "border-emerald-500 bg-emerald-500/10 font-bold";
                      else if (chosen === oi) cls = "border-rose-500 bg-rose-500/10";
                    }
                    const struck = state.struckOpts[sk] ? "opt-struck" : "";
                    return `<button type="button" data-ck-q="${qi}" data-ck-o="${oi}" data-sk="${sk}" class="w-full text-left px-4 py-2.5 rounded-xl border text-xs sm:text-sm transition ${cls} ${struck}">${esc(opt)}</button>`;
                  }).join("")}
                </div>
                ${chosen !== undefined ? `<div class="text-xs leading-relaxed p-3 rounded-xl ${chosen === ck.ans ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "bg-rose-500/10 text-rose-700 dark:text-rose-300"}">${mdRich(ck.exp)}</div>` : ""}
              </div>`;
            }).join("")}
          </div>`;
        const jp = document.getElementById("jumpCompPracticeBtn");
        if (jp) jp.onclick = () => jumpToPracticeForComp(comp.id);
        body.querySelectorAll("[data-ck-q]").forEach(btn => {
          btn.onclick = () => {
            if (!state.checkPicks[comp.id]) state.checkPicks[comp.id] = {};
            state.checkPicks[comp.id][Number(btn.dataset.ckQ)] = Number(btn.dataset.ckO);
            const nowDone = comp.checks.every((ck, i) => state.checkPicks[comp.id][i] === ck.ans);
            if (nowDone && !state.completedComps[comp.id]) {
              state.completedComps[comp.id] = true;
              showToast(`Competency ${comp.id} mastered!`);
              if (typeof triggerCompanionCelebration === "function") triggerCompanionCelebration("mastery");
            }
            saveState();
            renderCourse();
          };
          btn.oncontextmenu = (e) => {
            e.preventDefault();
            toggleStrike(btn.dataset.sk, btn);
          };
        });
      }

      document.getElementById("lessonBackBtn").onclick = () => {
        if (state.activeStep > 0) { state.activeStep--; saveState(); hideGlossPopover(); renderCourse(); window.scrollTo({ top: 0, behavior: "smooth" }); }
      };
      document.getElementById("lessonNextBtn").onclick = () => {
        hideGlossPopover();
        if (state.activeStep < 3) {
          state.activeStep++;
          saveState();
          renderCourse();
          window.scrollTo({ top: 0, behavior: "smooth" });
        } else {
          const ci = COMPETENCIES.findIndex(c => c.id === state.activeCompId);
          if (ci >= 0 && ci + 1 < COMPETENCIES.length) {
            state.activeCompId = COMPETENCIES[ci + 1].id;
            state.activeStep = 0;
            saveState();
            renderCourse();
            window.scrollTo({ top: 0, behavior: "smooth" });
          } else {
            setView("practice");
          }
        }
      };

      /* ============================================================
         FOCUSED STUDY / PRACTICE MODE (+ SMART QUEUES & .JSON LOADER)
         ============================================================ */
      function populateCompSelect() {
        const sel = document.getElementById("pracCompSel");
        if (!sel) return;
        const comps = COMPETENCIES.filter(c => state.pracDomain === "ALL" || String(c.domainNum) === String(state.pracDomain));
        if (state.pracComp !== "ALL" && !comps.some(c => c.id === state.pracComp)) {
          state.pracComp = "ALL";
        }
        sel.innerHTML = `<option value="ALL">${state.pracDomain === "ALL" ? "All 13 Competencies" : "All Domain " + state.pracDomain + " Competencies"}</option>` +
          comps.map(c => {
            const cnt = questionBank.filter(q => q.compId === c.id).length;
            return `<option value="${c.id}" ${state.pracComp === c.id ? "selected" : ""}>${c.id} (${cnt})</option>`;
          }).join("");
      }

      function getOrderedBank() {
        if (!state.pracOrder.length) return questionBank;
        const byId = new Map(questionBank.map(q => [q.id, q]));
        const out = [];
        const seen = new Set();
        state.pracOrder.forEach(id => {
          if (byId.has(id)) { out.push(byId.get(id)); seen.add(id); }
        });
        questionBank.forEach(q => { if (!seen.has(q.id)) out.push(q); });
        return out;
      }

      function getDomainCompPool() {
        return getOrderedBank().filter(q => {
          if (state.pracDomain !== "ALL" && String(q.domainNum) !== String(state.pracDomain)) return false;
          if (state.pracComp !== "ALL" && q.compId !== state.pracComp) return false;
          return true;
        });
      }

      function isBlindSpot(qid) {
        const rec = state.pracAnswers[qid];
        return Boolean(rec && rec.revealed && !rec.isCorrect && state.pracConfidence[qid] === "high");
      }

      function getPracList() {
        const base = getDomainCompPool();
        return base.filter(q => {
          const rec = state.pracAnswers[q.id];
          if (state.pracFilter === "unanswered") return !rec || !rec.revealed;
          if (state.pracFilter === "blindspots") return isBlindSpot(q.id);
          if (state.pracFilter === "missed") return Boolean(rec && rec.revealed && !rec.isCorrect);
          if (state.pracFilter === "flagged") return Boolean(state.pracFlags[q.id]);
          if (state.pracFilter === "case") return Boolean(q.caseStudyId);
          return true;
        });
      }

      function renderPracMasteryStrip() {
        const strip = document.getElementById("pracMasteryStrip");
        if (!strip) return;
        const domLabels = { 1: "D1 Foundations", 2: "D2 Laws/Std", 3: "D3 Develop", 4: "D4 Deploy" };
        const pills = [1, 2, 3, 4].map(d => {
          const dQs = questionBank.filter(q => String(q.domainNum) === String(d));
          const rev = dQs.filter(q => state.pracAnswers[q.id] && state.pracAnswers[q.id].revealed);
          const cor = rev.filter(q => state.pracAnswers[q.id].isCorrect).length;
          const pct = rev.length ? Math.round((cor / rev.length) * 100) : null;
          const active = String(state.pracDomain) === String(d);
          return `<button type="button" data-dom-pill="${d}" class="px-3 py-1.5 rounded-xl border text-left transition text-[11px] ${active ? "border-sky-500 bg-sky-500/15 text-sky-700 dark:text-sky-200 font-bold" : "border-slate-200 dark:border-white/10 hover:border-sky-400 bg-white/60 dark:bg-white/[0.03]"}">
            <div class="font-bold">${domLabels[d]}</div>
            <div class="font-mono text-[10px] ${pct === null ? "text-slate-400" : (pct >= 70 ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-300")}">${rev.length}/${dQs.length} done${pct !== null ? ` · ${pct}%` : ""}</div>
          </button>`;
        }).join("");

        const allRev = Object.values(state.pracAnswers).filter(r => r && r.revealed);
        const allCor = allRev.filter(r => r.isCorrect).length;
        const allPct = allRev.length ? Math.round((allCor / allRev.length) * 100) : 0;

        strip.innerHTML = `
          <div class="flex items-center gap-3">
            <div>
              <div class="text-[10px] font-mono font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">Study Mode Progress</div>
              <div class="text-xs sm:text-sm font-extrabold">${allRev.length} / ${questionBank.length} Answered ${allRev.length ? `<span class="font-mono ${allPct >= 70 ? "text-emerald-600 dark:text-emerald-400" : "text-amber-500"}">(${allPct}%)</span>` : ""}</div>
            </div>
            ${state.pracStreak >= 2 ? `<span class="px-2.5 py-1 rounded-full text-[11px] font-mono font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">${state.pracStreak} Streak</span>` : ""}
          </div>
          <div class="flex flex-wrap items-center gap-1.5">${pills}</div>`;

        strip.querySelectorAll("[data-dom-pill]").forEach(btn => {
          btn.onclick = () => {
            const d = btn.dataset.domPill;
            state.pracDomain = (String(state.pracDomain) === String(d)) ? "ALL" : d;
            state.pracComp = "ALL";
            state.pracIdx = 0;
            const domSel = document.getElementById("pracDomainSel");
            if (domSel) domSel.value = state.pracDomain;
            renderPractice();
          };
        });
      }

      function renderPracFilterBar() {
        const bar = document.getElementById("pracFilterBar");
        if (!bar) return;
        const base = getDomainCompPool();
        const counts = {
          all: base.length,
          unanswered: base.filter(q => !state.pracAnswers[q.id] || !state.pracAnswers[q.id].revealed).length,
          blindspots: base.filter(q => isBlindSpot(q.id)).length,
          missed: base.filter(q => state.pracAnswers[q.id] && state.pracAnswers[q.id].revealed && !state.pracAnswers[q.id].isCorrect).length,
          flagged: base.filter(q => Boolean(state.pracFlags[q.id])).length,
          case: base.filter(q => Boolean(q.caseStudyId)).length
        };
        const defs = [
          { k: "all", lbl: "All" },
          { k: "unanswered", lbl: "Unanswered" },
          { k: "blindspots", lbl: "Blind Spots" },
          { k: "missed", lbl: "Missed" },
          { k: "flagged", lbl: "Flagged" },
          { k: "case", lbl: "Case Studies" }
        ];
        bar.innerHTML = defs.map(d => {
          const on = state.pracFilter === d.k;
          const warn = ((d.k === "missed" && counts.missed > 0) || (d.k === "blindspots" && counts.blindspots > 0)) && !on ? "border-rose-400/50 text-rose-600 dark:text-rose-300" : "";
          return `<button type="button" data-pf="${d.k}" class="px-3 py-1 rounded-xl text-xs font-bold border transition ${on ? "bg-sky-600 text-white border-sky-500 shadow-sm" : `border-slate-200 dark:border-white/10 hover:border-sky-400 text-slate-600 dark:text-slate-300 ${warn}`}">${d.lbl} <span class="font-mono text-[10px] opacity-80 ml-0.5">(${counts[d.k]})</span></button>`;
        }).join("");
        bar.querySelectorAll("[data-pf]").forEach(btn => {
          btn.onclick = () => { state.pracFilter = btn.dataset.pf; state.pracIdx = 0; renderPractice(); };
        });
      }

      function gradePracticeQuestion(q, chosenIdx) {
        const ok = Boolean(q.options[chosenIdx] && q.options[chosenIdx].isCorrect);
        state.pracAnswers[q.id] = { val: chosenIdx, revealed: true, isCorrect: ok };
        state.pracStreak = ok ? (state.pracStreak + 1) : 0;
        if (typeof playPracticeAnswerCue === "function") playPracticeAnswerCue(ok);
        if (ok && (state.pracStreak === 3 || state.pracStreak === 5 || state.pracStreak % 10 === 0)) {
          if (typeof triggerCompanionCelebration === "function") triggerCompanionCelebration("streak");
        }
        saveState();
      }

      const AIGP_TRAP_LIST = ["Tech Band-Aid", "Wrong Order", "Shifts Blame", "Scope / Law Miss"];
      const QUAL_REGEX = /\b(FIRST|BEST|MOST|PRIMARY|NEXT|LEAST|EXCEPT|NOT|BEFORE|IMMEDIATELY|INITIAL|CRITICAL|MUST|ONLY|ROOT|STILL|ALSO|TWO)\b/g;

      function formatPracticeStem(raw) {
        const html = mdBold(raw);
        if (!state.pracHighlightQual) return html;
        return html.split(/(<[^>]+>)/g).map(part => {
          if (!part || part.startsWith("<")) return part;
          return part.replace(QUAL_REGEX, '<span class="qual-pill">$1</span>');
        }).join("");
      }

      function renderPractice() {
        populateCompSelect();
        renderPracMasteryStrip();
        renderPracFilterBar();

        const list = getPracList();
        const card = document.getElementById("pracCard");
        const checkBtn = document.getElementById("pracCheckBtn");
        const ev = Object.values(state.pracAnswers).filter(r => r && r.revealed);
        const cor = ev.filter(r => r.isCorrect).length;
        document.getElementById("pracScorePill").textContent = ev.length ? `${Math.round((cor / ev.length) * 100)}% (${cor}/${ev.length})` : `${questionBank.length} Qs`;

        if (!list.length) {
          document.getElementById("pracCounter").textContent = "0 / 0";
          if (checkBtn) checkBtn.classList.add("hidden");
          const emptyMsg = state.pracFilter === "missed"
            ? "No missed questions in this filter—great work!"
            : state.pracFilter === "flagged"
            ? "No flagged questions in this filter yet. Click Flag on any question to bookmark it."
            : state.pracFilter === "unanswered"
            ? "You have answered every question in this filter!"
            : "No questions match this filter.";
          card.innerHTML = `<div class="text-center py-10 space-y-4">
            <p class="text-sm text-slate-600 dark:text-slate-300">${emptyMsg}</p>
            <button type="button" id="pracResetFilterBtn" class="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition">Show All Questions</button>
          </div>`;
          const rb = document.getElementById("pracResetFilterBtn");
          if (rb) rb.onclick = () => {
            state.pracFilter = "all"; state.pracComp = "ALL"; state.pracDomain = "ALL"; state.pracIdx = 0;
            const domSel = document.getElementById("pracDomainSel");
            if (domSel) domSel.value = "ALL";
            renderPractice();
          };
          return;
        }
        if (state.pracIdx >= list.length) state.pracIdx = 0;
        if (state.pracIdx < 0) state.pracIdx = list.length - 1;
        const q = list[state.pracIdx];
        document.getElementById("pracCounter").textContent = `${state.pracIdx + 1} / ${list.length}`;
        const rec = state.pracAnswers[q.id] || { val: null, revealed: false, isCorrect: false };
        const isFlagged = Boolean(state.pracFlags[q.id]);

        if (checkBtn) {
          checkBtn.classList.toggle("hidden", state.pracInstant || rec.revealed);
        }

        const opts = Array.isArray(q.options) ? q.options : [];
        const ord = getShuffledOrder("pr:" + q.id, opts.length);
        const cs = q.caseStudyId && CASE_STUDIES[q.caseStudyId] ? CASE_STUDIES[q.caseStudyId] : null;
        const seenGloss = new Set();
        const csHtml = cs ? `<div class="p-4 rounded-2xl bg-sky-500/10 border border-sky-500/30 space-y-1.5"><div class="text-[11px] font-mono font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-300">${esc(cs.title)}</div><p class="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-200">${mdRich(cs.text, seenGloss)}</p></div>` : "";

        const conf = state.pracConfidence[q.id] || "";
        const confHtml = !rec.revealed ? `
          <div class="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px]">
            <span class="text-slate-500 dark:text-slate-400">Confidence (optional — flags Blind Spots if wrong):</span>
            <div class="inline-flex items-center gap-1">
              ${[{ k: "low", l: "Guess" }, { k: "med", l: "Unsure" }, { k: "high", l: "Confident" }].map(c => `<button type="button" data-conf="${c.k}" class="px-2.5 py-1 rounded-lg border font-bold transition ${conf === c.k ? "border-sky-500 bg-sky-500/15 text-sky-700 dark:text-sky-300" : "border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 hover:border-sky-400"}">${c.l}</button>`).join("")}
            </div>
          </div>` : "";
        const blindTag = isBlindSpot(q.id) ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-rose-500/20 text-rose-700 dark:text-rose-300 ml-1">BLIND SPOT</span>` : "";

        card.innerHTML = `
          <div class="space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div class="flex flex-wrap items-center gap-1.5 font-mono font-bold text-sky-600 dark:text-cyan-400">
                <span>Domain ${q.domainNum}</span>
                ${q.compId ? `<span class="px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-700 dark:text-sky-300 text-[10px]">${esc(q.compId)}</span>` : ""}
                <span class="text-slate-400 font-normal">${cs ? "· Case Study" : "· Scenario"} · ${esc(q.id)}</span>
              </div>
              <div class="flex items-center gap-1.5">
                <button type="button" id="pracFlagBtn" class="px-2.5 py-1 rounded-xl border text-[11px] font-bold transition ${isFlagged ? "border-amber-500 bg-amber-500/15 text-amber-700 dark:text-amber-300" : "border-slate-200 dark:border-white/15 text-slate-500 dark:text-slate-400 hover:border-amber-400"}">${isFlagged ? "&#9733; Flagged" : "&#9734; Flag"}</button>
                ${rec.revealed ? `<button type="button" id="pracRetryBtn" class="px-2.5 py-1 rounded-xl border border-slate-200 dark:border-white/15 text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:border-sky-400 transition">Try Again</button>` : ""}
              </div>
            </div>
            ${csHtml}
            <h3 class="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-snug">${formatPracticeStem(q.question)}</h3>
            <div class="space-y-2.5">
              ${ord.map((origIdx, dispIdx) => {
                const o = opts[origIdx];
                const sel = rec.val === origIdx;
                const sk = `pr:${q.id}:${origIdx}`;
                const isStruck = Boolean(state.struckOpts[sk]);
                const myTrap = state.pracTrapTags[sk] || "";
                let cls = sel ? "border-sky-500 bg-sky-500/10" : "border-slate-200 dark:border-white/10 hover:border-sky-400";
                if (rec.revealed) {
                  if (o.isCorrect) cls = "border-emerald-500 bg-emerald-500/15 font-semibold";
                  else if (sel) cls = "border-rose-500 bg-rose-500/15";
                }
                const struck = isStruck ? "opt-struck" : "";
                const preTrapStrip = (!rec.revealed && isStruck) ? `
                  <div class="mt-1.5 pl-4 flex flex-wrap items-center gap-1.5 text-[10px]">
                    <span class="font-mono text-slate-500 dark:text-slate-400">Why struck?</span>
                    ${AIGP_TRAP_LIST.map(tg => `<button type="button" data-trap-sk="${sk}" data-trap-val="${tg}" class="px-2 py-0.5 rounded-full border font-bold transition ${myTrap === tg ? "bg-amber-500/20 border-amber-500 text-amber-800 dark:text-amber-200" : "border-slate-300 dark:border-white/15 text-slate-500 dark:text-slate-400 hover:border-amber-400"}">${tg}</button>`).join("")}
                  </div>` : "";
                const trapMatch = (rec.revealed && !o.isCorrect && myTrap && o.trapTag && myTrap === o.trapTag);
                const postTrapNote = (rec.revealed && o.trapTag) ? `
                  <div class="mt-2 pt-2 border-t border-slate-200/70 dark:border-white/10 flex flex-wrap items-center gap-1.5 text-[11px] font-normal">
                    <span class="px-2 py-0.5 rounded-full font-mono font-bold text-[10px] ${o.isCorrect ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300" : "bg-slate-200/80 dark:bg-white/10 text-slate-700 dark:text-slate-300"}">${o.isCorrect ? "\u2713 Best Governance Decision" : "Trap: " + esc(o.trapTag)}</span>
                    ${trapMatch ? `<span class="px-2 py-0.5 rounded-full font-mono font-bold text-[10px] bg-amber-500/20 text-amber-800 dark:text-amber-200">\u2713 Your Trap Tag Matched</span>` : ""}
                    ${(!o.isCorrect && o.trapWhy) ? `<span class="text-slate-600 dark:text-slate-400">${esc(o.trapWhy)}</span>` : ""}
                  </div>` : "";
                return `
                  <div>
                    <div class="relative flex items-stretch gap-1.5">
                      <button type="button" data-po="${origIdx}" data-disp="${dispIdx}" data-sk="${sk}" class="flex-1 text-left p-4 rounded-2xl border-2 text-sm leading-relaxed transition ${cls} ${struck}">
                        <div><span class="font-mono font-bold text-sky-600 dark:text-cyan-400 mr-2">${String.fromCharCode(65 + dispIdx)}.</span>${mdBold(o.text)}</div>
                        ${postTrapNote}
                      </button>
                      ${!rec.revealed ? `<button type="button" data-strike-btn="${sk}" title="Cross out & tag decision trap (or right-click option)" aria-label="Cross out option ${String.fromCharCode(65 + dispIdx)}" class="px-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.03] hover:border-rose-400 text-slate-400 hover:text-rose-400 text-sm font-bold transition shrink-0">${isStruck ? "\u21A9" : "\u00D7"}</button>` : ""}
                    </div>
                    ${preTrapStrip}
                  </div>`;
              }).join("")}
            </div>
            ${confHtml}
            ${rec.revealed ? `
              <div class="p-4 rounded-2xl border-l-4 ${rec.isCorrect ? "border-emerald-500 bg-emerald-500/10" : "border-rose-500 bg-rose-500/10"} space-y-3 text-sm leading-relaxed">
                ${q.decisionRule ? `<div class="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-900 dark:text-amber-200 leading-relaxed"><strong class="font-mono uppercase tracking-wider text-[10px] block mb-0.5 text-amber-700 dark:text-amber-300">AIGP Governance Decision Lens</strong>${esc(q.decisionRule)}</div>` : ""}
                <div><strong>${rec.isCorrect ? "\u2713 Correct!" : "\u2715 Review:"}</strong>${blindTag} ${mdRich(q.rationale, seenGloss)}</div>
                ${q.compId ? `<div class="flex flex-wrap items-center gap-2 pt-1">
                  <button type="button" id="pracOpenLessonBtn" class="px-3 py-1.5 rounded-xl bg-white/80 dark:bg-white/10 hover:bg-white dark:hover:bg-white/20 border border-slate-200 dark:border-white/15 text-xs font-bold text-sky-700 dark:text-sky-300 transition">Review Study Guide ${esc(q.compId)} &rarr;</button>
                </div>` : ""}
              </div>` : ""}
          </div>`;

        card.querySelectorAll("[data-conf]").forEach(btn => {
          btn.onclick = () => {
            state.pracConfidence[q.id] = state.pracConfidence[q.id] === btn.dataset.conf ? "" : btn.dataset.conf;
            saveState();
            renderPractice();
          };
        });

        const flagBtn = document.getElementById("pracFlagBtn");
        if (flagBtn) {
          flagBtn.onclick = () => {
            if (state.pracFlags[q.id]) delete state.pracFlags[q.id];
            else state.pracFlags[q.id] = true;
            saveState();
            renderPractice();
          };
        }
        const retryBtn = document.getElementById("pracRetryBtn");
        if (retryBtn) {
          retryBtn.onclick = () => {
            delete state.pracAnswers[q.id];
            saveState();
            renderPractice();
          };
        }
        const lessonBtn = document.getElementById("pracOpenLessonBtn");
        if (lessonBtn && q.compId) {
          lessonBtn.onclick = () => jumpToLessonForComp(q.compId);
        }

        card.querySelectorAll("[data-po]").forEach(btn => {
          btn.onclick = () => {
            if (rec.revealed) return;
            const chosen = Number(btn.dataset.po);
            if (state.pracInstant) {
              gradePracticeQuestion(q, chosen);
            } else {
              state.pracAnswers[q.id] = { val: chosen, revealed: false, isCorrect: false };
            }
            renderPractice();
          };
          btn.oncontextmenu = (e) => {
            e.preventDefault();
            const sk = btn.dataset.sk;
            state.struckOpts[sk] = !state.struckOpts[sk];
            if (!state.struckOpts[sk]) delete state.pracTrapTags[sk];
            renderPractice();
          };
        });
        card.querySelectorAll("[data-strike-btn]").forEach(btn => {
          btn.onclick = (e) => {
            e.stopPropagation();
            const sk = btn.dataset.strikeBtn;
            state.struckOpts[sk] = !state.struckOpts[sk];
            if (!state.struckOpts[sk]) delete state.pracTrapTags[sk];
            renderPractice();
          };
        });
        card.querySelectorAll("[data-trap-sk]").forEach(btn => {
          btn.onclick = (e) => {
            e.stopPropagation();
            const sk = btn.dataset.trapSk;
            const val = btn.dataset.trapVal;
            if (state.pracTrapTags[sk] === val) delete state.pracTrapTags[sk];
            else state.pracTrapTags[sk] = val;
            saveState();
            renderPractice();
          };
        });
      }

      const pracQualEl = document.getElementById("pracQualToggle");
      if (pracQualEl) {
        pracQualEl.onchange = e => {
          state.pracHighlightQual = e.target.checked;
          saveState();
          renderPractice();
          showToast(state.pracHighlightQual ? "Decision Qualifier highlighting ON" : "Decision Qualifier highlighting OFF");
        };
      }

      document.getElementById("pracDomainSel").onchange = e => { state.pracDomain = e.target.value; state.pracComp = "ALL"; state.pracIdx = 0; renderPractice(); };
      document.getElementById("pracCompSel").onchange = e => { state.pracComp = e.target.value; state.pracIdx = 0; renderPractice(); };
      document.getElementById("pracInstantToggle").onchange = e => {
        state.pracInstant = e.target.checked;
        saveState();
        renderPractice();
        showToast(state.pracInstant ? "Instant Check (Tutor Mode) ON" : "Manual Check Answer mode ON");
      };
      document.getElementById("pracShuffleBtn").onclick = () => {
        const ids = questionBank.map(q => q.id);
        for (let i = ids.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [ids[i], ids[j]] = [ids[j], ids[i]];
        }
        state.pracOrder = ids;
        state.pracIdx = 0;
        renderPractice();
        showToast("Practice queue shuffled");
      };
      document.getElementById("pracPrevBtn").onclick = () => { state.pracIdx--; renderPractice(); };
      document.getElementById("pracNextBtn").onclick = () => { state.pracIdx++; renderPractice(); };
      document.getElementById("pracCheckBtn").onclick = () => {
        const q = getPracList()[state.pracIdx];
        if (!q || !Array.isArray(q.options)) return;
        const rec = state.pracAnswers[q.id];
        if (!rec || rec.val === null) { showToast("Select an answer first."); return; }
        gradePracticeQuestion(q, rec.val);
        renderPractice();
      };

      // Keyboard Shortcuts for Study Mode (safe when typing or when modals/drawers are open)
      document.addEventListener("keydown", (e) => {
        if (state.view !== "practice") return;
        if (document.getElementById("cramDrawer").classList.contains("open")) return;
        const wEl = document.getElementById("welcomeModal");
        if (wEl && !wEl.classList.contains("hidden")) return;
        const tag = (document.activeElement && document.activeElement.tagName) || "";
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
        const list = getPracList();
        if (!list.length) return;
        const q = list[state.pracIdx];
        if (!q) return;
        const rec = state.pracAnswers[q.id] || { val: null, revealed: false, isCorrect: false };
        const key = e.key.toLowerCase();
        const pickMap = { "a": 0, "1": 0, "b": 1, "2": 1, "c": 2, "3": 2, "d": 3, "4": 3 };
        if (key in pickMap && !rec.revealed) {
          const ord = getShuffledOrder("pr:" + q.id, q.options.length);
          const origIdx = ord[pickMap[key]];
          if (origIdx !== undefined) {
            if (state.pracInstant) gradePracticeQuestion(q, origIdx);
            else state.pracAnswers[q.id] = { val: origIdx, revealed: false, isCorrect: false };
            renderPractice();
          }
        } else if (e.key === "Enter") {
          e.preventDefault();
          if (!rec.revealed && rec.val !== null) {
            gradePracticeQuestion(q, rec.val);
            renderPractice();
          } else if (rec.revealed) {
            state.pracIdx++;
            renderPractice();
          }
        } else if (e.key === "ArrowRight") {
          state.pracIdx++; renderPractice();
        } else if (e.key === "ArrowLeft") {
          state.pracIdx--; renderPractice();
        } else if (key === "f") {
          if (state.pracFlags[q.id]) delete state.pracFlags[q.id];
          else state.pracFlags[q.id] = true;
          saveState();
          renderPractice();
        }
      });

      document.getElementById("packFileInput").addEventListener("change", async (e) => {
        const files = Array.from(e.target.files || []);
        let added = 0;
        let skipped = 0;
        const starterIds = new Set(STARTER_BANK.map(q => q.id));
        const seen = new Set(questionBank.map(q => q.id));
        let customCount = questionBank.filter(q => !starterIds.has(q.id)).length;
        for (const f of files) {
          if (f.size > MAX_IMPORT_BYTES) {
            showToast(`Skipped ${f.name} (> 5 MB security limit).`);
            continue;
          }
          try {
            const arr = safeJsonParse(await f.text());
            if (Array.isArray(arr)) {
              for (const item of arr) {
                if (customCount >= MAX_CUSTOM_QUESTIONS) break;
                const clean = validateAndSanitizeQuestion(item);
                if (clean && !seen.has(clean.id)) {
                  seen.add(clean.id);
                  questionBank.push(clean);
                  added++;
                  customCount++;
                } else if (item && item.id && !seen.has(item.id)) {
                  skipped++;
                }
              }
            }
          } catch (err) { skipped++; }
        }
        e.target.value = "";
        saveState();
        renderPractice();
        showToast(added ? `Validated & loaded +${added} AIGP questions (Bank: ${questionBank.length} Qs)` : (skipped ? "File contained invalid or malformed question items." : "No new multiple-choice items found in file."));
      });

      /* ============================================================
         CLEAN LINEAR TIMED IAPP AIGP EXAM SIM (100-500, 300 PASS)
         ============================================================ */
      function shuffleArr(arr) {
        const a = arr.slice();
        for (let i = a.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
      }

      // Build an authentic linear IAPP AIGP exam: proportional BoK v2.1 weights + grouped consecutive Case Studies!
      function buildWeightedExamQueue(maxQ) {
        const valid = questionBank.filter(q => Array.isArray(q.options) && q.options.length >= 2);
        const target = Math.min(maxQ, valid.length);
        const chosenIds = new Set();
        const caseBlocks = [];

        // 1. Group case study items by caseStudyId so each company's questions stay consecutive
        const byCase = new Map();
        valid.forEach(q => {
          if (q.caseStudyId) {
            if (!byCase.has(q.caseStudyId)) byCase.set(q.caseStudyId, []);
            byCase.get(q.caseStudyId).push(q);
          }
        });
        const shuffledCases = shuffleArr(Array.from(byCase.values()));
        const caseBudget = Math.round(target * 0.30);
        let caseCount = 0;
        for (const blk of shuffledCases) {
          if (caseCount + blk.length <= caseBudget + 2 && caseCount + blk.length <= target) {
            caseBlocks.push(blk.slice());
            blk.forEach(q => chosenIds.add(q.id));
            caseCount += blk.length;
          }
        }

        // 2. Fill remaining slots proportionally across Domains I-IV (BoK v2.1: ~19%, 24%, 27%, 30%)
        const remain = target - caseCount;
        const weights = { 1: 0.19, 2: 0.24, 3: 0.27, 4: 0.30 };
        const standByDom = { 1: [], 2: [], 3: [], 4: [] };
        valid.forEach(q => {
          if (!chosenIds.has(q.id) && !q.caseStudyId) {
            const d = standByDom[q.domainNum] ? q.domainNum : 1;
            standByDom[d].push(q);
          }
        });
        [1, 2, 3, 4].forEach(d => { standByDom[d] = shuffleArr(standByDom[d]); });

        const pickedStand = [];
        [1, 2, 3, 4].forEach(d => {
          const want = Math.round(remain * weights[d]);
          for (let i = 0; i < want && standByDom[d].length && pickedStand.length < remain; i++) {
            const item = standByDom[d].pop();
            chosenIds.add(item.id);
            pickedStand.push(item);
          }
        });

        // Top off if rounding left any slots open
        const leftovers = shuffleArr(valid.filter(q => !chosenIds.has(q.id)));
        while (pickedStand.length < remain && leftovers.length) {
          const item = leftovers.pop();
          chosenIds.add(item.id);
          pickedStand.push(item);
        }

        // Interleave standalone items and cohesive case-study blocks naturally
        const standShuf = shuffleArr(pickedStand);
        const queue = [];
        if (!caseBlocks.length) return standShuf;
        const interval = Math.max(2, Math.floor(standShuf.length / (caseBlocks.length + 1)));
        let sIdx = 0;
        caseBlocks.forEach((blk, bi) => {
          const chunkEnd = Math.min(standShuf.length, (bi + 1) * interval);
          while (sIdx < chunkEnd) queue.push(standShuf[sIdx++]);
          blk.forEach(q => queue.push(q));
        });
        while (sIdx < standShuf.length) queue.push(standShuf[sIdx++]);
        return queue.slice(0, target);
      }

      function renderExamLobbyHistory() {
        const box = document.getElementById("examHistoryBox");
        if (!box) return;
        if (!state.examHistory.length) {
          box.classList.add("hidden");
          return;
        }
        box.classList.remove("hidden");

        // SVG Readiness Trend Sparkline (100-500 scale vs 300 passing line)
        const ptsChron = state.examHistory.slice(0, 8).reverse();
        const svgW = 320, svgH = 64, padX = 14, padY = 8;
        const mapY = (sc) => padY + ((500 - Math.max(100, Math.min(500, sc))) / 400) * (svgH - padY * 2);
        const passY = mapY(300).toFixed(1);
        const coords = ptsChron.map((h, i) => {
          const x = ptsChron.length === 1 ? svgW / 2 : padX + (i / (ptsChron.length - 1)) * (svgW - padX * 2);
          return { x: Number(x.toFixed(1)), y: Number(mapY(h.scaled).toFixed(1)), h };
        });
        const poly = coords.map(c => `${c.x},${c.y}`).join(" ");
        const sparkSvg = `
          <div class="p-3.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.025] space-y-1.5">
            <div class="flex items-center justify-between text-[10px] font-mono text-slate-500 dark:text-slate-400">
              <span>Readiness Trend (100–500 Scale)</span>
              <span class="text-emerald-600 dark:text-emerald-400">Dashed line = 300 Pass Bar</span>
            </div>
            <svg viewBox="0 0 ${svgW} ${svgH}" class="w-full h-16 overflow-visible">
              <line x1="0" y1="${passY}" x2="${svgW}" y2="${passY}" stroke="rgba(16,185,129,0.55)" stroke-dasharray="4 4" stroke-width="1.2" />
              ${coords.length > 1 ? `<polyline fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" points="${poly}" />` : ""}
              ${coords.map(c => `<circle cx="${c.x}" cy="${c.y}" r="3.6" fill="${c.h.pass ? "#10b981" : "#f59e0b"}" stroke="#0f172a" stroke-width="1" />`).join("")}
            </svg>
          </div>`;

        box.innerHTML = `
          <div class="flex items-center justify-between">
            <div class="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Recent Mock Exam Attempts</div>
            <span class="text-[11px] font-mono text-slate-400">${state.examHistory.length} recorded</span>
          </div>
          ${sparkSvg}
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            ${state.examHistory.slice(0, 6).map(h => `
              <div class="p-3.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] flex items-center justify-between gap-3 text-xs">
                <div>
                  <div class="font-extrabold text-slate-800 dark:text-slate-100">${esc(h.label)}</div>
                  <div class="text-[11px] text-slate-500 dark:text-slate-400">${esc(h.date)} · ${h.cor}/${h.total} (${h.pct}%)</div>
                </div>
                <div class="text-right">
                  <div class="font-mono font-black text-sm ${h.pass ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-300"}">${h.scaled}/500</div>
                  <div class="text-[10px] font-mono font-bold uppercase ${h.pass ? "text-emerald-500" : "text-amber-500"}">${h.pass ? "PASS" : "REVIEW"}</div>
                </div>
              </div>
            `).join("")}
          </div>`;
      }

      function formatClock(sec) {
        const m = Math.floor(sec / 60), s = sec % 60;
        return `${m}:${s < 10 ? "0" : ""}${s}`;
      }

      function updateExamTimerUI() {
        const lbl = document.getElementById("examTimerLbl");
        if (!lbl) return;
        lbl.textContent = formatClock(state.exam.sec);
        lbl.classList.remove("text-cyan-300", "text-amber-300", "text-rose-400");
        if (state.exam.sec <= 120) lbl.classList.add("text-rose-400");
        else if (state.exam.sec <= 600) lbl.classList.add("text-amber-300");
        else lbl.classList.add("text-cyan-300");
      }

      function startExam(maxQ, mins, label) {
        const pool = buildWeightedExamQueue(maxQ);
        if (!pool.length) { showToast("No questions available to start exam."); return; }
        if (state.exam.timerId) clearInterval(state.exam.timerId);
        if (typeof stopVoiceover === "function") stopVoiceover(true);
        state.mode = "exam";
        applyTheme();
        state.exam = {
          active: true,
          paused: false,
          navOpen: false,
          navFilter: "all",
          revFilter: "missed",
          label: label || `${pool.length}-Q Mock`,
          totalSec: mins * 60,
          queue: pool,
          idx: 0,
          answers: {},
          flags: {},
          sec: mins * 60,
          timerId: null
        };
        document.getElementById("examLobby").classList.add("hidden");
        document.getElementById("examResultBox").classList.add("hidden");
        document.getElementById("examSubmitConfirm").classList.add("hidden");
        document.getElementById("examPauseOverlay").classList.add("hidden");
        document.getElementById("examQBody").classList.remove("hidden");
        document.getElementById("examNavPanel").classList.add("hidden");
        document.getElementById("examActiveBox").classList.remove("hidden");
        updateExamTimerUI();
        state.exam.timerId = setInterval(() => {
          if (!state.exam.active || state.exam.paused) return;
          state.exam.sec = Math.max(0, state.exam.sec - 1);
          updateExamTimerUI();
          if (state.exam.sec === 0) finishExam();
        }, 1000);
        renderExamQ();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }

      function renderExamNavPanel() {
        const panel = document.getElementById("examNavPanel");
        if (!panel) return;
        panel.classList.toggle("hidden", !state.exam.navOpen);
        if (!state.exam.navOpen) return;

        const qList = state.exam.queue;
        const unansCnt = qList.filter(q => state.exam.answers[q.id] === undefined).length;
        const flagCnt = qList.filter(q => Boolean(state.exam.flags[q.id])).length;
        const filters = [
          { k: "all", lbl: `All (${qList.length})` },
          { k: "unanswered", lbl: `Unanswered (${unansCnt})` },
          { k: "flagged", lbl: `Flagged (${flagCnt})` }
        ];

        const tiles = qList.map((q, i) => {
          const isCur = i === state.exam.idx;
          const isAns = state.exam.answers[q.id] !== undefined;
          const isFlg = Boolean(state.exam.flags[q.id]);
          if (state.exam.navFilter === "unanswered" && isAns) return "";
          if (state.exam.navFilter === "flagged" && !isFlg) return "";
          let cls = isAns
            ? "bg-emerald-500/15 border-emerald-500/50 text-emerald-700 dark:text-emerald-300"
            : "bg-white dark:bg-white/[0.04] border-slate-300 dark:border-white/15 text-slate-600 dark:text-slate-300";
          if (isCur) cls += " ring-2 ring-sky-500 font-black";
          return `<button type="button" data-ejump="${i}" class="relative h-8 w-9 rounded-lg border text-xs font-mono font-bold transition hover:border-sky-400 ${cls}">
            ${i + 1}
            ${isFlg ? `<span class="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400 border border-white dark:border-slate-900"></span>` : ""}
          </button>`;
        }).join("");

        panel.innerHTML = `
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div class="flex flex-wrap items-center gap-1.5">
              ${filters.map(f => `<button type="button" data-enf="${f.k}" class="px-2.5 py-1 rounded-lg font-bold border transition ${state.exam.navFilter === f.k ? "bg-sky-600 text-white border-sky-500" : "border-slate-300 dark:border-white/15 text-slate-600 dark:text-slate-300"}">${f.lbl}</button>`).join("")}
            </div>
            <div class="flex items-center gap-3 text-[10px] font-mono text-slate-500 dark:text-slate-400">
              <span><span class="inline-block w-2 h-2 rounded-sm bg-emerald-500/60 mr-1"></span>Answered</span>
              <span><span class="inline-block w-2 h-2 rounded-full bg-amber-400 mr-1"></span>Flagged</span>
            </div>
          </div>
          <div class="flex flex-wrap gap-1.5 max-h-44 overflow-y-auto pt-1">${tiles || `<span class="text-xs text-slate-400">No questions match this filter.</span>`}</div>`;

        panel.querySelectorAll("[data-enf]").forEach(b => {
          b.onclick = () => { state.exam.navFilter = b.dataset.enf; renderExamNavPanel(); };
        });
        panel.querySelectorAll("[data-ejump]").forEach(b => {
          b.onclick = () => {
            state.exam.idx = Number(b.dataset.ejump);
            document.getElementById("examSubmitConfirm").classList.add("hidden");
            renderExamQ();
          };
        });
      }

      function renderExamQ() {
        const q = state.exam.queue[state.exam.idx];
        if (!q) return;
        const total = state.exam.queue.length;
        const ansCount = Object.keys(state.exam.answers).length;
        const flgCount = Object.keys(state.exam.flags).length;

        document.getElementById("examProgLbl").textContent = `Q ${state.exam.idx + 1} / ${total}`;
        document.getElementById("examAnsCountLbl").textContent = `${ansCount} / ${total} answered`;
        const flgLbl = document.getElementById("examFlagCountLbl");
        if (flgLbl) {
          flgLbl.textContent = `${flgCount} flagged`;
          flgLbl.classList.toggle("hidden", flgCount === 0);
        }

        const isFlagged = Boolean(state.exam.flags[q.id]);
        const flgBtn = document.getElementById("examFlagBtn");
        if (flgBtn) {
          flgBtn.innerHTML = isFlagged ? "&#9733; Flagged" : "&#9734; Flag";
          flgBtn.className = `px-3.5 py-2 rounded-xl border text-xs font-bold transition ${isFlagged ? "border-amber-500 bg-amber-500/15 text-amber-700 dark:text-amber-300" : "border-slate-300 dark:border-white/15 hover:border-amber-400"}`;
        }

        const prevBtn = document.getElementById("examPrevBtn");
        const nextBtn = document.getElementById("examNextBtn");
        if (prevBtn) {
          prevBtn.disabled = state.exam.idx === 0;
          prevBtn.classList.toggle("opacity-40", state.exam.idx === 0);
        }
        if (nextBtn) {
          nextBtn.textContent = state.exam.idx + 1 < total ? "Next →" : "Review & Submit →";
        }

        const pauseBtn = document.getElementById("examPauseBtn");
        if (pauseBtn) pauseBtn.textContent = state.exam.paused ? "Resume" : "Pause";
        document.getElementById("examPauseOverlay").classList.toggle("hidden", !state.exam.paused);
        document.getElementById("examQBody").classList.toggle("hidden", state.exam.paused);

        const pick = state.exam.answers[q.id];
        const body = document.getElementById("examQBody");
        const ord = getShuffledOrder("ex:" + q.id, q.options.length);
        const cs = q.caseStudyId && CASE_STUDIES[q.caseStudyId] ? CASE_STUDIES[q.caseStudyId] : null;
        const csHtml = cs ? `<div class="p-4 rounded-2xl bg-sky-500/10 border border-sky-500/30 space-y-1.5"><div class="text-[11px] font-mono font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-300">${esc(cs.title)}</div><p class="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-200">${esc(cs.text)}</p></div>` : "";
        body.innerHTML = `
          <div class="space-y-4">
            <div class="flex items-center justify-between text-xs font-mono text-slate-500 dark:text-slate-400">
              <span>${cs ? "Case Study Block" : "Standalone Scenario"} · Question ${state.exam.idx + 1} of ${total}</span>
              <span>Right-click to strike</span>
            </div>
            ${csHtml}
            <h3 class="text-base sm:text-lg font-extrabold leading-snug">${mdBold(q.question)}</h3>
            <div class="space-y-2.5">
              ${ord.map((origIdx, dispIdx) => {
                const o = q.options[origIdx];
                const sk = `ex:${q.id}:${origIdx}`;
                const struck = state.struckOpts[sk] ? "opt-struck" : "";
                return `<button type="button" data-eo="${origIdx}" data-sk="${sk}" class="w-full text-left p-4 rounded-2xl border-2 text-sm leading-relaxed transition ${pick === origIdx ? "border-sky-500 bg-sky-500/10 font-semibold" : "border-slate-200 dark:border-white/10 hover:border-sky-400"} ${struck}"><span class="font-mono font-bold text-sky-600 dark:text-cyan-400 mr-2">${String.fromCharCode(65 + dispIdx)}.</span>${mdBold(o.text)}</button>`;
              }).join("")}
            </div>
          </div>`;
        body.querySelectorAll("[data-eo]").forEach(b => {
          b.onclick = () => { state.exam.answers[q.id] = Number(b.dataset.eo); renderExamQ(); };
          b.oncontextmenu = (e) => { e.preventDefault(); toggleStrike(b.dataset.sk, b); };
        });
        renderExamNavPanel();
      }

      function promptFinishExam() {
        const qList = state.exam.queue;
        const firstUnans = qList.findIndex(q => state.exam.answers[q.id] === undefined);
        const unansCnt = qList.filter(q => state.exam.answers[q.id] === undefined).length;
        const firstFlg = qList.findIndex(q => Boolean(state.exam.flags[q.id]));
        const flgCnt = qList.filter(q => Boolean(state.exam.flags[q.id])).length;
        const box = document.getElementById("examSubmitConfirm");
        box.classList.remove("hidden");
        box.innerHTML = `
          <div class="font-semibold text-slate-800 dark:text-slate-100">
            Ready to score? <strong>${qList.length - unansCnt} / ${qList.length}</strong> answered${unansCnt ? ` · <span class="text-rose-600 dark:text-rose-400">${unansCnt} unanswered</span>` : ""}${flgCnt ? ` · <span class="text-amber-700 dark:text-amber-300">${flgCnt} flagged</span>` : ""}.
          </div>
          <div class="flex flex-wrap items-center gap-2">
            ${firstUnans >= 0 ? `<button type="button" id="exJumpUnans" class="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-white/10 font-bold">First Unanswered (#${firstUnans + 1})</button>` : ""}
            ${firstFlg >= 0 ? `<button type="button" id="exJumpFlg" class="px-3 py-1.5 rounded-lg border border-amber-400/60 bg-amber-500/15 font-bold">First Flagged (#${firstFlg + 1})</button>` : ""}
            <button type="button" id="exCancelSub" class="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-white/15 font-bold">Keep Working</button>
            <button type="button" id="exConfirmSub" class="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold">Confirm &amp; Score Exam</button>
          </div>`;
        const ju = document.getElementById("exJumpUnans");
        if (ju) ju.onclick = () => { state.exam.idx = firstUnans; box.classList.add("hidden"); renderExamQ(); };
        const jf = document.getElementById("exJumpFlg");
        if (jf) jf.onclick = () => { state.exam.idx = firstFlg; box.classList.add("hidden"); renderExamQ(); };
        document.getElementById("exCancelSub").onclick = () => box.classList.add("hidden");
        document.getElementById("exConfirmSub").onclick = finishExam;
      }

      function renderExamReviewSection() {
        const revBox = document.getElementById("examReviewList");
        if (!revBox) return;
        const filt = state.exam.revFilter || "missed";
        const items = state.exam.queue.map((q, i) => {
          const pick = state.exam.answers[q.id];
          const ok = pick !== undefined && q.options[pick] && q.options[pick].isCorrect;
          const flg = Boolean(state.exam.flags[q.id]);
          return { q, i, pick, ok, flg };
        }).filter(it => {
          if (filt === "missed") return !it.ok;
          if (filt === "flagged") return it.flg;
          return true;
        });

        if (!items.length) {
          revBox.innerHTML = `<div class="p-6 text-center text-sm text-slate-500 dark:text-slate-400">${filt === "missed" ? "Zero missed questions—flawless run!" : "No questions match this review filter."}</div>`;
          return;
        }
        revBox.innerHTML = items.map(it => {
          const { q, i, pick, ok, flg } = it;
          const corOpt = q.options.find(o => o.isCorrect);
          const pickOpt = pick !== undefined ? q.options[pick] : null;
          return `<article class="p-5 rounded-2xl border ${ok ? "border-emerald-500/35 bg-emerald-500/[0.04]" : "border-rose-500/35 bg-rose-500/[0.04]"} space-y-3 text-left">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span class="font-bold ${ok ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}">${ok ? "✓ CORRECT" : "✕ MISSED"} · Q${i + 1} · Domain ${q.domainNum}${q.compId ? ` (${q.compId})` : ""}${flg ? " · ★ Flagged" : ""}</span>
              ${q.compId ? `<button type="button" data-rev-lesson="${esc(q.compId)}" class="font-sans font-bold text-sky-600 dark:text-sky-400 hover:underline">Study Guide ${esc(q.compId)} &rarr;</button>` : ""}
            </div>
            <div class="text-sm font-extrabold text-slate-900 dark:text-white leading-snug">${mdBold(q.question)}</div>
            <div class="space-y-1.5 text-xs">
              <div class="p-2.5 rounded-xl ${ok ? "bg-emerald-500/15 text-emerald-800 dark:text-emerald-200" : "bg-rose-500/15 text-rose-800 dark:text-rose-200"}">
                <strong>Your Answer:</strong> ${pickOpt ? mdBold(pickOpt.text) : "<em>Unanswered</em>"}
              </div>
              ${!ok && corOpt ? `<div class="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-800 dark:text-emerald-200"><strong>Correct Answer:</strong> ${mdBold(corOpt.text)}</div>` : ""}
            </div>
            <div class="text-xs leading-relaxed text-slate-700 dark:text-slate-200 pt-1"><strong>Why:</strong> ${mdRich(q.rationale)}</div>
          </article>`;
        }).join("");

        revBox.querySelectorAll("[data-rev-lesson]").forEach(btn => {
          btn.onclick = () => jumpToLessonForComp(btn.dataset.revLesson);
        });
      }

      function finishExam() {
        state.exam.active = false;
        state.exam.paused = false;
        if (state.exam.timerId) { clearInterval(state.exam.timerId); state.exam.timerId = null; }
        state.mode = "study";
        applyTheme();

        let cor = 0;
        const domStats = { 1: { c: 0, t: 0, n: "Domain I: Foundations" }, 2: { c: 0, t: 0, n: "Domain II: Laws & Standards" }, 3: { c: 0, t: 0, n: "Domain III: Development" }, 4: { c: 0, t: 0, n: "Domain IV: Deployment" } };
        const compStats = {};
        const missedList = [];

        state.exam.queue.forEach(q => {
          const p = state.exam.answers[q.id];
          const ok = p !== undefined && q.options[p] && q.options[p].isCorrect;
          if (ok) cor++; else missedList.push(q);
          if (domStats[q.domainNum]) { domStats[q.domainNum].t++; if (ok) domStats[q.domainNum].c++; }
          if (q.compId) {
            if (!compStats[q.compId]) compStats[q.compId] = { c: 0, t: 0 };
            compStats[q.compId].t++;
            if (ok) compStats[q.compId].c++;
          }
        });

        const total = Math.max(1, state.exam.queue.length);
        const pct = Math.round((cor / total) * 100);
        const scaled = Math.round(100 + (cor / total) * 400);
        const pass = scaled >= 300;
        const elapsedSec = Math.max(1, (state.exam.totalSec || 0) - state.exam.sec);

        // Save attempt to history
        state.examHistory.unshift({
          label: state.exam.label || `${total}-Q Mock`,
          date: new Date().toLocaleDateString(undefined, { month: "short", day: "numeric" }),
          cor, total, pct, scaled, pass
        });
        if (state.examHistory.length > 10) state.examHistory = state.examHistory.slice(0, 10);
        saveState();

        const weakComps = Object.entries(compStats)
          .map(([cid, st]) => ({ cid, c: st.c, t: st.t, pct: Math.round((st.c / st.t) * 100) }))
          .filter(x => x.pct < 80)
          .sort((a, b) => a.pct - b.pct)
          .slice(0, 4);

        const flgTotal = state.exam.queue.filter(q => Boolean(state.exam.flags[q.id])).length;
        state.exam.revFilter = missedList.length ? "missed" : "all";

        document.getElementById("examActiveBox").classList.add("hidden");
        const box = document.getElementById("examResultBox");
        box.classList.remove("hidden");
        box.innerHTML = `
          <div class="glass-card rounded-3xl p-7 sm:p-9 space-y-6 text-center">
            <div class="space-y-1.5">
              <div class="text-xs font-mono font-bold uppercase ${pass ? "text-emerald-500" : "text-amber-500"}">${pass ? "PASSING SCORE (300+ REQUIRED)" : "KEEP STUDYING (TARGET 300+)"}</div>
              <div class="text-4xl sm:text-5xl font-mono font-black">${scaled} <span class="text-lg text-slate-400">/ 500</span></div>
              <p class="text-sm text-slate-600 dark:text-slate-300">Answered <strong>${cor} / ${total}</strong> correctly (<strong>${pct}%</strong>) in <strong>${formatClock(elapsedSec)}</strong>.</p>
            </div>

            <!-- 4-Domain Score Breakdown -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left max-w-2xl mx-auto">
              ${[1,2,3,4].map(d => {
                const s = domStats[d];
                const dp = s.t ? Math.round((s.c / s.t) * 100) : 0;
                const barCol = dp >= 70 ? "bg-emerald-500" : dp >= 55 ? "bg-amber-500" : "bg-rose-500";
                return `<div class="p-3.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.03] text-xs space-y-2">
                  <div class="flex items-center justify-between gap-2">
                    <span class="font-bold text-slate-700 dark:text-slate-200">${s.n}</span>
                    <span class="font-mono font-extrabold ${dp >= 70 ? "text-emerald-600 dark:text-emerald-400" : dp >= 55 ? "text-amber-600 dark:text-amber-300" : "text-rose-500"}">${s.c}/${s.t} (${dp}%)</span>
                  </div>
                  <div class="h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden"><div class="h-full ${barCol}" style="width:${dp}%"></div></div>
                </div>`;
              }).join("")}
            </div>

            ${weakComps.length ? `
              <div class="max-w-2xl mx-auto p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-left space-y-2">
                <div class="text-[11px] font-mono font-extrabold uppercase text-amber-700 dark:text-amber-300">Top Competencies to Review Next</div>
                <div class="flex flex-wrap gap-2">
                  ${weakComps.map(w => `<button type="button" data-weak-comp="${w.cid}" class="px-3 py-1.5 rounded-xl bg-white/85 dark:bg-white/10 hover:bg-white dark:hover:bg-white/20 border border-amber-500/30 text-xs font-bold transition">${w.cid} (${w.c}/${w.t}) · Open Guide &rarr;</button>`).join("")}
                </div>
              </div>` : ""}

            <div class="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <button type="button" id="examBackLobbyBtn" class="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold shadow transition">Back to Exam Lobby</button>
              <button type="button" id="examPrintBtn" class="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-white/15 bg-white/80 dark:bg-white/[0.06] hover:border-sky-400 text-xs font-bold transition">Print / Save PDF Report</button>
              ${missedList.length ? `<button type="button" id="examSendMissedBtn" class="px-4 py-2.5 rounded-xl border border-rose-400/50 bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 dark:text-rose-300 text-xs font-bold transition">Practice ${missedList.length} Missed Qs &rarr;</button>` : ""}
            </div>
            <p class="text-[10px] text-slate-400 pt-1">Unofficial AIGP Practice Diagnostic Report — not affiliated with IAPP&reg; or Pearson VUE&reg;. Practice scores do not guarantee official exam results.</p>
          </div>

          <!-- Post-Exam Question-by-Question Review -->
          <div class="glass-card rounded-3xl p-6 sm:p-8 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h3 class="text-base font-extrabold">Question-by-Question Review</h3>
              <div class="flex flex-wrap items-center gap-1.5">
                <button type="button" data-revf="missed" class="px-3 py-1 rounded-xl text-xs font-bold border transition ${state.exam.revFilter === "missed" ? "bg-sky-600 text-white border-sky-500" : "border-slate-300 dark:border-white/15"}">Missed (${missedList.length})</button>
                <button type="button" data-revf="flagged" class="px-3 py-1 rounded-xl text-xs font-bold border transition ${state.exam.revFilter === "flagged" ? "bg-sky-600 text-white border-sky-500" : "border-slate-300 dark:border-white/15"}">Flagged (${flgTotal})</button>
                <button type="button" data-revf="all" class="px-3 py-1 rounded-xl text-xs font-bold border transition ${state.exam.revFilter === "all" ? "bg-sky-600 text-white border-sky-500" : "border-slate-300 dark:border-white/15"}">All (${total})</button>
              </div>
            </div>
            <div id="examReviewList" class="space-y-3"></div>
          </div>`;

        document.getElementById("examBackLobbyBtn").onclick = () => {
          box.classList.add("hidden");
          document.getElementById("examLobby").classList.remove("hidden");
          renderExamLobbyHistory();
        };
        const printBtn = document.getElementById("examPrintBtn");
        if (printBtn) printBtn.onclick = () => window.print();
        const smBtn = document.getElementById("examSendMissedBtn");
        if (smBtn) {
          smBtn.onclick = () => {
            missedList.forEach(q => {
              const p = state.exam.answers[q.id];
              state.pracAnswers[q.id] = { val: p !== undefined ? p : null, revealed: true, isCorrect: false };
            });
            state.pracDomain = "ALL";
            state.pracComp = "ALL";
            state.pracFilter = "missed";
            state.pracIdx = 0;
            const domSel = document.getElementById("pracDomainSel");
            if (domSel) domSel.value = "ALL";
            saveState();
            setView("practice");
            showToast(`Loaded ${missedList.length} missed exam questions into Practice Review`);
          };
        }
        box.querySelectorAll("[data-weak-comp]").forEach(b => {
          b.onclick = () => jumpToLessonForComp(b.dataset.weakComp);
        });
        box.querySelectorAll("[data-revf]").forEach(b => {
          b.onclick = () => {
            state.exam.revFilter = b.dataset.revf;
            box.querySelectorAll("[data-revf]").forEach(x => {
              const on = x.dataset.revf === state.exam.revFilter;
              x.className = `px-3 py-1 rounded-xl text-xs font-bold border transition ${on ? "bg-sky-600 text-white border-sky-500" : "border-slate-300 dark:border-white/15"}`;
            });
            renderExamReviewSection();
          };
        });
        renderExamReviewSection();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }

      document.getElementById("startQuickExamBtn").onclick = () => startExam(20, 35, "20-Q Sprint Mock");
      document.getElementById("startHalfExamBtn").onclick = () => startExam(50, 85, "50-Q Mid-Length Mock");
      document.getElementById("startFullExamBtn").onclick = () => startExam(100, 165, "100-Q Full AIGP Sim");
      document.getElementById("examPrevBtn").onclick = () => { if (state.exam.idx > 0) { state.exam.idx--; renderExamQ(); } };
      document.getElementById("examNextBtn").onclick = () => { if (state.exam.idx + 1 < state.exam.queue.length) { state.exam.idx++; renderExamQ(); } else promptFinishExam(); };
      document.getElementById("examFinishBtn").onclick = promptFinishExam;
      document.getElementById("examNavToggleBtn").onclick = () => { state.exam.navOpen = !state.exam.navOpen; renderExamNavPanel(); };
      document.getElementById("examPauseBtn").onclick = () => { state.exam.paused = !state.exam.paused; renderExamQ(); };
      document.getElementById("examResumeBtn").onclick = () => { state.exam.paused = false; renderExamQ(); };
      document.getElementById("examFlagBtn").onclick = () => {
        const q = state.exam.queue[state.exam.idx];
        if (!q) return;
        if (state.exam.flags[q.id]) delete state.exam.flags[q.id];
        else state.exam.flags[q.id] = true;
        renderExamQ();
      };

      // Keyboard Shortcuts during Active Unpaused Linear Exam
      document.addEventListener("keydown", (e) => {
        if (state.view !== "exam" || !state.exam.active || state.exam.paused) return;
        if (document.getElementById("cramDrawer").classList.contains("open")) return;
        const wEl = document.getElementById("welcomeModal");
        if (wEl && !wEl.classList.contains("hidden")) return;
        const tag = (document.activeElement && document.activeElement.tagName) || "";
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
        const q = state.exam.queue[state.exam.idx];
        if (!q) return;
        const key = e.key.toLowerCase();
        const pickMap = { "a": 0, "1": 0, "b": 1, "2": 1, "c": 2, "3": 2, "d": 3, "4": 3 };
        if (key in pickMap) {
          const ord = getShuffledOrder("ex:" + q.id, q.options.length);
          const origIdx = ord[pickMap[key]];
          if (origIdx !== undefined) { state.exam.answers[q.id] = origIdx; renderExamQ(); }
        } else if (e.key === "ArrowRight") {
          if (state.exam.idx + 1 < state.exam.queue.length) { state.exam.idx++; renderExamQ(); }
        } else if (e.key === "ArrowLeft") {
          if (state.exam.idx > 0) { state.exam.idx--; renderExamQ(); }
        } else if (key === "f") {
          if (state.exam.flags[q.id]) delete state.exam.flags[q.id];
          else state.exam.flags[q.id] = true;
          renderExamQ();
        } else if (key === "g") {
          state.exam.navOpen = !state.exam.navOpen;
          renderExamNavPanel();
        }
      });

      // Top Navigation & Utilities
      document.getElementById("tabLearn").onclick = () => setView("learn");
      document.getElementById("tabPractice").onclick = () => setView("practice");
      document.getElementById("tabExam").onclick = () => setView("exam");
      document.getElementById("themeBtn").onclick = () => {
        state.darkMode = !state.darkMode;
        applyTheme();
        saveState();
        if (typeof switchAmbientAudioMode === "function") switchAmbientAudioMode();
      };
      document.getElementById("resetBtn").onclick = () => wipeAllLocalStudyData(false);

      /* ============================================================
         WELCOME HUB / INTRO SCREEN & INTERACTIVE SVG COMPANIONS
         ============================================================ */
      function openWelcomeModal() {
        const modal = document.getElementById("welcomeModal");
        if (!modal) return;
        const sum = document.getElementById("welcomeBankSummary");
        if (sum) sum.textContent = `13 BoK v2.1 Study Guides \u00B7 ${questionBank.length} Original Synthetic Items`;
        modal.classList.remove("hidden");
      }

      function closeWelcomeModal() {
        const modal = document.getElementById("welcomeModal");
        if (modal) modal.classList.add("hidden");
      }

      const openWelcomeBtnEl = document.getElementById("openWelcomeBtn");
      if (openWelcomeBtnEl) openWelcomeBtnEl.onclick = openWelcomeModal;
      const footerWelcomeBtnEl = document.getElementById("footerWelcomeBtn");
      if (footerWelcomeBtnEl) footerWelcomeBtnEl.onclick = openWelcomeModal;
      const welcomeCloseBtnEl = document.getElementById("welcomeCloseBtn");
      if (welcomeCloseBtnEl) welcomeCloseBtnEl.onclick = closeWelcomeModal;
      const welcomeModalEl = document.getElementById("welcomeModal");
      if (welcomeModalEl) {
        welcomeModalEl.addEventListener("click", (e) => {
          if (e.target === welcomeModalEl) closeWelcomeModal();
        });
      }

      const welcomeLearnBtn = document.getElementById("welcomeStartLearnBtn");
      if (welcomeLearnBtn) {
        welcomeLearnBtn.onclick = () => {
          closeWelcomeModal();
          setView("learn");
          showToast("Welcome to the Guided BoK v2.1 Study Guide!");
        };
      }
      const welcomePracBtn = document.getElementById("welcomeStartPracticeBtn");
      if (welcomePracBtn) {
        welcomePracBtn.onclick = () => {
          closeWelcomeModal();
          setView("practice");
          showToast(`Practice Mode ready (${questionBank.length} scenarios)`);
        };
      }
      const welcomeExamBtn = document.getElementById("welcomeStartExamBtn");
      if (welcomeExamBtn) {
        welcomeExamBtn.onclick = () => {
          closeWelcomeModal();
          setView("exam");
          showToast("Timed Linear AIGP Mock Exam Lobby ready");
        };
      }
      const welcomeOpenTriageEl = document.getElementById("welcomeOpenTriageBtn");
      if (welcomeOpenTriageEl) {
        welcomeOpenTriageEl.onclick = () => {
          closeWelcomeModal();
          openDrawer("triage");
        };
      }
      const welcomeOpenLifecycleEl = document.getElementById("welcomeOpenLifecycleBtn");
      if (welcomeOpenLifecycleEl) {
        welcomeOpenLifecycleEl.onclick = () => {
          closeWelcomeModal();
          openDrawer("lifecycle");
        };
      }

      // Interactive Illustrated Black Cat & Barn Owl inside Welcome Hub SVG
      const welcomeCatEl = document.getElementById("welcomeCatGroup");
      const welcomeOwlEl = document.getElementById("welcomeOwlGroup");
      const welcomeHintEl = document.getElementById("welcomeCompanionHint");
      let welcomeCatTimer = null;
      let welcomeOwlTimer = null;
      let welcomeOwlDir = 1;

      if (welcomeCatEl) {
        welcomeCatEl.addEventListener("click", (e) => {
          e.stopPropagation();
          welcomeCatEl.classList.remove("cat-pet-active");
          void welcomeCatEl.offsetWidth;
          welcomeCatEl.classList.add("cat-pet-active");
          if (typeof playSoftCatPurr === "function") playSoftCatPurr(true);
          if (welcomeHintEl) welcomeHintEl.textContent = "Purrrr... happy rooftop cat loves study pets!";
          clearTimeout(welcomeCatTimer);
          welcomeCatTimer = setTimeout(() => {
            welcomeCatEl.classList.remove("cat-pet-active");
            if (welcomeHintEl) welcomeHintEl.textContent = "Click the cat to pet \u00B7 Click the barn owl to roll & hoot";
          }, 1650);
        });
      }

      if (welcomeOwlEl) {
        welcomeOwlEl.addEventListener("click", (e) => {
          e.stopPropagation();
          welcomeOwlEl.classList.remove("owl-spin-now");
          void welcomeOwlEl.offsetWidth;
          welcomeOwlEl.classList.add("owl-spin-now");
          if (typeof playSoftOwlHoot === "function") playSoftOwlHoot(true);
          if (welcomeHintEl) welcomeHintEl.textContent = "Hoo-hoo! Barn owl head roll & sentinel check!";
          clearTimeout(welcomeOwlTimer);
          welcomeOwlTimer = setTimeout(() => {
            welcomeOwlEl.classList.remove("owl-spin-now");
            if (welcomeHintEl) welcomeHintEl.textContent = "Click the cat to pet \u00B7 Click the barn owl to roll & hoot";
          }, 1850);
        });
      }

      /* ============================================================
         4-LAYER SOUNDSCAPE MIXER POPOVER CONTROLS
         (Core Web Audio synth lives in soundscape_engine.js)
         ============================================================ */
      const mixBtnEl = document.getElementById("audioMixBtn");
      const mixPopEl = document.getElementById("audioMixPopover");
      if (mixBtnEl && mixPopEl) {
        mixBtnEl.addEventListener("click", (e) => {
          e.stopPropagation();
          mixPopEl.classList.toggle("hidden");
        });
      }

      const audioVolSliderEl = document.getElementById("audioVolSlider");
      if (audioVolSliderEl) {
        audioVolSliderEl.addEventListener("input", (e) => {
          const pct = Math.max(10, Math.min(100, Number(e.target.value) || 72));
          state.audioVolume = pct / 100;
          const pctEl = document.getElementById("audioVolPct");
          if (pctEl) pctEl.textContent = pct + "%";
          if (typeof applyAudioMixerSettings === "function") applyAudioMixerSettings();
          saveState();
        });
      }

      const audioPadToggleEl = document.getElementById("audioPadToggle");
      if (audioPadToggleEl) {
        audioPadToggleEl.addEventListener("change", (e) => {
          state.audioPadOn = e.target.checked;
          if (typeof applyAudioMixerSettings === "function") applyAudioMixerSettings();
          saveState();
          showToast(state.audioPadOn ? "Warm Lo-Fi ambient pad ON" : "Warm Lo-Fi ambient pad OFF");
        });
      }

      const audioSfxToggleEl = document.getElementById("audioSfxToggle");
      if (audioSfxToggleEl) {
        audioSfxToggleEl.addEventListener("change", (e) => {
          state.audioSfxOn = e.target.checked;
          saveState();
          showToast(state.audioSfxOn ? "Companion & prop SFX ON" : "Companion & prop SFX muted");
        });
      }
