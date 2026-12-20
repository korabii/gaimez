/**
 * Main UI controller for Christmas Coloring Book.
 */

import { COLORING_PAGES } from './pages.js';
import { NORMAL_COLORS, SPARKLY_COLORS, BRUSH_SIZES } from './palettes.js';
import { CHRISTMAS_SHAPES, STAMP_SIZES } from './shapes.js';
import { ColoringEngine } from './canvasEngine.js';
import { soundFX } from './audio.js';

// DOM Elements
const paintCanvas = document.getElementById('paint-canvas');
const sparkleCanvas = document.getElementById('sparkle-canvas');
const lineArtCanvas = document.getElementById('lineart-canvas');
const fxCanvas = document.getElementById('fx-canvas');

const btnPages = document.getElementById('btn-pages');
const btnUndo = document.getElementById('btn-undo');
const btnRedo = document.getElementById('btn-redo');
const btnClear = document.getElementById('btn-clear');
const btnSave = document.getElementById('btn-save');
const btnSound = document.getElementById('btn-sound');
const soundIcon = document.getElementById('sound-icon');

const currentPageEmoji = document.getElementById('current-page-emoji');
const currentPageTitle = document.getElementById('current-page-title');

const toolButtons = Array.from(document.querySelectorAll('.tool-btn'));
const sizeGroup = document.getElementById('brush-sizes');
const sizeButtons = Array.from(document.querySelectorAll('.size-btn'));
const btnMagicLines = document.getElementById('btn-magic-lines');
const magicStateEl = document.getElementById('magic-state');

const tabNormal = document.getElementById('tab-normal');
const tabSparkly = document.getElementById('tab-sparkly');
const swatchStrip = document.getElementById('color-swatches');
const colorTray = document.getElementById('color-tray');
const shapeTray = document.getElementById('shape-tray');
const shapeStrip = document.getElementById('shape-strip');
const btnColorIt = document.getElementById('btn-color-it');

const galleryModal = document.getElementById('gallery-modal');
const galleryGrid = document.getElementById('gallery-grid');
const btnCloseGallery = document.getElementById('btn-close-gallery');

const clearModal = document.getElementById('clear-modal');
const btnClearCancel = document.getElementById('btn-clear-cancel');
const btnClearConfirm = document.getElementById('btn-clear-confirm');

const toastEl = document.getElementById('toast');

// App State
let activePaletteMode = 'normal'; // 'normal' | 'sparkly'
let selectedColor = NORMAL_COLORS[0];
let selectedShape = CHRISTMAS_SHAPES[0];
let activeSizeId = 'medium';
let activeTool = 'fill';
let lastPaintTool = 'fill';
let hasPickedInitialPage = false;
let toastTimer = null;

// Initialize Coloring Engine
const engine = new ColoringEngine({
  paintCanvas,
  sparkleCanvas,
  lineArtCanvas,
  fxCanvas,
  onHistoryChange: (canUndo, canRedo) => {
    btnUndo.disabled = !canUndo;
    btnRedo.disabled = !canRedo;
  },
});

/* ==========================================================================
   TOAST HELPER
   ========================================================================== */
function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.remove('is-hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.add('is-hidden');
  }, 2400);
}

/* ==========================================================================
   TOOLS, BRUSH SIZES & MAGIC LINES
   ========================================================================== */
function setTool(tool) {
  activeTool = tool;
  if (tool === 'fill' || tool === 'brush') {
    lastPaintTool = tool;
  }
  engine.setTool(tool);

  toolButtons.forEach((btn) => {
    const isSelected = btn.dataset.tool === tool;
    btn.classList.toggle('is-active', isSelected);
    btn.setAttribute('aria-pressed', String(isSelected));
  });

  sizeGroup.classList.toggle('is-dimmed', tool === 'fill');

  // Show Christmas Shapes tray when Shapes tool is active, otherwise show Colors tray
  const isStamp = tool === 'stamp';
  colorTray.classList.toggle('is-hidden', isStamp);
  shapeTray.classList.toggle('is-hidden', !isStamp);
}

toolButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    setTool(btn.dataset.tool);
    soundFX.playClick(btn.dataset.tool === 'stamp' ? 760 : 580);
  });
});

sizeButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    activeSizeId = btn.dataset.size;
    const brushDef = BRUSH_SIZES.find((s) => s.id === activeSizeId) || BRUSH_SIZES[1];
    const stampDef = STAMP_SIZES.find((s) => s.id === activeSizeId) || STAMP_SIZES[1];
    engine.setBrushRadius(brushDef.radius);
    engine.setStampScale(stampDef.scale);

    sizeButtons.forEach((b) => b.classList.toggle('is-active', b === btn));

    // If child taps a size while on Fill, switch right into Brush!
    if (activeTool === 'fill') {
      setTool('brush');
    }
    soundFX.playClick(640);
  });
});

