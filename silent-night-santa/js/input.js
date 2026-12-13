// Unified Keyboard + Mobile Touch Controller

export class InputController {
  constructor({ joystickZone, joystickKnob, tiptoeBtn, hideBtn, interactBtn, onActionTap, onFeedCarrot }) {
    this.keys = new Set();
    this.touchVec = { x: 0, y: 0 };
    this.touchId = null;
    this.joystickCenter = { x: 0, y: 0 };
    this.joystickRadius = 46;

    this.tiptoeToggle = false;
    this.hideToggle = false;
    this.interactTouchHeld = false;

    this.onActionTap = onActionTap;
    this.onFeedCarrot = onFeedCarrot;

    this.joystickZone = joystickZone;
    this.joystickKnob = joystickKnob;
    this.tiptoeBtn = tiptoeBtn;
    this.hideBtn = hideBtn;
    this.interactBtn = interactBtn;

    this._bindKeyboard();
    this._bindTouch();
  }

  _bindKeyboard() {
    window.addEventListener('keydown', (e) => {
      const code = e.code;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
        e.preventDefault();
      }
      if (code === 'KeyC' && !e.repeat) {
        this.tiptoeToggle = !this.tiptoeToggle;
        this._syncVisuals();
      }
      if (code === 'KeyF' && !e.repeat) {
        this.hideToggle = !this.hideToggle;
        this._syncVisuals();
      }
      if ((code === 'Space' || code === 'KeyE') && !e.repeat && this.onActionTap) {
        this.onActionTap();
      }
      if (code === 'KeyQ' && !e.repeat && this.onFeedCarrot) {
        this.onFeedCarrot();
      }
      this.keys.add(code);
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    window.addEventListener('blur', () => {
      this.keys.clear();
      this.interactTouchHeld = false;
      this._resetJoystick();
    });
  }

  _bindTouch() {
    if (this.joystickZone) {
      const onStart = (e) => {
        if (this.touchId !== null) return;
        const touch = e.changedTouches[0];
        if (!touch) return;
        e.preventDefault();
        this.touchId = touch.identifier;
        const rect = this.joystickZone.getBoundingClientRect();
        this.joystickCenter = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
        this.joystickRadius = Math.max(36, rect.width * 0.36);
        this._updateJoystick(touch.clientX, touch.clientY);
      };
      const onMove = (e) => {
        if (this.touchId === null) return;
        for (const t of e.changedTouches) {
          if (t.identifier === this.touchId) {
            e.preventDefault();
            this._updateJoystick(t.clientX, t.clientY);
            break;
          }
        }
      };
      const onEnd = (e) => {
        if (this.touchId === null) return;
        for (const t of e.changedTouches) {
          if (t.identifier === this.touchId) {
            this._resetJoystick();
            break;
          }
        }
      };
      this.joystickZone.addEventListener('touchstart', onStart, { passive: false });
      window.addEventListener('touchmove', onMove, { passive: false });
      window.addEventListener('touchend', onEnd);
      window.addEventListener('touchcancel', onEnd);
    }

    if (this.tiptoeBtn) {
      this.tiptoeBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        this.tiptoeToggle = !this.tiptoeToggle;
        this._syncVisuals();
      });
    }

    if (this.hideBtn) {
      this.hideBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        this.hideToggle = !this.hideToggle;
        this._syncVisuals();
      });
    }

    if (this.interactBtn) {
      const press = (e) => {
        e.preventDefault();
        this.interactTouchHeld = true;
        this.interactBtn.classList.add('is-pressed');
        if (this.onActionTap) this.onActionTap();
      };
      const release = () => {
        this.interactTouchHeld = false;
        this.interactBtn.classList.remove('is-pressed');
      };
      this.interactBtn.addEventListener('pointerdown', press);
      window.addEventListener('pointerup', release);
      window.addEventListener('pointercancel', release);
    }
  }

  _updateJoystick(clientX, clientY) {
    const dx = clientX - this.joystickCenter.x;
    const dy = clientY - this.joystickCenter.y;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, this.joystickRadius);
    const angle = Math.atan2(dy, dx);
    const nx = dist > 6 ? (Math.cos(angle) * clamped) / this.joystickRadius : 0;
    const ny = dist > 6 ? (Math.sin(angle) * clamped) / this.joystickRadius : 0;

    this.touchVec.x = nx;
    this.touchVec.y = ny;

    if (this.joystickKnob) {
      this.joystickKnob.style.transform = `translate(${nx * this.joystickRadius}px, ${ny * this.joystickRadius}px)`;
    }
  }

  _resetJoystick() {
    this.touchId = null;
    this.touchVec.x = 0;
    this.touchVec.y = 0;
    if (this.joystickKnob) this.joystickKnob.style.transform = 'translate(0px, 0px)';
  }

  _syncVisuals() {
    if (this.tiptoeBtn) {
      this.tiptoeBtn.classList.toggle('is-active', this.tiptoeToggle);
      this.tiptoeBtn.setAttribute('aria-pressed', String(this.tiptoeToggle));
    }
    if (this.hideBtn) {
      this.hideBtn.classList.toggle('is-active', this.hideToggle);
      this.hideBtn.setAttribute('aria-pressed', String(this.hideToggle));
    }
  }

  setHiding(val) {
    this.hideToggle = val;
    this._syncVisuals();
  }

  getMoveVector() {
    let x = 0;
    let z = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) z -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) z += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) x -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) x += 1;

    if (x !== 0 || z !== 0) {
      const len = Math.hypot(x, z);
      return { x: x / len, z: z / len };
    }
    return { x: this.touchVec.x, z: this.touchVec.y };
  }

  isTiptoeing() {
    return this.tiptoeToggle || this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
  }

  isHiding() {
    return this.hideToggle;
  }

  isInteracting() {
    return this.interactTouchHeld || this.keys.has('Space') || this.keys.has('KeyE');
  }

  reset() {
    this.tiptoeToggle = false;
    this.hideToggle = false;
    this.interactTouchHeld = false;
    this._resetJoystick();
    this._syncVisuals();
  }
}
