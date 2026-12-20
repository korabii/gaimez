/**
 * 12 kid-friendly Christmas shapes that kids can stamp onto any coloring page
 * to extend and customize their picture—then fill or brush-color just like
 * the built-in coloring book outlines!
 *
 * Each shape is centered around (0, 0) in a ~[-75..75] logical box and drawn
 * cleanly at any scale with consistent coloring-book outline thickness.
 */

import { OUTLINE_COLOR } from './pages.js';

export const STAMP_SIZES = [
  { id: 'small',  label: 'Small',  scale: 0.72 },
  { id: 'medium', label: 'Medium', scale: 1.05 },
  { id: 'jumbo',  label: 'Big',    scale: 1.48 },
];

function makeHelpers(ctx, scale, mode) {
  // mode: 'lineart' (punch out + stroke), 'mask' (solid silhouette fill to clear paint underneath), 'preview' (dashed ghost)
  const lw = Math.max(4.2, 6.5 / scale);

  const prepStroke = (w = lw) => {
    ctx.strokeStyle = mode === 'preview' ? 'rgba(43, 30, 26, 0.72)' : OUTLINE_COLOR;
    ctx.lineWidth = w;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  };

  const shape = (buildPath, w = lw) => {
    ctx.save();
    ctx.beginPath();
    buildPath(ctx);
    if (mode === 'mask') {
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = w;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
    } else if (mode === 'preview') {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.fill();
      prepStroke(w);
      ctx.stroke();
    } else {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = '#000000';
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      prepStroke(w);
      ctx.stroke();
    }
    ctx.restore();
  };

  const stroke = (buildPath, w = lw) => {
    if (mode === 'mask') return;
    ctx.save();
    ctx.beginPath();
    buildPath(ctx);
    prepStroke(w);
    ctx.stroke();
    ctx.restore();
  };

  const solid = (buildPath, color = OUTLINE_COLOR) => {
    if (mode === 'mask') return;
    ctx.save();
    ctx.beginPath();
    buildPath(ctx);
    ctx.fillStyle = mode === 'preview' ? 'rgba(43, 30, 26, 0.72)' : color;
    ctx.fill();
    ctx.restore();
  };

  const clipped = (clipPath, detailFn, w = lw) => {
    if (mode === 'mask') {
      shape(clipPath, w);
      return;
    }
    if (mode === 'lineart') {
      ctx.save();
      ctx.beginPath();
      clipPath(ctx);
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = '#000000';
      ctx.fill();
      ctx.restore();
    } else if (mode === 'preview') {
      ctx.save();
      ctx.beginPath();
      clipPath(ctx);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.beginPath();
    clipPath(ctx);
    ctx.clip();
    detailFn(ctx);
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    clipPath(ctx);
    prepStroke(w);
    ctx.stroke();
    ctx.restore();
  };

  const roundedRect = (c, x, y, w, h, r) => {
    const rad = Math.min(r, w / 2, h / 2);
    c.moveTo(x + rad, y);
    c.arcTo(x + w, y, x + w, y + h, rad);
    c.arcTo(x + w, y + h, x, y + h, rad);
    c.arcTo(x, y + h, x, y, rad);
    c.arcTo(x, y, x + w, y, rad);
    c.closePath();
  };

  const star = (c, cx, cy, outerR, innerR = outerR * 0.46) => {
    const step = Math.PI / 5;
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = -Math.PI / 2 + i * step;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) c.moveTo(x, y);
      else c.lineTo(x, y);
    }
    c.closePath();
  };

  return { shape, stroke, solid, clipped, roundedRect, star, lw };
}

function drawStampStar(h) {
  h.shape((c) => h.star(c, 0, 2, 68, 31));
}

function drawStampSnowflake(h) {
  h.shape((c) => {
    const petals = 6;
    const steps = 60;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const rad = 66 * (0.62 + 0.38 * Math.cos(a * petals));
      const x = Math.cos(a) * rad;
      const y = Math.sin(a) * rad;
      if (i === 0) c.moveTo(x, y);
      else c.lineTo(x, y);
    }
    c.closePath();
  });
  h.shape((c) => c.arc(0, 0, 19, 0, Math.PI * 2));
}

function drawStampGift(h) {
  // Bow loops
  h.shape((c) => {
    c.moveTo(0, -34);
    c.bezierCurveTo(-42, -78, -54, -26, 0, -32);
    c.closePath();
  });
  h.shape((c) => {
    c.moveTo(0, -34);
    c.bezierCurveTo(42, -78, 54, -26, 0, -32);
    c.closePath();
  });
  // Box body + ribbons
  h.clipped(
    (c) => h.roundedRect(c, -52, -16, 104, 82, 10),
    () => {
      h.shape((c) => c.rect(-12, -20, 24, 92));
      h.shape((c) => c.rect(-58, 14, 116, 22));
    }
  );
  // Lid + vertical ribbon
  h.clipped(
    (c) => h.roundedRect(c, -58, -36, 116, 26, 9),
    () => {
      h.shape((c) => c.rect(-12, -40, 24, 34));
    }
  );
  h.shape((c) => c.arc(0, -34, 11, 0, Math.PI * 2));
}