btnMagicLines.addEventListener('click', () => {
  const next = !engine.magicLines;
  engine.setMagicLines(next);
  btnMagicLines.classList.toggle('is-on', next);
  btnMagicLines.setAttribute('aria-pressed', String(next));
  magicStateEl.textContent = next ? 'ON' : 'OFF';

  if (activeTool !== 'brush') {
    setTool('brush');
  }
  soundFX.playClick(next ? 740 : 480);
});

/* ==========================================================================
   COLOR PALETTES (NORMAL & SPARKLY)
   ========================================================================== */
function renderSwatches() {
  const list = activePaletteMode === 'sparkly' ? SPARKLY_COLORS : NORMAL_COLORS;
  swatchStrip.innerHTML = '';

  list.forEach((col) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'swatch-btn';
    if (col.sparkly) btn.classList.add('is-sparkly');
    if (selectedColor.id === col.id) btn.classList.add('is-selected');
    if (col.hex.toLowerCase() === '#ffffff' || col.id === 'sunny-yellow' || col.id === 'warm-peach') {
      btn.dataset.light = 'true';
    }

    btn.style.background = col.swatch || col.hex;
    btn.title = col.name;
    btn.setAttribute('aria-label', col.name);
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', String(selectedColor.id === col.id));

    btn.addEventListener('click', () => {
      selectedColor = col;
      engine.setColor(col);

      // Automatically leave Eraser when picking a new color
      if (activeTool === 'eraser') {
        setTool(lastPaintTool);
      }

      Array.from(swatchStrip.children).forEach((el, idx) => {
        const match = list[idx].id === col.id;
        el.classList.toggle('is-selected', match);
        el.setAttribute('aria-checked', String(match));
      });

      soundFX.playClick(col.sparkly ? 860 : 540);
    });

    swatchStrip.appendChild(btn);
  });
}

function setPaletteMode(mode) {
  if (activePaletteMode === mode) return;
  activePaletteMode = mode;

  tabNormal.classList.toggle('is-active', mode === 'normal');
  tabNormal.setAttribute('aria-selected', String(mode === 'normal'));
  tabSparkly.classList.toggle('is-active', mode === 'sparkly');
  tabSparkly.setAttribute('aria-selected', String(mode === 'sparkly'));

  // Auto-select the first color of the newly chosen palette so kids immediately paint in that mode!
  const list = mode === 'sparkly' ? SPARKLY_COLORS : NORMAL_COLORS;
  if (!list.some((c) => c.id === selectedColor.id)) {
    selectedColor = list[0];
    engine.setColor(selectedColor);
  }
  if (activeTool === 'eraser') {
    setTool(lastPaintTool);
  }

  renderSwatches();
  soundFX.playClick(mode === 'sparkly' ? 920 : 520);
}

tabNormal.addEventListener('click', () => setPaletteMode('normal'));
tabSparkly.addEventListener('click', () => setPaletteMode('sparkly'));

/* ==========================================================================
   CHRISTMAS SHAPES PICKER (EXTEND ANY PICTURE!)
   ========================================================================== */
function renderShapeButtons() {
  shapeStrip.innerHTML = '';

  CHRISTMAS_SHAPES.forEach((shape) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'shape-btn';
    if (selectedShape.id === shape.id) btn.classList.add('is-selected');
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', String(selectedShape.id === shape.id));
    btn.title = shape.name;

    const emoji = document.createElement('span');
    emoji.className = 'shape-emoji';
    emoji.setAttribute('aria-hidden', 'true');
    emoji.textContent = shape.emoji;

    const label = document.createElement('span');
    label.className = 'shape-name';
    label.textContent = shape.name;

    btn.appendChild(emoji);
    btn.appendChild(label);

    btn.addEventListener('click', () => {
      selectedShape = shape;
      engine.setStampShape(shape);
      Array.from(shapeStrip.children).forEach((el, idx) => {
        const match = CHRISTMAS_SHAPES[idx].id === shape.id;
        el.classList.toggle('is-selected', match);
        el.setAttribute('aria-checked', String(match));
      });
      soundFX.playClick(760);
    });

    shapeStrip.appendChild(btn);
  });
}

btnColorIt.addEventListener('click', () => {
  setTool(lastPaintTool || 'fill');
  soundFX.playClick(620);
});

