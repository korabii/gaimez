import { BOARDS, ITEMS, ITEM_POOL, PLAYER_PRESETS } from './config.js';
import { sfx } from './audio.js';
import { Board3D } from './board3d.js';
import { MiniGameManager } from './minigames.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

class GameApp {
  constructor() {
    this.sceneContainer = document.getElementById('scene-container');
    this.board3d = new Board3D(this.sceneContainer);
    this.minigames = new MiniGameManager();

    // HUD & Modals
    this.hudTop = document.getElementById('hud-top');
    this.hudBottom = document.getElementById('hud-bottom');
    this.playersBar = document.getElementById('players-bar');
    this.toastBanner = document.getElementById('toast-banner');

    this.turnDot = document.getElementById('turn-dot');
    this.turnName = document.getElementById('turn-name');
    this.turnStatus = document.getElementById('turn-status');
    this.itemSlot = document.getElementById('item-slot');
    this.btnUseItem = document.getElementById('btn-use-item');
    this.itemIcon = document.getElementById('item-icon');
    this.itemLabel = document.getElementById('item-label');
    this.btnRoll = document.getElementById('btn-roll');
    this.btnRollText = document.getElementById('btn-roll-text');

    this.btnCamera = document.getElementById('btn-camera');
    this.btnSound = document.getElementById('btn-sound');
    this.btnHelp = document.getElementById('btn-help');
    this.btnMenu = document.getElementById('btn-menu');

    this.setupScreen = document.getElementById('setup-screen');
    this.playerSlotsEl = document.getElementById('player-slots');
    this.btnStartGame = document.getElementById('btn-start-game');

    this.loadedDieModal = document.getElementById('loaded-die-modal');
    this.swapModal = document.getElementById('swap-modal');
    this.swapTargetsEl = document.getElementById('swap-targets');
    this.shieldModal = document.getElementById('shield-modal');
    this.victoryScreen = document.getElementById('victory-screen');
    this.helpModal = document.getElementById('help-modal');

    // Setup state
    this.selectedBoardSize = 100;
    this.selectedPlayerCount = 4;
    this.slotConfigs = PLAYER_PRESETS.map((p) => ({
      ...p,
      name: p.defaultName,
      isBot: false, // All players default to Human; toggle any slot to AI Bot if desired
      isChild: false, // Toggle between Adult and Child for fair difficulty & duel handicaps
    }));

    // Live game state
    this.boardConfig = BOARDS[100];
    this.players = [];
    this.turnIndex = 0;
    this.busy = false;
    this.gameOver = false;
    this.matchId = 0;
    this.toastTimer = null;

    this.bindSetupUI();
    this.bindGameControls();
    this.renderSetupSlots();

    // Render a live preview 3D board behind the setup modal
    this.board3d.buildBoard(
      BOARDS[100],
      PLAYER_PRESETS.map((p) => ({ ...p, tile: 1 }))
    );
  }