function drawStampCandyCane(h) {
  const path = (c) => {
    c.moveTo(-26, 68);
    c.lineTo(-26, -24);
    c.arc(6, -24, 32, Math.PI, 0, false);
    c.arc(38, -24, 12, 0, Math.PI, false);
    c.arc(6, -24, 8, 0, Math.PI, true);
    c.lineTo(-2, 68);
    c.arc(-14, 68, 12, 0, Math.PI, false);
    c.closePath();
  };
  h.clipped(path, () => {
    for (let sy = -68; sy <= 82; sy += 26) {
      h.stroke((c) => {
        c.moveTo(-45, sy + 12);
        c.lineTo(62, sy - 12);
      });
    }
  });
}

function drawStampTree(h) {
  // Trunk
  h.shape((c) => h.roundedRect(c, -15, 42, 30, 30, 6));
  // 3 stacked tiers
  const tiers = [
    { top: -12, bot: 48, halfW: 62 },
    { top: -42, bot: 14, halfW: 48 },
    { top: -68, bot: -18, halfW: 34 },
  ];
  tiers.forEach((t) => {
    h.shape((c) => {
      c.moveTo(0, t.top);
      c.lineTo(t.halfW, t.bot);
      c.quadraticCurveTo(0, t.bot + 14, -t.halfW, t.bot);
      c.closePath();
    });
  });
  // Mini star topper
  h.shape((c) => h.star(c, 0, -68, 18, 8));
}

function drawStampSnowman(h) {
  // Bottom & top snowballs
  h.shape((c) => c.arc(0, 32, 42, 0, Math.PI * 2));
  h.shape((c) => c.arc(0, -24, 30, 0, Math.PI * 2));
  // Scarf
  h.shape((c) => h.roundedRect(c, -30, -4, 60, 16, 8));
  // Buttons
  h.shape((c) => c.arc(0, 26, 6, 0, Math.PI * 2));
  h.shape((c) => c.arc(0, 44, 6, 0, Math.PI * 2));
  // Eyes & carrot nose
  h.solid((c) => c.arc(-10, -32, 4.5, 0, Math.PI * 2));
  h.solid((c) => c.arc(10, -32, 4.5, 0, Math.PI * 2));
  h.shape((c) => {
    c.moveTo(0, -26);
    c.lineTo(28, -20);
    c.lineTo(0, -14);
    c.closePath();
  });
  // Top hat
  h.shape((c) => h.roundedRect(c, -22, -74, 44, 28, 6));
  h.shape((c) => h.roundedRect(c, -34, -52, 68, 12, 6));
}

function drawStampBell(h) {
  // Clapper ball peeking below
  h.shape((c) => c.arc(0, 52, 16, 0, Math.PI * 2));
  // Bell body
  h.clipped(
    (c) => {
      c.moveTo(0, -48);
      c.bezierCurveTo(46, -48, 52, 12, 66, 42);
      c.quadraticCurveTo(0, 62, -66, 42);
      c.bezierCurveTo(-52, 12, -46, -48, 0, -48);
      c.closePath();
    },
    () => {
      h.stroke((c) => {
        c.moveTo(-66, 22);
        c.quadraticCurveTo(0, 38, 66, 22);
      });
    }
  );
  // Festive bow at top
  h.shape((c) => {
    c.moveTo(0, -48);
    c.bezierCurveTo(-38, -82, -46, -34, 0, -44);
    c.closePath();
  });
  h.shape((c) => {
    c.moveTo(0, -48);
    c.bezierCurveTo(38, -82, 46, -34, 0, -44);
    c.closePath();
  });
  h.shape((c) => c.arc(0, -46, 10, 0, Math.PI * 2));
}

function drawStampStocking(h) {
  const path = (c) => {
    c.moveTo(-18, -44);
    c.lineTo(34, -44);
    c.lineTo(34, 24);
    c.bezierCurveTo(38, 56, 14, 72, -22, 72);
    c.arc(-26, 46, 26, 0.5 * Math.PI, 1.5 * Math.PI, false);
    c.lineTo(-18, 20);
    c.closePath();
  };
  h.clipped(path, () => {
    h.shape((c) => c.arc(32, 42, 20, 0, Math.PI * 2));
    h.shape((c) => c.arc(-44, 46, 22, 0, Math.PI * 2));
  });
  // Fluffy cuff
  h.shape((c) => h.roundedRect(c, -26, -66, 68, 28, 12));
}

