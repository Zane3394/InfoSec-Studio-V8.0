      /* ============================================================
         ENHANCED DUAL-WORLD LO-FI NIGHT & SUNNY DAY LIVING CANVAS
         Shared architectural geometry so Night <-> Day morphs cleanly
         and every Barn Owl perch aligns across both worlds.
         Upgraded Black Cat (eye tracking, grooming, stretching, collar
         bell, hover glow & petting) + Upgraded Barn Owl (scalloped
         plumage, heart facial disc, cursor tracking, depth bobbing,
         CW/CCW rolls, feather dust & flaring landings).
         ============================================================ */
      function initSpaceStarfield() {
        const canvas = document.getElementById("spaceCanvas");
        if (!canvas || !canvas.getContext) return;
        const ctx = canvas.getContext("2d");
        const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        let width = 0, height = 0, dpr = 1;
        let skyLayer = document.createElement("canvas");
        let farCityLayer = document.createElement("canvas");
        let midCityLayer = document.createElement("canvas");
        let daySkyLayer = document.createElement("canvas");
        let dayFarCityLayer = document.createElement("canvas");
        let dayMidCityLayer = document.createElement("canvas");

        // Atmospheric particles
        let nightStars = [];
        let clouds = [];
        let mistBands = [];
        let beacons = [];
        let windowsList = [];
        let steamVents = [];
        let steamPuffs = [];
        let streetLamps = [];
        let lampMoths = [];
        let storefronts = [];
        let neonSigns = [];
        let rainLayers = [[], [], []];
        let puddleRipples = [];
        let glassDrops = [];
        let wireDroplets = [];
        let lanternFireflies = [];

        // Day-only ambiance
        let dayBirds = [];
        let butterflies = [];
        let blossoms = [];
        let dandelions = [];
        let balloon = null;

        // Shared town blueprint for aligned Night & Day perches
        let sharedRoofPerches = [];

        // Dynamic living actors
        let train = null;
        let trainSparks = [];
        let nextTrainAt = 0;
        let cars = [];
        let nextCarAt = 0;
        let walkers = [];
        let perches = [];

        // Upgraded Barn Owl state
        let owl = null;
        let owlRings = [];
        let owlShakeDrops = [];
        let owlFeathers = [];
        let owlHover = false;
        let owlHitbox = { x: -999, y: -999, r: 46 };
        let lastOwlClickAt = 0;

        // Upgraded Black Cat state (active patrolling, playful batting, cursor chasing, napping & hopping!)
        let catState = {
          x: 92,
          targetX: 92,
          dir: 1,
          walkPhase: 0,
          mood: "patrol_walk", // "patrol_walk" | "sit_watch" | "bat_play" | "groom_paw" | "stretch" | "nap_curl"
          moodStart: 0,
          moodDur: 4500,
          nextMoodAt: 0,
          blinkUntil: 0,
          nextBlink: 0,
          earTwitchUntil: 0,
          earTwitchSide: 1,
          nextEarTwitch: 0,
          petStart: 0,
          petUntil: 0,
          petStrokeAt: 0,
          hopStart: 0,
          hopUntil: 0,
          lastClickAt: 0,
          hover: false,
          particles: []
        };
        let catHitbox = { x: -999, y: -999, r: 62 };

        // Rich Living-World Architectural & Interactive Prop State
        let clockTower = null;
        let greenhouse = null;
        let hvacFans = [];
        let harborBoat = { x: 180, dir: 1, speed: 0.14 };
        let shootingStars = [];
        let skyBursts = [];
        let teaSteam = [];
        let mugHitbox = { x: -999, y: -999, r: 28 };
        let mugHover = false;
        let mugStirUntil = 0;
        let propHitbox = { x: -999, y: -999, r: 34 };
        let propHover = false;
        let lanternLevel = 1; // 0: candle, 1: cozy, 2: radiant
        let chimeSwing = 0;
        let nextShootingStarAt = performance.now() + 9000;

        // Layout anchors & lightning
        let viaductY = 0;
        let sidewalkY = 0;
        let curbY = 0;
        let roadY = 0;
        let wireGeo = null;
        let nextFlashAt = performance.now() + 22000;
        let flashAlpha = 0;
        let lightningBolt = null;

        // Cursor tracking (normalized parallax + raw client coords for eye tracking)
        let pointerX = 0, pointerY = 0, smoothX = 0, smoothY = 0;
        let cursorClientX = -999, cursorClientY = -999;

        function makeRng(seed) {
          let s = seed % 2147483647;
          if (s <= 0) s += 2147483646;
          return () => {
            s = (s * 16807) % 2147483647;
            return (s - 1) / 2147483646;
          };
        }

        function spawnGlassDrop(randomY) {
          const leftSide = Math.random() < 0.5;
          const x = leftSide ? (Math.random() * width * 0.13) : (width * 0.87 + Math.random() * width * 0.13);
          return {
            x,
            y: randomY ? Math.random() * height : -15 - Math.random() * 80,
            r: 1.4 + Math.random() * 2.4,
            speed: 0.08 + Math.random() * 0.22,
            phase: Math.random() * Math.PI * 2,
            alpha: 0.14 + Math.random() * 0.20
          };
        }

        function createWalker(startRandomX) {
          const dir = Math.random() < 0.5 ? 1 : -1;
          const roll = Math.random();
          const isCyclist = roll > 0.90;
          const hasDog = !isCyclist && roll > 0.77;
          const hasUmbrella = !isCyclist && (roll < 0.68 || hasDog);
          const umbrellaPalettes = ["#2d3440", "#3c4756", "#643c41", "#3a4f4a", "#715c42", "#4c435b"];
          const coatPalettes = ["#151922", "#1a1f29", "#202531", "#191c24", "#242833"];
          const scale = isCyclist ? (0.95 + Math.random() * 0.12) : (0.86 + Math.random() * 0.24);
          const depthOffset = (Math.random() - 0.5) * 14;
          const baseSpeed = isCyclist
            ? (1.75 + Math.random() * 0.55)
            : (0.34 + Math.random() * 0.30) * scale;

          return {
            x: startRandomX ? (Math.random() * width) : (dir === 1 ? -48 - Math.random() * 90 : width + 48 + Math.random() * 90),
            y: sidewalkY + depthOffset,
            dir,
            scale,
            speed: baseSpeed,
            stride: Math.random() * Math.PI * 2,
            isCyclist,
            hasDog,
            hasUmbrella,
            umbrellaColor: umbrellaPalettes[Math.floor(Math.random() * umbrellaPalettes.length)],
            coatColor: coatPalettes[Math.floor(Math.random() * coatPalettes.length)],
            bag: !isCyclist && Math.random() < 0.45,
            state: "walk",
            stateUntil: 0,
            nextPauseAt: performance.now() + 7000 + Math.random() * 18000,
            dogPhase: Math.random() * Math.PI * 2
          };
        }

        function spawnCar(now) {
          const dir = Math.random() < 0.5 ? 1 : -1;
          const yLane = dir === 1 ? (roadY + 12) : (roadY + 24);
          cars.push({
            dir,
            x: dir === 1 ? -110 : width + 110,
            y: yLane,
            len: 46 + Math.random() * 18,
            speed: 2.3 + Math.random() * 1.4,
            bodyColor: Math.random() < 0.5 ? "#161a22" : "#1e232e"
          });
          nextCarAt = now + 7500 + Math.random() * 12000;
        }

        function buildPerches() {
          perches = [];
          if (wireGeo) {
            perches.push({
              id: "wire",
              type: "wire",
              x: wireGeo.owlX,
              y: wireGeo.owlY,
              layer: "fg"
            });
          }
          streetLamps.forEach((lp, idx) => {
            if (idx === 0 || idx === streetLamps.length - 1 || idx === 1) {
              perches.push({
                id: "lamp-" + idx,
                type: "lamp",
                x: lp.x + lp.armDir * 10,
                y: lp.topY - 2,
                layer: "mid"
              });
            }
          });
          sharedRoofPerches.forEach((rp, idx) => {
            perches.push({
              id: "roof-" + idx,
              type: rp.type,
              x: rp.x,
              y: rp.y,
              layer: "mid"
            });
          });
          if (!perches.length) {
            perches.push({ id: "fallback", type: "roof", x: width * 0.85, y: height * 0.5, layer: "mid" });
          }
        }

        function initOwl(now) {
          buildPerches();
          const preferred = perches.find(p => p.type === "wire") || perches.find(p => p.type === "watertower") || perches[0];
          owl = {
            mode: "perched",
            perch: preferred,
            x: preferred.x,
            y: preferred.y,
            facing: preferred.x > width * 0.5 ? -1 : 1,
            sx: preferred.x, sy: preferred.y,
            cx: preferred.x, cy: preferred.y - 90,
            tx: preferred.x, ty: preferred.y,
            targetPerch: null,
            flightStart: 0,
            flightDur: 2400,
            flapPhase: 0,
            leavingOffscreen: false,
            action: "head_cw_ccw",
            actionStart: now + 900,
            actionDur: 4200,
            nextDecisionAt: now + 5400 + Math.random() * 2800,
            tiltDir: 1,
            eyeBlinkUntil: 0,
            nextBlinkAt: now + 2400 + Math.random() * 3200,
            wireSag: 0
          };
          owlRings = [];
          owlShakeDrops = [];
          owlFeathers = [];
        }

        function triggerOwlFlight(now, targetPerch, goOffscreen) {
          owl.mode = "flying";
          owl.sx = owl.x;
          owl.sy = owl.y;
          owl.leavingOffscreen = !!goOffscreen;
          if (goOffscreen) {
            const exitRight = Math.random() < 0.5;
            owl.tx = exitRight ? width + 90 : -90;
            owl.ty = height * (0.14 + Math.random() * 0.28);
            owl.targetPerch = null;
          } else {
            owl.targetPerch = targetPerch;
            owl.tx = targetPerch.x;
            owl.ty = targetPerch.y;
          }
          const doLowSwoop = !goOffscreen && Math.random() < 0.34;
          const midX = (owl.sx + owl.tx) * 0.5 + (Math.random() - 0.5) * 90;
          const midY = doLowSwoop
            ? Math.min(sidewalkY - 42, Math.max(owl.sy, owl.ty) + 64)
            : Math.max(48, Math.min(owl.sy, owl.ty) - (78 + Math.random() * 115));
          owl.cx = midX;
          owl.cy = midY;
          owl.facing = owl.tx >= owl.sx ? 1 : -1;
          const dist = Math.hypot(owl.tx - owl.sx, owl.ty - owl.sy);
          owl.flightStart = now;
          owl.flightDur = Math.max(1500, Math.min(3800, 1100 + dist * 2.1));
          owl.perch = null;
          owl.action = "idle";
          // Shed 2 tiny snowy down feathers on takeoff
          for (let k = 0; k < 2; k++) {
            owlFeathers.push({
              x: owl.sx + (Math.random() - 0.5) * 14,
              y: owl.sy - 14 + (Math.random() - 0.5) * 8,
              vx: (Math.random() - 0.5) * 0.6,
              vy: 0.25 + Math.random() * 0.25,
              phase: Math.random() * Math.PI * 2,
              life: 0
            });
          }
        }

        function renderStaticLayers() {
          const rng = makeRng(20264219);
          sharedRoofPerches = [];

          sidewalkY = Math.floor(height - Math.max(66, Math.min(92, height * 0.115)));
          curbY = sidewalkY + 13;
          roadY = curbY + 4;
          viaductY = Math.floor(Math.min(height * 0.67, sidewalkY - 125));

          // Pre-compute shared mid-ground building blueprint so Night & Day roofs align 100%
          const midBuildings = [];
          let mx = -16;
          let bIdx = 0;
          while (mx < width + 24) {
            const bw = 72 + Math.floor(rng() * 76);
            const centerDist = Math.abs(((mx + bw * 0.5) / Math.max(1, width)) - 0.5);
            const isEdge = centerDist > 0.27;
            const bh = isEdge
              ? Math.max(132, height * (0.30 + rng() * 0.23))
              : Math.max(88, (sidewalkY - viaductY) - 18 + rng() * 26);
            const by = sidewalkY - bh;
            midBuildings.push({
              idx: bIdx,
              x: mx,
              y: by,
              w: bw,
              h: bh,
              isEdge,
              hasWaterTower: bIdx === 1 && width > 680,
              hasFireEscape: isEdge && bw >= 86 && rng() < 0.55,
              hasSteamVent: rng() < 0.44 && bh > 95,
              ventRatio: 0.22 + rng() * 0.56,
              hasShop: bw >= 76 && rng() < 0.68,
              shopRatio: 0.56 + rng() * 0.22,
              warmShop: rng() < 0.72,
              hasNeon: isEdge && bw >= 84 && rng() < 0.52,
              neonLabel: ["CAFE", "24H", "OPEN", "BOOK"][bIdx % 4],
              hasRoofGarden: rng() < 0.65,
              seed: Math.floor(rng() * 9999)
            });
            mx += bw + Math.floor(rng() * 8) - 2;
            bIdx++;
          }

          // ============================================================
          // 1. NIGHT SKY LAYER: Painterly Semi-Realistic Twilight Sanctuary
          // ============================================================
          skyLayer.width = Math.floor(width * dpr);
          skyLayer.height = Math.floor(height * dpr);
          const sc = skyLayer.getContext("2d");
          sc.setTransform(dpr, 0, 0, dpr, 0, 0);

          // Rich twilight-indigo -> deep slate-blue -> warm sodium urban horizon
          const skyGrad = sc.createLinearGradient(0, 0, 0, height);
          skyGrad.addColorStop(0.00, "#050914");
          skyGrad.addColorStop(0.24, "#0c1528");
          skyGrad.addColorStop(0.52, "#17233b");
          skyGrad.addColorStop(0.74, "#242c42");
          skyGrad.addColorStop(0.88, "#292736");
          skyGrad.addColorStop(1.00, "#0b0e16");
          sc.fillStyle = skyGrad;
          sc.fillRect(0, 0, width, height);

          // Warm sodium-amber urban skyglow rising behind the city skyline
          const cityGlowL = sc.createRadialGradient(width * 0.24, sidewalkY * 0.92, 10, width * 0.24, sidewalkY * 0.92, Math.max(width, height) * 0.55);
          cityGlowL.addColorStop(0.0, "rgba(232, 152, 92, 0.20)");
          cityGlowL.addColorStop(0.35, "rgba(148, 102, 118, 0.11)");
          cityGlowL.addColorStop(1.0, "rgba(0, 0, 0, 0)");
          sc.fillStyle = cityGlowL;
          sc.fillRect(0, 0, width, height);

          const cityGlowR = sc.createRadialGradient(width * 0.78, sidewalkY * 0.95, 10, width * 0.78, sidewalkY * 0.95, Math.max(width, height) * 0.50);
          cityGlowR.addColorStop(0.0, "rgba(96, 156, 198, 0.16)");
          cityGlowR.addColorStop(0.42, "rgba(74, 96, 138, 0.08)");
          cityGlowR.addColorStop(1.0, "rgba(0, 0, 0, 0)");
          sc.fillStyle = cityGlowR;
          sc.fillRect(0, 0, width, height);

          // Luminous veiled moon with layered atmospheric ice-ring corona & subtle maria craters
          const moonX = width * 0.78;
          const moonY = height * 0.155;
          const moonHalo = sc.createRadialGradient(moonX, moonY, 6, moonX, moonY, Math.min(width, height) * 0.42);
          moonHalo.addColorStop(0.00, "rgba(244, 248, 255, 0.48)");
          moonHalo.addColorStop(0.10, "rgba(208, 224, 248, 0.24)");
          moonHalo.addColorStop(0.32, "rgba(140, 168, 212, 0.09)");
          moonHalo.addColorStop(0.65, "rgba(86, 112, 158, 0.03)");
          moonHalo.addColorStop(1.00, "rgba(0, 0, 0, 0)");
          sc.fillStyle = moonHalo;
          sc.fillRect(0, 0, width, height);

          // Faint atmospheric 22-degree moon ice halo ring
          sc.save();
          sc.strokeStyle = "rgba(196, 218, 248, 0.055)";
          sc.lineWidth = 3.5;
          sc.beginPath();
          sc.arc(moonX, moonY, Math.min(width, height) * 0.13, 0, Math.PI * 2);
          sc.stroke();
          sc.restore();

          // Lunar disc + painterly maria shading
          sc.save();
          sc.beginPath();
          sc.arc(moonX, moonY, 19, 0, Math.PI * 2);
          const moonBody = sc.createRadialGradient(moonX - 5, moonY - 5, 2, moonX, moonY, 20);
          moonBody.addColorStop(0, "rgba(252, 253, 255, 0.88)");
          moonBody.addColorStop(0.75, "rgba(224, 234, 248, 0.70)");
          moonBody.addColorStop(1, "rgba(176, 194, 218, 0.42)");
          sc.fillStyle = moonBody;
          sc.fill();
          sc.clip();
          sc.fillStyle = "rgba(122, 142, 170, 0.26)";
          sc.beginPath();
          sc.arc(moonX - 5.5, moonY - 4, 5.6, 0, Math.PI * 2);
          sc.arc(moonX + 6.5, moonY + 2.5, 6.8, 0, Math.PI * 2);
          sc.arc(moonX - 1.5, moonY + 9, 4.2, 0, Math.PI * 2);
          sc.fill();
          sc.restore();

          // Painterly Volumetric Night Rain Clouds (silver-moonlit tops + warm sodium underbellies)
          const cloudRng = makeRng(20269913);
          for (let cl = 0; cl < 9; cl++) {
            const cx = width * (cl / 8.2) + (cloudRng() - 0.5) * 90;
            const cy = height * (0.12 + (cl % 3) * 0.13) + (cloudRng() - 0.5) * 28;
            const cw = 130 + cloudRng() * 170;
            const ch = 26 + cloudRng() * 28;
            const nearMoon = Math.hypot(cx - moonX, cy - moonY) < width * 0.32;
            for (let p = 0; p < 5; p++) {
              const px = cx + (p - 2) * (cw * 0.18) + (cloudRng() - 0.5) * 22;
              const py = cy + (cloudRng() - 0.5) * ch * 0.45;
              const pr = ch * (0.75 + cloudRng() * 0.65);
              // Cloud shadow belly
              const cg = sc.createRadialGradient(px, py - pr * 0.25, pr * 0.1, px, py, pr);
              cg.addColorStop(0.0, nearMoon ? "rgba(174, 196, 228, 0.16)" : "rgba(72, 88, 118, 0.16)");
              cg.addColorStop(0.55, "rgba(28, 36, 56, 0.22)");
              cg.addColorStop(1.0, "rgba(16, 22, 36, 0)");
              sc.fillStyle = cg;
              sc.beginPath();
              sc.ellipse(px, py, pr * 1.65, pr * 0.72, 0, 0, Math.PI * 2);
              sc.fill();
              // Warm city underglow rim on lower clouds
              if (cy > height * 0.24) {
                const ug = sc.createRadialGradient(px, py + pr * 0.35, 2, px, py + pr * 0.35, pr * 1.1);
                ug.addColorStop(0, "rgba(226, 156, 108, 0.08)");
                ug.addColorStop(1, "rgba(226, 156, 108, 0)");
                sc.fillStyle = ug;
                sc.beginPath();
                sc.ellipse(px, py + pr * 0.3, pr * 1.3, pr * 0.35, 0, 0, Math.PI * 2);
                sc.fill();
              }
            }
          }

          // Painterly distant misty mountain horizon silhouette behind far towers
          const nightMt = sc.createLinearGradient(0, sidewalkY - 220, 0, sidewalkY);
          nightMt.addColorStop(0, "rgba(24, 34, 54, 0.55)");
          nightMt.addColorStop(1, "rgba(14, 18, 28, 0.88)");
          sc.fillStyle = nightMt;
          sc.beginPath();
          sc.moveTo(0, sidewalkY);
          sc.lineTo(0, sidewalkY - 98);
          sc.quadraticCurveTo(width * 0.18, sidewalkY - 195, width * 0.38, sidewalkY - 118);
          sc.quadraticCurveTo(width * 0.58, sidewalkY - 180, width * 0.78, sidewalkY - 110);
          sc.quadraticCurveTo(width * 0.92, sidewalkY - 155, width, sidewalkY - 96);
          sc.lineTo(width, sidewalkY);
          sc.closePath();
          sc.fill();

          // Warm-amber atmospheric haze rising softly behind the cityscape
          const horizonHaze = sc.createLinearGradient(0, height * 0.44, 0, sidewalkY);
          horizonHaze.addColorStop(0.0, "rgba(62, 74, 98, 0)");
          horizonHaze.addColorStop(0.58, "rgba(86, 94, 118, 0.18)");
          horizonHaze.addColorStop(1.0, "rgba(112, 86, 78, 0.24)");
          sc.fillStyle = horizonHaze;
          sc.fillRect(0, height * 0.44, width, sidewalkY - height * 0.44);

          // Subtle pre-baked cinematic atmospheric vignette (zero per-frame FPS cost)
          const nightVig = sc.createRadialGradient(width * 0.5, height * 0.48, Math.min(width, height) * 0.28, width * 0.5, height * 0.5, Math.max(width, height) * 0.78);
          nightVig.addColorStop(0, "rgba(0,0,0,0)");
          nightVig.addColorStop(1, "rgba(3, 6, 14, 0.38)");
          sc.fillStyle = nightVig;
          sc.fillRect(0, 0, width, height);

          // ============================================================
          // 2. NIGHT FAR SKYLINE: Towers, Distant Bridge Spire & Beacons
          // ============================================================
          farCityLayer.width = Math.floor((width + 60) * dpr);
          farCityLayer.height = Math.floor((height + 30) * dpr);
          const fc = farCityLayer.getContext("2d");
          fc.setTransform(dpr, 0, 0, dpr, 30 * dpr, 15 * dpr);
          fc.clearRect(-30, -15, width + 60, height + 30);

          // Distant subtle suspension bridge silhouette on far horizon
          if (width > 820) {
            const brY = sidewalkY - 68;
            const t1 = width * 0.64, t2 = width * 0.88;
            fc.strokeStyle = "rgba(44, 52, 68, 0.55)";
            fc.lineWidth = 2.2;
            fc.beginPath();
            fc.moveTo(t1 - 90, brY + 20); fc.lineTo(t2 + 120, brY + 20);
            fc.moveTo(t1, brY + 35); fc.lineTo(t1, brY - 56);
            fc.moveTo(t2, brY + 35); fc.lineTo(t2, brY - 56);
            fc.stroke();
            fc.lineWidth = 1.2;
            fc.beginPath();
            fc.moveTo(t1 - 85, brY + 18);
            fc.quadraticCurveTo(t1 - 40, brY + 14, t1, brY - 52);
            fc.quadraticCurveTo((t1 + t2) * 0.5, brY + 12, t2, brY - 52);
            fc.quadraticCurveTo(t2 + 45, brY + 12, t2 + 100, brY + 18);
            fc.stroke();
          }

          beacons = [];
          const farRng = makeRng(20265511);
          const farBuildings = [];
          let fx = -24;
          while (fx < width + 36) {
            const bw = 34 + Math.floor(farRng() * 60);
            const bh = height * (0.24 + farRng() * 0.25);
            const by = sidewalkY - bh + 25;
            const hasCrown = farRng() < 0.48;
            const sw = bw * (0.45 + farRng() * 0.30);
            const sh = 10 + farRng() * 20;
            const hasSpire = hasCrown && farRng() < 0.55;
            const ah = 18 + farRng() * 26;
            farBuildings.push({ x: fx, y: by, w: bw, h: bh, hasCrown, sw, sh, hasSpire, ah, shade: farRng() < 0.5 });

            fc.fillStyle = farBuildings[farBuildings.length - 1].shade ? "#1a1f29" : "#1f2430";
            fc.fillRect(fx, by, bw, height - by + 20);
            // Subtle moonlit right-edge rim on far towers
            fc.fillStyle = "rgba(186, 204, 228, 0.045)";
            fc.fillRect(fx + bw - 2, by, 2, height - by + 20);

            if (hasCrown) {
              fc.fillRect(fx + (bw - sw) * 0.5, by - sh, sw, sh);
              if (hasSpire) {
                const ax = fx + bw * 0.5;
                fc.strokeStyle = "#2b3242";
                fc.lineWidth = 1.3;
                fc.beginPath();
                fc.moveTo(ax, by - sh);
                fc.lineTo(ax, by - sh - ah);
                fc.stroke();
                beacons.push({
                  x: ax,
                  y: by - sh - ah,
                  phase: farRng() * Math.PI * 2,
                  speed: 0.0015 + farRng() * 0.0012
                });
              }
            }

            const cols = Math.max(2, Math.floor((bw - 10) / 11));
            const rows = Math.max(3, Math.floor((bh - 50) / 15));
            for (let r = 0; r < rows; r++) {
              for (let c = 0; c < cols; c++) {
                if (farRng() < 0.14) {
                  fc.fillStyle = farRng() < 0.70
                    ? `rgba(238, 206, 156, ${(0.12 + farRng() * 0.16).toFixed(2)})`
                    : `rgba(176, 208, 228, ${(0.10 + farRng() * 0.14).toFixed(2)})`;
                  fc.fillRect(fx + 6 + c * 11, by + 12 + r * 15, 4.5, 5.5);
                }
              }
            }
            fx += bw - 2 + Math.floor(farRng() * 14);
          }

          const farMist = fc.createLinearGradient(0, height * 0.46, 0, sidewalkY);
          farMist.addColorStop(0.0, "rgba(30, 36, 48, 0)");
          farMist.addColorStop(0.75, "rgba(32, 38, 50, 0.48)");
          farMist.addColorStop(1.0, "rgba(20, 24, 32, 0.80)");
          fc.fillStyle = farMist;
          fc.fillRect(-30, height * 0.46, width + 60, sidewalkY - height * 0.46 + 40);

          // ============================================================
          // 3. NIGHT MID-GROUND TOWN, VIADUCT, NEON SIGNS & WET STREET
          // ============================================================
          midCityLayer.width = Math.floor((width + 80) * dpr);
          midCityLayer.height = Math.floor((height + 30) * dpr);
          const mc = midCityLayer.getContext("2d");
          mc.setTransform(dpr, 0, 0, dpr, 40 * dpr, 15 * dpr);
          mc.clearRect(-40, -15, width + 80, height + 30);

          windowsList = [];
          steamVents = [];
          storefronts = [];
          neonSigns = [];
          clockTower = null;
          greenhouse = null;
          hvacFans = [];

          // Elevated metro rail viaduct bridge + overhead catenary wire
          mc.strokeStyle = "rgba(148, 163, 184, 0.14)";
          mc.lineWidth = 0.85;
          mc.beginPath();
          mc.moveTo(-40, viaductY - 22); mc.lineTo(width + 40, viaductY - 22);
          mc.stroke();
          const catSpan = Math.max(120, Math.floor(width / 9));
          for (let cx = 0; cx < width + 60; cx += catSpan) {
            mc.fillStyle = "#1d222d";
            mc.fillRect(cx, viaductY - 25, 2.2, 25);
          }

          mc.fillStyle = "#151921";
          mc.fillRect(-40, viaductY, width + 80, 11);
          mc.fillStyle = "#29303d";
          mc.fillRect(-40, viaductY, width + 80, 2);
          const archSpan = Math.max(82, Math.floor(width / 13));
          for (let px = -20; px < width + 60; px += archSpan) {
            mc.fillStyle = "#12151c";
            mc.fillRect(px, viaductY + 11, 13, sidewalkY - viaductY);
            mc.beginPath();
            mc.moveTo(px + 13, viaductY + 11);
            mc.lineTo(px + archSpan, viaductY + 11);
            mc.lineTo(px + archSpan, viaductY + 25);
            mc.quadraticCurveTo(px + 13 + (archSpan - 13) * 0.5, viaductY + 8, px + 13, viaductY + 25);
            mc.closePath();
            mc.fill();
          }

          // Render mid-ground buildings from shared blueprint
          midBuildings.forEach(b => {
            const brng = makeRng(b.seed + 13);
            const bGrad = mc.createLinearGradient(b.x, b.y, b.x + b.w, sidewalkY);
            bGrad.addColorStop(0, b.idx % 2 === 0 ? "#141821" : "#181d26");
            bGrad.addColorStop(1, b.idx % 2 === 0 ? "#0f1218" : "#12161e");
            mc.fillStyle = bGrad;
            mc.fillRect(b.x, b.y, b.w, b.h + 4);

            // Painterly masonry facade shading + subtle vertical rain-streak weathering
            mc.fillStyle = "rgba(176, 202, 232, 0.04)";
            mc.fillRect(b.x + b.w - 4, b.y + 4, 4, b.h);
            mc.fillStyle = "rgba(4, 7, 14, 0.18)";
            mc.fillRect(b.x, b.y + 4, 5, b.h);
            for (let fy = b.y + 16; fy < sidewalkY - 26; fy += 18) {
              mc.fillStyle = "rgba(255, 255, 255, 0.016)";
              mc.fillRect(b.x + 3, fy, b.w - 6, 1);
            }
            // Cornice & subtle moonlit roof rim
            mc.fillStyle = "#2b3546";
            mc.fillRect(b.x - 2, b.y, b.w + 4, 4.2);
            mc.fillStyle = "rgba(214, 228, 246, 0.14)";
            mc.fillRect(b.x - 2, b.y, b.w + 4, 1.2);

            // Register roof perch on outer buildings (aligned for BOTH Night & Day!)
            if (b.isEdge && b.y > 72 && b.y < height * 0.62) {
              sharedRoofPerches.push({
                type: "roof",
                x: b.x + b.w * (b.x < width * 0.5 ? 0.72 : 0.28),
                y: b.y
              });
            }

            // Wooden rooftop water tower (prime Barn Owl perch!)
            if (b.hasWaterTower) {
              const tx = b.x + b.w * 0.48;
              mc.strokeStyle = "#1f2531";
              mc.lineWidth = 2.1;
              mc.beginPath();
              mc.moveTo(tx - 11, b.y); mc.lineTo(tx - 8, b.y - 17);
              mc.moveTo(tx + 11, b.y); mc.lineTo(tx + 8, b.y - 17);
              mc.moveTo(tx, b.y); mc.lineTo(tx, b.y - 17);
              mc.stroke();
              mc.fillStyle = "#1a1f2a";
              mc.fillRect(tx - 13, b.y - 39, 26, 23);
              mc.strokeStyle = "#2e3646";
              mc.lineWidth = 1.1;
              mc.beginPath();
              mc.moveTo(tx - 13, b.y - 31); mc.lineTo(tx + 13, b.y - 31);
              mc.moveTo(tx - 13, b.y - 23); mc.lineTo(tx + 13, b.y - 23);
              mc.stroke();
              mc.fillStyle = "#171c25";
              mc.beginPath();
              mc.moveTo(tx - 15, b.y - 39);
              mc.lineTo(tx, b.y - 50);
              mc.lineTo(tx + 15, b.y - 39);
              mc.closePath();
              mc.fill();
              sharedRoofPerches.push({ type: "watertower", x: tx, y: b.y - 50 });
            }

            // Rooftop steam vents & spinning HVAC units
            if (b.hasSteamVent) {
              const vx = b.x + b.w * b.ventRatio;
              mc.fillStyle = "#1f2531";
              mc.fillRect(vx - 5, b.y - 7, 10, 7);
              steamVents.push({ x: vx, y: b.y - 8 });
            } else if (b.w >= 82 && b.y > 90 && hvacFans.length < 5) {
              hvacFans.push({ x: b.x + b.w * 0.65, y: b.y - 10, phase: b.idx * 1.3 });
            }

            // Register landmark Clocktower (right-side mid building) & Rooftop Glass Greenhouse (left-side mid building)
            if (!greenhouse && b.isEdge && b.x < width * 0.25 && !b.hasWaterTower && b.w >= 76 && b.y > 110) {
              greenhouse = { x: b.x + b.w * 0.5, y: b.y, w: Math.min(48, b.w - 16), h: 24 };
              sharedRoofPerches.push({ type: "greenhouse", x: greenhouse.x, y: greenhouse.y - greenhouse.h });
            }
            if (!clockTower && b.isEdge && b.x > width * 0.72 && b.w >= 76 && b.y > 130) {
              clockTower = { x: b.x + b.w * 0.52, y: b.y, w: 30, h: 66 };
              sharedRoofPerches.push({ type: "clocktower", x: clockTower.x, y: clockTower.y - clockTower.h - 20 });
            }

            // Subtle wrought-iron fire escape zig-zag on outer buildings
            if (b.hasFireEscape) {
              const fx1 = b.x + (b.x < width * 0.5 ? b.w - 20 : 6);
              mc.strokeStyle = "rgba(48, 56, 72, 0.72)";
              mc.lineWidth = 1;
              for (let fy = b.y + 24; fy < sidewalkY - 38; fy += 24) {
                mc.strokeRect(fx1, fy, 14, 5);
                mc.beginPath();
                mc.moveTo(fx1 + 2, fy + 5);
                mc.lineTo(fx1 + 12, fy + 24);
                mc.stroke();
              }
            }

            // Ground-floor shopfronts + awnings + subtle lo-fi neon signs
            const shopH = 26;
            const shopY = sidewalkY - shopH;
            if (b.hasShop) {
              const sw = Math.min(b.w - 18, b.w * b.shopRatio);
              const sx = b.x + (b.w - sw) * 0.5;
              const shopCol = b.warmShop ? [244, 194, 120] : [132, 192, 214];
              storefronts.push({ x: sx, y: shopY + 4, w: sw, h: shopH - 6, color: shopCol });
              mc.fillStyle = "#1c222d";
              mc.beginPath();
              mc.moveTo(sx - 3, shopY + 3);
              mc.lineTo(sx + sw + 3, shopY + 3);
              mc.lineTo(sx + sw + 6, shopY + 9);
              mc.lineTo(sx - 6, shopY + 9);
              mc.closePath();
              mc.fill();
              mc.fillStyle = "#2c3444";
              mc.fillRect(sx - 6, shopY + 8, sw + 12, 1.5);

              if (b.hasNeon) {
                const neonPalette = b.warmShop ? [246, 166, 114] : [116, 206, 224];
                neonSigns.push({
                  x: b.x + (b.x < width * 0.5 ? b.w - 18 : 18),
                  y: shopY - 12,
                  label: b.neonLabel,
                  color: neonPalette,
                  phase: brng() * Math.PI * 2
                });
              }
            }

            // Apartment windows
            const winW = 8, winH = 12, gapX = 16, gapY = 20;
            const cols = Math.max(2, Math.floor((b.w - 14) / gapX));
            const rows = Math.max(1, Math.floor((b.h - shopH - 22) / gapY));
            const startX = b.x + (b.w - ((cols - 1) * gapX + winW)) * 0.5;
            for (let r = 0; r < rows; r++) {
              for (let c = 0; c < cols; c++) {
                if (brng() < 0.54) {
                  const pRoll = brng();
                  const color = pRoll < 0.58 ? [245, 200, 128] : pRoll < 0.80 ? [228, 224, 208] : [142, 190, 212];
                  windowsList.push({
                    x: startX + c * gapX,
                    y: b.y + 12 + r * gapY,
                    w: winW,
                    h: winH,
                    lit: brng() < 0.46,
                    alpha: 0.40 + brng() * 0.36,
                    hasBlinds: brng() < 0.35,
                    color,
                    nextToggle: performance.now() + 3500 + brng() * 24000
                  });
                }
              }
            }
          });

          // Wet Rain-Slicked Sidewalk, Curb & Dark Asphalt Street
          const swGrad = mc.createLinearGradient(0, sidewalkY, 0, curbY);
          swGrad.addColorStop(0, "#1b2029");
          swGrad.addColorStop(1, "#252b37");
          mc.fillStyle = swGrad;
          mc.fillRect(-40, sidewalkY, width + 80, curbY - sidewalkY);
          mc.fillStyle = "#343b4b";
          mc.fillRect(-40, curbY - 1, width + 80, 2);
          mc.fillStyle = "#0d1016";
          mc.fillRect(-40, curbY + 1, width + 80, 3);

          const rdGrad = mc.createLinearGradient(0, roadY, 0, height + 20);
          rdGrad.addColorStop(0.0, "#131926");
          rdGrad.addColorStop(0.45, "#0d121d");
          rdGrad.addColorStop(1.0, "#070910");
          mc.fillStyle = rdGrad;
          mc.fillRect(-40, roadY, width + 80, height - roadY + 24);

          // Painterly wet-asphalt vertical bokeh reflections from storefronts & neon signs
          storefronts.forEach(sf => {
            const rx = sf.x + sf.w * 0.5;
            const refGrad = mc.createLinearGradient(0, roadY, 0, height + 10);
            refGrad.addColorStop(0, `rgba(${sf.color[0]}, ${sf.color[1]}, ${sf.color[2]}, 0.16)`);
            refGrad.addColorStop(0.55, `rgba(${sf.color[0]}, ${sf.color[1]}, ${sf.color[2]}, 0.05)`);
            refGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
            mc.fillStyle = refGrad;
            mc.fillRect(sf.x + 2, roadY, sf.w - 4, height - roadY + 10);
            for (let band = 0; band < 4; band++) {
              mc.fillStyle = `rgba(${sf.color[0]}, ${sf.color[1]}, ${sf.color[2]}, ${(0.12 - band * 0.022).toFixed(3)})`;
              mc.fillRect(rx - sf.w * (0.42 - band * 0.06), roadY + 5 + band * 11, sf.w * (0.84 - band * 0.12), 2.2);
            }
          });
          neonSigns.forEach(ns => {
            const nRef = mc.createLinearGradient(0, roadY, 0, height + 8);
            nRef.addColorStop(0, `rgba(${ns.color[0]}, ${ns.color[1]}, ${ns.color[2]}, 0.15)`);
            nRef.addColorStop(1, "rgba(0, 0, 0, 0)");
            mc.fillStyle = nRef;
            mc.fillRect(ns.x - 12, roadY, 24, height - roadY + 8);
          });

          mc.fillStyle = "rgba(182, 198, 220, 0.11)";
          const dashY = Math.min(height - 14, roadY + (height - roadY) * 0.52);
          for (let dx = -20; dx < width + 60; dx += 66) {
            mc.fillRect(dx, dashY, 28, 2);
          }

          // Ornate Goose-Neck Streetlamps
          streetLamps = [];
          const lampCount = Math.max(3, Math.min(6, Math.floor(width / 260) + 1));
          const lampSpan = width / lampCount;
          for (let i = 0; i < lampCount; i++) {
            const lx = lampSpan * (i + 0.5) + (i === 0 ? -lampSpan * 0.18 : i === lampCount - 1 ? lampSpan * 0.18 : 0);
            const poleH = 88 + (i % 2) * 6;
            const topY = curbY - poleH;
            const armDir = lx > width * 0.5 ? -1 : 1;
            const headX = lx + armDir * 14;
            const headY = topY + 6;
            streetLamps.push({ x: lx, baseY: curbY, topY, headX, headY, armDir });

            mc.strokeStyle = "#181d26";
            mc.lineWidth = 3;
            mc.beginPath();
            mc.moveTo(lx, curbY);
            mc.lineTo(lx, topY + 10);
            mc.quadraticCurveTo(lx, topY - 2, headX, headY);
            mc.stroke();
            // Scrollwork iron bracket
            mc.lineWidth = 1.2;
            mc.beginPath();
            mc.arc(lx + armDir * 5, topY + 11, 4.5, 0, Math.PI * 1.4);
            mc.stroke();
            mc.fillStyle = "#202633";
            mc.fillRect(lx - 3.2, curbY - 13, 6.4, 13);
            mc.fillStyle = "#272e3c";
            mc.beginPath();
            mc.ellipse(headX, headY, 6.5, 2.6, 0, 0, Math.PI * 2);
            mc.fill();
          }

          // Upper-right draped power wire geometry (framed cleanly in open sky above Navigator)
          if (width > 740) {
            const x0 = width - 255;
            const y0 = 36;
            const x1 = width + 18;
            const y1 = 102;
            const cpx = (x0 + x1) * 0.5 - 8;
            const cpy = (y0 + y1) * 0.5 + 24;
            const tOwl = 0.56;
            const owlX = (1 - tOwl) * (1 - tOwl) * x0 + 2 * (1 - tOwl) * tOwl * cpx + tOwl * tOwl * x1;
            const owlY = (1 - tOwl) * (1 - tOwl) * y0 + 2 * (1 - tOwl) * tOwl * cpy + tOwl * tOwl * y1;
            wireGeo = { x0, y0, x1, y1, cpx, cpy, tOwl, owlX, owlY };
          } else {
            wireGeo = null;
          }

          // ============================================================
          // 4. 2026 NORDIC GOLDEN-MORNING ARCHITECTURAL DAY LAYERS
          //    Serene editorial morning sky, misty slate mountains,
          //    warm travertine & limestone lo-fi architecture (aligned perches!)
          // ============================================================
          daySkyLayer.width = Math.floor(width * dpr);
          daySkyLayer.height = Math.floor(height * dpr);
          const dsc = daySkyLayer.getContext("2d");
          dsc.setTransform(dpr, 0, 0, dpr, 0, 0);

          const dSkyGrad = dsc.createLinearGradient(0, 0, 0, height);
          dSkyGrad.addColorStop(0.00, "#7ea3c4");
          dSkyGrad.addColorStop(0.24, "#a8c5db");
          dSkyGrad.addColorStop(0.50, "#d8e3ea");
          dSkyGrad.addColorStop(0.74, "#f4e5d2");
          dSkyGrad.addColorStop(0.90, "#f9e3c6");
          dSkyGrad.addColorStop(1.00, "#f7e8d6");
          dsc.fillStyle = dSkyGrad;
          dsc.fillRect(0, 0, width, height);

          // Painterly Golden-Morning Cumulus Clouds (bright sunlit cream tops + soft lavender-blue undersides)
          const dCloudRng = makeRng(20267741);
          for (let cl = 0; cl < 7; cl++) {
            const cx = width * (cl / 6.2) + (dCloudRng() - 0.5) * 80;
            const cy = height * (0.14 + (cl % 3) * 0.11) + (dCloudRng() - 0.5) * 20;
            const cw = 120 + dCloudRng() * 140;
            const ch = 22 + dCloudRng() * 22;
            for (let p = 0; p < 5; p++) {
              const px = cx + (p - 2) * (cw * 0.17);
              const py = cy + (dCloudRng() - 0.5) * ch * 0.4;
              const pr = ch * (0.7 + dCloudRng() * 0.55);
              // Soft cool lavender underside
              const shg = dsc.createRadialGradient(px, py + pr * 0.25, 2, px, py + pr * 0.2, pr * 1.3);
              shg.addColorStop(0, "rgba(154, 174, 200, 0.28)");
              shg.addColorStop(1, "rgba(154, 174, 200, 0)");
              dsc.fillStyle = shg;
              dsc.beginPath();
              dsc.ellipse(px, py + pr * 0.22, pr * 1.45, pr * 0.62, 0, 0, Math.PI * 2);
              dsc.fill();
              // Sunlit warm cream crown
              const topg = dsc.createRadialGradient(px + pr * 0.2, py - pr * 0.2, 2, px, py, pr * 1.2);
              topg.addColorStop(0, "rgba(255, 252, 244, 0.68)");
              topg.addColorStop(0.65, "rgba(255, 245, 232, 0.32)");
              topg.addColorStop(1, "rgba(255, 245, 232, 0)");
              dsc.fillStyle = topg;
              dsc.beginPath();
              dsc.ellipse(px, py - pr * 0.08, pr * 1.35, pr * 0.65, 0, 0, Math.PI * 2);
              dsc.fill();
            }
          }

          // Soft painterly morning sunbeams fanning gently from upper-right horizon
          const sunX = width * 0.78;
          const sunY = height * 0.16;
          dsc.save();
          for (let ray = 0; ray < 5; ray++) {
            const angle = Math.PI * (0.63 + ray * 0.072);
            const rLen = Math.max(width, height) * 0.95;
            const rGrad = dsc.createLinearGradient(sunX, sunY, sunX + Math.cos(angle) * rLen, sunY + Math.sin(angle) * rLen);
            rGrad.addColorStop(0.0, "rgba(255, 246, 218, 0.30)");
            rGrad.addColorStop(0.55, "rgba(255, 242, 210, 0.07)");
            rGrad.addColorStop(1.0, "rgba(255, 242, 210, 0)");
            dsc.fillStyle = rGrad;
            dsc.beginPath();
            dsc.moveTo(sunX, sunY);
            dsc.lineTo(sunX + Math.cos(angle - 0.026) * rLen, sunY + Math.sin(angle - 0.026) * rLen);
            dsc.lineTo(sunX + Math.cos(angle + 0.026) * rLen, sunY + Math.sin(angle + 0.026) * rLen);
            dsc.closePath();
            dsc.fill();
          }
          dsc.restore();

          // Warm diffused golden-hour sun halo (editorial, no cartoon face)
          const sunHalo = dsc.createRadialGradient(sunX, sunY, 10, sunX, sunY, Math.min(width, height) * 0.40);
          sunHalo.addColorStop(0.00, "rgba(255, 252, 242, 0.92)");
          sunHalo.addColorStop(0.16, "rgba(249, 229, 192, 0.42)");
          sunHalo.addColorStop(0.48, "rgba(244, 224, 194, 0.14)");
          sunHalo.addColorStop(1.00, "rgba(244, 224, 194, 0)");
          dsc.fillStyle = sunHalo;
          dsc.fillRect(0, 0, width, height);

          // 4b. Layered Misty Blue-Slate Mountain Ridge + Calm Stone Far Skyline
          dayFarCityLayer.width = Math.floor((width + 60) * dpr);
          dayFarCityLayer.height = Math.floor((height + 30) * dpr);
          const dfc = dayFarCityLayer.getContext("2d");
          dfc.setTransform(dpr, 0, 0, dpr, 30 * dpr, 15 * dpr);
          dfc.clearRect(-30, -15, width + 60, height + 30);

          // Two atmospheric-perspective alpine mountain ranges (distant violet-blue + closer sage-slate ridge)
          const mtFar = dfc.createLinearGradient(0, sidewalkY - 265, 0, sidewalkY);
          mtFar.addColorStop(0, "rgba(116, 146, 178, 0.44)");
          mtFar.addColorStop(0.65, "rgba(168, 186, 206, 0.28)");
          mtFar.addColorStop(1, "rgba(232, 224, 214, 0.16)");
          dfc.fillStyle = mtFar;
          dfc.beginPath();
          dfc.moveTo(-40, sidewalkY);
          dfc.lineTo(-40, sidewalkY - 135);
          dfc.quadraticCurveTo(width * 0.16, sidewalkY - 255, width * 0.36, sidewalkY - 155);
          dfc.quadraticCurveTo(width * 0.58, sidewalkY - 235, width * 0.78, sidewalkY - 148);
          dfc.quadraticCurveTo(width * 0.92, sidewalkY - 205, width + 40, sidewalkY - 125);
          dfc.lineTo(width + 40, sidewalkY);
          dfc.closePath();
          dfc.fill();

          const mtNear = dfc.createLinearGradient(0, sidewalkY - 175, 0, sidewalkY);
          mtNear.addColorStop(0, "rgba(112, 134, 144, 0.36)");
          mtNear.addColorStop(1, "rgba(208, 206, 198, 0.22)");
          dfc.fillStyle = mtNear;
          dfc.beginPath();
          dfc.moveTo(-40, sidewalkY);
          dfc.lineTo(-40, sidewalkY - 88);
          dfc.quadraticCurveTo(width * 0.24, sidewalkY - 165, width * 0.48, sidewalkY - 102);
          dfc.quadraticCurveTo(width * 0.72, sidewalkY - 155, width + 40, sidewalkY - 86);
          dfc.lineTo(width + 40, sidewalkY);
          dfc.closePath();
          dfc.fill();

          farBuildings.forEach((fb, idx) => {
            dfc.fillStyle = fb.shade ? "rgba(186, 194, 204, 0.78)" : "rgba(198, 202, 208, 0.72)";
            dfc.fillRect(fb.x, fb.y, fb.w, height - fb.y + 20);
            dfc.fillStyle = "rgba(255, 252, 245, 0.32)";
            dfc.fillRect(fb.x + fb.w - 3, fb.y, 3, height - fb.y + 20);
            if (fb.hasCrown) {
              dfc.fillStyle = "rgba(205, 210, 216, 0.76)";
              dfc.fillRect(fb.x + (fb.w - fb.sw) * 0.5, fb.y - fb.sh, fb.sw, fb.sh);
            }
            const fdr = makeRng(idx * 73 + 9);
            const cols = Math.max(2, Math.floor((fb.w - 10) / 11));
            const rows = Math.max(3, Math.floor((fb.h - 45) / 15));
            for (let r = 0; r < rows; r++) {
              for (let c = 0; c < cols; c++) {
                if (fdr() < 0.22) {
                  dfc.fillStyle = "rgba(255, 252, 246, 0.36)";
                  dfc.fillRect(fb.x + 5 + c * 11, fb.y + 10 + r * 15, 4.5, 5.5);
                }
              }
            }
          });

          // Soft morning horizon mist softening the distant skyline
          const dayFarMist = dfc.createLinearGradient(0, height * 0.52, 0, sidewalkY);
          dayFarMist.addColorStop(0.0, "rgba(242, 236, 226, 0)");
          dayFarMist.addColorStop(1.0, "rgba(242, 236, 226, 0.58)");
          dfc.fillStyle = dayFarMist;
          dfc.fillRect(-30, height * 0.52, width + 60, sidewalkY - height * 0.52 + 30);

          // 4c. 2026 Warm Travertine & Limestone Mid-Ground Town (Exact aligned footprints!)
          dayMidCityLayer.width = Math.floor((width + 80) * dpr);
          dayMidCityLayer.height = Math.floor((height + 30) * dpr);
          const dmc = dayMidCityLayer.getContext("2d");
          dmc.setTransform(dpr, 0, 0, dpr, 40 * dpr, 15 * dpr);
          dmc.clearRect(-40, -15, width + 80, height + 30);

          // Clean limestone architectural viaduct bridge
          dmc.fillStyle = "#c9c4bb";
          dmc.fillRect(-40, viaductY, width + 80, 11);
          dmc.fillStyle = "#ebe6dd";
          dmc.fillRect(-40, viaductY, width + 80, 2);
          for (let px = -20; px < width + 60; px += archSpan) {
            dmc.fillStyle = "#b5afa5";
            dmc.fillRect(px, viaductY + 11, 13, sidewalkY - viaductY);
            dmc.beginPath();
            dmc.moveTo(px + 13, viaductY + 11);
            dmc.lineTo(px + archSpan, viaductY + 11);
            dmc.lineTo(px + archSpan, viaductY + 25);
            dmc.quadraticCurveTo(px + 13 + (archSpan - 13) * 0.5, viaductY + 8, px + 13, viaductY + 25);
            dmc.closePath();
            dmc.fill();
          }

          // Cohesive Kyoto / Copenhagen architectural stone palette (warm alabaster, travertine, oat, pale sage-stone)
          const dayPalettes = [
            ["#ebe6dd", "#ddd6ca", "#b8afa1"],
            ["#e6e2da", "#d6d0c4", "#a9a194"],
            ["#e3e6e4", "#d2d7d4", "#9aa59f"],
            ["#ece6de", "#dfd5c7", "#bda996"],
            ["#e5e4e2", "#d4d2ce", "#a6a4a0"]
          ];
          const awningColors = ["#7c8c80", "#9c8372", "#6c7a86", "#8c8276", "#7a7f78"];

          midBuildings.forEach(b => {
            const pal = dayPalettes[b.idx % dayPalettes.length];
            const bdr = makeRng(b.seed + 77);
            const bg = dmc.createLinearGradient(b.x, b.y, b.x + b.w, sidewalkY);
            bg.addColorStop(0, pal[0]);
            bg.addColorStop(1, pal[1]);
            dmc.fillStyle = bg;
            dmc.fillRect(b.x, b.y, b.w, b.h + 4);

            // Subtle architectural shadow/sunlight edge & cornice
            dmc.fillStyle = "rgba(255, 252, 245, 0.55)";
            dmc.fillRect(b.x + b.w - 3, b.y + 4, 3, b.h);
            dmc.fillStyle = "rgba(24, 24, 27, 0.04)";
            dmc.fillRect(b.x, b.y + 4, 2, b.h);
            dmc.fillStyle = "#f5f2ec";
            dmc.fillRect(b.x - 2, b.y, b.w + 4, 3.5);
            dmc.fillStyle = pal[2];
            dmc.fillRect(b.x - 2, b.y + 3.5, b.w + 4, 1.5);

            // Matching sunlit cedar water tower (Barn Owl perch!)
            if (b.hasWaterTower) {
              const tx = b.x + b.w * 0.48;
              dmc.strokeStyle = "#7a6a58";
              dmc.lineWidth = 2;
              dmc.beginPath();
              dmc.moveTo(tx - 11, b.y); dmc.lineTo(tx - 8, b.y - 17);
              dmc.moveTo(tx + 11, b.y); dmc.lineTo(tx + 8, b.y - 17);
              dmc.moveTo(tx, b.y); dmc.lineTo(tx, b.y - 17);
              dmc.stroke();
              dmc.fillStyle = "#a68d74";
              dmc.fillRect(tx - 13, b.y - 39, 26, 23);
              dmc.fillStyle = "#b89f86";
              dmc.fillRect(tx, b.y - 39, 13, 23);
              dmc.strokeStyle = "#6e5c4a";
              dmc.lineWidth = 1;
              dmc.beginPath();
              dmc.moveTo(tx - 13, b.y - 31); dmc.lineTo(tx + 13, b.y - 31);
              dmc.moveTo(tx - 13, b.y - 23); dmc.lineTo(tx + 13, b.y - 23);
              dmc.stroke();
              dmc.fillStyle = "#7a828a";
              dmc.beginPath();
              dmc.moveTo(tx - 15, b.y - 39);
              dmc.lineTo(tx, b.y - 50);
              dmc.lineTo(tx + 15, b.y - 39);
              dmc.closePath();
              dmc.fill();
            }

            // Clean architectural glass windows reflecting muted sky
            const winW = 8, winH = 12, gapX = 16, gapY = 20;
            const cols = Math.max(2, Math.floor((b.w - 14) / gapX));
            const rows = Math.max(1, Math.floor((b.h - 44) / gapY));
            const startX = b.x + (b.w - ((cols - 1) * gapX + winW)) * 0.5;
            for (let r = 0; r < rows; r++) {
              for (let c = 0; c < cols; c++) {
                const wx = startX + c * gapX, wy = b.y + 13 + r * gapY;
                dmc.fillStyle = bdr() < 0.25 ? "rgba(244, 232, 206, 0.58)" : "rgba(138, 158, 176, 0.34)";
                dmc.fillRect(wx, wy, winW, winH);
                dmc.strokeStyle = "rgba(255, 255, 255, 0.52)";
                dmc.lineWidth = 0.8;
                dmc.strokeRect(wx, wy, winW, winH);
              }
            }

            // Minimalist matte-linen cafe awnings
            const shopH = 26, shopY = sidewalkY - shopH;
            if (b.hasShop) {
              const sw = Math.min(b.w - 18, b.w * b.shopRatio);
              const sx = b.x + (b.w - sw) * 0.5;
              dmc.fillStyle = "rgba(255, 250, 240, 0.66)";
              dmc.fillRect(sx, shopY + 6, sw, shopH - 6);
              dmc.fillStyle = awningColors[b.idx % awningColors.length];
              dmc.beginPath();
              dmc.moveTo(sx - 3, shopY + 3);
              dmc.lineTo(sx + sw + 3, shopY + 3);
              dmc.lineTo(sx + sw + 5, shopY + 9);
              dmc.lineTo(sx - 5, shopY + 9);
              dmc.closePath();
              dmc.fill();
            }
          });

          // Serene muted sage/olive architectural street trees
          const treeStep = Math.max(195, Math.floor(width / 5));
          for (let tx = 90; tx < width - 50; tx += treeStep) {
            dmc.fillStyle = "#7c6d5d";
            dmc.fillRect(tx - 2.5, sidewalkY - 26, 5, 26);
            dmc.fillStyle = "#758977";
            dmc.beginPath();
            dmc.arc(tx, sidewalkY - 34, 15, 0, Math.PI * 2);
            dmc.arc(tx - 10, sidewalkY - 28, 10.5, 0, Math.PI * 2);
            dmc.arc(tx + 10, sidewalkY - 28, 10.5, 0, Math.PI * 2);
            dmc.fill();
            dmc.fillStyle = "#8fa390";
            dmc.beginPath();
            dmc.arc(tx + 4, sidewalkY - 37, 8, 0, Math.PI * 2);
            dmc.fill();
          }

          // Clean warm limestone sidewalk & muted slate avenue
          const dSwGrad = dmc.createLinearGradient(0, sidewalkY, 0, curbY);
          dSwGrad.addColorStop(0, "#edeae4");
          dSwGrad.addColorStop(1, "#ddd8cf");
          dmc.fillStyle = dSwGrad;
          dmc.fillRect(-40, sidewalkY, width + 80, curbY - sidewalkY);
          dmc.fillStyle = "#c9c3b8";
          dmc.fillRect(-40, curbY - 1, width + 80, 2.5);

          const dRdGrad = dmc.createLinearGradient(0, roadY, 0, height + 20);
          dRdGrad.addColorStop(0, "#9ca3ad");
          dRdGrad.addColorStop(1, "#858d98");
          dmc.fillStyle = dRdGrad;
          dmc.fillRect(-40, roadY, width + 80, height - roadY + 24);

          dmc.fillStyle = "rgba(255, 252, 245, 0.34)";
          for (let dx = -20; dx < width + 60; dx += 66) {
            dmc.fillRect(dx, dashY, 26, 2);
          }

          // Matching minimalist matte-iron streetlamps
          for (let i = 0; i < streetLamps.length; i++) {
            const lp = streetLamps[i];
            dmc.strokeStyle = "#525963";
            dmc.lineWidth = 2.6;
            dmc.beginPath();
            dmc.moveTo(lp.x, lp.baseY);
            dmc.lineTo(lp.x, lp.topY + 10);
            dmc.quadraticCurveTo(lp.x, lp.topY - 2, lp.headX, lp.headY);
            dmc.stroke();
            dmc.fillStyle = "#3f4650";
            dmc.beginPath();
            dmc.ellipse(lp.headX, lp.headY, 6, 2.4, 0, 0, Math.PI * 2);
            dmc.fill();
          }
        }

        function spawnTrain(now) {
          const dir = Math.random() < 0.5 ? 1 : -1;
          const carsCount = 5 + Math.floor(Math.random() * 2);
          const carLen = 58;
          const totalLen = carsCount * (carLen + 5);
          train = {
            dir,
            x: dir === 1 ? -totalLen - 40 : width + 40,
            y: viaductY - 13,
            speed: 2.1 + Math.random() * 0.65,
            cars: carsCount,
            carLen,
            totalLen,
            nextSparkAt: now + 900 + Math.random() * 2200
          };
          nextTrainAt = now + 15000 + Math.random() * 12000;
        }

        function buildField() {
          dpr = Math.min(window.devicePixelRatio || 1, 2);
          width = window.innerWidth;
          height = window.innerHeight;
          canvas.width = Math.floor(width * dpr);
          canvas.height = Math.floor(height * dpr);
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

          renderStaticLayers();

          // Subtle twinkling high-altitude stars visible through midnight cloud breaks
          nightStars = [];
          const starCount = Math.min(55, Math.max(24, Math.floor(width / 28)));
          for (let i = 0; i < starCount; i++) {
            nightStars.push({
              x: Math.random() * width,
              y: Math.random() * height * 0.36,
              r: 0.55 + Math.random() * 1.0,
              phase: Math.random() * Math.PI * 2,
              speed: 0.001 + Math.random() * 0.0022
            });
          }

          // Multi-layered clouds
          clouds = [];
          const cloudCount = Math.max(8, Math.floor(width / 175));
          for (let i = 0; i < cloudCount; i++) {
            clouds.push({
              x: Math.random() * width,
              y: height * (0.04 + Math.random() * 0.30),
              rx: 170 + Math.random() * 240,
              ry: 38 + Math.random() * 54,
              speed: 0.07 + Math.random() * 0.16,
              alpha: 0.06 + Math.random() * 0.07
            });
          }

          mistBands = [];
          for (let i = 0; i < 4; i++) {
            mistBands.push({
              x: Math.random() * width,
              y: sidewalkY - 18 + Math.random() * 28,
              rx: 220 + Math.random() * 260,
              ry: 28 + Math.random() * 24,
              speed: 0.14 + Math.random() * 0.16,
              alpha: 0.032 + Math.random() * 0.030
            });
          }

          steamPuffs = [];
          steamVents.forEach(v => {
            for (let k = 0; k < 4; k++) {
              steamPuffs.push({
                vx: v.x, vy: v.y,
                x: v.x + (Math.random() - 0.5) * 6,
                y: v.y - Math.random() * 50,
                r: 4 + Math.random() * 7,
                life: Math.random()
              });
            }
          });

          // Tiny fluttering moths orbiting warm night streetlamps
          lampMoths = [];
          streetLamps.forEach(lp => {
            for (let m = 0; m < 2; m++) {
              lampMoths.push({
                cx: lp.headX,
                cy: lp.headY + 8,
                r: 6 + Math.random() * 10,
                phase: Math.random() * Math.PI * 2,
                speed: 0.003 + Math.random() * 0.003
              });
            }
          });

          // Warm floating firefly/dust motes near the night balcony paper lantern
          lanternFireflies = [];
          for (let f = 0; f < 5; f++) {
            lanternFireflies.push({
              phase: Math.random() * Math.PI * 2,
              ox: (Math.random() - 0.5) * 44,
              oy: -10 - Math.random() * 48,
              speed: 0.0014 + Math.random() * 0.0018
            });
          }

          walkers = [];
          const walkerCount = Math.max(5, Math.min(11, Math.floor(width / 155)));
          for (let i = 0; i < walkerCount; i++) {
            walkers.push(createWalker(true));
          }

          // 3 parallax planes of silver-blue rain
          const configs = [
            { count: Math.min(135, Math.max(65, Math.floor(width / 11))), lenMin: 12, lenMax: 22, spdMin: 5.8, spdMax: 8.4, wind: -1.35, alphaMin: 0.06, alphaMax: 0.12, w: 0.72 },
            { count: Math.min(98,  Math.max(46, Math.floor(width / 16))), lenMin: 18, lenMax: 32, spdMin: 9.2, spdMax: 12.8, wind: -2.05, alphaMin: 0.11, alphaMax: 0.18, w: 0.96 },
            { count: Math.min(40,  Math.max(18, Math.floor(width / 36))), lenMin: 28, lenMax: 46, spdMin: 14.0, spdMax: 18.2, wind: -2.85, alphaMin: 0.15, alphaMax: 0.24, w: 1.22 }
          ];
          rainLayers = configs.map(cfg => {
            const arr = [];
            for (let i = 0; i < cfg.count; i++) {
              arr.push({
                x: Math.random() * (width + 280) - 90,
                y: Math.random() * height,
                len: cfg.lenMin + Math.random() * (cfg.lenMax - cfg.lenMin),
                speed: cfg.spdMin + Math.random() * (cfg.spdMax - cfg.spdMin),
                wind: cfg.wind,
                alpha: cfg.alphaMin + Math.random() * (cfg.alphaMax - cfg.alphaMin),
                w: cfg.w
              });
            }
            return arr;
          });

          puddleRipples = [];
          for (let i = 0; i < 28; i++) {
            puddleRipples.push({
              x: Math.random() * width,
              y: sidewalkY + 4 + Math.random() * Math.max(20, height - sidewalkY - 8),
              maxR: 5 + Math.random() * 8,
              life: Math.random()
            });
          }

          glassDrops = [];
          for (let i = 0; i < 18; i++) glassDrops.push(spawnGlassDrop(true));

          wireDroplets = [];
          for (let i = 0; i < 5; i++) {
            wireDroplets.push({ t: 0.15 + i * 0.16, dripY: 0, dripping: false, speed: 0.0005 + Math.random() * 0.0005 });
          }

          // Happy Day actors: soaring birds, butterflies, blossoms, dandelion seeds & hot-air balloon
          dayBirds = [];
          for (let i = 0; i < 7; i++) {
            dayBirds.push({
              x: Math.random() * width,
              y: height * (0.07 + Math.random() * 0.24),
              speed: 0.45 + Math.random() * 0.45,
              dir: Math.random() < 0.72 ? 1 : -1,
              phase: Math.random() * Math.PI * 2,
              size: 4.5 + Math.random() * 3.5
            });
          }
          butterflies = [];
          const bfColors = ["#f472b6", "#fbbf24", "#38bdf8", "#a78bfa", "#fb923c", "#34d399"];
          for (let i = 0; i < 7; i++) {
            const leftSide = i % 2 === 0;
            butterflies.push({
              x: leftSide ? (25 + Math.random() * Math.min(190, width * 0.17)) : (width - 25 - Math.random() * Math.min(190, width * 0.17)),
              y: height * (0.24 + Math.random() * 0.56),
              vx: (Math.random() - 0.5) * 0.7,
              vy: (Math.random() - 0.5) * 0.4,
              phase: Math.random() * Math.PI * 2,
              color: bfColors[i % bfColors.length]
            });
          }
          blossoms = [];
          for (let i = 0; i < 24; i++) {
            blossoms.push({
              x: Math.random() * width,
              y: Math.random() * height,
              r: 2.2 + Math.random() * 2.5,
              vx: 0.35 + Math.random() * 0.5,
              vy: 0.30 + Math.random() * 0.45,
              rot: Math.random() * Math.PI * 2,
              vrot: (Math.random() - 0.5) * 0.04,
              color: Math.random() < 0.65 ? "rgba(251, 207, 232, 0.78)" : "rgba(254, 240, 138, 0.74)"
            });
          }
          dandelions = [];
          for (let i = 0; i < 14; i++) {
            dandelions.push({
              x: Math.random() * width,
              y: height * (0.15 + Math.random() * 0.70),
              vx: 0.22 + Math.random() * 0.32,
              vy: -0.08 + Math.random() * 0.18,
              phase: Math.random() * Math.PI * 2
            });
          }
          balloon = {
            x: width * 0.22,
            y: height * 0.21,
            speed: 0.14,
            phase: Math.random() * Math.PI * 2
          };

          const now = performance.now();
          train = null;
          trainSparks = [];
          nextTrainAt = now + 2600;
          cars = [];
          nextCarAt = now + 3500;
          catState.nextMoodAt = now + 5200;
          catState.nextBlink = now + 3200;
          catState.nextEarTwitch = now + 4500;
          initOwl(now);
        }

        function getLampWarmth(x) {
          let best = 0;
          for (let i = 0; i < streetLamps.length; i++) {
            const d = Math.abs(x - streetLamps[i].headX);
            if (d < 115) {
              const w = Math.pow(1 - d / 115, 1.6);
              if (w > best) best = w;
            }
          }
          return best;
        }

        function drawWalkersAndCars(now, ox, oy) {
          // 1. Storefront warm glows + wet-sidewalk reflections
          for (let i = 0; i < storefronts.length; i++) {
            const sf = storefronts[i];
            const sx = sf.x + ox;
            const sy = sf.y + oy;
            const [r, g, b] = sf.color;
            const sGrad = ctx.createLinearGradient(sx, sy, sx, sy + sf.h);
            sGrad.addColorStop(0, `rgba(${r},${g},${b},0.36)`);
            sGrad.addColorStop(1, `rgba(${r},${g},${b},0.16)`);
            ctx.fillStyle = sGrad;
            ctx.fillRect(sx, sy, sf.w, sf.h);
            ctx.fillStyle = "rgba(18, 21, 28, 0.72)";
            ctx.fillRect(sx + sf.w * 0.5 - 0.8, sy, 1.6, sf.h);
            const refGrad = ctx.createLinearGradient(sx, sidewalkY + oy, sx, height);
            refGrad.addColorStop(0, `rgba(${r},${g},${b},0.15)`);
            refGrad.addColorStop(0.55, `rgba(${r},${g},${b},0.05)`);
            refGrad.addColorStop(1, `rgba(${r},${g},${b},0)`);
            ctx.fillStyle = refGrad;
            ctx.fillRect(sx - 2, sidewalkY + oy, sf.w + 4, height - sidewalkY);
          }

          // 1b. Subtle warm architectural doorway glow (replaces flashy arcade neon signs)
          for (let i = 0; i < neonSigns.length; i++) {
            const ns = neonSigns[i];
            const nx = ns.x + ox, ny = ns.y + oy;
            const warmHalo = ctx.createRadialGradient(nx, ny + 8, 2, nx, ny + 8, 28);
            warmHalo.addColorStop(0, "rgba(242, 206, 150, 0.14)");
            warmHalo.addColorStop(1, "rgba(242, 206, 150, 0)");
            ctx.fillStyle = warmHalo;
            ctx.beginPath();
            ctx.arc(nx, ny + 8, 28, 0, Math.PI * 2);
            ctx.fill();
          }

          // 2. Streetlamp volumetric misty light cones, wet road streaks & tiny moths
          for (let i = 0; i < streetLamps.length; i++) {
            const lp = streetLamps[i];
            const hx = lp.headX + ox;
            const hy = lp.headY + oy;
            const by = lp.baseY + oy;

            const coneGrad = ctx.createRadialGradient(hx, hy + 4, 2, hx, by - 4, 98);
            coneGrad.addColorStop(0.00, "rgba(252, 220, 156, 0.30)");
            coneGrad.addColorStop(0.32, "rgba(236, 194, 128, 0.11)");
            coneGrad.addColorStop(0.75, "rgba(210, 174, 118, 0.03)");
            coneGrad.addColorStop(1.00, "rgba(0, 0, 0, 0)");
            ctx.fillStyle = coneGrad;
            ctx.beginPath();
            ctx.moveTo(hx - 6, hy + 2);
            ctx.lineTo(hx + 6, hy + 2);
            ctx.lineTo(hx + 74, by + 18);
            ctx.lineTo(hx - 74, by + 18);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = "rgba(255, 236, 190, 0.90)";
            ctx.beginPath();
            ctx.ellipse(hx, hy + 1.5, 4.6, 2.1, 0, 0, Math.PI * 2);
            ctx.fill();

            const rStreak = ctx.createLinearGradient(hx, by, hx, height);
            rStreak.addColorStop(0, "rgba(248, 208, 140, 0.24)");
            rStreak.addColorStop(0.55, "rgba(234, 188, 118, 0.08)");
            rStreak.addColorStop(1, "rgba(234, 188, 118, 0)");
            ctx.fillStyle = rStreak;
            ctx.fillRect(hx - 5.5, by + 2, 11, height - by);
          }

          if (!reducedMotion) {
            ctx.fillStyle = "rgba(254, 232, 188, 0.55)";
            for (let i = 0; i < lampMoths.length; i++) {
              const m = lampMoths[i];
              const a = now * m.speed + m.phase;
              const mx = m.cx + ox + Math.cos(a) * m.r;
              const my = m.cy + oy + Math.sin(a * 1.6) * (m.r * 0.45);
              ctx.beginPath();
              ctx.arc(mx, my, 0.9, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          // 3. Pedestrians & Cyclists walking along the wet rainy sidewalk
          walkers.sort((a, b) => a.y - b.y);
          for (let i = 0; i < walkers.length; i++) {
            const w = walkers[i];
            if (!reducedMotion) {
              if (!w.isCyclist && w.state === "walk" && now >= w.nextPauseAt && w.x > 60 && w.x < width - 60) {
                w.state = Math.random() < 0.68 ? "phone" : "shake";
                w.stateUntil = now + (w.state === "phone" ? (2600 + Math.random() * 3400) : 1300);
                w.nextPauseAt = w.stateUntil + 12000 + Math.random() * 18000;
              } else if (w.state !== "walk" && now >= w.stateUntil) {
                w.state = "walk";
              }
              if (w.state === "walk") {
                w.x += w.dir * w.speed;
                w.stride += w.isCyclist ? 0.18 : (0.095 * (w.speed / 0.45));
                w.dogPhase += 0.16;
              }
              if ((w.dir === 1 && w.x > width + 85) || (w.dir === -1 && w.x < -85)) {
                walkers[i] = createWalker(false);
                continue;
              }
            }

            const wx = w.x + ox;
            const wy = w.y + oy;
            const s = w.scale;
            const warmth = getLampWarmth(w.x);

            ctx.save();
            ctx.fillStyle = "rgba(5, 7, 10, 0.38)";
            ctx.beginPath();
            ctx.ellipse(wx, wy + 2, 10 * s, 2.6 * s, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = `rgba(18, 22, 28, ${(0.22 + warmth * 0.14).toFixed(2)})`;
            ctx.fillRect(wx - 4.5 * s, wy + 3, 9 * s, 16 * s);

            if (w.isCyclist) {
              ctx.translate(wx, wy);
              ctx.scale(w.dir * s, s);
              ctx.strokeStyle = "#1a202b";
              ctx.lineWidth = 1.6;
              ctx.beginPath();
              ctx.arc(-11, -7, 6.5, 0, Math.PI * 2);
              ctx.arc(11, -7, 6.5, 0, Math.PI * 2);
              ctx.stroke();
              ctx.strokeStyle = "#272f3d";
              ctx.lineWidth = 1.5;
              ctx.beginPath();
              ctx.moveTo(-11, -7); ctx.lineTo(-1, -15); ctx.lineTo(8, -15); ctx.lineTo(11, -7);
              ctx.moveTo(-1, -15); ctx.lineTo(1, -7); ctx.lineTo(8, -15);
              ctx.moveTo(8, -15); ctx.lineTo(7, -21); ctx.lineTo(11, -21);
              ctx.stroke();
              ctx.fillStyle = w.coatColor;
              ctx.beginPath();
              ctx.moveTo(-5, -16);
              ctx.quadraticCurveTo(-2, -28, 6, -27);
              ctx.lineTo(8, -20);
              ctx.lineTo(0, -14);
              ctx.closePath();
              ctx.fill();
              ctx.beginPath();
              ctx.arc(5.5, -31, 3.6, 0, Math.PI * 2);
              ctx.fill();
              const ped = Math.sin(w.stride) * 3.5;
              ctx.strokeStyle = "#12151b";
              ctx.lineWidth = 2.2;
              ctx.beginPath();
              ctx.moveTo(-1, -16); ctx.lineTo(2 + ped * 0.5, -11); ctx.lineTo(1 + ped, -6);
              ctx.stroke();
              const bCone = ctx.createRadialGradient(11, -20, 1, 36, -12, 34);
              bCone.addColorStop(0, "rgba(246, 236, 204, 0.36)");
              bCone.addColorStop(1, "rgba(246, 236, 204, 0)");
              ctx.fillStyle = bCone;
              ctx.beginPath();
              ctx.moveTo(11, -20); ctx.lineTo(50, -25); ctx.lineTo(50, -3);
              ctx.closePath();
              ctx.fill();
              ctx.fillStyle = "rgba(239, 68, 68, 0.78)";
              ctx.beginPath();
              ctx.arc(-14, -12, 1.4, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
              continue;
            }

            const walking = w.state === "walk";
            const bob = walking ? Math.abs(Math.sin(w.stride)) * -1.8 * s : 0;
            const legSwing = walking ? Math.sin(w.stride) * 5.2 : 0.8;
            const lean = walking ? 0.08 : (w.state === "phone" ? 0.14 : 0.04);

            ctx.translate(wx, wy + bob);
            ctx.scale(w.dir * s, s);

            ctx.lineCap = "round";
            ctx.lineWidth = 2.5;
            ctx.strokeStyle = "#0e1015";
            ctx.beginPath();
            ctx.moveTo(-1, -12); ctx.lineTo(-legSwing * 0.6, -6); ctx.lineTo(-legSwing, 0);
            ctx.stroke();

            ctx.strokeStyle = "#171b23";
            ctx.beginPath();
            ctx.moveTo(1, -12); ctx.lineTo(legSwing * 0.65, -6); ctx.lineTo(legSwing, 0);
            ctx.stroke();

            ctx.fillStyle = w.coatColor;
            ctx.beginPath();
            ctx.moveTo(-4.8, -11);
            ctx.lineTo(-4.2 + lean * 8, -26);
            ctx.quadraticCurveTo(0.5 + lean * 10, -29, 4.8 + lean * 8, -25);
            ctx.lineTo(5.6, -11);
            ctx.closePath();
            ctx.fill();

            if (warmth > 0.08) {
              ctx.strokeStyle = `rgba(248, 212, 146, ${(warmth * 0.38).toFixed(2)})`;
              ctx.lineWidth = 1.1;
              ctx.beginPath();
              ctx.moveTo(-3.5 + lean * 8, -26);
              ctx.quadraticCurveTo(0.5 + lean * 10, -29, 4.5 + lean * 8, -25);
              ctx.stroke();
            }

            if (w.bag) {
              ctx.fillStyle = "#11141a";
              ctx.fillRect(-6.5, -19, 4.2, 6.2);
            }

            const headX = 1.0 + lean * 12;
            const headY = -31.5 + (w.state === "phone" ? 1.2 : 0);
            ctx.fillStyle = "#13161d";
            ctx.beginPath();
            ctx.arc(headX, headY, 3.6, 0, Math.PI * 2);
            ctx.fill();

            if (w.state === "phone") {
              ctx.strokeStyle = "#1a1e26";
              ctx.lineWidth = 1.8;
              ctx.beginPath();
              ctx.moveTo(2, -23); ctx.lineTo(7, -21);
              ctx.stroke();
              const pGlow = ctx.createRadialGradient(8, -22, 0.5, 6, -26, 13);
              pGlow.addColorStop(0, "rgba(182, 224, 255, 0.55)");
              pGlow.addColorStop(1, "rgba(125, 190, 240, 0)");
              ctx.fillStyle = pGlow;
              ctx.beginPath();
              ctx.arc(6, -24, 13, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = "rgba(218, 242, 255, 0.9)";
              ctx.fillRect(7.2, -23.5, 1.8, 3);
            }

            if (w.hasUmbrella) {
              const shakeRot = w.state === "shake" ? Math.sin(now * 0.038) * 0.28 : (Math.sin(w.stride) * 0.03 - 0.08);
              ctx.save();
              ctx.translate(3.5, -24);
              ctx.rotate(shakeRot);
              ctx.strokeStyle = "#2b313d";
              ctx.lineWidth = 1.2;
              ctx.beginPath();
              ctx.moveTo(0, 2); ctx.lineTo(0, -15.5);
              ctx.stroke();
              ctx.fillStyle = w.umbrellaColor;
              ctx.beginPath();
              ctx.arc(0, -11, 13.5, Math.PI * 1.05, Math.PI * 1.95);
              ctx.quadraticCurveTo(6.5, -14.5, 0, -13);
              ctx.quadraticCurveTo(-6.5, -14.5, -13.3, -13);
              ctx.closePath();
              ctx.fill();
              ctx.strokeStyle = warmth > 0.1
                ? `rgba(248, 214, 152, ${(0.20 + warmth * 0.36).toFixed(2)})`
                : "rgba(202, 214, 228, 0.22)";
              ctx.lineWidth = 1.1;
              ctx.beginPath();
              ctx.arc(0, -11, 13.2, Math.PI * 1.15, Math.PI * 1.85);
              ctx.stroke();
              ctx.restore();
            }

            if (w.hasDog) {
              const dogX = 16;
              const dogBob = walking ? Math.abs(Math.sin(w.dogPhase)) * -1.4 : 0;
              ctx.strokeStyle = "rgba(180, 190, 204, 0.26)";
              ctx.lineWidth = 0.8;
              ctx.beginPath();
              ctx.moveTo(4, -18); ctx.quadraticCurveTo(10, -10, dogX - 2, -6 + dogBob);
              ctx.stroke();
              ctx.fillStyle = "#12151c";
              ctx.beginPath();
              ctx.ellipse(dogX, -5.5 + dogBob, 4.6, 2.4, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.beginPath();
              ctx.arc(dogX + 4.2, -7.8 + dogBob, 2.1, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = "#12151c";
              ctx.lineWidth = 1.2;
              ctx.beginPath();
              const wag = Math.sin(now * 0.014) * 2.2;
              ctx.moveTo(dogX - 4, -6 + dogBob); ctx.lineTo(dogX - 6.5, -8.8 + wag * 0.4 + dogBob);
              const dl = walking ? Math.sin(w.dogPhase) * 2.2 : 0;
              ctx.moveTo(dogX - 2.5, -4 + dogBob); ctx.lineTo(dogX - 2.5 - dl, 0);
              ctx.moveTo(dogX + 2.5, -4 + dogBob); ctx.lineTo(dogX + 2.5 + dl, 0);
              ctx.stroke();
            }
            ctx.restore();
          }

          // 4. Passing Night Cars with Headlight Cones & Wet Brake Trails
          if (!reducedMotion) {
            if (now >= nextCarAt && cars.length < 2) spawnCar(now);
            for (let i = cars.length - 1; i >= 0; i--) {
              const car = cars[i];
              car.x += car.dir * car.speed;
              const cx = car.x + ox * 1.15;
              const cy = car.y + oy;

              ctx.save();
              const frontX = car.dir === 1 ? cx + car.len : cx;
              const backX = car.dir === 1 ? cx : cx + car.len;
              const hGrad = ctx.createRadialGradient(frontX, cy - 4, 2, frontX + car.dir * 52, cy - 2, 74);
              hGrad.addColorStop(0.0, "rgba(246, 234, 198, 0.28)");
              hGrad.addColorStop(0.5, "rgba(232, 214, 174, 0.09)");
              hGrad.addColorStop(1.0, "rgba(232, 214, 174, 0)");
              ctx.fillStyle = hGrad;
              ctx.beginPath();
              ctx.moveTo(frontX, cy - 6);
              ctx.lineTo(frontX + car.dir * 96, cy - 15);
              ctx.lineTo(frontX + car.dir * 96, cy + 12);
              ctx.lineTo(frontX, cy - 1);
              ctx.closePath();
              ctx.fill();

              const tGrad = ctx.createRadialGradient(backX, cy - 3, 1, backX - car.dir * 14, cy + 4, 36);
              tGrad.addColorStop(0.0, "rgba(239, 68, 68, 0.36)");
              tGrad.addColorStop(0.5, "rgba(220, 38, 38, 0.10)");
              tGrad.addColorStop(1.0, "rgba(220, 38, 38, 0)");
              ctx.fillStyle = tGrad;
              ctx.beginPath();
              ctx.arc(backX - car.dir * 8, cy + 1, 36, 0, Math.PI * 2);
              ctx.fill();

              ctx.fillStyle = car.bodyColor;
              ctx.beginPath();
              ctx.roundRect ? ctx.roundRect(cx, cy - 10, car.len, 9, 2.5) : ctx.rect(cx, cy - 10, car.len, 9);
              ctx.fill();
              ctx.beginPath();
              ctx.moveTo(cx + car.len * 0.22, cy - 10);
              ctx.lineTo(cx + car.len * 0.34, cy - 17);
              ctx.lineTo(cx + car.len * 0.70, cy - 17);
              ctx.lineTo(cx + car.len * 0.82, cy - 10);
              ctx.closePath();
              ctx.fill();
              ctx.fillStyle = "rgba(182, 198, 216, 0.16)";
              ctx.fillRect(cx + car.len * 0.36, cy - 15.5, car.len * 0.30, 4.5);
              ctx.fillStyle = "rgba(255, 244, 214, 0.94)";
              ctx.fillRect(frontX - (car.dir === 1 ? 2 : 0), cy - 7.5, 2.5, 2.5);
              ctx.fillStyle = "rgba(248, 90, 90, 0.94)";
              ctx.fillRect(backX - (car.dir === 1 ? 0 : 2), cy - 7.5, 2.5, 2.5);
              ctx.restore();

              if ((car.dir === 1 && car.x > width + 140) || (car.dir === -1 && car.x < -160)) {
                cars.splice(i, 1);
              }
            }
          }
        }

        /* ------------------------------------------------------------
           UPGRADED BARN OWL (TYTO ALBA) ENGINE
           Synchronized wire sway, scalloped plumage, heart facial disc,
           cursor eye-tracking, head-bobbing, CW/CCW rolls, feather dust
           & flaring wing-brake landings!
           ------------------------------------------------------------ */
        function triggerOwlHeadCycle(now, kind) {
          if (!owl) return;
          owl.action = kind || "head_cw_ccw";
          owl.actionStart = now;
          owl.actionDur = owl.action === "head_cw_ccw" ? 4200 : 2800;
          owl.nextDecisionAt = now + owl.actionDur + 2600 + Math.random() * 4800;
        }

        function getWireOwlSwayOffset(now) {
          if (!wireGeo || reducedMotion) return 0;
          const t = wireGeo.tOwl;
          return 2 * (1 - t) * t * (Math.sin(now * 0.0012) * 2.0);
        }

        function updateAndDrawOwl(now, ox, oy) {
          if (!owl) return;

          const targetSag = (owl.mode === "perched" && owl.perch && owl.perch.type === "wire") ? 6.5 : 0;
          owl.wireSag += (targetSag - owl.wireSag) * 0.08;

          if (!reducedMotion) {
            if (owl.mode === "away") {
              owlHitbox.x = -999;
              if (now >= owl.nextDecisionAt) {
                const target = perches[Math.floor(Math.random() * perches.length)];
                const fromLeft = Math.random() < 0.5;
                owl.x = fromLeft ? -75 : width + 75;
                owl.y = height * (0.14 + Math.random() * 0.25);
                triggerOwlFlight(now, target, false);
              }
            } else if (owl.mode === "flying") {
              const t = Math.min(1, (now - owl.flightStart) / owl.flightDur);
              const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
              const omt = 1 - e;
              owl.x = omt * omt * owl.sx + 2 * omt * e * owl.cx + e * e * owl.tx;
              owl.y = omt * omt * owl.sy + 2 * omt * e * owl.cy + e * e * owl.ty;
              owl.flapPhase = now * 0.015;

              if (Math.random() < 0.05) {
                owlFeathers.push({
                  x: owl.x + (Math.random() - 0.5) * 14,
                  y: owl.y - 6,
                  vx: -owl.facing * (0.2 + Math.random() * 0.4),
                  vy: 0.2 + Math.random() * 0.25,
                  phase: Math.random() * Math.PI * 2,
                  life: 0
                });
              }

              if (t >= 1) {
                if (owl.leavingOffscreen) {
                  owl.mode = "away";
                  owl.nextDecisionAt = now + 7000 + Math.random() * 10000;
                } else {
                  owl.mode = "perched";
                  owl.perch = owl.targetPerch;
                  owl.x = owl.perch.x;
                  owl.y = owl.perch.y;
                  owl.facing = owl.x > width * 0.5 ? -1 : 1;
                  if (Math.random() < 0.55) {
                    triggerOwlHeadCycle(now, "head_cw_ccw");
                  } else {
                    owl.action = "wing_ruffle";
                    owl.actionStart = now;
                    owl.actionDur = 1000;
                    owl.nextDecisionAt = now + 3200 + Math.random() * 4500;
                  }
                }
              }
            } else if (owl.mode === "perched") {
              if (owl.perch && owl.perch.type === "wire" && wireGeo) {
                owl.x = wireGeo.owlX;
                owl.y = wireGeo.owlY + owl.wireSag + getWireOwlSwayOffset(now);
              }
              if (owl.action !== "idle" && now > owl.actionStart + owl.actionDur) {
                owl.action = "idle";
              }
              if (now >= owl.nextDecisionAt) {
                const roll = Math.random();
                if (roll < 0.26 && perches.length > 1) {
                  const others = perches.filter(p => p.id !== (owl.perch ? owl.perch.id : ""));
                  const pick = others[Math.floor(Math.random() * others.length)];
                  triggerOwlFlight(now, pick, false);
                } else if (roll < 0.32) {
                  triggerOwlFlight(now, null, true);
                } else {
                  const quirks = [
                    "head_cw_ccw", "head_cw_ccw", "head_bob", "head_bob",
                    "head_cw", "head_ccw", "head_swivel", "wing_ruffle", "hoot", "blink_doze"
                  ];
                  const q = quirks[Math.floor(Math.random() * quirks.length)];
                  owl.action = q;
                  owl.actionStart = now;
                  owl.tiltDir = Math.random() < 0.5 ? -1 : 1;
                  if (q === "head_cw_ccw") owl.actionDur = 4200;
                  else if (q === "head_bob") owl.actionDur = 2800;
                  else if (q === "head_cw" || q === "head_ccw") owl.actionDur = 2700;
                  else if (q === "head_swivel") owl.actionDur = 3100;
                  else if (q === "wing_ruffle") {
                    owl.actionDur = 1150;
                    for (let k = 0; k < 8; k++) {
                      const ang = Math.random() * Math.PI * 2;
                      const spd = 0.7 + Math.random() * 1.4;
                      owlShakeDrops.push({
                        x: owl.x + (Math.random() - 0.5) * 14,
                        y: owl.y - 14 + (Math.random() - 0.5) * 10,
                        vx: Math.cos(ang) * spd,
                        vy: Math.sin(ang) * spd - 0.9,
                        life: 0
                      });
                    }
                  } else if (q === "hoot") {
                    owl.actionDur = 2200;
                    owlRings.push({ x: owl.x + owl.facing * 5, y: owl.y - 26, life: 0, delay: 0 });
                    owlRings.push({ x: owl.x + owl.facing * 5, y: owl.y - 26, life: 0, delay: 320 });
                    owlRings.push({ x: owl.x + owl.facing * 5, y: owl.y - 26, life: 0, delay: 560 });
                    playSoftOwlHoot(false);
                  } else {
                    owl.actionDur = 3200;
                  }
                  owl.nextDecisionAt = now + owl.actionDur + 2200 + Math.random() * 4800;
                }
              }
            }
          }

          // Floating snowy down feathers shed during flight
          for (let i = owlFeathers.length - 1; i >= 0; i--) {
            const ft = owlFeathers[i];
            ft.life += 0.012;
            ft.x += ft.vx + Math.sin(now * 0.004 + ft.phase) * 0.35;
            ft.y += ft.vy;
            if (ft.life >= 1) { owlFeathers.splice(i, 1); continue; }
            ctx.save();
            ctx.translate(ft.x + ox, ft.y + oy);
            ctx.rotate(Math.sin(now * 0.004 + ft.phase) * 0.8);
            ctx.fillStyle = `rgba(248, 245, 236, ${(Math.sin(ft.life * Math.PI) * 0.72).toFixed(3)})`;
            ctx.beginPath();
            ctx.ellipse(0, 0, 3.2, 1.1, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          // Hoot breath / wind mist rings
          for (let i = owlRings.length - 1; i >= 0; i--) {
            const rg = owlRings[i];
            if (rg.delay > 0) { rg.delay -= 16; continue; }
            rg.life += 0.016;
            if (rg.life >= 1) { owlRings.splice(i, 1); continue; }
            const rx = rg.x + ox + rg.life * 16 * (owl.facing || 1);
            const ry = rg.y + oy - rg.life * 22;
            const rr = 4 + rg.life * 21;
            const ra = Math.sin(rg.life * Math.PI) * (state.darkMode ? 0.28 : 0.42);
            ctx.strokeStyle = state.darkMode
              ? `rgba(220, 232, 246, ${ra.toFixed(3)})`
              : `rgba(255, 255, 255, ${ra.toFixed(3)})`;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(rx, ry, rr, 0, Math.PI * 2);
            ctx.stroke();
          }

          // Rain droplets / sparkling motes flung off during feather shake
          for (let i = owlShakeDrops.length - 1; i >= 0; i--) {
            const sd = owlShakeDrops[i];
            sd.life += 0.032;
            sd.x += sd.vx;
            sd.y += sd.vy;
            sd.vy += 0.10;
            if (sd.life >= 1) { owlShakeDrops.splice(i, 1); continue; }
            ctx.fillStyle = state.darkMode
              ? `rgba(218, 232, 248, ${((1 - sd.life) * 0.62).toFixed(3)})`
              : `rgba(254, 240, 138, ${((1 - sd.life) * 0.72).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(sd.x + ox, sd.y + oy, 1.4, 0, Math.PI * 2);
            ctx.fill();
          }

          if (owl.mode === "away") return;

          const px = owl.x + ox;
          const py = owl.y + oy;
          const oScale = 1.44;
          owlHitbox = { x: px, y: py - 24, r: 48 };

          ctx.save();
          ctx.translate(px, py);
          ctx.scale(oScale, oScale);

          if (owl.mode === "flying") {
            const t = Math.min(1, (now - owl.flightStart) / owl.flightDur);
            const isLandingFlare = !owl.leavingOffscreen && t > 0.80;
            const glideMoment = t > 0.44 && t < 0.76;
            const wingBeat = isLandingFlare ? -0.68 : (glideMoment ? -0.15 : Math.sin(owl.flapPhase) * 0.90);
            const bank = isLandingFlare ? -0.22 : (owl.ty - owl.sy) * 0.0007;

            ctx.scale(owl.facing, 1);
            ctx.rotate(bank);

            const oGlow = ctx.createRadialGradient(0, -6, 2, 0, -6, 40);
            oGlow.addColorStop(0.0, state.darkMode ? "rgba(248, 244, 234, 0.28)" : "rgba(255, 255, 255, 0.32)");
            oGlow.addColorStop(0.5, "rgba(214, 224, 238, 0.10)");
            oGlow.addColorStop(1.0, "rgba(0, 0, 0, 0)");
            ctx.fillStyle = oGlow;
            ctx.beginPath();
            ctx.arc(0, -6, 40, 0, Math.PI * 2);
            ctx.fill();

            // Far wing (warm golden-ochre mantle)
            ctx.fillStyle = "#b89568";
            ctx.beginPath();
            ctx.moveTo(0, -6);
            ctx.quadraticCurveTo(-8, -19 - wingBeat * 22, -26, -8 - wingBeat * 27);
            ctx.quadraticCurveTo(-13, -1 - wingBeat * 10, -3, -3);
            ctx.closePath();
            ctx.fill();

            // Snowy torso + golden-tawny back mantle
            ctx.fillStyle = "#f4f2eb";
            ctx.beginPath();
            ctx.ellipse(0, -5, 12.2, 5.8, 0.06, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#b38c5e";
            ctx.beginPath();
            ctx.ellipse(-1, -7.4, 9.8, 2.9, 0.06, Math.PI, Math.PI * 2);
            ctx.fill();

            // Fanned pale barred tail
            ctx.fillStyle = "#ded6c8";
            ctx.beginPath();
            ctx.moveTo(-9, -4);
            ctx.lineTo(-21, -8.5);
            ctx.lineTo(-20, -0.8);
            ctx.closePath();
            ctx.fill();

            // Extended talons during landing flare!
            if (isLandingFlare) {
              ctx.strokeStyle = "#b8a892";
              ctx.lineWidth = 1.3;
              ctx.beginPath();
              ctx.moveTo(3, -1); ctx.lineTo(7, 5);
              ctx.moveTo(7, 5); ctx.lineTo(10, 4.5);
              ctx.moveTo(7, 5); ctx.lineTo(8.5, 7.5);
              ctx.stroke();
            }

            // Smooth rounded Barn Owl head + snowy heart face
            ctx.fillStyle = "#c09b6c";
            ctx.beginPath();
            ctx.arc(10.6, -7.4, 5.9, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#fcfaf5";
            ctx.beginPath();
            ctx.ellipse(12.0, -7.0, 4.2, 4.6, 0.14, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#080a10";
            ctx.beginPath();
            ctx.arc(13.0, -7.4, 1.4, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(12.6, -7.9, 0.48, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#dfd0b8";
            ctx.beginPath();
            ctx.moveTo(15.6, -6.5); ctx.lineTo(18.4, -5.2); ctx.lineTo(15.2, -4.6);
            ctx.closePath();
            ctx.fill();

            // Near wing with slotted primary feather tips
            ctx.fillStyle = "#f7f5ef";
            ctx.beginPath();
            ctx.moveTo(2, -6);
            ctx.quadraticCurveTo(-5, -20 + wingBeat * 26, -24, -6 + wingBeat * 30);
            ctx.lineTo(-20, -2 + wingBeat * 24);
            ctx.lineTo(-22, 0 + wingBeat * 21);
            ctx.quadraticCurveTo(-9, 2 + wingBeat * 12, -2, -2);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = "#9e7c55";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(2, -6);
            ctx.quadraticCurveTo(-5, -20 + wingBeat * 26, -24, -6 + wingBeat * 30);
            ctx.stroke();
          } else {
            // Perched Barn Owl with hover glow, subtle cursor tracking & rich plumage
            const rawActT = (now - owl.actionStart) / Math.max(1, owl.actionDur);
            const actT = Math.max(0, Math.min(1, rawActT));
            const ruffle = owl.action === "wing_ruffle" ? Math.sin(actT * Math.PI * 8) * 2.4 : 0;
            const hootPuff = owl.action === "hoot" ? Math.sin(actT * Math.PI) * 2.1 : 0;
            const breathe = reducedMotion ? 0 : Math.sin(now * 0.0022) * 0.55;

            let headRot = 0, headBobX = 0, headBobY = 0, swivelFactor = 0;

            if (rawActT >= 0 && !reducedMotion) {
              if (owl.action === "head_cw_ccw") {
                if (actT < 0.48) {
                  const p = actT / 0.48;
                  const s = Math.sin(p * Math.PI);
                  headRot = s * 1.45;
                  headBobX = Math.sin(p * Math.PI * 2) * 2.8;
                  headBobY = (1 - Math.cos(p * Math.PI * 2)) * 1.4;
                } else if (actT > 0.52) {
                  const p = (actT - 0.52) / 0.48;
                  const s = Math.sin(p * Math.PI);
                  headRot = -s * 1.45;
                  headBobX = Math.sin(-p * Math.PI * 2) * 2.8;
                  headBobY = (1 - Math.cos(-p * Math.PI * 2)) * 1.4;
                }
              } else if (owl.action === "head_bob") {
                // Classic adorable Barn Owl side-to-side & figure-8 triangulation bob!
                const cyc = actT * Math.PI * 4;
                headBobX = Math.sin(cyc) * 3.4;
                headBobY = Math.sin(cyc * 2) * 1.5;
                headRot = Math.cos(cyc) * 0.22;
              } else if (owl.action === "head_cw") {
                headRot = Math.sin(actT * Math.PI) * 1.58;
                headBobX = Math.sin(actT * Math.PI * 2) * 2.9;
                headBobY = (1 - Math.cos(actT * Math.PI * 2)) * 1.5;
              } else if (owl.action === "head_ccw") {
                headRot = -Math.sin(actT * Math.PI) * 1.58;
                headBobX = Math.sin(-actT * Math.PI * 2) * 2.9;
                headBobY = (1 - Math.cos(-actT * Math.PI * 2)) * 1.5;
              } else if (owl.action === "head_swivel") {
                swivelFactor = Math.sin(actT * Math.PI);
              } else if (owl.action === "idle") {
                headRot = Math.sin(now * 0.00095) * 0.14;
              }
            }

            // Subtle cursor gaze tracking when idle & mouse is nearby
            let eyeTrackX = 0, eyeTrackY = 0;
            if (cursorClientX > 0 && owl.action === "idle" && !reducedMotion) {
              const dx = cursorClientX - px;
              const dy = cursorClientY - (py - 32);
              const d = Math.hypot(dx, dy);
              if (d < 360) {
                const influence = 1 - d / 360;
                eyeTrackX = Math.max(-1.2, Math.min(1.2, (dx / 120) * influence));
                eyeTrackY = Math.max(-0.8, Math.min(0.8, (dy / 120) * influence));
                headRot += Math.max(-0.22, Math.min(0.22, (dx / 420) * influence));
              }
            }

            // Soft luminous halo behind owl (brightens gently on hover)
            const haloR = owlHover ? 38 : 33;
            const halo = ctx.createRadialGradient(0, -16, 2, 0, -16, haloR);
            halo.addColorStop(0.0, owlHover ? "rgba(254, 243, 199, 0.36)" : (state.darkMode ? "rgba(244, 240, 228, 0.25)" : "rgba(255, 255, 255, 0.34)"));
            halo.addColorStop(0.55, "rgba(202, 214, 228, 0.09)");
            halo.addColorStop(1.0, "rgba(0, 0, 0, 0)");
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(0, -16, haloR, 0, Math.PI * 2);
            ctx.fill();

            // Pale buff-grey tail tip
            ctx.fillStyle = "#8a755d";
            ctx.beginPath();
            ctx.moveTo(-3.4, -2);
            ctx.lineTo(-6.2 * owl.facing, 8.2);
            ctx.lineTo(2.0, -2);
            ctx.closePath();
            ctx.fill();

            // Feathered pale legs & gripping curved talons
            ctx.fillStyle = "#e8e4da";
            ctx.fillRect(-4.8, -5.0, 2.8, 4.6);
            ctx.fillRect(2.0, -5.0, 2.8, 4.6);
            ctx.strokeStyle = "#9c8d7a";
            ctx.lineWidth = 1.35;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(-3.6, -0.5); ctx.lineTo(-4.8, 2.2);
            ctx.moveTo(-3.2, -0.5); ctx.lineTo(-2.0, 2.2);
            ctx.moveTo(3.2, -0.5); ctx.lineTo(2.0, 2.2);
            ctx.moveTo(3.6, -0.5); ctx.lineTo(4.8, 2.2);
            ctx.stroke();

            // Snowy ivory-white Barn Owl torso
            const bodyW = 9.7 + hootPuff * 0.6 + Math.abs(ruffle) * 0.65;
            const bodyH = 13.0 + breathe;
            const chestGrad = ctx.createRadialGradient(0, -14, 1, 0, -11, 13.5);
            chestGrad.addColorStop(0, "#fcfaf5");
            chestGrad.addColorStop(0.75, "#ebe7dd");
            chestGrad.addColorStop(1, "#ccc3b3");
            ctx.fillStyle = chestGrad;
            ctx.beginPath();
            ctx.ellipse(0, -12.8 + breathe * 0.5, bodyW, bodyH, 0, 0, Math.PI * 2);
            ctx.fill();

            // Layered golden-ochre & pearl-grey scalloped folded wings
            const wingGradL = ctx.createLinearGradient(-11.5, -22, -4, -2);
            wingGradL.addColorStop(0, "#cfa46a");
            wingGradL.addColorStop(0.55, "#9c7c57");
            wingGradL.addColorStop(1, "#61564e");
            ctx.fillStyle = wingGradL;
            ctx.beginPath();
            ctx.ellipse(-7.7 - Math.abs(ruffle), -12.2, 4.1, 10.8, 0.14 + ruffle * 0.06, 0, Math.PI * 2);
            ctx.fill();

            const wingGradR = ctx.createLinearGradient(11.5, -22, 4, -2);
            wingGradR.addColorStop(0, "#cfa46a");
            wingGradR.addColorStop(0.55, "#9c7c57");
            wingGradR.addColorStop(1, "#61564e");
            ctx.fillStyle = wingGradR;
            ctx.beginPath();
            ctx.ellipse(7.7 + Math.abs(ruffle), -12.2, 4.1, 10.8, -0.14 - ruffle * 0.06, 0, Math.PI * 2);
            ctx.fill();

            // Scalloped pearl-white & dark feather-tip flecks along wings + delicate chest speckles
            ctx.fillStyle = "rgba(252, 248, 240, 0.58)";
            const wingFlecks = [[-8.0, -16], [-8.6, -12], [-7.8, -8], [8.0, -16], [8.6, -12], [7.8, -8]];
            for (let f = 0; f < wingFlecks.length; f++) {
              ctx.beginPath();
              ctx.arc(wingFlecks[f][0] + (wingFlecks[f][0] < 0 ? -Math.abs(ruffle) : Math.abs(ruffle)), wingFlecks[f][1], 0.68, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.fillStyle = "rgba(92, 74, 56, 0.44)";
            const chestDots = [[-2.8, -15.5], [2.6, -15], [0, -11.8], [-3.4, -9.6], [3.0, -9.2], [-0.9, -7.0], [1.8, -6.5]];
            for (let d = 0; d < chestDots.length; d++) {
              ctx.beginPath();
              ctx.arc(chestDots[d][0], chestDots[d][1] + breathe * 0.4, 0.65, 0, Math.PI * 2);
              ctx.fill();
            }

            // Rounded Barn Owl Head (with heart-shaped snowy facial disc)
            ctx.save();
            ctx.translate(headBobX, -25.8 + breathe * 0.6 + headBobY);
            ctx.rotate(headRot);

            const crownGrad = ctx.createRadialGradient(0, -3, 1, 0, 0, 9.6);
            crownGrad.addColorStop(0, "#d6b688");
            crownGrad.addColorStop(0.68, "#ad8b60");
            crownGrad.addColorStop(1, "#7d6448");
            ctx.fillStyle = crownGrad;
            ctx.beginPath();
            ctx.ellipse(0, -0.5, 9.0, 7.9, 0, 0, Math.PI * 2);
            ctx.fill();

            if (swivelFactor < 0.72) {
              const faceShift = swivelFactor * 4.8 * owl.facing;
              ctx.save();
              ctx.translate(faceShift, 0.2);

              // Iconic Snowy Heart-Shaped Facial Disc with warm cinnamon-ochre ruff
              ctx.fillStyle = "#fcfaf5";
              ctx.strokeStyle = "#8c653d";
              ctx.lineWidth = 1.25;
              ctx.beginPath();
              ctx.moveTo(0, 5.9);
              ctx.bezierCurveTo(-6.1, 4.6, -8.2, -0.8, -6.5, -4.6);
              ctx.bezierCurveTo(-5.0, -7.2, -1.2, -6.2, 0, -3.6);
              ctx.bezierCurveTo(1.2, -6.2, 5.0, -7.2, 6.5, -4.6);
              ctx.bezierCurveTo(8.2, -0.8, 6.1, 4.6, 0, 5.9);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();

              // Soft feather groove down center bridge
              ctx.strokeStyle = "rgba(140, 101, 61, 0.28)";
              ctx.lineWidth = 0.8;
              ctx.beginPath();
              ctx.moveTo(0, -3.3); ctx.lineTo(0, 1.3);
              ctx.stroke();

              if (now >= owl.nextBlinkAt) {
                owl.eyeBlinkUntil = now + 170;
                owl.nextBlinkAt = now + 2600 + Math.random() * 4400;
              }
              const blinking = now <= owl.eyeBlinkUntil;
              const dozing = owl.action === "blink_doze" && Math.sin(actT * Math.PI) > 0.35;

              if (blinking || dozing) {
                ctx.strokeStyle = "#2b241f";
                ctx.lineWidth = 1.3;
                ctx.lineCap = "round";
                ctx.beginPath();
                ctx.moveTo(-4.6, -0.6); ctx.quadraticCurveTo(-2.9, 0.5, -1.3, -0.5);
                ctx.moveTo(1.3, -0.5); ctx.quadraticCurveTo(2.9, 0.5, 4.6, -0.6);
                ctx.stroke();
              } else {
                // Glossy liquid-obsidian eyes tracking cursor subtly + double specular starlight!
                ctx.fillStyle = "#07090e";
                ctx.beginPath();
                ctx.ellipse(-3.0 + eyeTrackX * 0.45, -0.6 + eyeTrackY * 0.45, 1.85, 2.05, 0.12, 0, Math.PI * 2);
                ctx.ellipse(3.0 + eyeTrackX * 0.45, -0.6 + eyeTrackY * 0.45, 1.85, 2.05, -0.12, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
                ctx.beginPath();
                ctx.arc(-3.55 + eyeTrackX * 0.5, -1.25 + eyeTrackY * 0.45, 0.6, 0, Math.PI * 2);
                ctx.arc(2.45 + eyeTrackX * 0.5, -1.25 + eyeTrackY * 0.45, 0.6, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
                ctx.beginPath();
                ctx.arc(-2.5 + eyeTrackX * 0.4, 0.1 + eyeTrackY * 0.4, 0.28, 0, Math.PI * 2);
                ctx.arc(3.5 + eyeTrackX * 0.4, 0.1 + eyeTrackY * 0.4, 0.28, 0, Math.PI * 2);
                ctx.fill();
              }

              // Sculpted pale-ivory hooked Barn Owl beak
              ctx.fillStyle = "#dfd0b8";
              ctx.strokeStyle = "#8a755d";
              ctx.lineWidth = 0.6;
              ctx.beginPath();
              ctx.moveTo(-1.2, 1.3); ctx.lineTo(1.2, 1.3); ctx.lineTo(0, 4.5);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
              ctx.restore();
            }

            ctx.restore();
          }

          ctx.restore();
        }

        /* ------------------------------------------------------------
           LIVING ARCHITECTURAL LANDMARKS, HARBOR & SKY EVENTS
           Real-time working Clocktower, glowing Rooftop Greenhouse,
           spinning HVAC fans, gliding harbor ferry/sailboat, shooting
           stars, and clickable blossom/firefly bursts!
           ------------------------------------------------------------ */
        function drawHarborAndSkyEvents(now, farOx, farOy, isDay) {
          // 1. Distant Harbor / Canal Shimmer & Gliding Vessel
          const waterY = viaductY + 14 + farOy * 0.5;
          if (!reducedMotion) {
            harborBoat.x += harborBoat.dir * harborBoat.speed;
            if (harborBoat.dir === 1 && harborBoat.x > width + 50) { harborBoat.dir = -1; }
            else if (harborBoat.dir === -1 && harborBoat.x < -50) { harborBoat.dir = 1; }
          }
          const bx = harborBoat.x + farOx;
          const by = waterY - 2;
          ctx.save();
          if (isDay) {
            // Subtle sunlit morning sailboat gliding on horizon mist
            ctx.fillStyle = "rgba(255, 253, 248, 0.78)";
            ctx.beginPath();
            ctx.moveTo(bx, by - 14);
            ctx.lineTo(bx + harborBoat.dir * 8, by - 3);
            ctx.lineTo(bx, by - 3);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = "rgba(100, 116, 139, 0.55)";
            ctx.fillRect(bx - 7, by - 2.5, 14, 3);
            ctx.strokeStyle = "rgba(255, 252, 245, 0.45)";
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(bx - harborBoat.dir * 8, by + 1);
            ctx.lineTo(bx - harborBoat.dir * 26, by + 1);
            ctx.stroke();
          } else {
            // Distant illuminated night ferry with warm cabin lights & soft wake reflection
            ctx.fillStyle = "#161b26";
            ctx.fillRect(bx - 12, by - 4, 24, 5);
            ctx.fillStyle = "rgba(250, 212, 140, 0.75)";
            for (let k = -8; k <= 6; k += 5) ctx.fillRect(bx + k, by - 3, 2.6, 1.8);
            const fGlow = ctx.createRadialGradient(bx, by, 1, bx, by + 4, 20);
            fGlow.addColorStop(0, "rgba(250, 212, 140, 0.22)");
            fGlow.addColorStop(1, "rgba(250, 212, 140, 0)");
            ctx.fillStyle = fGlow;
            ctx.beginPath();
            ctx.arc(bx, by + 2, 20, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();

          // 2. Shooting Stars (Night — autonomous rare streaks + instant on sky click!)
          if (!isDay && !reducedMotion) {
            if (now >= nextShootingStarAt) {
              shootingStars.push({
                x: width * (0.12 + Math.random() * 0.72),
                y: height * (0.04 + Math.random() * 0.22),
                vx: (Math.random() < 0.5 ? 1 : -1) * (6.2 + Math.random() * 3.5),
                vy: 2.2 + Math.random() * 1.8,
                life: 0
              });
              nextShootingStarAt = now + 18000 + Math.random() * 24000;
            }
          }
          for (let i = shootingStars.length - 1; i >= 0; i--) {
            const ss = shootingStars[i];
            ss.x += ss.vx;
            ss.y += ss.vy;
            ss.life += 0.028;
            if (ss.life >= 1) { shootingStars.splice(i, 1); continue; }
            const alpha = Math.sin(ss.life * Math.PI);
            const tailLen = 9 + alpha * 14;
            const grad = ctx.createLinearGradient(ss.x, ss.y, ss.x - ss.vx * tailLen * 0.55, ss.y - ss.vy * tailLen * 0.55);
            grad.addColorStop(0, `rgba(255, 250, 232, ${(alpha * 0.92).toFixed(3)})`);
            grad.addColorStop(1, "rgba(255, 250, 232, 0)");
            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.6;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(ss.x, ss.y);
            ctx.lineTo(ss.x - ss.vx * tailLen * 0.55, ss.y - ss.vy * tailLen * 0.55);
            ctx.stroke();
          }

          // 3. Interactive Sky Bursts (Morning blossoms/gold motes & Night lantern fireflies)
          for (let i = skyBursts.length - 1; i >= 0; i--) {
            const p = skyBursts[i];
            p.x += p.vx + Math.sin(now * 0.003 + p.phase) * 0.25;
            p.y += p.vy;
            p.life += p.decay;
            if (p.life >= 1) { skyBursts.splice(i, 1); continue; }
            const a = Math.sin(p.life * Math.PI) * p.alpha;
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.phase + p.life * 3);
            ctx.fillStyle = `rgba(${p.rgb}, ${a.toFixed(3)})`;
            if (p.petal) {
              ctx.beginPath();
              ctx.ellipse(0, 0, p.r * 1.4, p.r * 0.72, 0, 0, Math.PI * 2);
              ctx.fill();
            } else {
              ctx.beginPath();
              ctx.arc(0, 0, p.r, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
          }
        }

        function drawLivingLandmarks(now, midOx, midOy, isDay) {
          // 1. Rooftop Botanical Glass Greenhouse (Left-Mid Skyline)
          if (greenhouse) {
            const gx = greenhouse.x + midOx;
            const gy = greenhouse.y + midOy;
            const gw = greenhouse.w, gh = greenhouse.h;
            ctx.save();
            if (!isDay) {
              const gHalo = ctx.createRadialGradient(gx, gy - gh * 0.5, 4, gx, gy - gh * 0.5, gw * 1.15);
              gHalo.addColorStop(0, "rgba(244, 198, 128, 0.24)");
              gHalo.addColorStop(1, "rgba(244, 198, 128, 0)");
              ctx.fillStyle = gHalo;
              ctx.beginPath();
              ctx.arc(gx, gy - gh * 0.5, gw * 1.15, 0, Math.PI * 2);
              ctx.fill();
            }
            // Curved glass conservatory silhouette
            ctx.fillStyle = isDay ? "rgba(210, 224, 232, 0.56)" : "rgba(244, 206, 146, 0.28)";
            ctx.beginPath();
            ctx.moveTo(gx - gw * 0.5, gy);
            ctx.lineTo(gx - gw * 0.5, gy - gh * 0.62);
            ctx.quadraticCurveTo(gx, gy - gh * 1.35, gx + gw * 0.5, gy - gh * 0.62);
            ctx.lineTo(gx + gw * 0.5, gy);
            ctx.closePath();
            ctx.fill();

            // Silhouetted botanical fronds inside the glasshouse
            ctx.fillStyle = isDay ? "rgba(104, 126, 108, 0.65)" : "rgba(26, 36, 30, 0.68)";
            for (let p = -1; p <= 1; p++) {
              ctx.beginPath();
              ctx.arc(gx + p * 11, gy - 6 - (p === 0 ? 3 : 0), 5.5, 0, Math.PI * 2);
              ctx.fill();
            }
            // Delicate architectural iron mullions
            ctx.strokeStyle = isDay ? "rgba(82, 92, 104, 0.65)" : "rgba(32, 38, 50, 0.9)";
            ctx.lineWidth = 1.1;
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(gx - gw * 0.22, gy); ctx.lineTo(gx - gw * 0.22, gy - gh * 0.9);
            ctx.moveTo(gx + gw * 0.22, gy); ctx.lineTo(gx + gw * 0.22, gy - gh * 0.9);
            ctx.moveTo(gx - gw * 0.5, gy - gh * 0.55); ctx.lineTo(gx + gw * 0.5, gy - gh * 0.55);
            ctx.stroke();
            ctx.restore();
          }

          // 2. Real-Time Working Architectural Clocktower Spire (Right-Mid Skyline)
          if (clockTower) {
            const cx = clockTower.x + midOx;
            const cy = clockTower.y + midOy;
            const cw = clockTower.w, ch = clockTower.h;
            ctx.save();
            // Tower body & pitched architectural spire
            ctx.fillStyle = isDay ? "#ded8ce" : "#151a24";
            ctx.fillRect(cx - cw * 0.5, cy - ch, cw, ch);
            ctx.fillStyle = isDay ? "#c4bdb2" : "#222938";
            ctx.fillRect(cx - cw * 0.5 - 2, cy - ch, cw + 4, 3);
            ctx.fillStyle = isDay ? "#7d858e" : "#1c222e";
            ctx.beginPath();
            ctx.moveTo(cx - cw * 0.58, cy - ch);
            ctx.lineTo(cx, cy - ch - 20);
            ctx.lineTo(cx + cw * 0.58, cy - ch);
            ctx.closePath();
            ctx.fill();

            // Glowing real-time analog clock dial synced to local wall clock!
            const dialY = cy - ch + 20;
            const dialR = 9.5;
            if (!isDay) {
              const cHalo = ctx.createRadialGradient(cx, dialY, 2, cx, dialY, 26);
              cHalo.addColorStop(0, "rgba(250, 224, 168, 0.36)");
              cHalo.addColorStop(1, "rgba(250, 224, 168, 0)");
              ctx.fillStyle = cHalo;
              ctx.beginPath();
              ctx.arc(cx, dialY, 26, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.fillStyle = isDay ? "#faf7f0" : "#f7dfb0";
            ctx.strokeStyle = isDay ? "#5c646d" : "#2b3342";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(cx, dialY, dialR, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            const dt = new Date();
            const mins = dt.getMinutes() + dt.getSeconds() / 60;
            const hrs = (dt.getHours() % 12) + mins / 60;
            const hAng = (hrs / 12) * Math.PI * 2 - Math.PI / 2;
            const mAng = (mins / 60) * Math.PI * 2 - Math.PI / 2;
            ctx.strokeStyle = "#18181b";
            ctx.lineCap = "round";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(cx, dialY); ctx.lineTo(cx + Math.cos(hAng) * 4.6, dialY + Math.sin(hAng) * 4.6);
            ctx.stroke();
            ctx.lineWidth = 1.0;
            ctx.beginPath();
            ctx.moveTo(cx, dialY); ctx.lineTo(cx + Math.cos(mAng) * 6.8, dialY + Math.sin(mAng) * 6.8);
            ctx.stroke();
            ctx.restore();
          }

          // 3. Spinning Rooftop HVAC Ventilation Fans
          for (let i = 0; i < hvacFans.length; i++) {
            const hf = hvacFans[i];
            const fx = hf.x + midOx, fy = hf.y + midOy;
            ctx.fillStyle = isDay ? "#b9b2a7" : "#1c212c";
            ctx.fillRect(fx - 7, fy, 14, 10);
            ctx.strokeStyle = isDay ? "#7d858e" : "#343c4d";
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.arc(fx, fy + 5, 3.6, 0, Math.PI * 2);
            ctx.stroke();
            const spin = reducedMotion ? 0 : (now * 0.0055 + hf.phase);
            ctx.beginPath();
            ctx.moveTo(fx - Math.cos(spin) * 3, fy + 5 - Math.sin(spin) * 3);
            ctx.lineTo(fx + Math.cos(spin) * 3, fy + 5 + Math.sin(spin) * 3);
            ctx.moveTo(fx - Math.cos(spin + 1.57) * 3, fy + 5 - Math.sin(spin + 1.57) * 3);
            ctx.lineTo(fx + Math.cos(spin + 1.57) * 3, fy + 5 + Math.sin(spin + 1.57) * 3);
            ctx.stroke();
          }
        }

        function drawSteamingTeaMug(now, mx, my, isDay) {
          mugHitbox = { x: mx, y: my - 8, r: 26 };
          const stirring = now < mugStirUntil;

          // Warm rising organic aromatic tea steam curls
          if (!reducedMotion && (Math.random() < (stirring ? 0.28 : 0.09)) && teaSteam.length < 18) {
            teaSteam.push({
              x: mx + (Math.random() - 0.5) * 6,
              y: my - 13,
              phase: Math.random() * Math.PI * 2,
              life: 0,
              boost: stirring ? 1.4 : 1.0
            });
          }
          for (let i = teaSteam.length - 1; i >= 0; i--) {
            const st = teaSteam[i];
            st.life += 0.011;
            if (st.life >= 1) { teaSteam.splice(i, 1); continue; }
            const sx = st.x + Math.sin(st.life * 6 + st.phase) * (5 * st.boost);
            const sy = st.y - st.life * (34 * st.boost);
            const sa = Math.sin(st.life * Math.PI) * (isDay ? 0.34 : 0.26);
            ctx.strokeStyle = isDay ? `rgba(255, 252, 246, ${sa.toFixed(3)})` : `rgba(232, 236, 244, ${sa.toFixed(3)})`;
            ctx.lineWidth = 1.6 + st.life * 1.4;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(sx, sy + 4);
            ctx.quadraticCurveTo(sx + Math.cos(st.life * 5 + st.phase) * 3, sy, sx - 1, sy - 4);
            ctx.stroke();
          }

          ctx.save();
          if (mugHover || stirring) {
            const mh = ctx.createRadialGradient(mx, my - 6, 2, mx, my - 6, 22);
            mh.addColorStop(0, isDay ? "rgba(255, 248, 226, 0.45)" : "rgba(252, 214, 148, 0.32)");
            mh.addColorStop(1, "rgba(0, 0, 0, 0)");
            ctx.fillStyle = mh;
            ctx.beginPath();
            ctx.arc(mx, my - 6, 22, 0, Math.PI * 2);
            ctx.fill();
          }
          // Ceramic matcha/tea mug body + handle + saucer
          ctx.fillStyle = isDay ? "#ebe5db" : "#262c38";
          ctx.strokeStyle = isDay ? "#a3988a" : "#4b5568";
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.roundRect ? ctx.roundRect(mx - 6.5, my - 12, 13, 12, 2.5) : ctx.rect(mx - 6.5, my - 12, 13, 12);
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(mx + 6.5, my - 6, 3.2, -Math.PI * 0.45, Math.PI * 0.45);
          ctx.stroke();
          // Tiny warm tea meniscus
          ctx.fillStyle = isDay ? "#7d927b" : "#9c6c42";
          ctx.fillRect(mx - 5, my - 11, 10, 1.8);
          ctx.restore();
        }

        /* ------------------------------------------------------------
           ACTIVE, PATROLLING & PLAYFUL BLACK CAT ENGINE
           Walks along the wide balcony sill, chases cursor light-motes,
           bats at drifting fireflies/blossoms, naps by the warm tea mug,
           stretches with yawn, grooms paw, hops on double-click & purrs!
           ------------------------------------------------------------ */
        function drawUpgradedBlackCat(now, minX, maxX, cy, isDayMode) {
          const cs = catState;
          const isBeingPetted = now < cs.petUntil;
          const isHopping = now < cs.hopUntil;

          // Clamp cat position inside balcony bounds on resize
          if (cs.x < minX || cs.x > maxX) {
            cs.x = Math.max(minX, Math.min(maxX, (minX + maxX) * 0.42));
            cs.targetX = cs.x;
          }

          // Playful cursor attraction when hovering near the balcony ledge!
          let chasingCursor = false;
          if (!reducedMotion && !isBeingPetted && !isHopping && cursorClientX >= minX - 24 && cursorClientX <= maxX + 36 && cursorClientY > cy - 135 && cursorClientY < cy + 25) {
            const target = Math.max(minX, Math.min(maxX, cursorClientX));
            if (Math.abs(target - cs.x) > 14) {
              chasingCursor = true;
              cs.mood = "patrol_walk";
              cs.targetX = target;
            }
          }

          // Autonomous rich behavior state machine
          if (!reducedMotion && !isBeingPetted && !isHopping && !chasingCursor) {
            if (cs.mood === "patrol_walk") {
              if (Math.abs(cs.targetX - cs.x) < 2.2) {
                cs.mood = Math.random() < 0.45 ? "bat_play" : "sit_watch";
                cs.moodStart = now;
                cs.moodDur = cs.mood === "bat_play" ? 3600 : 4200;
                cs.nextMoodAt = now + cs.moodDur + 1200;
              }
            } else if (now >= cs.nextMoodAt) {
              const r = Math.random();
              if (r < 0.34) {
                cs.mood = "patrol_walk";
                const candidate = minX + Math.random() * Math.max(20, maxX - minX);
                cs.targetX = Math.abs(candidate - cs.x) < 28 ? (cs.x < (minX + maxX) * 0.5 ? maxX - 8 : minX + 8) : candidate;
                cs.moodDur = 6000;
              } else if (r < 0.56) {
                cs.mood = "bat_play"; cs.moodDur = 3600;
              } else if (r < 0.72) {
                cs.mood = "groom_paw"; cs.moodDur = 3000;
              } else if (r < 0.86) {
                cs.mood = "stretch"; cs.moodDur = 2700;
              } else {
                cs.mood = "nap_curl"; cs.moodDur = 5400;
              }
              cs.moodStart = now;
              cs.nextMoodAt = now + cs.moodDur + 2600 + Math.random() * 4200;
            }
            if (now >= cs.nextEarTwitch) {
              cs.earTwitchUntil = now + 260;
              cs.earTwitchSide = Math.random() < 0.5 ? -1 : 1;
              cs.nextEarTwitch = now + 3400 + Math.random() * 5200;
            }
          }

          // Move cat smoothly when walking or hopping
          let walking = false;
          if (!reducedMotion && !isBeingPetted && (cs.mood === "patrol_walk" || chasingCursor)) {
            const dx = cs.targetX - cs.x;
            if (Math.abs(dx) > 1.8) {
              walking = true;
              cs.dir = dx >= 0 ? 1 : -1;
              const spd = chasingCursor ? 1.35 : 0.72;
              cs.x += Math.sign(dx) * Math.min(Math.abs(dx), spd);
              cs.walkPhase += chasingCursor ? 0.20 : 0.125;
            }
          }

          let hopY = 0;
          if (isHopping) {
            const ht = Math.max(0, Math.min(1, (now - cs.hopStart) / Math.max(1, cs.hopUntil - cs.hopStart)));
            hopY = -Math.sin(ht * Math.PI) * 28;
            cs.x = Math.max(minX, Math.min(maxX, cs.x + cs.dir * 1.15));
          }

          let petEnv = 0, petElapsed = 0;
          if (isBeingPetted) {
            petElapsed = now - cs.petStart;
            const remain = cs.petUntil - now;
            petEnv = Math.min(1, petElapsed / 240) * Math.min(1, remain / 550);
          }

          const moodT = Math.max(0, Math.min(1, (now - cs.moodStart) / Math.max(1, cs.moodDur)));
          const stretchEnv = (!isBeingPetted && !walking && cs.mood === "stretch") ? Math.sin(moodT * Math.PI) : 0;
          const groomEnv = (!isBeingPetted && !walking && cs.mood === "groom_paw") ? Math.sin(moodT * Math.PI) : 0;
          const batEnv = (!isBeingPetted && !walking && cs.mood === "bat_play") ? Math.sin(moodT * Math.PI) : 0;
          const napEnv = (!isBeingPetted && !walking && !cs.hover && cs.mood === "nap_curl") ? Math.sin(moodT * Math.PI) : 0;

          const cScale = 1.38;
          const nuzzleX = isBeingPetted ? Math.sin(petElapsed * 0.0046) * 14 * petEnv : 0;
          const archLift = isBeingPetted
            ? (4.6 + Math.sin(petElapsed * 0.0088) * 2.4) * petEnv
            : stretchEnv * 5.2;
          const headBob = walking
            ? Math.sin(cs.walkPhase * 2) * 1.2
            : isBeingPetted
              ? Math.sin(petElapsed * 0.0092) * 2.6 * petEnv
              : (groomEnv > 0.1 ? Math.sin(now * 0.015) * 1.4 * groomEnv : (reducedMotion ? 0 : Math.sin(now * 0.0022) * 0.7));
          const headTilt = isBeingPetted
            ? Math.sin(petElapsed * 0.0068) * 0.28 * petEnv
            : (batEnv > 0.1 ? -0.18 * batEnv : (groomEnv > 0.1 ? -0.22 * groomEnv : (cs.hover ? 0.10 : 0)));

          const catX = cs.x + nuzzleX;
          catHitbox = { x: catX, y: cy - 24 + hopY, r: 60 };

          // Draw subtle glowing play-mote near cursor when chasing, or drifting target when batting!
          if (chasingCursor) {
            const gM = ctx.createRadialGradient(cursorClientX, cursorClientY, 1, cursorClientX, cursorClientY, 12);
            gM.addColorStop(0, "rgba(254, 232, 166, 0.85)");
            gM.addColorStop(1, "rgba(254, 232, 166, 0)");
            ctx.fillStyle = gM;
            ctx.beginPath();
            ctx.arc(cursorClientX, cursorClientY, 12, 0, Math.PI * 2);
            ctx.fill();
          }

          // Subtle eye tracking toward cursor when awake & not petted
          let eyeOffX = 0, eyeOffY = 0;
          if (cursorClientX > 0 && !isBeingPetted && napEnv < 0.3 && !reducedMotion) {
            const dx = (cursorClientX - catX) * cs.dir;
            const dy = cursorClientY - (cy - 34);
            const dist = Math.hypot(dx, dy);
            if (dist < 420) {
              const inf = 1 - dist / 420;
              eyeOffX = Math.max(-0.85, Math.min(0.85, (dx / 150) * inf));
              eyeOffY = Math.max(-0.55, Math.min(0.55, (dy / 150) * inf));
            }
          }

          ctx.save();
          ctx.translate(catX, cy + hopY);
          ctx.scale(cs.dir * cScale, cScale);

          // Luminous warm aura behind the black cat
          const haloAlpha = isBeingPetted
            ? (0.36 * petEnv + 0.16)
            : (cs.hover ? 0.28 : (isDayMode ? 0.22 : 0.18));
          const rimHalo = ctx.createRadialGradient(2, -16 - archLift * 0.5, 4, 2, -16, cs.hover || isBeingPetted ? 42 : 34);
          rimHalo.addColorStop(0.0, `rgba(252, 214, 142, ${haloAlpha.toFixed(3)})`);
          rimHalo.addColorStop(0.55, isDayMode ? "rgba(252, 232, 182, 0.08)" : "rgba(186, 204, 228, 0.06)");
          rimHalo.addColorStop(1.0, "rgba(0, 0, 0, 0)");
          ctx.fillStyle = rimHalo;
          ctx.beginPath();
          ctx.arc(2, -16, cs.hover || isBeingPetted ? 42 : 34, 0, Math.PI * 2);
          ctx.fill();

          // Cozy Nap Loaf Pose when curled up!
          if (napEnv > 0.35) {
            const breathe = Math.sin(now * 0.0026) * 0.7;
            const loafGrad = ctx.createRadialGradient(-2, -9, 2, 0, -7, 16);
            loafGrad.addColorStop(0, "#1d2230");
            loafGrad.addColorStop(0.6, "#0d1018");
            loafGrad.addColorStop(1, "#05060a");
            ctx.fillStyle = loafGrad;
            ctx.beginPath();
            ctx.ellipse(0, -6.8 - breathe * 0.3, 14.5, 7.6 + breathe * 0.35, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = "rgba(226, 232, 244, 0.28)";
            ctx.lineWidth = 0.9;
            ctx.stroke();
            // Curled tail tucked around nose
            ctx.strokeStyle = "#080a10";
            ctx.lineWidth = 3.4;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(-12, -3);
            ctx.quadraticCurveTo(-2, 2.5, 11, -3.5);
            ctx.stroke();
            // Sleeping head & folded ears
            ctx.fillStyle = "#0c0f17";
            ctx.beginPath();
            ctx.arc(7.5, -10.5, 6.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(3, -14.5); ctx.lineTo(1.5, -20.5); ctx.lineTo(6.5, -15.5);
            ctx.moveTo(8, -15.8); ctx.lineTo(12.2, -20.5); ctx.lineTo(12.5, -13.5);
            ctx.fill();
            ctx.strokeStyle = "rgba(246, 206, 118, 0.85)";
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.moveTo(5.5, -10); ctx.quadraticCurveTo(7.2, -8.8, 9, -10);
            ctx.stroke();
            // Floating subtle 'z' sleep motes
            const zt = (now * 0.0007) % 1;
            ctx.fillStyle = `rgba(226, 232, 244, ${(Math.sin(zt * Math.PI) * 0.55).toFixed(2)})`;
            ctx.font = "600 6.5px 'JetBrains Mono', monospace";
            ctx.fillText("z", 12 + zt * 5, -18 - zt * 10);
            ctx.restore();
            return;
          }

          // Expressive tail
          const tailUp = walking || isBeingPetted || cs.hover || isHopping || batEnv > 0.1 || stretchEnv > 0.25;
          ctx.strokeStyle = "#080a10";
          ctx.lineWidth = 4.0;
          ctx.lineCap = "round";
          ctx.beginPath();
          if (tailUp) {
            const wagSpeed = isBeingPetted ? 0.011 : (walking ? 0.008 : 0.0042);
            const wagAmp = isBeingPetted ? 7.8 * petEnv : (walking ? 5.5 : 4.2);
            const wag = reducedMotion ? 0 : Math.sin(now * wagSpeed) * wagAmp;
            const tailBaseX = walking ? -13.5 : -7.2;
            const tailBaseY = walking ? -13.5 : (-6 - archLift * 0.6);
            ctx.moveTo(tailBaseX, tailBaseY);
            ctx.bezierCurveTo(tailBaseX - 9, tailBaseY - 8, tailBaseX - 11 + wag, tailBaseY - 24, tailBaseX - 1 + wag * 1.1, tailBaseY - 29);
          } else {
            const sway = reducedMotion ? 0 : Math.sin(now * 0.0018) * 6.8;
            ctx.moveTo(-7.2, -3);
            ctx.quadraticCurveTo(-20.5, 4, -17.5 + sway, 16.5);
          }
          ctx.stroke();
          ctx.strokeStyle = "rgba(220, 228, 244, 0.26)";
          ctx.lineWidth = 0.85;
          ctx.stroke();

          // Glossy fur gradient
          const furGrad = ctx.createRadialGradient(-3, -16 - archLift, 2, 1, -10 - archLift, 16);
          furGrad.addColorStop(0.0, "#1d2230");
          furGrad.addColorStop(0.45, "#0d1018");
          furGrad.addColorStop(1.0, "#05060a");

          if (walking || isHopping) {
            // Articulated 4-leg graceful walking / hopping body!
            const strideA = isHopping ? 0.7 : Math.sin(cs.walkPhase);
            const strideB = isHopping ? -0.7 : Math.sin(cs.walkPhase + Math.PI);
            ctx.strokeStyle = "#0a0c12";
            ctx.lineWidth = 3.2;
            ctx.lineCap = "round";
            // Back legs
            ctx.beginPath();
            ctx.moveTo(-9, -11); ctx.lineTo(-9 + strideA * 4.5, -1.5);
            ctx.moveTo(-5, -11); ctx.lineTo(-5 + strideB * 4.5, -1.5);
            // Front legs
            ctx.moveTo(5, -11); ctx.lineTo(5 + strideB * 4.8, -1.5);
            ctx.moveTo(9, -11); ctx.lineTo(9 + strideA * 4.8, -1.5);
            ctx.stroke();

            // Sleek horizontal striding torso
            ctx.fillStyle = furGrad;
            ctx.beginPath();
            ctx.ellipse(0, -13.2 + headBob * 0.35, 13.8, 6.8, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = "rgba(220, 228, 240, 0.28)";
            ctx.lineWidth = 0.9;
            ctx.stroke();

            // Collar + swinging golden bell while walking
            ctx.strokeStyle = "#be123c";
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(8.5, -17.2); ctx.quadraticCurveTo(12.2, -13.2, 10.5, -9.8);
            ctx.stroke();
            const walkBell = Math.sin(cs.walkPhase * 2) * 1.4;
            ctx.fillStyle = "#fbbf24";
            ctx.beginPath();
            ctx.arc(12.2 + walkBell, -10.8, 1.55, 0, Math.PI * 2);
            ctx.fill();
          } else {
            // Seated / arched / playful batting torso
            if (isBeingPetted && now - cs.petStrokeAt < 2800) {
              const sp = ((now - cs.petStrokeAt) % 900) / 900;
              const sx = 6 - sp * 18;
              const sy = -33 - archLift + sp * 10;
              const sa = Math.sin(sp * Math.PI) * 0.58 * petEnv;
              ctx.strokeStyle = `rgba(255, 228, 170, ${sa.toFixed(3)})`;
              ctx.lineWidth = 1.6;
              ctx.beginPath();
              ctx.arc(sx, sy + 5, 8.8, Math.PI * 1.15, Math.PI * 1.75);
              ctx.stroke();
            }

            const knead = isBeingPetted ? Math.sin(petElapsed * 0.012) * 1.9 * petEnv : 0;
            ctx.fillStyle = "#0a0c12";
            ctx.beginPath();
            ctx.ellipse(-4.6, -1.8 + Math.max(0, knead), 3.6, 2.3, 0, 0, Math.PI * 2);
            if (groomEnv < 0.15 && batEnv < 0.15) {
              ctx.ellipse(5.4, -1.8 + Math.max(0, -knead), 3.6, 2.3, 0, 0, Math.PI * 2);
            }
            ctx.fill();

            ctx.fillStyle = furGrad;
            ctx.beginPath();
            ctx.ellipse(0, -11.6 - archLift, 10.8 + petEnv * 2.1 - stretchEnv * 1.0, 12.6 + archLift * 0.48, 0.05 - headTilt * 0.25, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = isBeingPetted
              ? `rgba(252, 214, 144, ${(0.44 * petEnv + 0.20).toFixed(2)})`
              : "rgba(220, 228, 240, 0.30)";
            ctx.lineWidth = 0.95;
            ctx.stroke();

            // Crimson velvet collar + swinging brass bell
            const collarY = -19.2 - archLift * 0.72;
            ctx.strokeStyle = "#be123c";
            ctx.lineWidth = 1.9;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(-4.5, collarY - 1.2);
            ctx.quadraticCurveTo(2.4, collarY + 2.2, 8.2, collarY - 1.0);
            ctx.stroke();
            const bellSwing = isBeingPetted ? Math.sin(petElapsed * 0.018) * 1.6 * petEnv : 0;
            ctx.fillStyle = "#fbbf24";
            ctx.beginPath();
            ctx.arc(4.8 + bellSwing, collarY + 1.5, 1.65, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#fef9c3";
            ctx.beginPath();
            ctx.arc(4.3 + bellSwing, collarY + 1.0, 0.55, 0, Math.PI * 2);
            ctx.fill();

            // Playful batting paw swatting at a dancing firefly / sunlit petal!
            if (batEnv > 0.12) {
              const swat = Math.sin(now * 0.016) * 5.2 * batEnv;
              const moteX = 16.5 + Math.cos(now * 0.005) * 3.5;
              const moteY = -22 + Math.sin(now * 0.008) * 4.5;
              // Swatting extended paw
              ctx.strokeStyle = "#0a0c12";
              ctx.lineWidth = 3.2;
              ctx.lineCap = "round";
              ctx.beginPath();
              ctx.moveTo(6.5, -14);
              ctx.quadraticCurveTo(11, -18, 13.5 + swat * 0.5, -20 + swat * 0.4);
              ctx.stroke();
              // Dancing firefly / sunlit petal target
              const mGlow = ctx.createRadialGradient(moteX, moteY, 0.5, moteX, moteY, 6);
              mGlow.addColorStop(0, isDayMode ? "rgba(255, 245, 214, 0.95)" : "rgba(254, 224, 148, 0.95)");
              mGlow.addColorStop(1, "rgba(254, 224, 148, 0)");
              ctx.fillStyle = mGlow;
              ctx.beginPath();
              ctx.arc(moteX, moteY, 6, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          // Articulated Glossy Head
          ctx.save();
          const hxOff = (walking || isHopping) ? 13.2 : (2.6 + petEnv * 2.0);
          const hyOff = (walking || isHopping) ? (-19.2 + headBob) : (-25.4 - archLift * 0.76 + headBob);
          ctx.translate(hxOff, hyOff);
          ctx.rotate(headTilt);

          const headGrad = ctx.createRadialGradient(-2, -3, 1, 0, 0, 9.2);
          headGrad.addColorStop(0.0, "#202636");
          headGrad.addColorStop(0.55, "#0d1018");
          headGrad.addColorStop(1.0, "#05060a");
          ctx.fillStyle = headGrad;
          ctx.beginPath();
          ctx.arc(0, 0, 7.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = isBeingPetted
            ? `rgba(252, 214, 144, ${(0.48 * petEnv + 0.22).toFixed(2)})`
            : "rgba(224, 232, 244, 0.32)";
          ctx.lineWidth = 0.95;
          ctx.stroke();

          // Pointed black ears with soft inner ear tint & independent ear twitches
          const twitchActive = !reducedMotion && now <= cs.earTwitchUntil;
          const earDropL = isBeingPetted ? 2.6 * petEnv : (twitchActive && cs.earTwitchSide < 0 ? 2.2 : (cs.hover ? -0.9 : 0));
          const earDropR = isBeingPetted ? 2.6 * petEnv : (twitchActive && cs.earTwitchSide > 0 ? 2.2 : (cs.hover ? -0.9 : 0));

          ctx.fillStyle = "#0a0c12";
          ctx.beginPath();
          ctx.moveTo(-6.4, -3.4); ctx.lineTo(-9.0 - petEnv * 1.5, -12.6 + earDropL); ctx.lineTo(-1.3, -6.0);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = "rgba(224, 232, 244, 0.28)";
          ctx.lineWidth = 0.8;
          ctx.stroke();
          ctx.fillStyle = "rgba(116, 76, 98, 0.62)";
          ctx.beginPath();
          ctx.moveTo(-5.8, -4.4); ctx.lineTo(-7.6 - petEnv * 1.1, -10.3 + earDropL); ctx.lineTo(-2.5, -6.2);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = "#0a0c12";
          ctx.beginPath();
          ctx.moveTo(1.2, -6.0); ctx.lineTo(7.2 + petEnv * 1.4, -12.6 + earDropR); ctx.lineTo(6.4, -2.5);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = "rgba(224, 232, 244, 0.28)";
          ctx.lineWidth = 0.8;
          ctx.stroke();
          ctx.fillStyle = "rgba(116, 76, 98, 0.62)";
          ctx.beginPath();
          ctx.moveTo(2.4, -6.0); ctx.lineTo(6.2 + petEnv * 1.0, -10.3 + earDropR); ctx.lineTo(5.6, -3.8);
          ctx.closePath();
          ctx.fill();

          // Tiny delicate pink nose & stretch yawn
          ctx.fillStyle = "rgba(253, 164, 175, 0.82)";
          ctx.beginPath();
          ctx.moveTo(0.8, 1.6); ctx.lineTo(2.2, 1.6); ctx.lineTo(1.5, 2.5);
          ctx.closePath();
          ctx.fill();

          if (stretchEnv > 0.45) {
            const yOpen = (stretchEnv - 0.45) * 3.8;
            ctx.fillStyle = "#fb7185";
            ctx.beginPath();
            ctx.ellipse(1.5, 3.6, 1.6, Math.max(0.6, yOpen), 0, 0, Math.PI * 2);
            ctx.fill();
          }

          // Fine curved whiskers
          ctx.strokeStyle = isDayMode ? "rgba(255, 255, 255, 0.60)" : "rgba(226, 232, 244, 0.40)";
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(-4.8, 1.2); ctx.quadraticCurveTo(-8.2, 0.4, -11.6, 0.6);
          ctx.moveTo(-4.6, 2.5); ctx.quadraticCurveTo(-8.0, 2.9, -11.2, 3.5);
          ctx.moveTo(5.6, 1.2); ctx.quadraticCurveTo(9.0, 0.4, 12.4, 0.6);
          ctx.moveTo(5.4, 2.5); ctx.quadraticCurveTo(8.8, 2.9, 12.0, 3.5);
          ctx.stroke();

          // Refined golden-amber eyes
          if (isBeingPetted || stretchEnv > 0.45) {
            ctx.strokeStyle = "rgba(250, 212, 128, 0.96)";
            ctx.lineWidth = 1.6;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.arc(-0.9, 0.3, 2.25, Math.PI * 1.12, Math.PI * 1.88);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(3.7, 0.3, 2.25, Math.PI * 1.12, Math.PI * 1.88);
            ctx.stroke();
          } else {
            if (now >= cs.nextBlink) {
              cs.blinkUntil = now + 170;
              cs.nextBlink = now + 3600 + Math.random() * 4400;
            }
            if (now <= cs.blinkUntil) {
              ctx.strokeStyle = "rgba(246, 206, 118, 0.85)";
              ctx.lineWidth = 1.2;
              ctx.beginPath();
              ctx.moveTo(-2.5, -0.4); ctx.lineTo(0.7, -0.4);
              ctx.moveTo(2.1, -0.4); ctx.lineTo(5.3, -0.4);
              ctx.stroke();
            } else {
              ctx.fillStyle = "#f2b84b";
              ctx.beginPath();
              ctx.ellipse(-0.9, -0.5, 1.85, 1.4, 0, 0, Math.PI * 2);
              ctx.ellipse(3.7, -0.5, 1.85, 1.4, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = "#050609";
              ctx.beginPath();
              ctx.ellipse(-0.9 + eyeOffX, -0.5 + eyeOffY, (cs.hover || batEnv > 0.2) ? 0.88 : 0.48, 1.22, 0, 0, Math.PI * 2);
              ctx.ellipse(3.7 + eyeOffX, -0.5 + eyeOffY, (cs.hover || batEnv > 0.2) ? 0.88 : 0.48, 1.22, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
              ctx.beginPath();
              ctx.arc(-1.45 + eyeOffX * 0.5, -1.0 + eyeOffY * 0.4, 0.46, 0, Math.PI * 2);
              ctx.arc(3.15 + eyeOffX * 0.5, -1.0 + eyeOffY * 0.4, 0.46, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          if (groomEnv > 0.15) {
            const lickWave = Math.sin(now * 0.018) * 1.8 * groomEnv;
            ctx.fillStyle = "#0d1018";
            ctx.strokeStyle = "rgba(224, 232, 244, 0.30)";
            ctx.lineWidth = 0.7;
            ctx.beginPath();
            ctx.ellipse(5.8, 3.2 - groomEnv * 2.5 + lickWave, 2.8, 2.0, -0.45, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }

          ctx.restore();
          ctx.restore();

          // Floating warm hearts & tiny musical purr-notes
          for (let i = cs.particles.length - 1; i >= 0; i--) {
            const cp = cs.particles[i];
            cp.life += 0.014;
            if (cp.life < 0) continue;
            if (cp.life >= 1) { cs.particles.splice(i, 1); continue; }
            const hy = cp.y - cp.life * 44;
            const hx = cp.x + Math.sin(cp.life * 5 + cp.phase) * 6.5;
            const ha = Math.sin(cp.life * Math.PI) * 0.88;
            ctx.save();
            ctx.translate(hx, hy);
            if (cp.kind === "note") {
              ctx.fillStyle = `rgba(253, 230, 138, ${ha.toFixed(3)})`;
              ctx.font = "700 10px Inter, sans-serif";
              ctx.fillText("\u266A", -3, 3);
            } else {
              const hs = cp.size * (0.85 + cp.life * 0.42);
              ctx.fillStyle = isDayMode ? `rgba(225, 92, 92, ${ha.toFixed(3)})` : `rgba(252, 202, 138, ${ha.toFixed(3)})`;
              ctx.beginPath();
              ctx.moveTo(0, hs * 0.35);
              ctx.bezierCurveTo(-hs, -hs * 0.35, -hs * 0.55, -hs * 1.05, 0, -hs * 0.35);
              ctx.bezierCurveTo(hs * 0.55, -hs * 1.05, hs, -hs * 0.35, 0, hs * 0.35);
              ctx.fill();
            }
            ctx.restore();
          }
        }

        function drawForegroundBalconyAndWire(now, ox, oy) {
          ctx.save();
          const px = ox * 14;
          const py = oy * 6;

          // Wide bottom-left sanctuary balcony + steaming tea mug + interactive lattice paper lantern + patrolling Black Cat
          if (width > 380) {
            const ledgeW = Math.min(340, Math.max(210, width * 0.24));
            const ledgeY = height - 24 + py;
            ctx.fillStyle = "#080a0f";
            ctx.fillRect(-20 + px, ledgeY, ledgeW + 20, 48);
            ctx.fillStyle = "#313849";
            ctx.fillRect(-20 + px, ledgeY, ledgeW + 20, 2.5);

            // Interactive Frosted Paper Lantern (click to cycle glow warmth & burst fireflies!)
            const lanX = ledgeW - 28 + px;
            const lanY = ledgeY;
            propHitbox = { x: lanX, y: lanY - 12, r: 30 };
            const glowMult = lanternLevel === 2 ? 1.55 : lanternLevel === 0 ? 0.52 : 1.0;
            const lanFlicker = (reducedMotion ? 1 : (0.93 + 0.07 * Math.sin(now * 0.0045))) * glowMult;
            const lanHalo = ctx.createRadialGradient(lanX - 18, lanY - 18, 6, lanX - 18, lanY - 18, 96 * glowMult);
            lanHalo.addColorStop(0.0, `rgba(250, 204, 132, ${Math.min(0.45, 0.26 * lanFlicker).toFixed(3)})`);
            lanHalo.addColorStop(0.45, `rgba(226, 178, 110, ${Math.min(0.22, 0.11 * lanFlicker).toFixed(3)})`);
            lanHalo.addColorStop(1.0, "rgba(226, 178, 110, 0)");
            ctx.fillStyle = lanHalo;
            ctx.beginPath();
            ctx.arc(lanX - 18, lanY - 18, 96 * glowMult, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#171c25";
            ctx.fillRect(lanX - 7.5, lanY - 20, 15, 20);
            ctx.fillStyle = `rgba(254, 224, 158, ${Math.min(0.98, 0.85 * lanFlicker).toFixed(3)})`;
            ctx.fillRect(lanX - 5, lanY - 17, 10, 13);
            ctx.strokeStyle = "rgba(120, 74, 34, 0.45)";
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(lanX, lanY - 17); ctx.lineTo(lanX, lanY - 4);
            ctx.moveTo(lanX - 5, lanY - 10.5); ctx.lineTo(lanX + 5, lanY - 10.5);
            ctx.stroke();
            ctx.fillStyle = "#1e2432";
            ctx.beginPath();
            ctx.moveTo(lanX - 9.5, lanY - 20);
            ctx.lineTo(lanX, lanY - 26.5);
            ctx.lineTo(lanX + 9.5, lanY - 20);
            ctx.closePath();
            ctx.fill();

            // Interactive Steaming Ceramic Tea Mug
            drawSteamingTeaMug(now, lanX - 30, ledgeY, false);

            if (!reducedMotion) {
              for (let i = 0; i < lanternFireflies.length; i++) {
                const ff = lanternFireflies[i];
                const a = now * ff.speed + ff.phase;
                const fx = lanX + ff.ox + Math.cos(a) * 10;
                const fy = lanY + ff.oy + Math.sin(a * 1.4) * 6;
                const fa = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(a * 2.2));
                ctx.fillStyle = `rgba(254, 228, 162, ${fa.toFixed(3)})`;
                ctx.beginPath();
                ctx.arc(fx, fy, 1.15, 0, Math.PI * 2);
                ctx.fill();
              }
            }

            drawUpgradedBlackCat(now, 44 + px, Math.max(88, lanX - 66), ledgeY, false);
          } else {
            catHitbox.x = -999;
            mugHitbox.x = -999;
            propHitbox.x = -999;
          }

          // Upper-right draped power wire + 4 glowing Edison cafe bulbs + synced owl sag
          if (wireGeo) {
            const sag = owl ? owl.wireSag : 0;
            const x0 = wireGeo.x0 + px;
            const y0 = wireGeo.y0 + py;
            const x1 = wireGeo.x1 + px;
            const y1 = wireGeo.y1 + py;
            const cpx = wireGeo.cpx + px;
            const cpy = wireGeo.cpy + py + sag * 2.0 + (reducedMotion ? 0 : Math.sin(now * 0.0012) * 2.0);

            ctx.strokeStyle = "rgba(20, 24, 32, 0.90)";
            ctx.lineWidth = 1.65;
            ctx.beginPath();
            ctx.moveTo(x0, y0);
            ctx.quadraticCurveTo(cpx, cpy, x1, y1);
            ctx.stroke();

            const bulbTs = [0.20, 0.40, 0.68, 0.86];
            bulbTs.forEach((t, idx) => {
              const bx = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cpx + t * t * x1;
              const by = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cpy + t * t * y1 + 4;
              const flicker = reducedMotion ? 1 : (0.88 + 0.12 * Math.sin(now * 0.002 + idx * 1.7));
              const glow = ctx.createRadialGradient(bx, by, 0.5, bx, by, 25);
              glow.addColorStop(0.0, `rgba(250, 210, 138, ${(0.36 * flicker).toFixed(3)})`);
              glow.addColorStop(0.45, `rgba(232, 174, 98, ${(0.11 * flicker).toFixed(3)})`);
              glow.addColorStop(1.0, "rgba(232, 174, 98, 0)");
              ctx.fillStyle = glow;
              ctx.beginPath();
              ctx.arc(bx, by, 25, 0, Math.PI * 2);
              ctx.fill();

              ctx.fillStyle = `rgba(255, 232, 182, ${(0.84 * flicker).toFixed(3)})`;
              ctx.beginPath();
              ctx.arc(bx, by, 2.4, 0, Math.PI * 2);
              ctx.fill();
            });

            if (!reducedMotion) {
              for (let i = 0; i < wireDroplets.length; i++) {
                const wd = wireDroplets[i];
                if (!wd.dripping) {
                  wd.t += wd.speed;
                  if (wd.t > 0.74) { wd.dripping = true; wd.dripY = 0; }
                } else {
                  wd.dripY += 5.2;
                  if (wd.dripY > 180) { wd.dripping = false; wd.t = 0.08 + Math.random() * 0.25; }
                }
                const t = wd.t;
                const wx = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cpx + t * t * x1;
                const wy = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cpy + t * t * y1 + (wd.dripping ? wd.dripY : 2);
                ctx.fillStyle = "rgba(212, 226, 240, 0.48)";
                ctx.beginPath();
                ctx.arc(wx, wy, 1.4, 0, Math.PI * 2);
                ctx.fill();
              }
            }
          }
          ctx.restore();
        }

        function drawRainPlane(planeIdx) {
          const drops = rainLayers[planeIdx];
          ctx.lineCap = "round";
          for (let i = 0; i < drops.length; i++) {
            const d = drops[i];
            if (!reducedMotion) {
              d.y += d.speed;
              d.x += d.wind;
              if (d.y > height + d.len) {
                d.y = -d.len - Math.random() * 90;
                d.x = Math.random() * (width + 280) - 80;
              }
            }
            // Rain catching warm golden streetlamp light near the street
            const inLampZone = d.y > curbY - 95 && getLampWarmth(d.x) > 0.35;
            ctx.strokeStyle = inLampZone
              ? `rgba(250, 224, 174, ${(d.alpha * 1.45).toFixed(3)})`
              : `rgba(198, 212, 228, ${d.alpha.toFixed(3)})`;
            ctx.lineWidth = d.w;
            ctx.beginPath();
            ctx.moveTo(d.x, d.y);
            ctx.lineTo(d.x + d.wind * 1.75, d.y + d.len);
            ctx.stroke();
          }
        }

        function drawHappyDayWalkersAndCars(now, ox, oy) {
          const dayCoats = ["#3f4650", "#6b635a", "#5d6c61", "#7a685b", "#505a66", "#78716c"];
          walkers.sort((a, b) => a.y - b.y);
          for (let i = 0; i < walkers.length; i++) {
            const w = walkers[i];
            if (!reducedMotion) {
              if (!w.isCyclist && w.state === "walk" && now >= w.nextPauseAt && w.x > 60 && w.x < width - 60) {
                w.state = "phone";
                w.stateUntil = now + 2200 + Math.random() * 2200;
                w.nextPauseAt = w.stateUntil + 12000 + Math.random() * 16000;
              } else if (w.state !== "walk" && now >= w.stateUntil) {
                w.state = "walk";
              }
              if (w.state === "walk") {
                w.x += w.dir * w.speed;
                w.stride += w.isCyclist ? 0.18 : (0.10 * (w.speed / 0.45));
                w.dogPhase += 0.19;
              }
              if ((w.dir === 1 && w.x > width + 85) || (w.dir === -1 && w.x < -85)) {
                walkers[i] = createWalker(false);
                continue;
              }
            }

            const wx = w.x + ox;
            const wy = w.y + oy;
            const s = w.scale;
            const outfitCol = dayCoats[i % dayCoats.length];

            ctx.save();
            ctx.fillStyle = "rgba(15, 23, 42, 0.16)";
            ctx.beginPath();
            ctx.ellipse(wx - 4 * s, wy + 2, 11 * s, 2.6 * s, 0, 0, Math.PI * 2);
            ctx.fill();

            if (w.isCyclist) {
              ctx.translate(wx, wy);
              ctx.scale(w.dir * s, s);
              ctx.strokeStyle = "#334155";
              ctx.lineWidth = 1.6;
              ctx.beginPath();
              ctx.arc(-11, -7, 6.5, 0, Math.PI * 2);
              ctx.arc(11, -7, 6.5, 0, Math.PI * 2);
              ctx.stroke();
              ctx.strokeStyle = outfitCol;
              ctx.lineWidth = 1.6;
              ctx.beginPath();
              ctx.moveTo(-11, -7); ctx.lineTo(-1, -15); ctx.lineTo(8, -15); ctx.lineTo(11, -7);
              ctx.moveTo(-1, -15); ctx.lineTo(1, -7); ctx.lineTo(8, -15);
              ctx.stroke();
              ctx.fillStyle = outfitCol;
              ctx.beginPath();
              ctx.moveTo(-5, -16); ctx.quadraticCurveTo(-2, -28, 6, -27); ctx.lineTo(8, -20); ctx.lineTo(0, -14);
              ctx.closePath();
              ctx.fill();
              ctx.fillStyle = "#fde68a";
              ctx.beginPath();
              ctx.arc(5.5, -31, 3.6, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
              continue;
            }

            const walking = w.state === "walk";
            const bob = walking ? Math.abs(Math.sin(w.stride)) * -2.6 * s : 0;
            const legSwing = walking ? Math.sin(w.stride) * 5.4 : 0.8;

            ctx.translate(wx, wy + bob);
            ctx.scale(w.dir * s, s);

            ctx.lineCap = "round";
            ctx.lineWidth = 2.5;
            ctx.strokeStyle = "#334155";
            ctx.beginPath();
            ctx.moveTo(-1, -12); ctx.lineTo(-legSwing * 0.6, -6); ctx.lineTo(-legSwing, 0);
            ctx.stroke();
            ctx.strokeStyle = "#1e293b";
            ctx.beginPath();
            ctx.moveTo(1, -12); ctx.lineTo(legSwing * 0.65, -6); ctx.lineTo(legSwing, 0);
            ctx.stroke();

            ctx.fillStyle = outfitCol;
            ctx.beginPath();
            ctx.moveTo(-4.8, -11); ctx.lineTo(-4.2, -26);
            ctx.quadraticCurveTo(0.5, -29, 4.8, -25); ctx.lineTo(5.4, -11);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = "#f5d0a9";
            ctx.beginPath();
            ctx.arc(1.0, -31.5, 3.6, 0, Math.PI * 2);
            ctx.fill();

            if (w.hasDog) {
              const dogX = 16;
              const dogBob = walking ? Math.abs(Math.sin(w.dogPhase)) * -2.2 : 0;
              ctx.strokeStyle = "rgba(51, 65, 85, 0.5)";
              ctx.lineWidth = 0.9;
              ctx.beginPath();
              ctx.moveTo(4, -18); ctx.quadraticCurveTo(10, -10, dogX - 2, -6 + dogBob);
              ctx.stroke();
              ctx.fillStyle = "#b45309";
              ctx.beginPath();
              ctx.ellipse(dogX, -5.5 + dogBob, 4.8, 2.5, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.beginPath();
              ctx.arc(dogX + 4.2, -7.8 + dogBob, 2.2, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = "#b45309";
              ctx.lineWidth = 1.3;
              ctx.beginPath();
              const wag = reducedMotion ? 0 : Math.sin(now * 0.022) * 3.0;
              ctx.moveTo(dogX - 4, -6 + dogBob); ctx.lineTo(dogX - 7, -9.5 + wag * 0.5 + dogBob);
              const dl = walking ? Math.sin(w.dogPhase) * 2.4 : 0;
              ctx.moveTo(dogX - 2.5, -4 + dogBob); ctx.lineTo(dogX - 2.5 - dl, 0);
              ctx.moveTo(dogX + 2.5, -4 + dogBob); ctx.lineTo(dogX + 2.5 + dl, 0);
              ctx.stroke();
            }
            ctx.restore();
          }

          const dayCarColors = ["#525963", "#717882", "#8a8278", "#464e57", "#646d75"];
          if (!reducedMotion) {
            if (now >= nextCarAt && cars.length < 2) spawnCar(now);
            for (let i = cars.length - 1; i >= 0; i--) {
              const car = cars[i];
              car.x += car.dir * car.speed;
              const cx = car.x + ox * 1.15;
              const cy = car.y + oy;
              ctx.save();
              ctx.fillStyle = dayCarColors[Math.floor(car.len) % dayCarColors.length];
              ctx.beginPath();
              ctx.roundRect ? ctx.roundRect(cx, cy - 10, car.len, 9, 2.5) : ctx.rect(cx, cy - 10, car.len, 9);
              ctx.fill();
              ctx.beginPath();
              ctx.moveTo(cx + car.len * 0.22, cy - 10);
              ctx.lineTo(cx + car.len * 0.34, cy - 17);
              ctx.lineTo(cx + car.len * 0.70, cy - 17);
              ctx.lineTo(cx + car.len * 0.82, cy - 10);
              ctx.closePath();
              ctx.fill();
              ctx.fillStyle = "rgba(224, 242, 254, 0.88)";
              ctx.fillRect(cx + car.len * 0.36, cy - 15.5, car.len * 0.30, 4.5);
              ctx.fillStyle = "#1e293b";
              ctx.beginPath();
              ctx.arc(cx + car.len * 0.24, cy - 1, 3.2, 0, Math.PI * 2);
              ctx.arc(cx + car.len * 0.76, cy - 1, 3.2, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
              if ((car.dir === 1 && car.x > width + 140) || (car.dir === -1 && car.x < -160)) {
                cars.splice(i, 1);
              }
            }
          }
        }

        function drawHappyDayForeground(now, ox, oy) {
          ctx.save();
          const px = ox * 14;
          const py = oy * 6;

          // Wide Natural-Oak Balcony Sill + Steaming Matcha Mug + Stoneware Sage Plant + Interactive Brass Wind Chime + Patrolling Black Cat
          if (width > 380) {
            const ledgeW = Math.min(340, Math.max(210, width * 0.24));
            const ledgeY = height - 24 + py;
            const sillGrad = ctx.createLinearGradient(0, ledgeY, 0, ledgeY + 28);
            sillGrad.addColorStop(0, "#b5a48e");
            sillGrad.addColorStop(1, "#8f7e6a");
            ctx.fillStyle = sillGrad;
            ctx.fillRect(-20 + px, ledgeY, ledgeW + 20, 48);
            ctx.fillStyle = "rgba(255, 250, 240, 0.72)";
            ctx.fillRect(-20 + px, ledgeY, ledgeW + 20, 2.2);

            // Minimalist Stoneware Ceramic Pot & Swaying Sage Olive Branch
            const potX = ledgeW - 28 + px;
            const potY = ledgeY;
            const sway = reducedMotion ? 0 : Math.sin(now * 0.0018) * 1.6;
            ctx.strokeStyle = "#5f7363";
            ctx.lineWidth = 1.6;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(potX, potY - 13);
            ctx.quadraticCurveTo(potX - 3 + sway * 0.5, potY - 23, potX + 3 + sway, potY - 33);
            ctx.stroke();

            const leaves = [
              { x: -4.5, y: -21, ang: -0.55, col: "#748b78" },
              { x: 3.5, y: -24, ang: 0.48, col: "#667c6a" },
              { x: -2.2, y: -28, ang: -0.42, col: "#859c89" },
              { x: 4.5, y: -31, ang: 0.35, col: "#748b78" },
              { x: 2.5, y: -34.5, ang: -0.18, col: "#8fa693" }
            ];
            leaves.forEach(lf => {
              ctx.fillStyle = lf.col;
              ctx.beginPath();
              ctx.ellipse(potX + lf.x + sway * 0.7, potY + lf.y, 4.2, 1.9, lf.ang, 0, Math.PI * 2);
              ctx.fill();
            });

            ctx.fillStyle = "#dfd8cd";
            ctx.beginPath();
            ctx.moveTo(potX - 7.5, potY - 13);
            ctx.lineTo(potX + 7.5, potY - 13);
            ctx.lineTo(potX + 5.8, potY);
            ctx.lineTo(potX - 5.8, potY);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = "#eee9e0";
            ctx.fillRect(potX - 8.5, potY - 15, 17, 2.4);

            // Interactive Steaming Matcha Mug
            drawSteamingTeaMug(now, potX - 30, ledgeY, true);

            // Interactive Hanging 3-Tube Brass Wind Chime suspended from upper-left architectural eave!
            const chX = 52 + px;
            const chY = 74 + py * 0.5;
            propHitbox = { x: chX, y: chY + 24, r: 32 };
            if (!reducedMotion) chimeSwing *= 0.965;
            const cTilt = (reducedMotion ? 0 : Math.sin(now * 0.0024) * 0.04) + Math.sin(now * 0.015) * chimeSwing;
            ctx.save();
            ctx.translate(chX, chY);
            ctx.rotate(cTilt);
            // Cedar bracket + cord
            ctx.strokeStyle = "rgba(82, 92, 104, 0.55)";
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.moveTo(0, -14); ctx.lineTo(0, 4);
            ctx.stroke();
            ctx.fillStyle = "#8c7b67";
            ctx.fillRect(-10, 4, 20, 2.8);
            // 3 brushed-brass chime tubes
            [[-6, 18], [0, 24], [6, 15]].forEach(([tx, len], idx) => {
              const tSway = Math.sin(now * 0.014 + idx * 1.4) * chimeSwing * 4;
              ctx.strokeStyle = "#b89b6a";
              ctx.lineWidth = 2.4;
              ctx.lineCap = "round";
              ctx.beginPath();
              ctx.moveTo(tx, 7);
              ctx.lineTo(tx + tSway, 7 + len);
              ctx.stroke();
            });
            // Tiny hanging paper wind-catcher tag
            ctx.fillStyle = "#f5efe4";
            ctx.strokeStyle = "rgba(120, 108, 92, 0.45)";
            ctx.lineWidth = 0.7;
            ctx.fillRect(-3.5 + chimeSwing * 6, 33, 7, 11);
            ctx.strokeRect(-3.5 + chimeSwing * 6, 33, 7, 11);
            ctx.restore();

            drawUpgradedBlackCat(now, 44 + px, Math.max(88, potX - 66), ledgeY, true);
          } else {
            catHitbox.x = -999;
            mugHitbox.x = -999;
            propHitbox.x = -999;
          }

          // Clean minimalist architectural wire (no carnival flags!)
          if (wireGeo) {
            const sag = owl ? owl.wireSag : 0;
            const x0 = wireGeo.x0 + px;
            const y0 = wireGeo.y0 + py;
            const x1 = wireGeo.x1 + px;
            const y1 = wireGeo.y1 + py;
            const cpx = wireGeo.cpx + px;
            const cpy = wireGeo.cpy + py + sag * 2.0 + (reducedMotion ? 0 : Math.sin(now * 0.0012) * 1.6);

            ctx.strokeStyle = "rgba(63, 70, 80, 0.58)";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(x0, y0);
            ctx.quadraticCurveTo(cpx, cpy, x1, y1);
            ctx.stroke();
          }
          ctx.restore();
        }

        function drawCompanionHoverPill(x, y, text, isDay) {
          ctx.save();
          ctx.font = "500 10.5px 'Inter', sans-serif";
          const padX = 9;
          const tw = ctx.measureText(text).width;
          const bw = tw + padX * 2;
          const bh = 22;
          const bx = Math.max(12, Math.min(width - bw - 12, x - bw * 0.5));
          const by = Math.max(66, Math.min(height - bh - 12, y));
          ctx.fillStyle = isDay ? "rgba(24, 24, 27, 0.78)" : "rgba(18, 20, 26, 0.84)";
          ctx.strokeStyle = isDay ? "rgba(255, 255, 255, 0.16)" : "rgba(255, 255, 255, 0.14)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.roundRect(bx, by, bw, bh, 999);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#f4f4f5";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(text, bx + bw * 0.5, by + bh * 0.5 + 0.5);
          ctx.restore();
        }

        function drawHappyDayFrame(now) {
          ctx.drawImage(daySkyLayer, 0, 0, width, height);

          // Soft editorial diffused morning sun disc (clean, no cartoon face)
          const sunX = width * 0.78 + smoothX * 3;
          const sunY = height * 0.16 + smoothY * 2;
          ctx.fillStyle = "rgba(255, 252, 242, 0.82)";
          ctx.beginPath();
          ctx.arc(sunX, sunY, 17, 0, Math.PI * 2);
          ctx.fill();

          // Soft painterly morning cirrus/cumulus clouds
          for (let i = 0; i < clouds.length; i++) {
            const cl = clouds[i];
            if (!reducedMotion) {
              cl.x += cl.speed * 0.85;
              if (cl.x - cl.rx > width + 60) cl.x = -cl.rx - 40;
            }
            const cx = cl.x + smoothX * 4;
            const cy = cl.y + smoothY * 2;
            const r = Math.min(46, cl.ry * 0.82);
            ctx.save();
            ctx.translate(cx, cy);
            ctx.scale(1, 0.34);
            const cg = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r * 2.4);
            cg.addColorStop(0.0, "rgba(255, 253, 248, 0.44)");
            cg.addColorStop(0.6, "rgba(255, 252, 246, 0.16)");
            cg.addColorStop(1.0, "rgba(255, 252, 246, 0)");
            ctx.fillStyle = cg;
            ctx.beginPath();
            ctx.arc(0, 0, r * 2.4, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          const farOx = smoothX * 5;
          const farOy = smoothY * 2.5;
          ctx.drawImage(dayFarCityLayer, -30 + farOx, -15 + farOy, width + 60, height + 30);
          drawHarborAndSkyEvents(now, farOx, farOy, true);

          // Distant graceful gliding birds
          for (let i = 0; i < dayBirds.length; i++) {
            const b = dayBirds[i];
            if (!reducedMotion) {
              b.x += b.dir * b.speed * 0.78;
              b.y += Math.sin(now * 0.0018 + b.phase) * 0.14;
              if (b.dir === 1 && b.x > width + 30) b.x = -30;
              if (b.dir === -1 && b.x < -30) b.x = width + 30;
            }
            const wing = reducedMotion ? 1.2 : Math.sin(now * 0.0085 + b.phase) * b.size * 0.65;
            ctx.strokeStyle = "rgba(82, 92, 106, 0.42)";
            ctx.lineWidth = 1.3;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(b.x - b.size, b.y - wing);
            ctx.quadraticCurveTo(b.x - b.size * 0.4, b.y - b.size * 0.42, b.x, b.y);
            ctx.quadraticCurveTo(b.x + b.size * 0.4, b.y - b.size * 0.42, b.x + b.size, b.y - wing);
            ctx.stroke();
          }

          // Sleek minimalist daytime commuter train on the limestone viaduct
          const midOx = smoothX * 10;
          const midOy = smoothY * 4;
          if (!reducedMotion) {
            if (!train && now >= nextTrainAt) spawnTrain(now);
            if (train) {
              train.x += train.dir * train.speed;
              const ty = train.y + midOy;
              for (let c = 0; c < train.cars; c++) {
                const cx = train.x + c * (train.carLen + 5) + midOx;
                ctx.fillStyle = "#f4f2ed";
                ctx.fillRect(cx, ty, train.carLen, 13);
                ctx.fillStyle = "#525c68";
                ctx.fillRect(cx, ty + 9.5, train.carLen, 3.5);
                ctx.fillStyle = "#a3b1be";
                for (let w = 0; w < 4; w++) ctx.fillRect(cx + 5 + w * 13, ty + 3, 9, 4.5);
              }
              if ((train.dir === 1 && train.x > width + 80) || (train.dir === -1 && train.x < -train.totalLen - 80)) {
                train = null;
              }
            }
          }

          ctx.drawImage(dayMidCityLayer, -40 + midOx, -15 + midOy, width + 80, height + 30);
          drawLivingLandmarks(now, midOx, midOy, true);
          drawHappyDayWalkersAndCars(now, midOx, midOy);
          drawHappyDayForeground(now, smoothX, smoothY);

          const owlIsFg = owl && owl.perch && owl.perch.type === "wire";
          updateAndDrawOwl(now, owlIsFg ? smoothX * 14 : midOx, owlIsFg ? smoothY * 6 : midOy);

          // Delicate warm sunlit dust motes with golden bokeh halo & lazy spring petals
          for (let i = 0; i < dandelions.length; i++) {
            const dl = dandelions[i];
            if (!reducedMotion) {
              dl.x += dl.vx * 0.65 + Math.sin(now * 0.0012 + dl.phase) * 0.16;
              dl.y += dl.vy * 0.65 + Math.cos(now * 0.0014 + dl.phase) * 0.13;
              if (dl.x > width + 15) dl.x = -15;
              if (dl.y < 30 || dl.y > height - 80) dl.vy *= -1;
            }
            const pulse = 0.5 + 0.5 * Math.sin(now * 0.0022 + dl.phase);
            const glowA = 0.28 + 0.42 * pulse;
            const halo = ctx.createRadialGradient(dl.x, dl.y, 0.2, dl.x, dl.y, 5.2);
            halo.addColorStop(0, `rgba(255, 250, 224, ${glowA.toFixed(3)})`);
            halo.addColorStop(0.5, `rgba(254, 224, 158, ${(glowA * 0.32).toFixed(3)})`);
            halo.addColorStop(1, "rgba(254, 224, 158, 0)");
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(dl.x, dl.y, 5.2, 0, Math.PI * 2);
            ctx.fill();
          }

          for (let i = 0; i < Math.min(blossoms.length, 14); i++) {
            const bl = blossoms[i];
            if (!reducedMotion) {
              bl.x += (bl.vx || 0.35) + Math.sin(now * 0.0011 + (bl.phase || i)) * 0.18;
              bl.y += (bl.vy || 0.22);
              bl.rot = (bl.rot || 0) + 0.014;
              if (bl.x > width + 20) bl.x = -20;
              if (bl.y > sidewalkY + 18) { bl.y = -12; bl.x = Math.random() * width; }
            }
            ctx.save();
            ctx.translate(bl.x, bl.y);
            ctx.rotate(bl.rot || 0);
            ctx.fillStyle = "rgba(255, 232, 224, 0.55)";
            ctx.beginPath();
            ctx.ellipse(0, 0, 3.2, 1.7, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          // Hover discovery hints for companions & interactive props (Nordic Morning)
          if (catState.hover && catHitbox.x > 0) {
            drawCompanionHoverPill(catHitbox.x + 28, catHitbox.y - 54, "Click: pet \u00B7 Double-click: hop", true);
          } else if (owlHover && owl && owl.mode === "perched") {
            drawCompanionHoverPill(owlHitbox.x - 16, owlHitbox.y + 28, "Click: hoot \u00B7 Double-click: fly", true);
          } else if (mugHover && mugHitbox.x > 0) {
            drawCompanionHoverPill(mugHitbox.x + 12, mugHitbox.y - 38, "Click: stir warm matcha", true);
          } else if (propHover && propHitbox.x > 0) {
            drawCompanionHoverPill(propHitbox.x + 28, propHitbox.y + 28, "Click: ring wind chime", true);
          }
        }

        function drawFrame(now) {
          requestAnimationFrame(drawFrame);
          if (document.hidden || state.mode === "exam") return;

          smoothX += (pointerX - smoothX) * 0.03;
          smoothY += (pointerY - smoothY) * 0.03;

          ctx.clearRect(0, 0, width, height);

          if (!state.darkMode) {
            drawHappyDayFrame(now);
            return;
          }

          // 1. Overcast Midnight Sky, Veiled Moon & Faint Twinkling Stars
          ctx.drawImage(skyLayer, 0, 0, width, height);

          for (let i = 0; i < nightStars.length; i++) {
            const st = nightStars[i];
            const tw = reducedMotion ? 0.45 : (0.18 + 0.55 * Math.pow(0.5 + 0.5 * Math.sin(now * st.speed + st.phase), 2));
            ctx.fillStyle = `rgba(226, 236, 250, ${(tw * 0.45).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(st.x + smoothX * 2, st.y + smoothY * 1, st.r, 0, Math.PI * 2);
            ctx.fill();
          }

          // Subtle rare sheet lightning with faint branching high-cloud vein
          if (!reducedMotion) {
            if (now >= nextFlashAt) {
              flashAlpha = 0.095;
              const bx = width * (0.15 + Math.random() * 0.70);
              lightningBolt = [
                [bx, 0],
                [bx + (Math.random() - 0.5) * 32, height * 0.12],
                [bx + (Math.random() - 0.5) * 44, height * 0.24],
                [bx + (Math.random() - 0.5) * 52, height * 0.36]
              ];
              nextFlashAt = now + 30000 + Math.random() * 26000;
            }
            if (flashAlpha > 0.002) {
              ctx.fillStyle = `rgba(206, 222, 246, ${flashAlpha.toFixed(3)})`;
              ctx.fillRect(0, 0, width, height * 0.52);
              if (lightningBolt && flashAlpha > 0.025) {
                ctx.strokeStyle = `rgba(226, 238, 255, ${(flashAlpha * 3.4).toFixed(3)})`;
                ctx.lineWidth = 1.4;
                ctx.beginPath();
                ctx.moveTo(lightningBolt[0][0], lightningBolt[0][1]);
                for (let b = 1; b < lightningBolt.length; b++) ctx.lineTo(lightningBolt[b][0], lightningBolt[b][1]);
                ctx.stroke();
              }
              flashAlpha *= 0.87;
            }
          }

          // 2. Drifting Volumetric Storm Clouds
          for (let i = 0; i < clouds.length; i++) {
            const cl = clouds[i];
            if (!reducedMotion) {
              cl.x += cl.speed;
              if (cl.x - cl.rx > width + 60) cl.x = -cl.rx - 40;
            }
            ctx.save();
            ctx.translate(cl.x + smoothX * 4, cl.y + smoothY * 2);
            ctx.scale(1, cl.ry / cl.rx);
            const cg = ctx.createRadialGradient(0, 0, cl.rx * 0.08, 0, 0, cl.rx);
            cg.addColorStop(0.0, `rgba(136, 148, 168, ${cl.alpha.toFixed(3)})`);
            cg.addColorStop(0.6, `rgba(80, 90, 108, ${(cl.alpha * 0.44).toFixed(3)})`);
            cg.addColorStop(1.0, "rgba(80, 90, 108, 0)");
            ctx.fillStyle = cg;
            ctx.beginPath();
            ctx.arc(0, 0, cl.rx, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          // 3. Distant City Skyline + Pulsing Aviation Beacons + Harbor Ferry & Shooting Stars
          const farOx = smoothX * 5;
          const farOy = smoothY * 2.5;
          ctx.drawImage(farCityLayer, -30 + farOx, -15 + farOy, width + 60, height + 30);
          drawHarborAndSkyEvents(now, farOx, farOy, false);

          for (let i = 0; i < beacons.length; i++) {
            const bc = beacons[i];
            const pulse = reducedMotion ? 0.55 : Math.max(0.08, Math.pow(0.5 + 0.5 * Math.sin(now * bc.speed + bc.phase), 3));
            const bx = bc.x + farOx;
            const by = bc.y + farOy;
            const bg = ctx.createRadialGradient(bx, by, 0, bx, by, 9);
            bg.addColorStop(0, `rgba(248, 113, 113, ${(pulse * 0.72).toFixed(3)})`);
            bg.addColorStop(1, "rgba(248, 113, 113, 0)");
            ctx.fillStyle = bg;
            ctx.beginPath();
            ctx.arc(bx, by, 9, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = `rgba(254, 202, 202, ${(pulse * 0.92).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(bx, by, 1.5, 0, Math.PI * 2);
            ctx.fill();
          }

          // 4. Far rain plane
          drawRainPlane(0);

          // 5. Midnight Commuter Train with Sweeping Headlamp & Occasional Catenary Sparks!
          const midOx = smoothX * 10;
          const midOy = smoothY * 4;
          if (!reducedMotion) {
            if (!train && now >= nextTrainAt) spawnTrain(now);
            if (train) {
              train.x += train.dir * train.speed;
              const ty = train.y + midOy;

              if (now >= train.nextSparkAt) {
                const sparkCar = Math.floor(Math.random() * train.cars);
                const sx = train.x + sparkCar * (train.carLen + 5) + train.carLen * 0.5;
                trainSparks.push({ x: sx, y: viaductY - 22, life: 0 });
                train.nextSparkAt = now + 1800 + Math.random() * 3200;
              }

              const headX = (train.dir === 1 ? train.x + train.totalLen : train.x) + midOx;
              const cone = ctx.createRadialGradient(headX, ty + 7, 2, headX + train.dir * 54, ty + 7, 90);
              cone.addColorStop(0.0, "rgba(254, 234, 184, 0.28)");
              cone.addColorStop(1.0, "rgba(254, 234, 184, 0)");
              ctx.fillStyle = cone;
              ctx.beginPath();
              ctx.arc(headX + train.dir * 32, ty + 7, 82, 0, Math.PI * 2);
              ctx.fill();

              for (let c = 0; c < train.cars; c++) {
                const cx = train.x + c * (train.carLen + 5) + midOx;
                ctx.fillStyle = "#181d26";
                ctx.fillRect(cx, ty, train.carLen, 13);
                ctx.fillStyle = "#2d3545";
                ctx.fillRect(cx, ty, train.carLen, 2);
                ctx.fillStyle = "rgba(248, 212, 140, 0.76)";
                for (let w = 0; w < 4; w++) ctx.fillRect(cx + 5 + w * 13, ty + 4, 9, 5);
                const glow = ctx.createRadialGradient(cx + train.carLen * 0.5, ty + 14, 2, cx + train.carLen * 0.5, ty + 18, 34);
                glow.addColorStop(0.0, "rgba(248, 212, 140, 0.15)");
                glow.addColorStop(1.0, "rgba(248, 212, 140, 0)");
                ctx.fillStyle = glow;
                ctx.fillRect(cx - 10, ty + 6, train.carLen + 20, 32);
              }

              if ((train.dir === 1 && train.x > width + 80) || (train.dir === -1 && train.x < -train.totalLen - 80)) {
                train = null;
              }
            }
            for (let i = trainSparks.length - 1; i >= 0; i--) {
              const sp = trainSparks[i];
              sp.life += 0.08;
              if (sp.life >= 1) { trainSparks.splice(i, 1); continue; }
              const sx = sp.x + midOx, sy = sp.y + midOy;
              const sa = (1 - sp.life);
              const sg = ctx.createRadialGradient(sx, sy, 0.5, sx, sy, 14 * sa + 3);
              sg.addColorStop(0, `rgba(186, 230, 253, ${(sa * 0.9).toFixed(2)})`);
              sg.addColorStop(1, "rgba(56, 189, 248, 0)");
              ctx.fillStyle = sg;
              ctx.beginPath();
              ctx.arc(sx, sy, 14 * sa + 3, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          // 6. Mid-ground buildings, living landmarks (clocktower/greenhouse/HVAC), wet street & living windows
          ctx.drawImage(midCityLayer, -40 + midOx, -15 + midOy, width + 80, height + 30);
          drawLivingLandmarks(now, midOx, midOy, false);

          for (let i = 0; i < windowsList.length; i++) {
            const wn = windowsList[i];
            if (!reducedMotion && now >= wn.nextToggle) {
              wn.lit = !wn.lit;
              wn.nextToggle = now + 7000 + Math.random() * 28000;
            }
            if (!wn.lit) continue;
            const wx = wn.x + midOx;
            const wy = wn.y + midOy;
            const [r, g, b] = wn.color;
            ctx.fillStyle = `rgba(${r},${g},${b},${wn.alpha.toFixed(2)})`;
            ctx.fillRect(wx, wy, wn.w, wn.h);
            if (wn.hasBlinds) {
              ctx.fillStyle = "rgba(18, 22, 30, 0.36)";
              ctx.fillRect(wx, wy, wn.w, wn.h * 0.38);
            }
            ctx.fillStyle = `rgba(${r},${g},${b},${(wn.alpha * 0.16).toFixed(3)})`;
            ctx.fillRect(wx - 2, wy - 2, wn.w + 4, wn.h + 4);
          }

          if (!reducedMotion) {
            for (let i = 0; i < steamPuffs.length; i++) {
              const st = steamPuffs[i];
              st.life += 0.0045;
              if (st.life >= 1) {
                st.life = 0;
                st.x = st.vx + (Math.random() - 0.5) * 4;
                st.y = st.vy;
              }
              const sx = st.x - st.life * 16 + Math.sin(st.life * 6) * 4 + midOx;
              const sy = st.y - st.life * 54 + midOy;
              const sr = st.r + st.life * 14;
              const sa = Math.sin(st.life * Math.PI) * 0.08;
              const sg = ctx.createRadialGradient(sx, sy, 1, sx, sy, sr);
              sg.addColorStop(0, `rgba(196, 208, 224, ${sa.toFixed(3)})`);
              sg.addColorStop(1, "rgba(196, 208, 224, 0)");
              ctx.fillStyle = sg;
              ctx.beginPath();
              ctx.arc(sx, sy, sr, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          // 7. Storefront glows, neon signs, streetlamps, walkers & passing cars
          drawWalkersAndCars(now, midOx, midOy);

          // Low drifting street-level rainy mist
          for (let i = 0; i < mistBands.length; i++) {
            const mb = mistBands[i];
            if (!reducedMotion) {
              mb.x += mb.speed;
              if (mb.x - mb.rx > width + 60) mb.x = -mb.rx - 40;
            }
            ctx.save();
            ctx.translate(mb.x + midOx, mb.y + midOy);
            ctx.scale(1, mb.ry / mb.rx);
            const mg = ctx.createRadialGradient(0, 0, mb.rx * 0.06, 0, 0, mb.rx);
            mg.addColorStop(0, `rgba(176, 188, 206, ${mb.alpha.toFixed(3)})`);
            mg.addColorStop(1, "rgba(176, 188, 206, 0)");
            ctx.fillStyle = mg;
            ctx.beginPath();
            ctx.arc(0, 0, mb.rx, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          // 8. Mid rain plane
          drawRainPlane(1);

          // 9. Foreground balcony lantern, Upgraded Black Cat & upper-right power wire
          drawForegroundBalconyAndWire(now, smoothX, smoothY);

          // 10. Upgraded Living Barn Owl
          const owlIsFg = owl && owl.perch && owl.perch.type === "wire";
          updateAndDrawOwl(now, owlIsFg ? smoothX * 14 : midOx, owlIsFg ? smoothY * 6 : midOy);

          // 11. Foreground crisp rain streaks + puddle ripples + window glass drops
          drawRainPlane(2);

          if (!reducedMotion) {
            for (let i = 0; i < puddleRipples.length; i++) {
              const rp = puddleRipples[i];
              rp.life += 0.028;
              if (rp.life >= 1) {
                rp.life = 0;
                rp.x = Math.random() * width;
                rp.y = sidewalkY + 4 + Math.random() * Math.max(20, height - sidewalkY - 8);
              }
              const r = 1.2 + rp.life * rp.maxR;
              const a = (1 - rp.life) * 0.32;
              const warmTint = (i % 3 === 0);
              ctx.strokeStyle = warmTint ? `rgba(254, 214, 152, ${(a * 0.85).toFixed(3)})` : `rgba(212, 226, 246, ${a.toFixed(3)})`;
              ctx.lineWidth = 0.9;
              ctx.beginPath();
              ctx.ellipse(rp.x, rp.y, r, r * 0.26, 0, 0, Math.PI * 2);
              ctx.stroke();
              if (rp.life > 0.25) {
                const r2 = Math.max(0.8, (rp.life - 0.22) * rp.maxR * 0.72);
                ctx.strokeStyle = warmTint ? `rgba(254, 214, 152, ${(a * 0.42).toFixed(3)})` : `rgba(212, 226, 246, ${(a * 0.45).toFixed(3)})`;
                ctx.lineWidth = 0.65;
                ctx.beginPath();
                ctx.ellipse(rp.x, rp.y, r2, r2 * 0.25, 0, 0, Math.PI * 2);
                ctx.stroke();
              }
            }
          }

          for (let i = 0; i < glassDrops.length; i++) {
            const gd = glassDrops[i];
            if (!reducedMotion) {
              const glide = Math.sin(now * 0.0005 + gd.phase) > 0.72 ? 2.2 : 0.22;
              gd.y += gd.speed * glide;
              gd.x += Math.sin(now * 0.001 + gd.phase) * 0.025;
              if (gd.y > height + 16) glassDrops[i] = spawnGlassDrop(false);
            }
            const gGrad = ctx.createRadialGradient(gd.x - gd.r * 0.3, gd.y - gd.r * 0.3, 0.2, gd.x, gd.y, gd.r);
            gGrad.addColorStop(0, `rgba(228, 236, 248, ${(gd.alpha * 1.15).toFixed(3)})`);
            gGrad.addColorStop(0.7, `rgba(148, 162, 182, ${(gd.alpha * 0.36).toFixed(3)})`);
            gGrad.addColorStop(1, "rgba(0,0,0,0)");
            ctx.fillStyle = gGrad;
            ctx.beginPath();
            ctx.arc(gd.x, gd.y, gd.r, 0, Math.PI * 2);
            ctx.fill();
          }

          // Hover discovery hints for companions & interactive props in Midnight Sanctuary
          if (catState.hover && catHitbox.x > 0) {
            drawCompanionHoverPill(catHitbox.x + 28, catHitbox.y - 54, "Click: pet \u00B7 Double-click: hop", false);
          } else if (owlHover && owl && owl.mode === "perched") {
            drawCompanionHoverPill(owlHitbox.x - 16, owlHitbox.y + 28, "Click: hoot \u00B7 Double-click: fly", false);
          } else if (mugHover && mugHitbox.x > 0) {
            drawCompanionHoverPill(mugHitbox.x + 12, mugHitbox.y - 38, "Click: stir warm tea", false);
          } else if (propHover && propHitbox.x > 0) {
            drawCompanionHoverPill(propHitbox.x + 12, propHitbox.y - 38, "Click: adjust lantern glow", false);
          }
        }

        function isInteractiveUiTarget(target) {
          if (!target || !target.closest) return false;
          if (document.body.classList.contains("scenic-mode")) {
            return !!target.closest("#scenicExitPill");
          }
          return !!target.closest("button, a, input, select, textarea, label, [role='radio'], .option-card, .gloss-term, .glass-card, header, footer, #cramDrawer.open, #welcomeModal:not(.hidden), #legalModal:not(.hidden), #glossPopover:not(.hidden), #audioMixPopover:not(.hidden), #scenicExitPill");
        }

        window.addEventListener("resize", buildField);
        window.addEventListener("mousemove", (e) => {
          if (state.mode === "exam") return;
          cursorClientX = e.clientX;
          cursorClientY = e.clientY;
          if (!reducedMotion) {
            pointerX = ((e.clientX / Math.max(1, window.innerWidth)) - 0.5) * -1;
            pointerY = ((e.clientY / Math.max(1, window.innerHeight)) - 0.5) * -1;
          }
          if (!isInteractiveUiTarget(e.target)) {
            const overCat = Math.hypot(e.clientX - catHitbox.x, e.clientY - catHitbox.y) <= catHitbox.r;
            const overOwl = Math.hypot(e.clientX - owlHitbox.x, e.clientY - owlHitbox.y) <= owlHitbox.r;
            const overMug = Math.hypot(e.clientX - mugHitbox.x, e.clientY - mugHitbox.y) <= mugHitbox.r;
            const overProp = Math.hypot(e.clientX - propHitbox.x, e.clientY - propHitbox.y) <= propHitbox.r;
            catState.hover = overCat;
            owlHover = overOwl;
            mugHover = overMug;
            propHover = overProp;
            document.body.style.cursor = (overCat || overOwl || overMug || overProp) ? "pointer" : "";
          } else {
            catState.hover = false;
            owlHover = false;
            mugHover = false;
            propHover = false;
            if (document.body.style.cursor === "pointer") document.body.style.cursor = "";
          }
        }, { passive: true });

        window.addEventListener("click", (e) => {
          if (state.mode === "exam") return;
          if (isInteractiveUiTarget(e.target)) return;
          const now = performance.now();

          // 1. Click Black Cat -> Single click pets + purrs; double-click launches playful hop-pounce!
          if (Math.hypot(e.clientX - catHitbox.x, e.clientY - catHitbox.y) <= catHitbox.r) {
            const isDoubleClick = (now - catState.lastClickAt) < 520;
            catState.lastClickAt = now;
            if (isDoubleClick) {
              catState.hopStart = now;
              catState.hopUntil = now + 540;
              catState.mood = "patrol_walk";
            } else {
              if (now >= catState.petUntil) catState.petStart = now;
              catState.petUntil = now + 4000;
              catState.petStrokeAt = now;
            }
            for (let k = 0; k < 5; k++) {
              catState.particles.push({
                x: catHitbox.x + (Math.random() - 0.5) * 28,
                y: catHitbox.y - 12 - Math.random() * 10,
                size: 3.5 + Math.random() * 2.2,
                phase: Math.random() * Math.PI * 2,
                kind: k === 2 ? "note" : "heart",
                life: -k * 0.12
              });
            }
            playSoftCatPurr(true);
            return;
          }

          // 2. Click Barn Owl -> Single click rolls head + hoots; double-click swoops to clocktower/greenhouse/wire!
          if (owl && owl.mode === "perched" && Math.hypot(e.clientX - owlHitbox.x, e.clientY - owlHitbox.y) <= owlHitbox.r) {
            const isDoubleClick = (now - lastOwlClickAt) < 550;
            lastOwlClickAt = now;
            if (isDoubleClick && perches.length > 1) {
              const others = perches.filter(p => p.id !== (owl.perch ? owl.perch.id : ""));
              const nextPerch = others[Math.floor(Math.random() * others.length)];
              triggerOwlFlight(now, nextPerch, false);
              playSoftOwlHoot(true);
            } else {
              triggerOwlHeadCycle(now, "head_cw_ccw");
              owlRings.push({ x: owl.x + owl.facing * 5, y: owl.y - 26, life: 0, delay: 0 });
              owlRings.push({ x: owl.x + owl.facing * 5, y: owl.y - 26, life: 0, delay: 260 });
              playSoftOwlHoot(true);
            }
            return;
          }

          // 3. Click Steaming Tea/Matcha Mug -> Cozy steam swirl + soft porcelain clink!
          if (Math.hypot(e.clientX - mugHitbox.x, e.clientY - mugHitbox.y) <= mugHitbox.r) {
            mugStirUntil = now + 2600;
            for (let k = 0; k < 6; k++) {
              teaSteam.push({ x: mugHitbox.x + (Math.random() - 0.5) * 8, y: mugHitbox.y - 5, phase: Math.random() * 6.28, life: 0, boost: 1.5 });
            }
            playTeaClink(true);
            return;
          }

          // 4. Click Paper Lantern (Night) or Hanging Brass Wind Chime (Day)!
          if (Math.hypot(e.clientX - propHitbox.x, e.clientY - propHitbox.y) <= propHitbox.r) {
            if (state.darkMode) {
              lanternLevel = (lanternLevel + 1) % 3;
              for (let k = 0; k < 10; k++) {
                skyBursts.push({
                  x: propHitbox.x + (Math.random() - 0.5) * 16,
                  y: propHitbox.y + (Math.random() - 0.5) * 10,
                  vx: (Math.random() - 0.5) * 1.1,
                  vy: -0.4 - Math.random() * 0.9,
                  r: 1.4 + Math.random() * 1.4,
                  alpha: 0.85,
                  rgb: "254, 224, 152",
                  petal: false,
                  phase: Math.random() * 6.28,
                  life: 0,
                  decay: 0.012
                });
              }
              playTeaClink(true);
            } else {
              chimeSwing = 0.24;
              playWindChimeChord(true);
            }
            return;
          }

          // 5. Click Viaduct Bridge -> Summon Commuter Train immediately!
          if (Math.abs(e.clientY - viaductY) < 26 && !train) {
            spawnTrain(now);
            return;
          }

          // 6. Click Open Sky -> Shooting Star (Night) or Sunlit Blossom & Golden Pollen Flurry (Day)!
          if (e.clientY < sidewalkY - 40) {
            if (state.darkMode) {
              shootingStars.push({
                x: e.clientX,
                y: e.clientY,
                vx: (e.clientX > width * 0.5 ? -1 : 1) * (6.8 + Math.random() * 3.0),
                vy: 2.2 + Math.random() * 1.6,
                life: 0
              });
            } else {
              for (let k = 0; k < 12; k++) {
                skyBursts.push({
                  x: e.clientX + (Math.random() - 0.5) * 24,
                  y: e.clientY + (Math.random() - 0.5) * 20,
                  vx: 0.35 + Math.random() * 0.9,
                  vy: 0.2 + Math.random() * 0.6,
                  r: 2.0 + Math.random() * 1.6,
                  alpha: 0.72,
                  rgb: k % 2 === 0 ? "255, 248, 232" : "235, 212, 198",
                  petal: k % 3 !== 0,
                  phase: Math.random() * 6.28,
                  life: 0,
                  decay: 0.010
                });
              }
              playWindChimeChord(true);
            }
            return;
          }

          // 7. Click Lower Wet Street -> Expanding luminous rain ripples!
          if (e.clientY >= sidewalkY - 10) {
            puddleRipples.push({ x: e.clientX, y: e.clientY, maxR: 18, life: 0 });
          }
        });

        // Companion Streak Celebration (every 3 consecutive correct Study decodes)
        window.addEventListener("studio:streak", () => {
          if (state.mode === "exam") return;
          const now = performance.now();
          catState.hopStart = now;
          catState.hopUntil = now + 620;
          catState.petStart = now;
          catState.petUntil = now + 3800;
          catState.mood = "patrol_walk";
          for (let k = 0; k < 7; k++) {
            catState.particles.push({
              x: catHitbox.x + (Math.random() - 0.5) * 34,
              y: catHitbox.y - 12 - Math.random() * 14,
              size: 3.6 + Math.random() * 2.4,
              phase: Math.random() * Math.PI * 2,
              kind: k % 2 === 0 ? "heart" : "note",
              life: -k * 0.1
            });
          }
          playSoftCatPurr(true);
          if (owl && owl.mode === "perched") {
            triggerOwlHeadCycle(now, "head_cw_ccw");
            owlRings.push({ x: owl.x + owl.facing * 5, y: owl.y - 26, life: 0, delay: 0 });
            owlRings.push({ x: owl.x + owl.facing * 5, y: owl.y - 26, life: 0, delay: 240 });
            playSoftOwlHoot(true);
            if (perches.length > 1) {
              const wirePerch = perches.find(p => p.id !== (owl.perch ? owl.perch.id : "") && p.id && p.id.includes("wire"));
              const targetPerch = wirePerch || perches.find(p => p.id !== (owl.perch ? owl.perch.id : ""));
              if (targetPerch) {
                setTimeout(() => {
                  if (owl && owl.mode === "perched" && state.mode === "study") {
                    triggerOwlFlight(performance.now(), targetPerch, false);
                  }
                }, 900);
              }
            }
          }
        });

        buildField();
        requestAnimationFrame(drawFrame);
      }