/* ==========================================================================
   GALLERY PICKER
   ========================================================================== */
function selectPage(page) {
  engine.loadPage(page);
  currentPageEmoji.textContent = page.emoji;
  currentPageTitle.textContent = page.title;

  // For Free Draw Card, default cleanly to Brush + Free Coloring!
  if (page.id === 'card') {
    setTool('brush');
  }

  hasPickedInitialPage = true;
  galleryModal.classList.add('is-hidden');
  btnCloseGallery.classList.remove('is-hidden');
  soundFX.playClick(680);
}

function openGallery() {
  galleryGrid.innerHTML = '';

  COLORING_PAGES.forEach((page) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'page-card';
    if (engine.currentPage && engine.currentPage.id === page.id && hasPickedInitialPage) {
      card.classList.add('is-current');
    }

    const img = document.createElement('img');
    img.className = 'page-thumb';
    img.alt = page.title;
    img.src = engine.renderPagePreview(page, 320, 240);

    const title = document.createElement('span');
    title.className = 'page-card-title';
    title.textContent = `${page.emoji} ${page.title}`;

    card.appendChild(img);
    card.appendChild(title);

    if (engine.hasPageProgress(page.id)) {
      const badge = document.createElement('span');
      badge.className = 'page-colored-tag';
      badge.textContent = '★ Colored';
      card.appendChild(badge);
    }

    card.addEventListener('click', () => selectPage(page));
    galleryGrid.appendChild(card);
  });

  btnCloseGallery.classList.toggle('is-hidden', !hasPickedInitialPage);
  galleryModal.classList.remove('is-hidden');
}

btnPages.addEventListener('click', () => {
  soundFX.playClick(600);
  openGallery();
});

btnCloseGallery.addEventListener('click', () => {
  galleryModal.classList.add('is-hidden');
  soundFX.playClick(500);
});

galleryModal.addEventListener('click', (e) => {
  if (e.target === galleryModal && hasPickedInitialPage) {
    galleryModal.classList.add('is-hidden');
  }
});

/* ==========================================================================
   TOP BAR ACTIONS (UNDO, REDO, CLEAR, SAVE, SOUND)
   ========================================================================== */
btnUndo.addEventListener('click', () => engine.undo());
btnRedo.addEventListener('click', () => engine.redo());

btnClear.addEventListener('click', () => {
  soundFX.playClick(460);
  clearModal.classList.remove('is-hidden');
});

btnClearCancel.addEventListener('click', () => {
  clearModal.classList.add('is-hidden');
  soundFX.playClick(560);
});

btnClearConfirm.addEventListener('click', () => {
  clearModal.classList.add('is-hidden');
  engine.clearPage();
  soundFX.playClear();
  showToast('❄️ Fresh snowy page ready!');
});

clearModal.addEventListener('click', (e) => {
  if (e.target === clearModal) {
    clearModal.classList.add('is-hidden');
  }
});

btnSave.addEventListener('click', () => {
  const dataUrl = engine.exportPNG();
  const slug = engine.currentPage ? engine.currentPage.id : 'christmas';
  const link = document.createElement('a');
  link.download = `christmas-coloring-${slug}.png`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  link.remove();

  engine.triggerCelebration();
  soundFX.playCelebrate();
  showToast('🎉 Picture saved! Great job!');
});

function syncSoundIcon() {
  soundIcon.textContent = soundFX.muted ? '🔇' : '🔊';
  btnSound.setAttribute('aria-label', soundFX.muted ? 'Unmute sound' : 'Mute sound');
}

btnSound.addEventListener('click', () => {
  soundFX.toggleMute();
  syncSoundIcon();
});

// Keyboard shortcuts for desktop users (Ctrl/Cmd+Z undo, Ctrl/Cmd+Y redo)
window.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
    e.preventDefault();
    if (e.shiftKey) engine.redo();
    else engine.undo();
  } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
    e.preventDefault();
    engine.redo();
  }
});

/* ==========================================================================
   INITIAL BOOT
   ========================================================================== */
syncSoundIcon();
setTool('fill');
engine.setColor(selectedColor);
engine.setStampShape(selectedShape);
renderSwatches();
renderShapeButtons();

// Pre-load Jolly Santa behind the welcome gallery picker so canvas is ready immediately
engine.loadPage(COLORING_PAGES[0]);
currentPageEmoji.textContent = COLORING_PAGES[0].emoji;
currentPageTitle.textContent = COLORING_PAGES[0].title;
openGallery();