function drawStampOrnament(h) {
  // Hanging loop & cap
  h.shape((c) => c.arc(0, -64, 10, 0, Math.PI * 2));
  h.shape((c) => h.roundedRect(c, -16, -58, 32, 18, 5));
  // Round bauble with wavy center ribbon!
  h.clipped(
    (c) => c.arc(0, 12, 56, 0, Math.PI * 2),
    () => {
      h.shape((c) => {
        c.moveTo(-64, -8);
        c.quadraticCurveTo(-32, -24, 0, -8);
        c.quadraticCurveTo(32, 8, 64, -8);
        c.lineTo(64, 28);
        c.quadraticCurveTo(32, 44, 0, 28);
        c.quadraticCurveTo(-32, 12, -64, 28);
        c.closePath();
      });
    }
  );
}

function drawStampHolly(h) {
  const leaf = (dir) => {
    h.shape((c) => {
      c.moveTo(0, 0);
      c.quadraticCurveTo(dir * 22, -32, dir * 56, -22);
      c.quadraticCurveTo(dir * 48, -2, dir * 74, 6);
      c.quadraticCurveTo(dir * 46, 24, dir * 36, 38);
      c.quadraticCurveTo(dir * 16, 18, 0, 8);
      c.closePath();
    });
  };
  leaf(-1);
  leaf(1);
  h.shape((c) => c.arc(-13, 6, 13, 0, Math.PI * 2));
  h.shape((c) => c.arc(13, 6, 13, 0, Math.PI * 2));
  h.shape((c) => c.arc(0, -8, 13, 0, Math.PI * 2));
}

function drawStampGingerbread(h) {
  h.shape((c) => {
    c.moveTo(-22, -16);
    c.lineTo(-56, -10);
    c.arc(-56, 4, 14, -Math.PI / 2, Math.PI / 2, true);
    c.lineTo(-26, 16);
    c.lineTo(-36, 58);
    c.arc(-22, 60, 15, Math.PI, 0, true);
    c.lineTo(-4, 34);
    c.quadraticCurveTo(0, 30, 4, 34);
    c.lineTo(8, 60);
    c.arc(22, 60, 15, Math.PI, 0, true);
    c.lineTo(26, 16);
    c.lineTo(56, 18);
    c.arc(56, 4, 14, Math.PI / 2, -Math.PI / 2, true);
    c.lineTo(22, -16);
    c.arc(0, -40, 32, 0.22 * Math.PI, 0.78 * Math.PI, true);
    c.closePath();
  });
  h.solid((c) => c.arc(-12, -42, 4.5, 0, Math.PI * 2));
  h.solid((c) => c.arc(12, -42, 4.5, 0, Math.PI * 2));
  h.stroke((c) => {
    c.moveTo(-12, -28);
    c.quadraticCurveTo(0, -18, 12, -28);
  });
  h.shape((c) => c.arc(0, 2, 7, 0, Math.PI * 2));
  h.shape((c) => c.arc(0, 20, 7, 0, Math.PI * 2));
}

function drawStampHeart(h) {
  h.shape((c) => {
    c.moveTo(0, 62);
    c.bezierCurveTo(-78, 14, -76, -58, -32, -58);
    c.bezierCurveTo(-10, -58, 0, -42, 0, -34);
    c.bezierCurveTo(0, -42, 10, -58, 32, -58);
    c.bezierCurveTo(76, -58, 78, 14, 0, 62);
    c.closePath();
  });
}

export const CHRISTMAS_SHAPES = [
  { id: 'star',        name: 'Star',        emoji: '⭐', draw: drawStampStar },
  { id: 'snowflake',   name: 'Snowflake',   emoji: '❄️', draw: drawStampSnowflake },
  { id: 'gift',        name: 'Gift',        emoji: '🎁', draw: drawStampGift },
  { id: 'candycane',   name: 'Candy Cane',  emoji: '🍬', draw: drawStampCandyCane },
  { id: 'tree',        name: 'Pine Tree',   emoji: '🎄', draw: drawStampTree },
  { id: 'snowman',     name: 'Snowman',     emoji: '⛄', draw: drawStampSnowman },
  { id: 'bell',        name: 'Jingle Bell', emoji: '🔔', draw: drawStampBell },
  { id: 'stocking',    name: 'Stocking',    emoji: '🧦', draw: drawStampStocking },
  { id: 'ornament',    name: 'Ornament',    emoji: '🔴', draw: drawStampOrnament },
  { id: 'holly',       name: 'Holly',       emoji: '🌿', draw: drawStampHolly },
  { id: 'gingerbread', name: 'Cookie',      emoji: '🍪', draw: drawStampGingerbread },
  { id: 'heart',       name: 'Heart',       emoji: '❤️', draw: drawStampHeart },
];

/**
 * Renders a Christmas stamp shape at (x, y) with the given scale and mode:
 * - 'lineart': punches out overlapping outlines and strokes crisp dark outlines
 * - 'mask': paints solid white silhouette to clear old paint & sparkles underneath
 * - 'preview': draws a translucent live ghost preview on fxCanvas
 */
export function renderChristmasShape(ctx, shapeDef, x, y, scale = 1, mode = 'lineart') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const helpers = makeHelpers(ctx, scale, mode);
  shapeDef.draw(helpers);
  ctx.restore();
}
