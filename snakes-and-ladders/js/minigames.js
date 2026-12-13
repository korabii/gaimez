import { sfx } from './audio.js';

function randRange(min, max) {
  return min + Math.random() * (max - min);
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

/**
 * Research-calibrated child vs. adult difficulty & multiplayer handicaps
 * (based on ages 6–9 vs. adult motor/cognitive benchmarks):
 * - Finger Tapping Speed: ~3.0 vs ~5.0 taps/sec  -> 1.65x push weight per tap
 * - Simple Visual RT:     ~360-400ms vs ~220-240ms -> 140ms Quick Draw head-start
 * - Fitts's Law Motor TP: ~3.8 vs ~6.5 bits/sec  -> larger targets & ~28-35% slower speeds
 * - Corsi Memory Span:    3-4 vs 5-7 items       -> 1-2 fewer runes & slower flashes
 * - 5s Time Estimation:   higher child variance  -> 0.70x error factor (30% tolerance boost)
 */
export const CHILD_BALANCE = {
  tugTapMultiplier: 1.65,
  quickDrawHeadStartMs: 140,
  blindClockErrorFactor: 0.7,
  spinningTailShields: 1,
};

export class MiniGameManager {
  constructor() {
    this.overlay = document.getElementById('minigame-overlay');
    this.badge = document.getElementById('mg-type-badge');
    this.titleEl = document.getElementById('mg-title');
    this.metaEl = document.getElementById('mg-meta');

    this.readyStage = document.getElementById('mg-ready-stage');
    this.playStage = document.getElementById('mg-play-stage');
    this.resultStage = document.getElementById('mg-result-stage');

    this.playersBanner = document.getElementById('mg-players-banner');
    this.kidBoostEl = document.getElementById('mg-kid-boost');
    this.instructionsEl = document.getElementById('mg-instructions');
    this.controlsHintEl = document.getElementById('mg-controls-hint');
    this.btnStart = document.getElementById('btn-mg-start');

    this.statLeft = document.getElementById('mg-stat-left');
    this.timerEl = document.getElementById('mg-timer');
    this.statRight = document.getElementById('mg-stat-right');
    this.arena = document.getElementById('mg-arena');
    this.touchBar = document.getElementById('mg-touch-bar');

    this.resultIcon = document.getElementById('mg-result-icon');
    this.resultTitle = document.getElementById('mg-result-title');
    this.resultDesc = document.getElementById('mg-result-desc');
    this.rewardChip = document.getElementById('mg-reward-chip');
    this.btnContinue = document.getElementById('btn-mg-continue');

    this.lastLadderIdx = -1;
    this.lastSnakeIdx = -1;
    this.lastDuelIdx = -1;
    this.lastPartyIdx = -1;
  }

  pickNext(list, lastKey) {
    let idx = Math.floor(Math.random() * list.length);
    if (list.length > 1 && idx === this[lastKey]) {
      idx = (idx + 1) % list.length;
    }
    this[lastKey] = idx;
    return list[idx];
  }

  async runLadderTrial(player, tier = 1) {
    const isChild = Boolean(player.isChild);
    const games = [
      this.defRungRhythm(tier, isChild),
      this.defOrbPop(tier, isChild),
      this.defTempleBalance(tier, isChild),
      this.defTotemEcho(tier, isChild),
    ];
    const game = this.pickNext(games, 'lastLadderIdx');
    return this.executeModal({
      category: 'ladder',
      badgeText: '🪜 LADDER TRIAL',
      difficultyText: isChild
        ? 'Difficulty: Kid-Friendly (Ladder)'
        : tier >= 2
          ? 'Difficulty: Medium (Tall Ladder)'
          : 'Difficulty: Easy',
      players: [player],
      game,
    });
  }

  async runSnakeTrial(player, tier = 1) {
    const isChild = Boolean(player.isChild);
    const games = [
      this.defVenomDodge(tier, isChild),
      this.defJawsEscape(tier, isChild),
      this.defSerpentHypnosis(tier, isChild),
      this.defFangGauntlet(tier, isChild),
    ];
    const game = this.pickNext(games, 'lastSnakeIdx');
    const diffLabels = isChild
      ? {
          1: 'Difficulty: Kid Challenge (Snake)',
          2: 'Difficulty: Tricky Kid Challenge (Giant Cobra)',
          3: 'Difficulty: Big Kid Challenge (Apex Serpent!)',
        }
      : {
          1: 'Difficulty: Hard (Snake Trial)',
          2: 'Difficulty: Very Hard (Giant Cobra)',
          3: 'Difficulty: Extreme (Apex Serpent!)',
        };
    return this.executeModal({
      category: 'snake',
      badgeText: '🐍 SNAKE ESCAPE',
      difficultyText: diffLabels[tier] || diffLabels[2],
      players: [player],
      game,
    });
  }

  async runBossTrial(player) {
    const isChild = Boolean(player.isChild);
    return this.executeModal({
      category: 'boss',
      badgeText: '👑 SUMMIT GUARDIAN BOSS',
      difficultyText: isChild
        ? 'Kid Final Trial — Win to Claim the Crown!'
        : 'Final Trial — Win to Claim the Crown!',
      players: [player],
      game: this.defGuardianBoss(isChild),
    });
  }

  async runDuelTrial(playerA, playerB) {
    sfx.duelHorn();
    const pair = [playerA, playerB];
    const games = [this.defTugOfWar(pair), this.defQuickDraw(true, pair)];
    const game = this.pickNext(games, 'lastDuelIdx');
    return this.executeModal({
      category: 'duel',
      badgeText: '⚔️ 1v1 TEMPLE DUEL',
      difficultyText: 'Winner steals 3 spaces from the loser!',
      players: pair,
      game,
    });
  }

  async runPartyTrial(players) {
    sfx.duelHorn();
    const games = [this.defSpinningTail(players), this.defBlindClock(players), this.defQuickDraw(false, players)];
    const game = this.pickNext(games, 'lastPartyIdx');
    return this.executeModal({
      category: 'party',
      badgeText: '⭐ ALL-PLAY PARTY TRIAL',
      difficultyText: 'Winner advances +4 spaces & earns a Power-Up!',
      players,
      game,
    });
  }

  executeModal({ category, badgeText, difficultyText, players, game }) {
    return new Promise((resolve) => {
      this.overlay.classList.remove('is-hidden');
      this.badge.className = `mg-badge ${category}`;
      this.badge.textContent = badgeText;
      this.titleEl.textContent = game.title;
      this.metaEl.textContent = difficultyText;

      this.readyStage.classList.remove('is-hidden');
      this.playStage.classList.add('is-hidden');
      this.resultStage.classList.add('is-hidden');
      this.arena.innerHTML = '';
      this.touchBar.innerHTML = '';
      this.touchBar.classList.add('is-hidden');

      this.playersBanner.innerHTML = players
        .map(
          (p) => `
          <div class="mg-player-pill" style="border-color: ${p.color}">
            <span>${p.emoji}</span>
            <span>${p.name}${p.isBot ? ' (Bot)' : ''}</span>
            ${p.isChild ? '<span class="chip-age">🧒 Child</span>' : ''}
            ${players.length > 1 ? `<span class="chip-key">${p.key}</span>` : ''}
          </div>`
        )
        .join('');

      if (game.kidBoostNote) {
        this.kidBoostEl.textContent = game.kidBoostNote;
        this.kidBoostEl.classList.remove('is-hidden');
      } else {
        this.kidBoostEl.classList.add('is-hidden');
      }

      this.instructionsEl.textContent = game.instructions;
      this.controlsHintEl.textContent = game.controlsHint;

      const waitForReady = () =>
        new Promise((res) => {
          const onStart = () => {
            cleanup();
            res();
          };
          const onKey = (e) => {
            if (e.code === 'Space' || e.code === 'Enter') {
              e.preventDefault();
              onStart();
            }
          };
          const cleanup = () => {
            this.btnStart.removeEventListener('click', onStart);
            window.removeEventListener('keydown', onKey);
          };
          this.btnStart.addEventListener('click', onStart);
          window.addEventListener('keydown', onKey);
        });

      const waitForContinue = () =>
        new Promise((res) => {
          const openedAt = performance.now();
          const onNext = () => {
            cleanup();
            res();
          };
          const onKey = (e) => {
            if (performance.now() - openedAt < 450) return;
            if (e.code === 'Space' || e.code === 'Enter') {
              e.preventDefault();
              onNext();
            }
          };
          const cleanup = () => {
            this.btnContinue.removeEventListener('click', onNext);
            window.removeEventListener('keydown', onKey);
          };
          this.btnContinue.addEventListener('click', onNext);
          window.addEventListener('keydown', onKey);
        });

      (async () => {
        await waitForReady();
        sfx.beep(true);

        this.readyStage.classList.add('is-hidden');
        this.playStage.classList.remove('is-hidden');

        const outcome = await game.run({
          arena: this.arena,
          touchBar: this.touchBar,
          statLeft: this.statLeft,
          timerEl: this.timerEl,
          statRight: this.statRight,
          players,
        });

        this.playStage.classList.add('is-hidden');
        this.resultStage.classList.remove('is-hidden');
        this.arena.innerHTML = '';
        this.touchBar.innerHTML = '';
        this.touchBar.classList.add('is-hidden');

        if (outcome.won || outcome.winner) {
          sfx.win();
        } else {
          sfx.lose();
        }

        this.resultIcon.textContent = outcome.icon || (outcome.won ? '🏆' : '💥');
        this.resultTitle.textContent = outcome.headline || (outcome.won ? 'Trial Cleared!' : 'Trial Failed!');
        this.resultDesc.textContent = outcome.detail || '';

        if (outcome.bonusText) {
          this.rewardChip.textContent = outcome.bonusText;
          this.rewardChip.classList.remove('is-hidden');
        } else {
          this.rewardChip.classList.add('is-hidden');
        }

        await waitForContinue();
        this.overlay.classList.add('is-hidden');
        resolve(outcome);
      })();
    });
  }

  /* =====================================================================
     LADDER MINI-GAMES (EASIER)
     ===================================================================== */

  defRungRhythm(tier, isChild = false) {
    const targetHits = isChild ? (tier >= 2 ? 3 : 2) : tier >= 2 ? 4 : 3;
    const zoneWidth = (tier >= 2 ? 24 : 29) + (isChild ? 14 : 0);
    const speed = (tier >= 2 ? 96 : 78) * (isChild ? 0.68 : 1); // % per second
    const startLives = isChild ? 4 : 3;
    const startTimeSec = isChild ? 14.0 : 11.5;

    return {
      title: 'Rung Rhythm',
      kidBoostNote: isChild ? '🧒 Kid Mode: Slower bar, wider green zone & extra try!' : null,
      instructions: `Press SPACE or click the arena whenever the golden bar passes through the green zone! Hit ${targetHits} rungs to climb the ladder.`,
      controlsHint: 'Controls: SPACE or Click / Tap',
      run({ arena, statLeft, timerEl, statRight }) {
        return new Promise((resolve) => {
          let hits = 0;
          let lives = startLives;
          let timeLeft = startTimeSec;
          let pos = 5;
          let dir = 1;
          let zoneStart = randRange(12, 88 - zoneWidth);
          let finished = false;
          let raf = 0;
          let lastTime = performance.now();

          arena.innerHTML = `
            <div class="timing-wrap">
              <div class="timing-rungs">
                ${Array.from({ length: targetHits }, () => '<div class="rung-dot"></div>').join('')}
              </div>
              <div class="timing-track">
                <div class="timing-zone"></div>
                <div class="timing-cursor"></div>
              </div>
              <button class="primary-btn" id="mg-tap-btn">🪜 GRAB RUNG!</button>
            </div>
          `;
          const zoneEl = arena.querySelector('.timing-zone');
          const cursorEl = arena.querySelector('.timing-cursor');
          const dots = arena.querySelectorAll('.rung-dot');
          const tapBtn = arena.querySelector('#mg-tap-btn');

          const syncZone = () => {
            zoneEl.style.left = `${zoneStart}%`;
            zoneEl.style.width = `${zoneWidth}%`;
          };
          syncZone();

          const updateHud = () => {
            statLeft.textContent = `Rungs: ${hits} / ${targetHits}`;
            statRight.textContent = `Tries: ${'❤️'.repeat(Math.max(0, lives))}`;
            timerEl.textContent = `${Math.max(0, timeLeft).toFixed(1)}s`;
          };
          updateHud();

          const done = (won) => {
            if (finished) return;
            finished = true;
            cancelAnimationFrame(raf);
            window.removeEventListener('keydown', onKey);
            arena.removeEventListener('pointerdown', onTap);
            resolve({
              won,
              cleanWin: won && lives === startLives,
              icon: won ? '🪜' : '😅',
              headline: won ? 'Ladder Climbed!' : 'Slipped Off!',
              detail: won
                ? `Nailed ${hits} rungs with ${timeLeft.toFixed(1)}s to spare!`
                : 'Missed too many rungs — you stay on your current tile.',
            });
          };

          const attempt = () => {
            if (finished) return;
            if (pos >= zoneStart - 2 && pos <= zoneStart + zoneWidth + 2) {
              sfx.hit();
              dots[hits].classList.add('done');
              hits++;
              if (hits >= targetHits) {
                done(true);
                return;
              }
              zoneStart = randRange(12, 88 - zoneWidth);
              syncZone();
            } else {
              sfx.miss();
              lives--;
              if (lives <= 0) {
                done(false);
                return;
              }
            }
            updateHud();
          };

          const onKey = (e) => {
            if (e.code === 'Space') {
              e.preventDefault();
              attempt();
            }
          };
          const onTap = (e) => {
            e.preventDefault();
            attempt();
          };

          window.addEventListener('keydown', onKey);
          arena.addEventListener('pointerdown', onTap);
          tapBtn.addEventListener('click', (e) => e.stopPropagation());

          const tick = (now) => {
            if (finished) return;
            const dt = Math.min(0.05, (now - lastTime) / 1000);
            lastTime = now;
            timeLeft -= dt;
            if (timeLeft <= 0) {
              done(false);
              return;
            }
            pos += dir * speed * dt;
            if (pos >= 98) {
              pos = 98;
              dir = -1;
            } else if (pos <= 2) {
              pos = 2;
              dir = 1;
            }
            cursorEl.style.left = `${pos}%`;
            timerEl.textContent = `${timeLeft.toFixed(1)}s`;
            raf = requestAnimationFrame(tick);
          };
          raf = requestAnimationFrame(tick);
        });
      },
    };
  }

  defOrbPop(tier, isChild = false) {
    const goal = isChild ? (tier >= 2 ? 6 : 5) : tier >= 2 ? 8 : 6;
    const duration = isChild ? 12.0 : 9.5;
    const orbRadius = Math.round((tier >= 2 ? 27 : 31) * (isChild ? 1.35 : 1));
    const speedScale = isChild ? 0.62 : 1;
    return {
      title: 'Sky Orb Pop',
      kidBoostNote: isChild ? '🧒 Kid Mode: Bigger, slower orbs & extra time!' : null,
      instructions: `Click or tap ${goal} glowing golden orbs before time runs out to power up the ladder!`,
      controlsHint: 'Controls: Click / Tap Orbs',
      run({ arena, statLeft, timerEl, statRight }) {
        return new Promise((resolve) => {
          const canvas = document.createElement('canvas');
          canvas.width = 620;
          canvas.height = 330;
          arena.appendChild(canvas);
          const ctx = canvas.getContext('2d');

          let popped = 0;
          let timeLeft = duration;
          let finished = false;
          let raf = 0;
          let lastTime = performance.now();

          const orbs = [];
          const spawnOrb = () => ({
            x: randRange(65, 555),
            y: randRange(60, 270),
            vx: randRange(-65, 65) * speedScale,
            vy: randRange(-55, 55) * speedScale,
            r: orbRadius,
            pulse: Math.random() * 6,
          });
          for (let i = 0; i < 4; i++) orbs.push(spawnOrb());

          statLeft.textContent = `Orbs: 0 / ${goal}`;
          statRight.textContent = 'Target: Golden Orbs';

          const done = (won) => {
            if (finished) return;
            finished = true;
            cancelAnimationFrame(raf);
            canvas.removeEventListener('pointerdown', onDown);
            resolve({
              won,
              cleanWin: won && timeLeft >= 2.8,
              icon: won ? '✨' : '⏳',
              headline: won ? 'Ladder Powered Up!' : 'Time Expired!',
              detail: won
                ? `Popped all ${goal} sky orbs with ${timeLeft.toFixed(1)}s left!`
                : `Popped ${popped} / ${goal} orbs — try again next ladder.`,
            });
          };

          const onDown = (e) => {
            if (finished) return;
            const rect = canvas.getBoundingClientRect();
            const mx = ((e.clientX - rect.left) / rect.width) * canvas.width;
            const my = ((e.clientY - rect.top) / rect.height) * canvas.height;
            for (let i = orbs.length - 1; i >= 0; i--) {
              const o = orbs[i];
              if (Math.hypot(mx - o.x, my - o.y) <= o.r + 10) {
                sfx.hit();
                orbs.splice(i, 1);
                orbs.push(spawnOrb());
                popped++;
                statLeft.textContent = `Orbs: ${popped} / ${goal}`;
                if (popped >= goal) done(true);
                return;
              }
            }
          };
          canvas.addEventListener('pointerdown', onDown);

          const tick = (now) => {
            if (finished) return;
            const dt = Math.min(0.05, (now - lastTime) / 1000);
            lastTime = now;
            timeLeft -= dt;
            if (timeLeft <= 0) {
              done(false);
              return;
            }
            timerEl.textContent = `${timeLeft.toFixed(1)}s`;

            ctx.clearRect(0, 0, canvas.width, canvas.height);
            for (const o of orbs) {
              o.x += o.vx * dt;
              o.y += o.vy * dt;
              o.pulse += dt * 5;
              if (o.x < o.r + 12 || o.x > canvas.width - o.r - 12) o.vx *= -1;
              if (o.y < o.r + 12 || o.y > canvas.height - o.r - 12) o.vy *= -1;

              const r = o.r + Math.sin(o.pulse) * 2.5;
              const grad = ctx.createRadialGradient(o.x - 6, o.y - 6, 4, o.x, o.y, r);
              grad.addColorStop(0, '#fff7c4');
              grad.addColorStop(0.55, '#f6c453');
              grad.addColorStop(1, 'rgba(246, 196, 83, 0.08)');
              ctx.fillStyle = grad;
              ctx.beginPath();
              ctx.arc(o.x, o.y, r, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = '#ffe999';
              ctx.lineWidth = 2.5;
              ctx.stroke();
            }

            raf = requestAnimationFrame(tick);
          };
          raf = requestAnimationFrame(tick);
        });
      },
    };
  }

  defTempleBalance(tier, isChild = false) {
    const targetSec = isChild ? (tier >= 2 ? 5.2 : 4.4) : tier >= 2 ? 6.8 : 5.8;
    const safeHalf = (tier >= 2 ? 0.36 : 0.43) + (isChild ? 0.16 : 0);
    const windScale = isChild ? 0.62 : 1;
    return {
      title: 'Rope Bridge Balance',
      kidBoostNote: isChild ? '🧒 Kid Mode: Wider safe zone & gentler jungle wind!' : null,
      instructions: `Keep the explorer inside the glowing green safe zone for ${targetSec.toFixed(1)} seconds as the jungle wind blows!`,
      controlsHint: 'Controls: Left / Right (or A / D) or Hold Buttons',
      run({ arena, touchBar, statLeft, timerEl, statRight }) {
        return new Promise((resolve) => {
          const canvas = document.createElement('canvas');
          canvas.width = 620;
          canvas.height = 300;
          arena.appendChild(canvas);
          const ctx = canvas.getContext('2d');

          touchBar.classList.remove('is-hidden');
          touchBar.innerHTML = `
            <button class="mg-key-btn" id="bal-left">⬅️ LEAN LEFT</button>
            <button class="mg-key-btn" id="bal-right">LEAN RIGHT ➡️</button>
          `;

          let pos = 0; // -1 to +1
          let vel = 0;
          let wind = 0.25 * windScale;
          let windTimer = 1.2;
          let stableTime = 0;
          let timeLeft = targetSec + (isChild ? 5.0 : 3.5);
          let finished = false;
          let raf = 0;
          let lastTime = performance.now();
          let leftHeld = false;
          let rightHeld = false;

          const leftBtn = touchBar.querySelector('#bal-left');
          const rightBtn = touchBar.querySelector('#bal-right');
          const onKeyDown = (e) => {
            if (e.code === 'ArrowLeft' || e.code === 'KeyA') leftHeld = true;
            if (e.code === 'ArrowRight' || e.code === 'KeyD') rightHeld = true;
          };
          const onKeyUp = (e) => {
            if (e.code === 'ArrowLeft' || e.code === 'KeyA') leftHeld = false;
            if (e.code === 'ArrowRight' || e.code === 'KeyD') rightHeld = false;
          };

          window.addEventListener('keydown', onKeyDown);
          window.addEventListener('keyup', onKeyUp);
          leftBtn.addEventListener('pointerdown', () => (leftHeld = true));
          leftBtn.addEventListener('pointerup', () => (leftHeld = false));
          leftBtn.addEventListener('pointerleave', () => (leftHeld = false));
          rightBtn.addEventListener('pointerdown', () => (rightHeld = true));
          rightBtn.addEventListener('pointerup', () => (rightHeld = false));
          rightBtn.addEventListener('pointerleave', () => (rightHeld = false));

          const done = (won) => {
            if (finished) return;
            finished = true;
            cancelAnimationFrame(raf);
            window.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('keyup', onKeyUp);
            resolve({
              won,
              cleanWin: won && timeLeft >= 2.2,
              icon: won ? '⚖️' : '💨',
              headline: won ? 'Steady Footing!' : 'Blown Off Balance!',
              detail: won
                ? 'Crossed the rope bridge and climbed the ladder!'
                : 'The jungle gusts tipped you over — stay put this turn.',
            });
          };

          const tick = (now) => {
            if (finished) return;
            const dt = Math.min(0.05, (now - lastTime) / 1000);
            lastTime = now;
            timeLeft -= dt;
            if (timeLeft <= 0) {
              done(false);
              return;
            }

            windTimer -= dt;
            if (windTimer <= 0) {
              wind = randRange(-0.95, 0.95) * (tier >= 2 ? 1.15 : 0.95) * windScale;
              windTimer = randRange(0.9, 1.7);
            }

            const push = (rightHeld ? 1.85 : 0) - (leftHeld ? 1.85 : 0);
            vel += (push + wind + pos * 0.55) * dt;
            vel *= Math.exp(-2.6 * dt);
            pos = clamp(pos + vel * dt, -1, 1);

            const inSafe = Math.abs(pos) <= safeHalf;
            if (inSafe) {
              stableTime += dt;
              if (stableTime >= targetSec) {
                done(true);
                return;
              }
            }

            statLeft.textContent = `Balanced: ${stableTime.toFixed(1)}s / ${targetSec.toFixed(1)}s`;
            statRight.textContent = wind >= 0 ? 'Wind: 💨 ➡️' : 'Wind: ⬅️ 💨';
            timerEl.textContent = `${timeLeft.toFixed(1)}s`;

            // Draw beam
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            const cx = canvas.width / 2;
            const cy = 175;
            const angle = pos * 0.34;

            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(angle);

            // Beam plank
            ctx.fillStyle = '#8b5a2b';
            ctx.fillRect(-230, -10, 460, 20);
            // Safe zone overlay
            ctx.fillStyle = inSafe ? 'rgba(47, 214, 140, 0.65)' : 'rgba(255, 94, 108, 0.45)';
            ctx.fillRect(-safeHalf * 210, -10, safeHalf * 420, 20);

            // Explorer marker
            const px = pos * 210;
            ctx.fillStyle = '#ffe184';
            ctx.beginPath();
            ctx.arc(px, -28, 18, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#111';
            ctx.lineWidth = 3;
            ctx.stroke();
            ctx.restore();

            // Pivot triangle
            ctx.fillStyle = '#53685e';
            ctx.beginPath();
            ctx.moveTo(cx, cy + 12);
            ctx.lineTo(cx - 26, cy + 56);
            ctx.lineTo(cx + 26, cy + 56);
            ctx.closePath();
            ctx.fill();

            raf = requestAnimationFrame(tick);
          };
          raf = requestAnimationFrame(tick);
        });
      },
    };
  }

  defTotemEcho(tier, isChild = false) {
    const seqLen = isChild ? (tier >= 2 ? 3 : 2) : tier >= 2 ? 4 : 3;
    return {
      title: 'Totem Echo',
      kidBoostNote: isChild ? '🧒 Kid Mode: Shorter pattern & slower glowing flashes!' : null,
      instructions: `Watch the glowing temple runes light up, then repeat the ${seqLen}-step pattern to unlock the ladder!`,
      controlsHint: 'Controls: Click / Tap the Runes in Order',
      run({ arena, statLeft, timerEl, statRight }) {
        return runMemoryGame({
          arena,
          statLeft,
          timerEl,
          statRight,
          padCount: 4,
          seqLen,
          flashMs: isChild ? 580 : 420,
          gapMs: isChild ? 230 : 180,
          timeLimit: isChild ? 15 : 12,
          isHard: false,
        });
      },
    };
  }

  /* =====================================================================
     SNAKE MINI-GAMES (HARDER!)
     ===================================================================== */

  defVenomDodge(tier, isChild = false) {
    const surviveTime = (tier === 3 ? 12.5 : tier === 2 ? 11.0 : 9.8) - (isChild ? 2.0 : 0);
    const maxLives = (tier === 3 ? 1 : 2) + (isChild ? 1 : 0);
    const speedScale = isChild ? 0.7 : 1;
    const spawnSlowdown = isChild ? 1.38 : 1;
    return {
      title: 'Venom Dodge',
      kidBoostNote: isChild ? '🧒 Kid Mode: Slower venom, shorter timer & +1 Heart!' : null,
      instructions: `Move your explorer to dodge fast spitting venom orbs and lunging fangs for ${surviveTime.toFixed(1)} seconds!`,
      controlsHint: 'Controls: Move Mouse / Touch inside arena (or Arrow / WASD keys)',
      run({ arena, statLeft, timerEl, statRight, players }) {
        return new Promise((resolve) => {
          const canvas = document.createElement('canvas');
          canvas.width = 620;
          canvas.height = 330;
          arena.appendChild(canvas);
          const ctx = canvas.getContext('2d');

          const pColor = players[0].color;
          const player = { x: 310, y: 165, r: 14 };
          let targetX = null;
          let targetY = null;
          const keys = new Set();
          const hazards = [];
          let spawnTimer = 0.25;
          let lives = maxLives;
          let invuln = 0;
          let timeLeft = surviveTime;
          let finished = false;
          let raf = 0;
          let lastTime = performance.now();

          const spawnHazard = () => {
            const side = Math.floor(Math.random() * 4);
            let x, y;
            if (side === 0) { x = randRange(20, 600); y = -15; }
            else if (side === 1) { x = 635; y = randRange(20, 310); }
            else if (side === 2) { x = randRange(20, 600); y = 345; }
            else { x = -15; y = randRange(20, 310); }

            // Aim near player with slight spread
            const angle = Math.atan2(player.y - y, player.x - x) + randRange(-0.28, 0.28);
            const speed = (randRange(165, 245) + tier * 28) * speedScale;
            hazards.push({
              x,
              y,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              r: randRange(10, 14),
            });
          };

          const updateHud = () => {
            statLeft.textContent = 'Dodge the Venom!';
            statRight.textContent = `HP: ${'❤️'.repeat(Math.max(0, lives))}`;
            timerEl.textContent = `${Math.max(0, timeLeft).toFixed(1)}s`;
          };
          updateHud();

          const onPointerMove = (e) => {
            const rect = canvas.getBoundingClientRect();
            targetX = ((e.clientX - rect.left) / rect.width) * canvas.width;
            targetY = ((e.clientY - rect.top) / rect.height) * canvas.height;
          };
          const onKeyDown = (e) => keys.add(e.code);
          const onKeyUp = (e) => keys.delete(e.code);

          canvas.addEventListener('pointermove', onPointerMove);
          canvas.addEventListener('pointerdown', onPointerMove);
          window.addEventListener('keydown', onKeyDown);
          window.addEventListener('keyup', onKeyUp);

          const done = (won) => {
            if (finished) return;
            finished = true;
            cancelAnimationFrame(raf);
            canvas.removeEventListener('pointermove', onPointerMove);
            canvas.removeEventListener('pointerdown', onPointerMove);
            window.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('keyup', onKeyUp);
            resolve({
              won,
              cleanWin: won && lives === maxLives,
              icon: won ? '🛡️' : '🐍',
              headline: won ? 'Escaped the Cobra!' : 'Bitten by the Snake!',
              detail: won
                ? 'You dodged the venomous ambush and held your ground!'
                : 'The venom caught you — prepare to slide down!',
            });
          };

          const tick = (now) => {
            if (finished) return;
            const dt = Math.min(0.05, (now - lastTime) / 1000);
            lastTime = now;
            timeLeft -= dt;
            if (timeLeft <= 0) {
              done(true);
              return;
            }
            if (invuln > 0) invuln -= dt;

            // Movement via keys or smooth pointer follow
            let kx = 0, ky = 0;
            if (keys.has('ArrowLeft') || keys.has('KeyA')) kx -= 1;
            if (keys.has('ArrowRight') || keys.has('KeyD')) kx += 1;
            if (keys.has('ArrowUp') || keys.has('KeyW')) ky -= 1;
            if (keys.has('ArrowDown') || keys.has('KeyS')) ky += 1;

            if (kx !== 0 || ky !== 0) {
              targetX = null;
              const len = Math.hypot(kx, ky);
              player.x += (kx / len) * 280 * dt;
              player.y += (ky / len) * 280 * dt;
            } else if (targetX !== null) {
              player.x += (targetX - player.x) * Math.min(1, dt * 13);
              player.y += (targetY - player.y) * Math.min(1, dt * 13);
            }
            player.x = clamp(player.x, 18, canvas.width - 18);
            player.y = clamp(player.y, 18, canvas.height - 18);

            // Spawn venom
            spawnTimer -= dt;
            if (spawnTimer <= 0) {
              spawnHazard();
              if (tier >= 2 && !isChild && Math.random() < 0.35) spawnHazard();
              spawnTimer = Math.max(0.2, 0.44 - tier * 0.075) * spawnSlowdown;
            }

            // Update & draw
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Subtle danger grid
            ctx.strokeStyle = 'rgba(255, 94, 108, 0.08)';
            ctx.lineWidth = 1;
            for (let gx = 40; gx < canvas.width; gx += 40) {
              ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, canvas.height); ctx.stroke();
            }

            for (let i = hazards.length - 1; i >= 0; i--) {
              const h = hazards[i];
              h.x += h.vx * dt;
              h.y += h.vy * dt;
              if (h.x < -30 || h.x > canvas.width + 30 || h.y < -30 || h.y > canvas.height + 30) {
                hazards.splice(i, 1);
                continue;
              }
              ctx.fillStyle = '#9dff3b';
              ctx.beginPath();
              ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = '#ff2e63';
              ctx.lineWidth = 2.5;
              ctx.stroke();

              if (invuln <= 0 && Math.hypot(h.x - player.x, h.y - player.y) < h.r + player.r - 2) {
                sfx.miss();
                lives--;
                invuln = 0.85;
                hazards.splice(i, 1);
                updateHud();
                if (lives <= 0) {
                  done(false);
                  return;
                }
              }
            }

            // Draw player
            ctx.save();
            if (invuln > 0 && Math.floor(now / 70) % 2 === 0) ctx.globalAlpha = 0.4;
            ctx.fillStyle = pColor;
            ctx.beginPath();
            ctx.arc(player.x, player.y, player.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 3;
            ctx.stroke();
            ctx.restore();

            timerEl.textContent = `${timeLeft.toFixed(1)}s`;
            raf = requestAnimationFrame(tick);
          };
          raf = requestAnimationFrame(tick);
        });
      },
    };
  }

  defJawsEscape(tier, isChild = false) {
    const mashPerHit = (tier === 3 ? 6.5 : tier === 2 ? 7.5 : 8.5) * (isChild ? 1.55 : 1);
    const decayPerSec = (tier === 3 ? 28 : tier === 2 ? 23 : 18) * (isChild ? 0.55 : 1);
    const zoneWidth = (tier === 3 ? 12 : tier === 2 ? 15 : 17) + (isChild ? 11 : 0);
    const leapSpeed = (tier === 3 ? 165 : tier === 2 ? 145 : 128) * (isChild ? 0.68 : 1);

    return {
      title: 'Jaws Escape',
      kidBoostNote: isChild ? '🧒 Kid Mode: Stronger taps, slower bar & wider leap window!' : null,
      instructions:
        'Phase 1: Mash SPACE or Click fast to pry open the cobra jaws! Phase 2: Hit SPACE right inside the golden sweet spot to leap out!',
      controlsHint: 'Controls: Mash SPACE / Click, then Precision Hit',
      run({ arena, statLeft, timerEl, statRight }) {
        return new Promise((resolve) => {
          let phase = 1;
          let meter = 15;
          let timeLeft = isChild ? 11.0 : 9.0;
          let pos = 5;
          let dir = 1;
          let zoneStart = randRange(25, 75 - zoneWidth);
          let finished = false;
          let raf = 0;
          let lastTime = performance.now();

          const renderPhase1 = () => {
            arena.innerHTML = `
              <div class="jaws-meter-wrap">
                <div class="jaws-visual" id="jaws-icon">🐍</div>
                <div style="font-weight:700;color:#ff99a3">MASH TO PRY OPEN THE JAWS!</div>
                <div class="jaws-bar"><div class="jaws-fill" id="jaws-fill"></div></div>
                <button class="danger-btn" id="jaws-mash-btn">💥 PRY OPEN! (SPACE)</button>
              </div>
            `;
          };

          const renderPhase2 = () => {
            arena.innerHTML = `
              <div class="timing-wrap">
                <div style="font-weight:700;color:#ffe184;font-size:1.1rem">JAWS OPEN! HIT THE SWEET SPOT TO LEAP FREE!</div>
                <div class="timing-track">
                  <div class="timing-zone" style="left:${zoneStart}%;width:${zoneWidth}%"></div>
                  <div class="timing-cursor" id="leap-cursor"></div>
                </div>
                <button class="primary-btn" id="jaws-leap-btn">⚡ LEAP OUT! (SPACE)</button>
              </div>
            `;
          };

          renderPhase1();

          const done = (won, reason) => {
            if (finished) return;
            finished = true;
            cancelAnimationFrame(raf);
            window.removeEventListener('keydown', onKey);
            arena.removeEventListener('pointerdown', onAction);
            resolve({
              won,
              cleanWin: won,
              icon: won ? '⚡' : '🐍',
              headline: won ? 'Miraculous Escape!' : 'Snapped Shut!',
              detail: reason,
            });
          };

          const triggerAction = () => {
            if (finished) return;
            if (phase === 1) {
              meter = Math.min(100, meter + mashPerHit);
              sfx.beep(false);
              const icon = arena.querySelector('#jaws-icon');
              if (icon) icon.style.transform = `scale(${1 + meter / 220})`;
              if (meter >= 100) {
                sfx.hit();
                phase = 2;
                timeLeft = Math.max(timeLeft, 3.6);
                renderPhase2();
              }
            } else {
              if (pos >= zoneStart - 1.5 && pos <= zoneStart + zoneWidth + 1.5) {
                sfx.hit();
                done(true, 'You pried the jaws open and leaped clean over the serpent!');
              } else {
                sfx.miss();
                done(false, 'Missed the leap window — down the snake you go!');
              }
            }
          };

          const onKey = (e) => {
            if (e.code === 'Space' && !e.repeat) {
              e.preventDefault();
              triggerAction();
            }
          };
          const onAction = (e) => {
            e.preventDefault();
            triggerAction();
          };

          window.addEventListener('keydown', onKey);
          arena.addEventListener('pointerdown', onAction);

          const tick = (now) => {
            if (finished) return;
            const dt = Math.min(0.05, (now - lastTime) / 1000);
            lastTime = now;
            timeLeft -= dt;
            if (timeLeft <= 0) {
              done(false, 'Ran out of time in the snake’s coils!');
              return;
            }

            if (phase === 1) {
              meter = Math.max(0, meter - decayPerSec * dt);
              const fill = arena.querySelector('#jaws-fill');
              if (fill) fill.style.width = `${meter}%`;
              statLeft.textContent = `Phase 1: Pry ${Math.round(meter)}%`;
              statRight.textContent = 'Mash Fast!';
            } else {
              pos += dir * leapSpeed * dt;
              if (pos >= 98) { pos = 98; dir = -1; }
              else if (pos <= 2) { pos = 2; dir = 1; }
              const cur = arena.querySelector('#leap-cursor');
              if (cur) cur.style.left = `${pos}%`;
              statLeft.textContent = 'Phase 2: Precision Leap!';
              statRight.textContent = '1 Shot Only!';
            }
            timerEl.textContent = `${timeLeft.toFixed(1)}s`;
            raf = requestAnimationFrame(tick);
          };
          raf = requestAnimationFrame(tick);
        });
      },
    };
  }

  defSerpentHypnosis(tier, isChild = false) {
    const seqLen = isChild ? (tier >= 2 ? 4 : 3) : tier === 3 ? 6 : tier === 2 ? 5 : 4;
    return {
      title: 'Serpent Hypnosis',
      kidBoostNote: isChild ? '🧒 Kid Mode: Calibrated to kid memory span & slower flashes!' : null,
      instructions: `Break the cobra's trance! Repeat the ${seqLen}-step pattern across 6 glowing runes with ZERO mistakes.`,
      controlsHint: 'Controls: Click / Tap the Runes in Order',
      run({ arena, statLeft, timerEl, statRight }) {
        return runMemoryGame({
          arena,
          statLeft,
          timerEl,
          statRight,
          padCount: 6,
          seqLen,
          flashMs: Math.round(Math.max(220, 310 - tier * 30) * (isChild ? 1.4 : 1)),
          gapMs: isChild ? 160 : 110,
          timeLimit: isChild ? 13.5 : 10.5,
          isHard: true,
        });
      },
    };
  }

  defFangGauntlet(tier, isChild = false) {
    const duration = (tier === 3 ? 10.5 : tier === 2 ? 9.5 : 8.5) - (isChild ? 2.0 : 0);
    const gapHeight = Math.round((tier === 3 ? 86 : tier === 2 ? 98 : 112) * (isChild ? 1.42 : 1));
    const scrollSpeed = Math.round((tier === 3 ? 275 : tier === 2 ? 240 : 210) * (isChild ? 0.72 : 1));

    return {
      title: 'Coiled Gauntlet',
      kidBoostNote: isChild ? '🧒 Kid Mode: Wider tunnel & gentler scrolling speed!' : null,
      instructions: `Steer your explorer up and down through the winding venomous snake tunnel for ${duration.toFixed(1)} seconds without touching the walls!`,
      controlsHint: 'Controls: Move Mouse / Touch vertically (or W/S / Up/Down)',
      run({ arena, statLeft, timerEl, statRight, players }) {
        return new Promise((resolve) => {
          const canvas = document.createElement('canvas');
          canvas.width = 620;
          canvas.height = 330;
          arena.appendChild(canvas);
          const ctx = canvas.getContext('2d');

          const pColor = players[0].color;
          const playerX = 125;
          let playerY = 165;
          let targetY = null;
          const keys = new Set();
          let timeLeft = duration;
          let scrollX = 0;
          let finished = false;
          let raf = 0;
          let lastTime = performance.now();

          const seedA = randRange(0, Math.PI * 2);
          const seedB = randRange(0, Math.PI * 2);

          const tunnelCenterAt = (worldX) => {
            // Smooth start flat for first 340px so player never spawns in a wall
            const ramp = clamp((worldX - 180) / 280, 0, 1);
            const wave =
              Math.sin(worldX * 0.0085 + seedA) * 72 +
              Math.sin(worldX * 0.017 + seedB) * 34;
            return 165 + wave * ramp;
          };

          statLeft.textContent = 'Don’t touch the scales!';
          statRight.textContent = '1 Hit = Slide!';

          const onPointer = (e) => {
            const rect = canvas.getBoundingClientRect();
            targetY = ((e.clientY - rect.top) / rect.height) * canvas.height;
          };
          const onKeyDown = (e) => keys.add(e.code);
          const onKeyUp = (e) => keys.delete(e.code);

          canvas.addEventListener('pointermove', onPointer);
          canvas.addEventListener('pointerdown', onPointer);
          window.addEventListener('keydown', onKeyDown);
          window.addEventListener('keyup', onKeyUp);

          const done = (won) => {
            if (finished) return;
            finished = true;
            cancelAnimationFrame(raf);
            canvas.removeEventListener('pointermove', onPointer);
            canvas.removeEventListener('pointerdown', onPointer);
            window.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('keyup', onKeyUp);
            resolve({
              won,
              cleanWin: won,
              icon: won ? '🏃' : '🐍',
              headline: won ? 'Outran the Serpent!' : 'Clipped the Scales!',
              detail: won
                ? 'Thread the needle through the coiled gauntlet and escaped!'
                : 'You brushed the venomous tunnel wall — sliding down!',
            });
          };

          const tick = (now) => {
            if (finished) return;
            const dt = Math.min(0.05, (now - lastTime) / 1000);
            lastTime = now;
            timeLeft -= dt;
            if (timeLeft <= 0) {
              done(true);
              return;
            }

            scrollX += scrollSpeed * dt;

            let vy = 0;
            if (keys.has('ArrowUp') || keys.has('KeyW')) vy -= 1;
            if (keys.has('ArrowDown') || keys.has('KeyS')) vy += 1;
            if (vy !== 0) {
              targetY = null;
              playerY += vy * 290 * dt;
            } else if (targetY !== null) {
              playerY += (targetY - playerY) * Math.min(1, dt * 14);
            }
            playerY = clamp(playerY, 12, canvas.height - 12);

            // Check wall collision
            const center = tunnelCenterAt(scrollX + playerX);
            const halfGap = gapHeight / 2;
            if (playerY - 11 < center - halfGap || playerY + 11 > center + halfGap) {
              sfx.miss();
              done(false);
              return;
            }

            // Render tunnel
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Top wall
            ctx.fillStyle = '#5c1424';
            ctx.beginPath();
            ctx.moveTo(0, 0);
            for (let x = 0; x <= canvas.width; x += 12) {
              ctx.lineTo(x, tunnelCenterAt(scrollX + x) - halfGap);
            }
            ctx.lineTo(canvas.width, 0);
            ctx.closePath();
            ctx.fill();

            // Bottom wall
            ctx.beginPath();
            ctx.moveTo(0, canvas.height);
            for (let x = 0; x <= canvas.width; x += 12) {
              ctx.lineTo(x, tunnelCenterAt(scrollX + x) + halfGap);
            }
            ctx.lineTo(canvas.width, canvas.height);
            ctx.closePath();
            ctx.fill();

            // Neon danger edges
            ctx.strokeStyle = '#ff5e6c';
            ctx.lineWidth = 3;
            ctx.beginPath();
            for (let x = 0; x <= canvas.width; x += 12) {
              const y = tunnelCenterAt(scrollX + x) - halfGap;
              if (x === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.stroke();

            ctx.beginPath();
            for (let x = 0; x <= canvas.width; x += 12) {
              const y = tunnelCenterAt(scrollX + x) + halfGap;
              if (x === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.stroke();

            // Player dot
            ctx.fillStyle = pColor;
            ctx.beginPath();
            ctx.arc(playerX, playerY, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 3;
            ctx.stroke();

            timerEl.textContent = `${timeLeft.toFixed(1)}s`;
            raf = requestAnimationFrame(tick);
          };
          raf = requestAnimationFrame(tick);
        });
      },
    };
  }

  /* =====================================================================
     FINAL SUMMIT BOSS TRIAL (SQUARE 100 / 64)
     ===================================================================== */

  defGuardianBoss(isChild = false) {
    const relicsNeeded = isChild ? 4 : 5;
    const startLives = isChild ? 3 : 2;
    const fireballSpeed = isChild ? 142 : 190;
    const volleyInterval = isChild ? 0.92 : 0.72;
    return {
      title: 'Temple Guardian Boss',
      kidBoostNote: isChild ? '🧒 Kid Mode: 4 Relics, slower fireballs & +1 Heart!' : null,
      instructions: `Collect ${relicsNeeded} Golden Relics while dodging the Guardian’s spinning fireballs to claim the Crown! If you fail, you bounce back 4 tiles.`,
      controlsHint: 'Controls: Move Mouse / Touch inside arena (or Arrow / WASD keys)',
      run({ arena, statLeft, timerEl, statRight, players }) {
        return new Promise((resolve) => {
          const canvas = document.createElement('canvas');
          canvas.width = 620;
          canvas.height = 330;
          arena.appendChild(canvas);
          const ctx = canvas.getContext('2d');

          const pColor = players[0].color;
          const player = { x: 90, y: 165, r: 14 };
          let targetX = null;
          let targetY = null;
          const keys = new Set();
          let lives = startLives;
          let invuln = 0;
          let collected = 0;
          let timeLeft = isChild ? 19.0 : 16.0;
          let finished = false;
          let raf = 0;
          let lastTime = performance.now();

          const boss = { x: 310, y: 165, angle: 0 };
          const orbs = [];
          let volleyTimer = 0.6;

          const spawnRelic = () => {
            let rx, ry;
            do {
              rx = randRange(45, 575);
              ry = randRange(45, 285);
            } while (Math.hypot(rx - boss.x, ry - boss.y) < 75 || Math.hypot(rx - player.x, ry - player.y) < 95);
            return { x: rx, y: ry, r: 15 };
          };
          let relic = spawnRelic();

          const updateHud = () => {
            statLeft.textContent = `Relics: ${collected} / ${relicsNeeded}`;
            statRight.textContent = `HP: ${'❤️'.repeat(Math.max(0, lives))}`;
            timerEl.textContent = `${Math.max(0, timeLeft).toFixed(1)}s`;
          };
          updateHud();

          const onPointer = (e) => {
            const rect = canvas.getBoundingClientRect();
            targetX = ((e.clientX - rect.left) / rect.width) * canvas.width;
            targetY = ((e.clientY - rect.top) / rect.height) * canvas.height;
          };
          const onKeyDown = (e) => keys.add(e.code);
          const onKeyUp = (e) => keys.delete(e.code);

          canvas.addEventListener('pointermove', onPointer);
          canvas.addEventListener('pointerdown', onPointer);
          window.addEventListener('keydown', onKeyDown);
          window.addEventListener('keyup', onKeyUp);

          const done = (won) => {
            if (finished) return;
            finished = true;
            cancelAnimationFrame(raf);
            canvas.removeEventListener('pointermove', onPointer);
            canvas.removeEventListener('pointerdown', onPointer);
            window.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('keyup', onKeyUp);
            resolve({
              won,
              cleanWin: won,
              icon: won ? '👑' : '🔥',
              headline: won ? 'TEMPLE CONQUERED!' : 'Repelled by the Guardian!',
              detail: won
                ? `You seized all ${relicsNeeded} Golden Relics and claimed the Temple Crown!`
                : 'The Guardian knocked you back 4 tiles — the race stays alive!',
            });
          };

          const tick = (now) => {
            if (finished) return;
            const dt = Math.min(0.05, (now - lastTime) / 1000);
            lastTime = now;
            timeLeft -= dt;
            if (timeLeft <= 0) {
              done(false);
              return;
            }
            if (invuln > 0) invuln -= dt;

            let kx = 0, ky = 0;
            if (keys.has('ArrowLeft') || keys.has('KeyA')) kx -= 1;
            if (keys.has('ArrowRight') || keys.has('KeyD')) kx += 1;
            if (keys.has('ArrowUp') || keys.has('KeyW')) ky -= 1;
            if (keys.has('ArrowDown') || keys.has('KeyS')) ky += 1;

            if (kx !== 0 || ky !== 0) {
              targetX = null;
              const len = Math.hypot(kx, ky);
              player.x += (kx / len) * 285 * dt;
              player.y += (ky / len) * 285 * dt;
            } else if (targetX !== null) {
              player.x += (targetX - player.x) * Math.min(1, dt * 13);
              player.y += (targetY - player.y) * Math.min(1, dt * 13);
            }
            player.x = clamp(player.x, 18, canvas.width - 18);
            player.y = clamp(player.y, 18, canvas.height - 18);

            // Boss radial volley
            boss.angle += dt * 1.65;
            volleyTimer -= dt;
            if (volleyTimer <= 0) {
              const spokes = 4;
              for (let s = 0; s < spokes; s++) {
                const a = boss.angle + (s / spokes) * Math.PI * 2;
                orbs.push({
                  x: boss.x,
                  y: boss.y,
                  vx: Math.cos(a) * fireballSpeed,
                  vy: Math.sin(a) * fireballSpeed,
                  r: 10,
                });
              }
              volleyTimer = volleyInterval;
            }

            // Collect relic
            if (Math.hypot(player.x - relic.x, player.y - relic.y) < player.r + relic.r + 3) {
              sfx.hit();
              collected++;
              updateHud();
              if (collected >= relicsNeeded) {
                done(true);
                return;
              }
              relic = spawnRelic();
            }

            // Draw
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Center Boss Idol
            ctx.fillStyle = '#5c2029';
            ctx.beginPath();
            ctx.arc(boss.x, boss.y, 28, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#f6c453';
            ctx.lineWidth = 4;
            ctx.stroke();
            ctx.font = '26px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('🗿', boss.x, boss.y + 1);

            // Golden Relic
            ctx.fillStyle = '#ffe184';
            ctx.beginPath();
            ctx.arc(relic.x, relic.y, relic.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.font = '18px sans-serif';
            ctx.fillText('👑', relic.x, relic.y + 1);

            // Fireballs
            for (let i = orbs.length - 1; i >= 0; i--) {
              const o = orbs[i];
              o.x += o.vx * dt;
              o.y += o.vy * dt;
              if (o.x < -20 || o.x > canvas.width + 20 || o.y < -20 || o.y > canvas.height + 20) {
                orbs.splice(i, 1);
                continue;
              }
              ctx.fillStyle = '#ff5e6c';
              ctx.beginPath();
              ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = '#ffd166';
              ctx.lineWidth = 2;
              ctx.stroke();

              if (invuln <= 0 && Math.hypot(o.x - player.x, o.y - player.y) < o.r + player.r - 2) {
                sfx.miss();
                lives--;
                invuln = 0.9;
                orbs.splice(i, 1);
                updateHud();
                if (lives <= 0) {
                  done(false);
                  return;
                }
              }
            }

            // Center boss contact damage
            if (invuln <= 0 && Math.hypot(boss.x - player.x, boss.y - player.y) < 28 + player.r - 3) {
              sfx.miss();
              lives--;
              invuln = 0.9;
              updateHud();
              if (lives <= 0) {
                done(false);
                return;
              }
            }

            // Player
            ctx.save();
            if (invuln > 0 && Math.floor(now / 70) % 2 === 0) ctx.globalAlpha = 0.4;
            ctx.fillStyle = pColor;
            ctx.beginPath();
            ctx.arc(player.x, player.y, player.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 3;
            ctx.stroke();
            ctx.restore();

            timerEl.textContent = `${timeLeft.toFixed(1)}s`;
            raf = requestAnimationFrame(tick);
          };
          raf = requestAnimationFrame(tick);
        });
      },
    };
  }

  /* =====================================================================
     ONE-BUTTON SHARED-KEYBOARD MULTIPLAYER MINI-GAMES (DUELS & ALL-PLAY)
     ===================================================================== */

  defTugOfWar(pair = []) {
    const [initA, initB] = pair;
    const hasMixedAges = Boolean(initA && initB && Boolean(initA.isChild) !== Boolean(initB.isChild));
    const mult = CHILD_BALANCE.tugTapMultiplier;
    return {
      title: 'Boulder Tug-of-War',
      kidBoostNote: hasMixedAges
        ? `🧒 Kid vs. Adult Balance: Child gets ${mult}× push power per tap!`
        : null,
      instructions:
        'Mash your 1 key (or tap your button) as fast as you can to shove the temple boulder across your rival’s line!',
      controlsHint: 'Controls: Each player mashes their assigned 1 key or button',
      run({ arena, touchBar, statLeft, timerEl, statRight, players }) {
        return new Promise((resolve) => {
          const [pA, pB] = players;
          const mixed = Boolean(pA.isChild) !== Boolean(pB.isChild);
          const basePush = 7.5;
          const weightA = mixed && pA.isChild ? basePush * mult : basePush;
          const weightB = mixed && pB.isChild ? basePush * mult : basePush;

          const canvas = document.createElement('canvas');
          canvas.width = 620;
          canvas.height = 260;
          arena.appendChild(canvas);
          const ctx = canvas.getContext('2d');

          touchBar.classList.remove('is-hidden');
          touchBar.innerHTML = `
            <button class="mg-key-btn" data-pid="${pA.id}" style="border-color:${pA.color}">${pA.emoji} ${pA.name} [${pA.key}]${mixed && pA.isChild ? ` (${mult}×)` : ''}</button>
            <button class="mg-key-btn" data-pid="${pB.id}" style="border-color:${pB.color}">${pB.emoji} ${pB.name} [${pB.key}]${mixed && pB.isChild ? ` (${mult}×)` : ''}</button>
          `;

          let tug = 0; // -100 (pA wins) to +100 (pB wins)
          let timeLeft = 7.5;
          let finished = false;
          let raf = 0;
          let lastTime = performance.now();
          let botTimerA = pA.isChild ? 0.22 : 0.14;
          let botTimerB = pB.isChild ? 0.22 : 0.14;

          statLeft.textContent = `⬅️ ${pA.name} [${pA.key}]${mixed && pA.isChild ? ` ⚡${mult}×` : ''}`;
          statRight.textContent = `${mixed && pB.isChild ? `⚡${mult}× ` : ''}${pB.name} [${pB.key}] ➡️`;

          const push = (pid) => {
            if (finished) return;
            if (pid === pA.id) tug -= weightA;
            else tug += weightB;
            sfx.beep(pid === pA.id);
            if (tug <= -100) done(pA, pB);
            else if (tug >= 100) done(pB, pA);
          };

          const onKey = (e) => {
            if (e.repeat) return;
            if (!pA.isBot && e.code === pA.code) push(pA.id);
            if (!pB.isBot && e.code === pB.code) push(pB.id);
          };
          window.addEventListener('keydown', onKey);
          touchBar.querySelectorAll('.mg-key-btn').forEach((btn) => {
            btn.addEventListener('pointerdown', (e) => {
              e.preventDefault();
              const pid = Number(btn.dataset.pid);
              const target = pid === pA.id ? pA : pB;
              if (!target.isBot) push(pid);
            });
          });

          const done = (winner, loser) => {
            if (finished) return;
            finished = true;
            cancelAnimationFrame(raf);
            window.removeEventListener('keydown', onKey);
            resolve({
              won: true,
              winner,
              loser,
              icon: '⚔️',
              headline: `${winner.name} Wins the Duel!`,
              detail: `${winner.name} overpowered ${loser.name} and steals 3 spaces!`,
            });
          };

          const tick = (now) => {
            if (finished) return;
            const dt = Math.min(0.05, (now - lastTime) / 1000);
            lastTime = now;
            timeLeft -= dt;

            if (pA.isBot) {
              botTimerA -= dt;
              if (botTimerA <= 0) {
                push(pA.id);
                botTimerA = pA.isChild ? randRange(0.2, 0.32) : randRange(0.11, 0.21);
              }
            }
            if (pB.isBot) {
              botTimerB -= dt;
              if (botTimerB <= 0) {
                push(pB.id);
                botTimerB = pB.isChild ? randRange(0.2, 0.32) : randRange(0.11, 0.21);
              }
            }

            if (timeLeft <= 0) {
              const winner = tug <= 0 ? pA : pB;
              const loser = winner === pA ? pB : pA;
              done(winner, loser);
              return;
            }
            timerEl.textContent = `${timeLeft.toFixed(1)}s`;

            // Draw tug track
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            const midX = 310;
            const midY = 135;

            // Zones
            ctx.fillStyle = `${pA.color}33`;
            ctx.fillRect(40, midY - 45, 270, 90);
            ctx.fillStyle = `${pB.color}33`;
            ctx.fillRect(310, midY - 45, 270, 90);

            // Center & win lines
            ctx.strokeStyle = 'rgba(255,255,255,0.4)';
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(midX, midY - 58); ctx.lineTo(midX, midY + 58); ctx.stroke();

            ctx.strokeStyle = pA.color;
            ctx.lineWidth = 5;
            ctx.beginPath(); ctx.moveTo(70, midY - 58); ctx.lineTo(70, midY + 58); ctx.stroke();

            ctx.strokeStyle = pB.color;
            ctx.beginPath(); ctx.moveTo(550, midY - 58); ctx.lineTo(550, midY + 58); ctx.stroke();

            // Rope
            ctx.strokeStyle = '#d9a44e';
            ctx.lineWidth = 8;
            ctx.beginPath(); ctx.moveTo(70, midY); ctx.lineTo(550, midY); ctx.stroke();

            // Boulder
            const bx = midX + (tug / 100) * 240;
            ctx.fillStyle = '#ffe184';
            ctx.beginPath();
            ctx.arc(bx, midY, 28, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#1b1a14';
            ctx.lineWidth = 4;
            ctx.stroke();
            ctx.font = '26px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('🪨', bx, midY + 2);

            raf = requestAnimationFrame(tick);
          };
          raf = requestAnimationFrame(tick);
        });
      },
    };
  }

  defQuickDraw(isDuel, initPlayers = []) {
    const hasMixedAges =
      initPlayers.some((p) => p.isChild) && initPlayers.some((p) => !p.isChild);
    const headStartMs = CHILD_BALANCE.quickDrawHeadStartMs;
    return {
      title: 'Quick Draw Crystal',
      kidBoostNote: hasMixedAges
        ? `🧒 Kid vs. Adult Balance: Children get a +${headStartMs}ms reaction head-start!`
        : null,
      instructions:
        'Wait for the temple crystal to flash BRIGHT GREEN, then hit your 1 key first! Press early while it’s red and you’re eliminated!',
      controlsHint: 'Controls: Press your 1 assigned key (or tap your button) on GREEN',
      run({ arena, touchBar, statLeft, timerEl, statRight, players }) {
        return new Promise((resolve) => {
          const mixed = players.some((p) => p.isChild) && players.some((p) => !p.isChild);
          arena.innerHTML = `
            <div class="quickdraw-crystal wait" id="qd-crystal"><span>WAIT...</span></div>
            <div id="qd-msg" style="font-weight:700;color:#b6c8c3">Hands ready — don't flinch!</div>
          `;
          const crystal = arena.querySelector('#qd-crystal');
          const msg = arena.querySelector('#qd-msg');

          touchBar.classList.remove('is-hidden');
          touchBar.innerHTML = players
            .map(
              (p) =>
                `<button class="mg-key-btn" data-pid="${p.id}" style="border-color:${p.color}">${p.emoji} ${p.name} [${p.key}]${mixed && p.isChild ? ` (+${headStartMs}ms)` : ''}</button>`
            )
            .join('');

          const eliminated = new Set();
          let isGreen = false;
          let greenAt = 0;
          let finished = false;
          let pendingAdult = null;
          let pendingTimer = null;
          const delayMs = randRange(1800, 4200);
          const botTimers = [];

          statLeft.textContent = `Alive: ${players.length}`;
          statRight.textContent = mixed ? `🧒 +${headStartMs}ms Boost` : 'False start = Out!';
          timerEl.textContent = 'WAIT';

          const greenTimeout = setTimeout(() => {
            if (finished) return;
            isGreen = true;
            greenAt = performance.now();
            crystal.classList.remove('wait');
            crystal.classList.add('go');
            crystal.querySelector('span').textContent = 'NOW!!';
            msg.textContent = 'HIT YOUR KEY!';
            timerEl.textContent = 'GO!';
            sfx.beep(true);

            // Schedule bots
            players.forEach((p) => {
              if (p.isBot && !eliminated.has(p.id)) {
                const reactMs = p.isChild ? randRange(340, 560) : randRange(240, 480);
                botTimers.push(
                  setTimeout(() => {
                    if (!finished && !eliminated.has(p.id)) trigger(p);
                  }, reactMs)
                );
              }
            });
          }, delayMs);

          const cleanup = () => {
            clearTimeout(greenTimeout);
            if (pendingTimer) clearTimeout(pendingTimer);
            botTimers.forEach(clearTimeout);
            window.removeEventListener('keydown', onKey);
          };

          const done = (winner, reason) => {
            if (finished) return;
            finished = true;
            cleanup();
            const loser = isDuel ? players.find((p) => p.id !== winner.id) : null;
            resolve({
              won: true,
              winner,
              loser,
              icon: '⚡',
              headline: `${winner.name} Wins Quick Draw!`,
              detail: reason,
            });
          };

          const trigger = (p) => {
            if (finished || eliminated.has(p.id)) return;
            if (!isGreen) {
              sfx.miss();
              eliminated.add(p.id);
              const btn = touchBar.querySelector(`[data-pid="${p.id}"]`);
              if (btn) btn.classList.add('eliminated');
              msg.textContent = `${p.name} flinched early — ELIMINATED!`;
              const alive = players.filter((pl) => !eliminated.has(pl.id));
              statLeft.textContent = `Alive: ${alive.length}`;
              if (alive.length === 1) {
                done(alive[0], `${p.name} jumped the gun! ${alive[0].name} wins by default!`);
              }
            } else {
              const rawMs = Math.round(performance.now() - greenAt);
              sfx.hit();

              const aliveChildren = players.filter((pl) => pl.isChild && !eliminated.has(pl.id));
              const hasActiveChildRival = mixed && aliveChildren.length > 0;

              if (p.isChild) {
                if (pendingAdult) {
                  const adjMs = Math.max(1, rawMs - headStartMs);
                  done(
                    p,
                    `${p.name} struck in ${rawMs}ms (${adjMs}ms with 🧒 +${headStartMs}ms boost) vs ${pendingAdult.player.name}'s ${pendingAdult.rawMs}ms!`
                  );
                } else {
                  done(p, `${p.name} struck first in ${rawMs}ms!`);
                }
                return;
              }

              // Adult pressed: if any Child is still alive in a mixed round, give the 140ms head-start window
              if (hasActiveChildRival) {
                if (!pendingAdult) {
                  pendingAdult = { player: p, rawMs };
                  pendingTimer = setTimeout(() => {
                    if (!finished) {
                      done(p, `${p.name} struck in ${rawMs}ms!`);
                    }
                  }, headStartMs);
                }
              } else {
                done(p, `${p.name} struck in ${rawMs}ms!`);
              }
            }
          };

          const onKey = (e) => {
            if (e.repeat) return;
            const p = players.find((pl) => !pl.isBot && pl.code === e.code);
            if (p) trigger(p);
          };
          window.addEventListener('keydown', onKey);

          touchBar.querySelectorAll('.mg-key-btn').forEach((btn) => {
            btn.addEventListener('pointerdown', (e) => {
              e.preventDefault();
              const p = players.find((pl) => pl.id === Number(btn.dataset.pid));
              if (p && !p.isBot) trigger(p);
            });
          });
        });
      },
    };
  }

  defSpinningTail(initPlayers = []) {
    const hasMixedAges =
      initPlayers.some((p) => p.isChild) && initPlayers.some((p) => !p.isChild);
    return {
      title: 'Spinning Snake Tail',
      kidBoostNote: hasMixedAges
        ? '🧒 Kid vs. Adult Balance: Children get +1 Shield & longer jump hang-time!'
        : null,
      instructions:
        'A giant serpent tail sweeps around the stone ring! Tap your 1 key to JUMP over it — last explorer standing wins!',
      controlsHint: 'Controls: Press your 1 assigned key (or tap your button) to JUMP',
      run({ arena, touchBar, statLeft, timerEl, statRight, players }) {
        return new Promise((resolve) => {
          const mixed = players.some((p) => p.isChild) && players.some((p) => !p.isChild);
          const canvas = document.createElement('canvas');
          canvas.width = 620;
          canvas.height = 300;
          arena.appendChild(canvas);
          const ctx = canvas.getContext('2d');

          touchBar.classList.remove('is-hidden');
          touchBar.innerHTML = players
            .map(
              (p) =>
                `<button class="mg-key-btn" data-pid="${p.id}" style="border-color:${p.color}">${p.emoji} ${p.name} [${p.key}]${mixed && p.isChild ? ' 🛡️' : ''}</button>`
            )
            .join('');

          const cx = 310;
          const cy = 150;
          const ringR = 104;
          const runners = players.map((p, i) => ({
            player: p,
            angle: (i / players.length) * Math.PI * 2 + Math.PI / 4,
            jumpZ: 0,
            jumpVel: 0,
            alive: true,
            shields: mixed && p.isChild ? CHILD_BALANCE.spinningTailShields : 0,
            invuln: 0,
            kidJump: mixed && p.isChild,
            botCd: 0,
          }));

          let beamAngle = -Math.PI / 2;
          let beamSpeed = 1.85;
          let elapsed = 0;
          let finished = false;
          let raf = 0;
          let lastTime = performance.now();

          const jump = (pid) => {
            const r = runners.find((x) => x.player.id === pid);
            if (!r || !r.alive || r.jumpZ > 1) return;
            r.jumpVel = r.kidJump ? 345 : 310;
            sfx.hop(pid);
          };

          const onKey = (e) => {
            if (e.repeat) return;
            const p = players.find((pl) => !pl.isBot && pl.code === e.code);
            if (p) jump(p.id);
          };
          window.addEventListener('keydown', onKey);
          touchBar.querySelectorAll('.mg-key-btn').forEach((btn) => {
            btn.addEventListener('pointerdown', (e) => {
              e.preventDefault();
              const pid = Number(btn.dataset.pid);
              const p = players.find((pl) => pl.id === pid);
              if (p && !p.isBot) jump(pid);
            });
          });

          const done = (winner) => {
            if (finished) return;
            finished = true;
            cancelAnimationFrame(raf);
            window.removeEventListener('keydown', onKey);
            resolve({
              won: true,
              winner,
              icon: '⭐',
              headline: `${winner.name} Survives the Tail!`,
              detail: `${winner.name} outlasted everyone for ${elapsed.toFixed(1)}s and earns +4 spaces & a Power-Up!`,
            });
          };

          const tick = (now) => {
            if (finished) return;
            const dt = Math.min(0.05, (now - lastTime) / 1000);
            lastTime = now;
            elapsed += dt;
            beamSpeed = Math.min(4.7, 1.85 + elapsed * 0.16);
            beamAngle = (beamAngle + beamSpeed * dt) % (Math.PI * 2);

            for (const r of runners) {
              if (!r.alive) continue;
              if (r.invuln > 0) r.invuln -= dt;
              // Jump physics
              if (r.jumpZ > 0 || r.jumpVel !== 0) {
                r.jumpZ += r.jumpVel * dt;
                r.jumpVel -= (r.kidJump ? 730 : 820) * dt;
                if (r.jumpZ <= 0) {
                  r.jumpZ = 0;
                  r.jumpVel = 0;
                }
              }

              // Angular distance from beam to runner
              let diff = r.angle - beamAngle;
              while (diff < -Math.PI) diff += Math.PI * 2;
              while (diff > Math.PI) diff -= Math.PI * 2;

              // Bot AI jump logic (imperfect as speed increases!)
              if (r.player.isBot && r.jumpZ === 0) {
                r.botCd -= dt;
                if (diff > 0.18 && diff < 0.48 && r.botCd <= 0) {
                  const missChance = Math.min(0.32, elapsed * 0.022);
                  if (Math.random() > missChance) {
                    jump(r.player.id);
                  }
                  r.botCd = 0.5;
                }
              }

              // Hit detection when grounded
              if (r.invuln <= 0 && Math.abs(diff) < 0.12 && r.jumpZ < 14 && elapsed > 0.7) {
                if (r.shields > 0) {
                  r.shields--;
                  r.invuln = 0.9;
                  sfx.shieldBlock();
                } else {
                  r.alive = false;
                  sfx.miss();
                  const btn = touchBar.querySelector(`[data-pid="${r.player.id}"]`);
                  if (btn) btn.classList.add('eliminated');
                }
              }
            }

            const alive = runners.filter((r) => r.alive);
            statLeft.textContent = `Standing: ${alive.length} / ${players.length}`;
            statRight.textContent = `Speed: ${beamSpeed.toFixed(1)}x`;
            timerEl.textContent = `${elapsed.toFixed(1)}s`;

            if (alive.length === 1) {
              done(alive[0].player);
              return;
            }
            if (alive.length === 0) {
              // Simultaneous knockout tie-breaker: pick random survivor from last frame
              done(players[0]);
              return;
            }

            // Render arena
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Stone ring
            ctx.fillStyle = '#244640';
            ctx.beginPath();
            ctx.arc(cx, cy, ringR + 24, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#f6c453';
            ctx.lineWidth = 4;
            ctx.stroke();

            // Sweeping snake tail beam
            const bx = cx + Math.cos(beamAngle) * (ringR + 20);
            const by = cy + Math.sin(beamAngle) * (ringR + 20);
            ctx.strokeStyle = '#ff5e6c';
            ctx.lineWidth = 14;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(bx, by);
            ctx.stroke();

            ctx.strokeStyle = '#ffe184';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(bx, by);
            ctx.stroke();

            // Center hub
            ctx.fillStyle = '#5c1424';
            ctx.beginPath();
            ctx.arc(cx, cy, 20, 0, Math.PI * 2);
            ctx.fill();

            // Runners
            for (const r of runners) {
              if (!r.alive) continue;
              const rx = cx + Math.cos(r.angle) * ringR;
              const ry = cy + Math.sin(r.angle) * ringR;
              const scale = 1 + r.jumpZ * 0.012;

              // Shadow
              ctx.fillStyle = 'rgba(0,0,0,0.4)';
              ctx.beginPath();
              ctx.ellipse(rx, ry + 10, 14, 7, 0, 0, Math.PI * 2);
              ctx.fill();

              // Pawn
              ctx.fillStyle = r.player.color;
              ctx.beginPath();
              ctx.arc(rx, ry - r.jumpZ * 0.55, 16 * scale, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = r.shields > 0 ? '#ffe184' : '#fff';
              ctx.lineWidth = r.shields > 0 ? 4 : 3;
              ctx.stroke();

              // Golden Kid Shield halo
              if (r.shields > 0) {
                ctx.strokeStyle = 'rgba(255, 225, 132, 0.75)';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(rx, ry - r.jumpZ * 0.55, 22 * scale, 0, Math.PI * 2);
                ctx.stroke();
              }

              ctx.fillStyle = '#0e1615';
              ctx.font = 'bold 13px Fredoka, sans-serif';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(r.player.key, rx, ry - r.jumpZ * 0.55);
            }

            raf = requestAnimationFrame(tick);
          };
          raf = requestAnimationFrame(tick);
        });
      },
    };
  }

  defBlindClock(initPlayers = []) {
    const target = 5.0;
    const hasMixedAges =
      initPlayers.some((p) => p.isChild) && initPlayers.some((p) => !p.isChild);
    const errFactor = CHILD_BALANCE.blindClockErrorFactor;
    return {
      title: 'Blind Temple Clock',
      kidBoostNote: hasMixedAges
        ? '🧒 Kid vs. Adult Balance: Children get a 30% timing accuracy bonus!'
        : null,
      instructions:
        'The clock counts up to 5.00s, but FADES INVISIBLE after 2.00s! Count in your head and press your 1 key closest to 5.00s!',
      controlsHint: 'Controls: Press your 1 assigned key (or tap your button) ONCE near 5.00s',
      run({ arena, touchBar, statLeft, timerEl, statRight, players }) {
        return new Promise((resolve) => {
          const mixed = players.some((p) => p.isChild) && players.some((p) => !p.isChild);
          arena.innerHTML = `
            <div class="clock-display" id="bc-clock">0.00s</div>
            <div style="color:#b6c8c3;margin-bottom:14px">Target: <strong style="color:#ffe184">5.00s</strong></div>
            <div class="clock-picks" id="bc-picks"></div>
          `;
          const clockEl = arena.querySelector('#bc-clock');
          const picksEl = arena.querySelector('#bc-picks');

          touchBar.classList.remove('is-hidden');
          touchBar.innerHTML = players
            .map(
              (p) =>
                `<button class="mg-key-btn" data-pid="${p.id}" style="border-color:${p.color}">${p.emoji} ${p.name} [${p.key}]${mixed && p.isChild ? ' 🧒' : ''}</button>`
            )
            .join('');

          const picks = new Map();
          const startTime = performance.now();
          let finished = false;
          let raf = 0;

          // Pre-roll bot guesses
          const botTargets = new Map();
          players.forEach((p) => {
            if (p.isBot) botTargets.set(p.id, target + randRange(-0.55, 0.55));
          });

          statLeft.textContent = `Locked: 0 / ${players.length}`;
          statRight.textContent = 'Target: 5.00s';

          const lockIn = (p, tSec) => {
            if (finished || picks.has(p.id)) return;
            picks.set(p.id, tSec);
            sfx.beep(true);
            const btn = touchBar.querySelector(`[data-pid="${p.id}"]`);
            if (btn) btn.classList.add('eliminated');
            picksEl.innerHTML += `<div class="mg-player-pill" style="border-color:${p.color}">${p.emoji} ${p.name}: Locked!</div>`;
            statLeft.textContent = `Locked: ${picks.size} / ${players.length}`;
            if (picks.size >= players.length) {
              finishAll();
            }
          };

          const finishAll = () => {
            if (finished) return;
            finished = true;
            cancelAnimationFrame(raf);
            window.removeEventListener('keydown', onKey);

            let bestPlayer = players[0];
            let bestScore = Infinity;
            let bestRawDiff = Infinity;
            const summary = [];

            for (const p of players) {
              const t = picks.has(p.id) ? picks.get(p.id) : 7.5;
              const rawDiff = Math.abs(t - target);
              const score = mixed && p.isChild ? rawDiff * errFactor : rawDiff;
              summary.push(`${p.name}: ${t.toFixed(2)}s${mixed && p.isChild ? ' 🧒' : ''}`);
              if (score < bestScore) {
                bestScore = score;
                bestRawDiff = rawDiff;
                bestPlayer = p;
              }
            }

            const boostTag = mixed && bestPlayer.isChild ? ' • 🧒 Boost' : '';
            resolve({
              won: true,
              winner: bestPlayer,
              icon: '⏱️',
              headline: `${bestPlayer.name} Wins! (±${bestRawDiff.toFixed(2)}s${boostTag})`,
              detail: summary.join('  •  '),
            });
          };

          const onKey = (e) => {
            if (e.repeat) return;
            const p = players.find((pl) => !pl.isBot && pl.code === e.code);
            if (p) lockIn(p, (performance.now() - startTime) / 1000);
          };
          window.addEventListener('keydown', onKey);
          touchBar.querySelectorAll('.mg-key-btn').forEach((btn) => {
            btn.addEventListener('pointerdown', (e) => {
              e.preventDefault();
              const p = players.find((pl) => pl.id === Number(btn.dataset.pid));
              if (p && !p.isBot) lockIn(p, (performance.now() - startTime) / 1000);
            });
          });

          const tick = (now) => {
            if (finished) return;
            const elapsed = (now - startTime) / 1000;
            if (elapsed <= 2.0) {
              clockEl.textContent = `${elapsed.toFixed(2)}s`;
              clockEl.style.opacity = '1';
            } else if (elapsed <= 2.5) {
              clockEl.textContent = `${elapsed.toFixed(2)}s`;
              clockEl.style.opacity = String(Math.max(0, 1 - (elapsed - 2.0) * 2));
            } else {
              clockEl.textContent = '?.??s';
              clockEl.style.opacity = '0.35';
            }
            timerEl.textContent = elapsed <= 2.0 ? `${elapsed.toFixed(1)}s` : 'HIDDEN';

            for (const p of players) {
              if (p.isBot && !picks.has(p.id) && elapsed >= botTargets.get(p.id)) {
                lockIn(p, elapsed);
              }
            }

            if (elapsed >= 7.5) {
              finishAll();
              return;
            }
            raf = requestAnimationFrame(tick);
          };
          raf = requestAnimationFrame(tick);
        });
      },
    };
  }
}

/* Shared Memory Rune Mini-Game Helper (Used by Totem Echo & Serpent Hypnosis) */
function runMemoryGame({ arena, statLeft, timerEl, statRight, padCount, seqLen, flashMs, gapMs, timeLimit, isHard }) {
  return new Promise((resolve) => {
    const runes = [
      { icon: '🔥', color: '#ff5e6c', freq: 330 },
      { icon: '💧', color: '#4cc9f0', freq: 440 },
      { icon: '🌿', color: '#2fd68c', freq: 523 },
      { icon: '⚡', color: '#f6c453', freq: 659 },
      { icon: '🌙', color: '#b57bff', freq: 784 },
      { icon: '☀️', color: '#ff924c', freq: 880 },
    ].slice(0, padCount);

    const sequence = Array.from({ length: seqLen }, () => Math.floor(Math.random() * padCount));
    let playerIdx = 0;
    let accepting = false;
    let timeLeft = timeLimit;
    let finished = false;
    let raf = 0;
    let lastTime = performance.now();

    arena.innerHTML = `
      <div class="memory-status" id="mem-status">Watch carefully...</div>
      <div class="memory-grid ${isHard ? 'hard' : ''}">
        ${runes
          .map(
            (r, i) =>
              `<button class="memory-pad" data-idx="${i}" style="background:${r.color}33;color:${r.color};border-color:${r.color}">${r.icon}</button>`
          )
          .join('')}
      </div>
    `;

    const statusEl = arena.querySelector('#mem-status');
    const pads = Array.from(arena.querySelectorAll('.memory-pad'));

    statLeft.textContent = `Step: 0 / ${seqLen}`;
    statRight.textContent = isHard ? 'Zero Mistakes!' : 'Repeat Pattern';
    timerEl.textContent = `${timeLeft.toFixed(1)}s`;

    const flashPad = (idx, ms = 240) => {
      const el = pads[idx];
      if (!el) return;
      el.classList.add('lit');
      sfx.tone(runes[idx].freq, ms / 1000, 'triangle', 0.14);
      setTimeout(() => el.classList.remove('lit'), ms);
    };

    const done = (won, detail) => {
      if (finished) return;
      finished = true;
      cancelAnimationFrame(raf);
      resolve({
        won,
        cleanWin: won,
        icon: won ? (isHard ? '🧠' : '🪜') : isHard ? '🐍' : '💫',
        headline: won ? (isHard ? 'Hypnosis Broken!' : 'Totem Unlocked!') : isHard ? 'Tranced by the Cobra!' : 'Wrong Rune!',
        detail,
      });
    };

    pads.forEach((btn) => {
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (!accepting || finished) return;
        const idx = Number(btn.dataset.idx);
        flashPad(idx, 180);
        if (idx === sequence[playerIdx]) {
          playerIdx++;
          statLeft.textContent = `Step: ${playerIdx} / ${seqLen}`;
          if (playerIdx >= seqLen) {
            done(true, `Repeated all ${seqLen} temple runes flawlessly!`);
          }
        } else {
          sfx.miss();
          done(false, isHard ? 'One slip broke your focus — sliding down!' : 'Wrong rune order — stay put this turn.');
        }
      });
    });

    // Play sequence first
    (async () => {
      await new Promise((r) => setTimeout(r, 450));
      for (let i = 0; i < sequence.length; i++) {
        if (finished) return;
        flashPad(sequence[i], flashMs);
        await new Promise((r) => setTimeout(r, flashMs + gapMs));
      }
      if (finished) return;
      accepting = true;
      statusEl.textContent = 'YOUR TURN! Repeat the runes!';
      lastTime = performance.now();
      const tick = (now) => {
        if (finished) return;
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;
        timeLeft -= dt;
        if (timeLeft <= 0) {
          done(false, 'Time ran out before finishing the pattern!');
          return;
        }
        timerEl.textContent = `${timeLeft.toFixed(1)}s`;
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    })();
  });
}