  bindSetupUI() {
    document.querySelectorAll('#board-size-toggle .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#board-size-toggle .seg-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.selectedBoardSize = Number(btn.dataset.size);
        this.board3d.buildBoard(
          BOARDS[this.selectedBoardSize],
          PLAYER_PRESETS.slice(0, this.selectedPlayerCount).map((p) => ({ ...p, tile: 1 }))
        );
      });
    });

    document.querySelectorAll('#player-count-toggle .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#player-count-toggle .seg-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.selectedPlayerCount = Number(btn.dataset.count);
        this.renderSetupSlots();
      });
    });

    this.btnStartGame.addEventListener('click', () => {
      sfx.ensureCtx();
      this.startMatch();
    });
  }

  renderSetupSlots() {
    this.playerSlotsEl.innerHTML = '';
    for (let i = 0; i < this.selectedPlayerCount; i++) {
      const cfg = this.slotConfigs[i];
      const card = document.createElement('div');
      card.className = 'slot-card';
      card.style.borderColor = `${cfg.color}66`;
      card.innerHTML = `
        <div class="slot-top">
          <div class="slot-badge">
            <span class="slot-color" style="background:${cfg.color}"></span>
            <span>${cfg.emoji} Player ${i + 1}</span>
          </div>
          <span class="slot-key-pill">Key: ${cfg.key}</span>
        </div>
        <input type="text" class="slot-name-input" maxlength="12" value="${cfg.name}" aria-label="Player ${i + 1} name" />
        <div class="slot-controls-row">
          <button type="button" class="slot-type-btn ${cfg.isBot ? 'is-bot' : ''}">
            ${cfg.isBot ? '🤖 Bot' : '👤 Human'}
          </button>
          <button type="button" class="slot-age-btn ${cfg.isChild ? 'is-child' : ''}" title="Child mode makes solo trials easier and gives fair boosts vs Adults">
            ${cfg.isChild ? '🧒 Child' : '🧑 Adult'}
          </button>
        </div>
      `;

      const input = card.querySelector('.slot-name-input');
      input.addEventListener('input', () => {
        cfg.name = input.value.trim() || cfg.defaultName;
      });

      const typeBtn = card.querySelector('.slot-type-btn');
      typeBtn.addEventListener('click', () => {
        cfg.isBot = !cfg.isBot;
        typeBtn.classList.toggle('is-bot', cfg.isBot);
        typeBtn.textContent = cfg.isBot ? '🤖 Bot' : '👤 Human';
      });

      const ageBtn = card.querySelector('.slot-age-btn');
      ageBtn.addEventListener('click', () => {
        cfg.isChild = !cfg.isChild;
        ageBtn.classList.toggle('is-child', cfg.isChild);
        ageBtn.textContent = cfg.isChild ? '🧒 Child' : '🧑 Adult';
      });

      this.playerSlotsEl.appendChild(card);
    }
  }

  bindGameControls() {
    this.btnRoll.addEventListener('click', () => {
      if (this.canHumanAct()) this.executeRoll();
    });

    this.btnUseItem.addEventListener('click', () => {
      if (this.canHumanAct()) this.handleUseItem();
    });

    this.btnCamera.addEventListener('click', () => {
      const mode = this.board3d.toggleCameraMode();
      this.btnCamera.textContent = mode === 'follow' ? '🎥 Follow' : '🗺️ Overview';
      if (mode === 'follow' && this.players[this.turnIndex]) {
        this.board3d.focusTile(this.players[this.turnIndex].tile);
      }
    });

    this.btnSound.addEventListener('click', () => {
      const muted = sfx.toggleMute();
      this.btnSound.textContent = muted ? '🔇' : '🔊';
    });

    this.btnHelp.addEventListener('click', () => {
      this.helpModal.classList.remove('is-hidden');
    });
    document.getElementById('btn-close-help').addEventListener('click', () => {
      this.helpModal.classList.add('is-hidden');
    });

    this.btnMenu.addEventListener('click', () => {
      this.matchId++;
      this.busy = false;
      this.hudTop.classList.add('is-hidden');
      this.hudBottom.classList.add('is-hidden');
      this.victoryScreen.classList.add('is-hidden');
      this.setupScreen.classList.remove('is-hidden');
    });

    // Loaded Die modal
    document.querySelectorAll('#die-choice-grid .die-choice').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = Number(btn.dataset.val);
        this.loadedDieModal.classList.add('is-hidden');
        const p = this.currentPlayer();
        if (p && p.item === 'loaded') {
          p.item = null;
          this.renderHUD();
          this.executeRoll([val]);
        }
      });
    });
    document.getElementById('btn-cancel-loaded').addEventListener('click', () => {
      this.loadedDieModal.classList.add('is-hidden');
    });

    document.getElementById('btn-cancel-swap').addEventListener('click', () => {
      this.swapModal.classList.add('is-hidden');
    });

    // Victory buttons
    document.getElementById('btn-play-again').addEventListener('click', () => {
      this.victoryScreen.classList.add('is-hidden');
      this.startMatch();
    });
    document.getElementById('btn-back-setup').addEventListener('click', () => {
      this.victoryScreen.classList.add('is-hidden');
      this.hudTop.classList.add('is-hidden');
      this.hudBottom.classList.add('is-hidden');
      this.setupScreen.classList.remove('is-hidden');
    });

    // Spacebar to roll during active human turn
    window.addEventListener('keydown', (e) => {
      if (e.code !== 'Space' || e.repeat) return;
      if (!this.canHumanAct()) return;
      if (this.anyModalOpen()) return;
      e.preventDefault();
      this.executeRoll();
    });
  }

  anyModalOpen() {
    const modals = [
      this.setupScreen,
      this.loadedDieModal,
      this.swapModal,
      this.shieldModal,
      this.victoryScreen,
      this.helpModal,
      document.getElementById('minigame-overlay'),
    ];
    return modals.some((m) => m && !m.classList.contains('is-hidden'));
  }

  currentPlayer() {
    return this.players[this.turnIndex];
  }

  canHumanAct() {
    const p = this.currentPlayer();
    return Boolean(p && !p.isBot && !this.busy && !this.gameOver && !this.anyModalOpen());
  }

  showToast(text, duration = 2600) {
    this.toastBanner.textContent = text;
    this.toastBanner.classList.remove('is-hidden');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.toastBanner.classList.add('is-hidden');
    }, duration);
  }

  startMatch() {
    this.matchId++;
    const currentMatch = this.matchId;
    this.boardConfig = BOARDS[this.selectedBoardSize];
    this.players = this.slotConfigs.slice(0, this.selectedPlayerCount).map((cfg, idx) => ({
      id: idx,
      name: cfg.name || cfg.defaultName,
      color: cfg.color,
      hex: cfg.hex,
      key: cfg.key,
      code: cfg.code,
      emoji: cfg.emoji,
      shape: cfg.shape,
      isBot: cfg.isBot,
      isChild: cfg.isChild,
      tile: 1,
      item: null,
      trialsWon: 0,
    }));

    this.turnIndex = 0;
    this.busy = false;
    this.gameOver = false;

    this.setupScreen.classList.add('is-hidden');
    this.victoryScreen.classList.add('is-hidden');
    this.hudTop.classList.remove('is-hidden');
    this.hudBottom.classList.remove('is-hidden');

    this.board3d.buildBoard(this.boardConfig, this.players);
    this.renderHUD();
    this.beginTurn(currentMatch);
  }

  getLeaderId() {
    let best = null;
    let bestTile = 1;
    for (const p of this.players) {
      if (p.tile > bestTile) {
        bestTile = p.tile;
        best = p.id;
      }
    }
    return best;
  }

  renderHUD() {
    const leaderId = this.getLeaderId();
    const cur = this.currentPlayer();

    this.playersBar.innerHTML = this.players
      .map((p, idx) => {
        const isTurn = idx === this.turnIndex;
        const item = p.item ? ITEMS[p.item] : null;
        return `
          <div class="player-chip ${isTurn ? 'active' : ''}">
            <div class="chip-avatar" style="background:${p.color}">
              ${leaderId === p.id ? '<span class="chip-crown">👑</span>' : ''}
              <span>${p.emoji}</span>
            </div>
            <div class="chip-info">
              <div class="chip-name">${p.name}</div>
              <div class="chip-meta">
                <span>Tile ${p.tile}</span>
                <span class="chip-key">${p.isBot ? 'BOT' : p.key}</span>
                ${p.isChild ? '<span class="chip-age" title="Child Difficulty &amp; Duel Boost">🧒</span>' : ''}
              </div>
            </div>
            ${item ? `<div class="chip-item" title="${item.name}: ${item.desc}">${item.icon}</div>` : ''}
          </div>
        `;
      })
      .join('');

    if (!cur) return;

    this.turnDot.style.background = cur.color;
    this.turnDot.style.color = cur.color;
    this.turnName.textContent = `${cur.emoji} ${cur.name}${cur.isBot ? ' (AI Bot)' : "'s Turn"}`;
    this.turnStatus.textContent = `Tile ${cur.tile} / ${this.boardConfig.size}${
      cur.isBot ? ' • Thinking...' : ' • Ready to roll!'
    }`;

    const held = cur.item ? ITEMS[cur.item] : null;
    if (held) {
      this.itemSlot.classList.remove('is-hidden');
      this.itemIcon.textContent = held.icon;
      this.itemLabel.textContent = held.passive ? `${held.name} (Auto)` : `Use ${held.name}`;
      this.btnUseItem.disabled = held.passive || cur.isBot || this.busy;
      this.btnUseItem.title = held.desc;
    } else {
      this.itemSlot.classList.add('is-hidden');
    }

    this.btnRoll.disabled = cur.isBot || this.busy || this.gameOver;
    this.btnRollText.textContent = cur.isBot ? 'BOT TURN...' : 'ROLL DICE';
  }

  async beginTurn(expectedMatch) {
    if (expectedMatch !== this.matchId || this.gameOver) return;
    const p = this.currentPlayer();
    this.busy = false;
    this.renderHUD();
    this.board3d.focusTile(p.tile);

    if (p.isBot) {
      this.busy = true;
      this.renderHUD();
      await sleep(550);
      if (expectedMatch !== this.matchId) return;

      // Smart bot item decision
      if (p.item === 'swap') {
        const leader = this.players.reduce((a, b) => (b.tile > a.tile ? b : a), p);
        if (leader.id !== p.id && leader.tile - p.tile >= 8) {
          p.item = null;
          await this.performSwap(p, leader);
          if (expectedMatch !== this.matchId) return;
        }
      }

      if (p.item === 'double') {
        p.item = null;
        this.showToast(`🤖 ${p.name} used Double Dice! 🎲🎲`);
        this.busy = false;
        await this.executeRoll([this.randDie(), this.randDie()]);
        return;
      }

      if (p.item === 'loaded') {
        // Aim for a nearby ladder or summit if within 1..6
        let pick = 6;
        for (let d = 1; d <= 6; d++) {
          const dest = p.tile + d;
          if (dest === this.boardConfig.size || this.boardConfig.ladders.some((l) => l.start === dest)) {
            pick = d;
            break;
          }
        }
        p.item = null;
        this.showToast(`🤖 ${p.name} used Loaded Die (${pick})! 🎯`);
        this.busy = false;
        await this.executeRoll([pick]);
        return;
      }

      this.busy = false;
      await this.executeRoll();
    }
  }

  randDie() {
    return 1 + Math.floor(Math.random() * 6);
  }

  handleUseItem() {
    const p = this.currentPlayer();
    if (!p || !p.item) return;
    const item = ITEMS[p.item];
    if (item.passive) return;

    if (p.item === 'loaded') {
      this.loadedDieModal.classList.remove('is-hidden');
    } else if (p.item === 'double') {
      p.item = null;
      this.renderHUD();
      this.showToast(`🎲🎲 ${p.name} activated Double Dice!`);
      this.executeRoll([this.randDie(), this.randDie()]);
    } else if (p.item === 'swap') {
      this.openSwapModal(p);
    }
  }

  openSwapModal(player) {
    const others = this.players.filter((o) => o.id !== player.id);
    this.swapTargetsEl.innerHTML = others
      .map(
        (o) => `
        <button class="swap-target-btn" data-id="${o.id}">
          <span>${o.emoji} ${o.name}</span>
          <span style="color:#ffe184">Tile ${o.tile}</span>
        </button>`
      )
      .join('');

    this.swapTargetsEl.querySelectorAll('.swap-target-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const target = this.players.find((o) => o.id === Number(btn.dataset.id));
        this.swapModal.classList.add('is-hidden');
        if (!target) return;
        player.item = null;
        this.busy = true;
        this.renderHUD();
        await this.performSwap(player, target);
        this.busy = false;
        this.renderHUD();
      });
    });

    this.swapModal.classList.remove('is-hidden');
  }

  async performSwap(playerA, playerB) {
    this.showToast(`🔄 ${playerA.name} swapped tiles with ${playerB.name}!`);
    sfx.ladderClimb();
    const tmp = playerA.tile;
    playerA.tile = playerB.tile;
    playerB.tile = tmp;
    await this.board3d.animateTeleportSwap(playerA, playerB, this.players);
    this.renderHUD();
  }

  awardRandomItem(player, forceItem = null) {
    if (player.item && !forceItem) return null;
    const chosen = forceItem || ITEM_POOL[Math.floor(Math.random() * ITEM_POOL.length)];
    player.item = chosen;
    this.renderHUD();
    return ITEMS[chosen];
  }

  askUseShield(player, snake) {
    return new Promise((resolve) => {
      document.getElementById('shield-desc').textContent = `${player.name} landed on a Tile ${snake.head} Cobra (drops to ${snake.tail})! Use your Snake Shield to escape automatically, or save it and face the Snake Trial?`;
      this.shieldModal.classList.remove('is-hidden');

      const btnUse = document.getElementById('btn-shield-use');
      const btnSave = document.getElementById('btn-shield-save');

      const finish = (useIt) => {
        btnUse.removeEventListener('click', onUse);
        btnSave.removeEventListener('click', onSave);
        this.shieldModal.classList.add('is-hidden');
        resolve(useIt);
      };
      const onUse = () => finish(true);
      const onSave = () => finish(false);

      btnUse.addEventListener('click', onUse);
      btnSave.addEventListener('click', onSave);
    });
  }

  async executeRoll(forcedValues = null) {
    if (this.busy || this.gameOver) return;
    const expectedMatch = this.matchId;
    this.busy = true;
    const player = this.currentPlayer();
    const prevLeaderId = this.getLeaderId();
    this.renderHUD();

    const diceValues = forcedValues || [this.randDie()];
    const total = diceValues.reduce((a, b) => a + b, 0);

    this.turnStatus.textContent = `Rolling ${diceValues.length === 2 ? 'Double Dice' : 'Die'}...`;
    await this.board3d.rollDice3D(diceValues, player.tile);
    if (expectedMatch !== this.matchId) return;

    const label = diceValues.length === 2 ? `${diceValues[0]} + ${diceValues[1]} = ${total}` : `${total}`;
    this.showToast(`${player.emoji} ${player.name} rolled a ${label}!`, 2100);
    this.turnStatus.textContent = `Moving ${total} spaces...`;

    const targetTile = Math.min(this.boardConfig.size, player.tile + total);
    await this.board3d.movePawnStepByStep(player, player.tile, targetTile, this.players);
    if (expectedMatch !== this.matchId) return;
    this.renderHUD();

    let extraTurn = false;

    // 1. Check Final Summit Boss Tile
    if (player.tile === this.boardConfig.size) {
      const wonBoss = await this.resolveBossTile(player, expectedMatch);
      if (expectedMatch !== this.matchId) return;
      if (wonBoss) {
        this.triggerVictory(player);
        return;
      }
    } else {
      // 2. Check Ladder
      const ladder = this.boardConfig.ladders.find((l) => l.start === player.tile);
      // 3. Check Snake
      const snake = this.boardConfig.snakes.find((s) => s.head === player.tile);
      // 4. Check Special Tile
      const special = this.boardConfig.specials[player.tile];

      if (ladder) {
        await this.resolveLadder(player, ladder, expectedMatch);
      } else if (snake) {
        await this.resolveSnake(player, snake, expectedMatch);
      } else if (special) {
        extraTurn = await this.resolveSpecialTile(player, special, expectedMatch);
      }

      if (expectedMatch !== this.matchId) return;

      // 5. Check Landing on Another Player -> Automatic PvP Duel!
      if (player.tile > 1 && player.tile < this.boardConfig.size) {
        const rival = this.players.find((o) => o.id !== player.id && o.tile === player.tile);
        if (rival) {
          await this.resolveDuel(player, rival, expectedMatch, true);
        }
      }
    }

    if (expectedMatch !== this.matchId || this.gameOver) return;

    // Check if someone seized the 1st-place crown!
    const newLeaderId = this.getLeaderId();
    if (newLeaderId === player.id && prevLeaderId !== null && prevLeaderId !== player.id) {
      this.showToast(`👑 ${player.name} seized the Leader’s Crown!`, 2200);
    }

    this.board3d.syncAllPawns(this.players);
    this.renderHUD();

    await sleep(420);
    if (expectedMatch !== this.matchId || this.gameOver) return;

    if (!extraTurn) {
      this.turnIndex = (this.turnIndex + 1) % this.players.length;
    } else {
      this.showToast(`🌟 ${player.name} gets a BONUS ROLL!`, 2000);
    }
    this.beginTurn(expectedMatch);
  }

  async resolveLadder(player, ladder, expectedMatch) {
    this.showToast(`🪜 ${player.name} found a Ladder (${ladder.start} → ${ladder.end})! Beat the trial to climb!`, 2400);
    await sleep(600);
    if (expectedMatch !== this.matchId) return;

    let won = false;
    let cleanWin = false;

    if (player.isBot) {
      const chance = ladder.tier >= 2 ? 0.65 : 0.78;
      won = Math.random() < chance;
      cleanWin = won && Math.random() < 0.45;
      this.showToast(
        won
          ? `🤖 ${player.name} cleared the Ladder Trial and climbs to ${ladder.end}!`
          : `🤖 ${player.name} slipped on the Ladder Trial and stays on ${ladder.start}.`,
        2400
      );
      await sleep(900);
    } else {
      const res = await this.minigames.runLadderTrial(player, ladder.tier);
      won = res.won;
      cleanWin = res.cleanWin;
    }

    if (expectedMatch !== this.matchId) return;

    if (won) {
      player.trialsWon++;
      if (cleanWin && !player.item) {
        const item = this.awardRandomItem(player);
        if (item) this.showToast(`🎁 Clean win! ${player.name} earned ${item.icon} ${item.name}!`, 2600);
      }
      await this.board3d.animateLadderClimb(player, ladder, this.players);
      this.renderHUD();
    }
  }

  async resolveSnake(player, snake, expectedMatch) {
    this.board3d.triggerSnakeLunge(snake.head);
    sfx.snakeHiss();
    this.showToast(`🐍 AMBUSH! ${player.name} disturbed a Cobra (${snake.head} → ${snake.tail})!`, 2400);
    await sleep(650);
    if (expectedMatch !== this.matchId) return;

    // Check Snake Shield
    if (player.item === 'shield') {
      const useShield = player.isBot ? true : await this.askUseShield(player, snake);
      if (expectedMatch !== this.matchId) return;
      if (useShield) {
        player.item = null;
        sfx.shieldBlock();
        this.showToast(`🛡️ ${player.name} used Snake Shield and escaped unharmed!`, 2500);
        this.renderHUD();
        await sleep(750);
        return;
      }
    }

    let escaped = false;
    if (player.isBot) {
      const chance = snake.tier === 3 ? 0.22 : snake.tier === 2 ? 0.32 : 0.42;
      escaped = Math.random() < chance;
      this.showToast(
        escaped
          ? `🤖 ${player.name} barely escaped the Cobra on Tile ${snake.head}!`
          : `🤖 ${player.name} was bitten and slides down to Tile ${snake.tail}!`,
        2400
      );
      await sleep(950);
    } else {
      const res = await this.minigames.runSnakeTrial(player, snake.tier);
      escaped = res.won;
    }

    if (expectedMatch !== this.matchId) return;

    if (escaped) {
      player.trialsWon++;
      if (!player.item) {
        const item = this.awardRandomItem(player);
        if (item) {
          this.showToast(`🏆 Snake Survivor! ${player.name} earned ${item.icon} ${item.name}!`, 2600);
        }
      }
    } else {
      await this.board3d.animateSnakeSlide(player, snake, this.players);
      this.renderHUD();
    }
  }

  async resolveBossTile(player, expectedMatch) {
    this.showToast(`👑 ${player.name} reached the Summit! Beat the Guardian Boss to win!`, 2600);
    await sleep(750);
    if (expectedMatch !== this.matchId) return false;

    let won = false;
    if (player.isBot) {
      won = Math.random() < 0.45;
      this.showToast(
        won
          ? `🤖👑 ${player.name} defeated the Temple Guardian!`
          : `🤖🔥 The Guardian repelled ${player.name} back 4 tiles!`,
        2400
      );
      await sleep(1000);
    } else {
      const res = await this.minigames.runBossTrial(player);
      won = res.won;
    }

    if (expectedMatch !== this.matchId) return false;

    if (!won) {
      const dropTo = Math.max(1, this.boardConfig.size - 4);
      this.board3d.shake(0.5);
      await this.board3d.movePawnStepByStep(player, player.tile, dropTo, this.players);
      this.renderHUD();
      return false;
    }
    return true;
  }

  async resolveSpecialTile(player, special, expectedMatch) {
    if (special === 'shield') {
      sfx.shieldBlock();
      if (player.item === 'shield') {
        const boost = Math.min(this.boardConfig.size - 1, player.tile + 2);
        this.showToast(`🛡️ Already shielded! ${player.name} dashes +2 spaces!`, 2300);
        await this.board3d.movePawnStepByStep(player, player.tile, boost, this.players);
      } else {
        this.awardRandomItem(player, 'shield');
        this.showToast(`🛡️ ${player.name} found a Snake Shield!`, 2300);
      }
      return false;
    }

    if (special === 'chaos') {
      return this.resolveChaosEvent(player, expectedMatch);
    }

    if (special === 'duel') {
      // Pick closest rival (or highest-tile rival)
      const others = this.players.filter((o) => o.id !== player.id);
      others.sort((a, b) => Math.abs(a.tile - player.tile) - Math.abs(b.tile - player.tile));
      await this.resolveDuel(player, others[0], expectedMatch, false);
      return false;
    }

    if (special === 'party') {
      await this.resolvePartyTrial(expectedMatch);
      return false;
    }

    return false;
  }

  async resolveChaosEvent(player, expectedMatch) {
    const roll = Math.floor(Math.random() * 4);
    if (roll === 0) {
      // Tailwind Extra Turn
      sfx.win();
      this.showToast(`❓ CHAOS: Temple Tailwind! ${player.name} gets an EXTRA ROLL!`, 2600);
      await sleep(900);
      return true;
    } else if (roll === 1) {
      // Free random Power-Up
      const item = this.awardRandomItem(player, ITEM_POOL[Math.floor(Math.random() * ITEM_POOL.length)]);
      sfx.hit();
      this.showToast(`❓ CHAOS: Treasure Chest! ${player.name} got ${item.icon} ${item.name}!`, 2600);
      await sleep(900);
      return false;
    } else if (roll === 2) {
      // Temple Earthquake! Everyone shifts slightly
      sfx.earthquake();
      this.board3d.shake(0.9);
      this.showToast('❓ CHAOS: TEMPLE EARTHQUAKE! Everyone shifts tiles!', 2600);
      await sleep(750);
      for (const p of this.players) {
        const delta = Math.random() < 0.5 ? 2 : -2;
        const dest = Math.max(1, Math.min(this.boardConfig.size - 1, p.tile + delta));
        p.tile = dest;
      }
      this.board3d.syncAllPawns(this.players);
      this.renderHUD();
      await sleep(600);
      return false;
    } else {
      // Warp swap with a random opponent
      const others = this.players.filter((o) => o.id !== player.id);
      const target = others[Math.floor(Math.random() * others.length)];
      this.showToast(`❓ CHAOS: Portal Warp! ${player.name} swaps with ${target.name}!`, 2600);
      await sleep(600);
      if (expectedMatch !== this.matchId) return false;
      await this.performSwap(player, target);
      return false;
    }
  }

  async resolveDuel(playerA, playerB, expectedMatch, fromCollision) {
    const reason = fromCollision
      ? `⚔️ ${playerA.name} landed on ${playerB.name}! 1v1 DUEL!`
      : `⚔️ DUEL TILE! ${playerA.name} challenges ${playerB.name}!`;
    this.showToast(reason, 2500);
    await sleep(750);
    if (expectedMatch !== this.matchId) return;

    let winner, loser;
    if (playerA.isBot && playerB.isBot) {
      winner = Math.random() < 0.5 ? playerA : playerB;
      loser = winner === playerA ? playerB : playerA;
      this.showToast(`🤖⚔️ ${winner.name} beat ${loser.name} in a Bot Duel!`, 2200);
      await sleep(900);
    } else {
      const res = await this.minigames.runDuelTrial(playerA, playerB);
      winner = res.winner;
      loser = res.loser;
    }

    if (expectedMatch !== this.matchId || !winner || !loser) return;

    winner.trialsWon++;
    const winDest = Math.min(this.boardConfig.size - 1, winner.tile + 3);
    const loseDest = Math.max(1, loser.tile - 2);
    await this.board3d.movePawnStepByStep(winner, winner.tile, winDest, this.players);
    await this.board3d.movePawnStepByStep(loser, loser.tile, loseDest, this.players);
    this.renderHUD();
  }

  async resolvePartyTrial(expectedMatch) {
    this.showToast('⭐ PARTY TILE! All explorers compete on one keyboard!', 2600);
    await sleep(750);
    if (expectedMatch !== this.matchId) return;

    const anyHuman = this.players.some((p) => !p.isBot);
    let winner;
    if (!anyHuman) {
      winner = this.players[Math.floor(Math.random() * this.players.length)];
      this.showToast(`🤖⭐ ${winner.name} won the All-Play Bot Party Trial!`, 2200);
      await sleep(900);
    } else {
      const res = await this.minigames.runPartyTrial(this.players);
      winner = res.winner;
    }

    if (expectedMatch !== this.matchId || !winner) return;

    winner.trialsWon++;
    const boostDest = Math.min(this.boardConfig.size - 1, winner.tile + 4);
    await this.board3d.movePawnStepByStep(winner, winner.tile, boostDest, this.players);
    const item = this.awardRandomItem(winner);
    if (item) {
      this.showToast(`⭐ ${winner.name} jumps +4 tiles and receives ${item.icon} ${item.name}!`, 2600);
    }
    this.renderHUD();
  }

  triggerVictory(winner) {
    this.gameOver = true;
    this.busy = false;
    sfx.victoryFanfare();

    const sorted = [...this.players].sort((a, b) => b.tile - a.tile || b.trialsWon - a.trialsWon);
    document.getElementById('victory-title').textContent = `${winner.emoji} ${winner.name} Wins!`;
    document.getElementById('victory-subtitle').textContent = `Conquered Tile ${this.boardConfig.size} and defeated the Temple Guardian!`;

    document.getElementById('victory-standings').innerHTML = sorted
      .map(
        (p, idx) => `
        <div class="standing-row" style="border-left: 5px solid ${p.color}">
          <span>#${idx + 1} ${p.emoji} ${p.name}</span>
          <span style="color:#ffe184">Tile ${p.tile} • ${p.trialsWon} Trials Won</span>
        </div>`
      )
      .join('');

    this.victoryScreen.classList.remove('is-hidden');
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new GameApp();
});
