/**
 * 8 handcrafted, kid-friendly Christmas coloring pages.
 * Logical coordinate space: 1200 x 900.
 *
 * Uses painter's-order `destination-out` fill before stroking each closed shape
 * so overlapping shapes cleanly hide underlying lines while keeping interiors
 * 100% transparent for the paint and sparkle layers underneath.
 */

export const CANVAS_WIDTH = 1200;
export const CANVAS_HEIGHT = 900;
export const OUTLINE_COLOR = '#2b1e1a';
export const OUTLINE_WIDTH = 7;

function prepStroke(ctx, width = OUTLINE_WIDTH) {
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
}

function drawShape(ctx, buildPath, width = OUTLINE_WIDTH) {
  ctx.save();
  ctx.beginPath();
  buildPath(ctx);
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = '#000000';
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  prepStroke(ctx, width);
  ctx.stroke();
  ctx.restore();
}

function drawStroke(ctx, buildPath, width = OUTLINE_WIDTH) {
  ctx.save();
  ctx.beginPath();
  buildPath(ctx);
  prepStroke(ctx, width);
  ctx.stroke();
  ctx.restore();
}

function drawSolid(ctx, buildPath, color = OUTLINE_COLOR) {
  ctx.save();
  ctx.beginPath();
  buildPath(ctx);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawClippedDetails(ctx, clipPath, detailFn, width = OUTLINE_WIDTH) {
  // First punch out underneath and clip details neatly inside the shape
  ctx.save();
  ctx.beginPath();
  clipPath(ctx);
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = '#000000';
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  clipPath(ctx);
  ctx.clip();
  detailFn(ctx);
  ctx.restore();

  // Stroke outer boundary on top so every clipped stripe is 100% watertight
  ctx.save();
  ctx.beginPath();
  clipPath(ctx);
  prepStroke(ctx, width);
  ctx.stroke();
  ctx.restore();
}

function roundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function starPath(ctx, cx, cy, points, outerR, innerR, startAngle = -Math.PI / 2) {
  const step = Math.PI / points;
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = startAngle + i * step;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawStar(ctx, cx, cy, outerR, innerR = outerR * 0.46, rot = -Math.PI / 2) {
  drawShape(ctx, (c) => starPath(c, cx, cy, 5, outerR, innerR, rot));
}

function drawCuteEye(ctx, x, y, r = 13) {
  drawSolid(ctx, (c) => c.arc(x, y, r, 0, Math.PI * 2), OUTLINE_COLOR);
  drawSolid(ctx, (c) => c.arc(x - r * 0.32, y - r * 0.32, r * 0.34, 0, Math.PI * 2), '#ffffff');
  drawSolid(ctx, (c) => c.arc(x + r * 0.28, y + r * 0.25, r * 0.16, 0, Math.PI * 2), '#ffffff');
}

function drawFluffySnowflake(ctx, cx, cy, r) {
  // Puffy 6-petal flower/snowflake shape that is easy for kids to tap-fill
  drawShape(ctx, (c) => {
    const petals = 6;
    const steps = 60;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const rad = r * (0.64 + 0.36 * Math.cos(a * petals));
      const x = cx + Math.cos(a) * rad;
      const y = cy + Math.sin(a) * rad;
      if (i === 0) c.moveTo(x, y);
      else c.lineTo(x, y);
    }
    c.closePath();
  }, 6);
  drawShape(ctx, (c) => c.arc(cx, cy, r * 0.26, 0, Math.PI * 2), 5);
}

function drawHolly(ctx, x, y, scale = 1, angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  const leaf = (dir) => {
    drawShape(ctx, (c) => {
      c.moveTo(0, 0);
      c.quadraticCurveTo(dir * 20, -28, dir * 48, -18);
      c.quadraticCurveTo(dir * 42, -2, dir * 64, 4);
      c.quadraticCurveTo(dir * 40, 20, dir * 32, 32);
      c.quadraticCurveTo(dir * 14, 16, 0, 8);
      c.closePath();
    }, 6);
  };

  leaf(-1);
  leaf(1);

  // Three plump holly berries
  drawShape(ctx, (c) => c.arc(-11, 5, 11, 0, Math.PI * 2), 6);
  drawShape(ctx, (c) => c.arc(11, 5, 11, 0, Math.PI * 2), 6);
  drawShape(ctx, (c) => c.arc(0, -6, 11, 0, Math.PI * 2), 6);

  ctx.restore();
}

function drawGiftBox(ctx, x, y, w, h, ribbonW = 24) {
  const lidH = Math.max(24, Math.round(h * 0.24));
  const lidOver = 8;

  // Bow loops on top
  const cx = x + w / 2;
  drawShape(ctx, (c) => {
    c.moveTo(cx, y);
    c.bezierCurveTo(cx - 46, y - 46, cx - 58, y + 6, cx, y + 2);
    c.closePath();
  });
  drawShape(ctx, (c) => {
    c.moveTo(cx, y);
    c.bezierCurveTo(cx + 46, y - 46, cx + 58, y + 6, cx, y + 2);
    c.closePath();
  });

  // Main box body with vertical & horizontal ribbons clipped inside
  drawClippedDetails(
    ctx,
    (c) => roundedRect(c, x, y + lidH - 2, w, h - lidH + 2, 10),
    (c) => {
      // Vertical ribbon
      drawShape(c, (p) => p.rect(cx - ribbonW / 2, y + lidH - 6, ribbonW, h - lidH + 12));
      // Horizontal ribbon
      const midY = y + lidH + (h - lidH) * 0.45 - ribbonW / 2;
      drawShape(c, (p) => p.rect(x - 6, midY, w + 12, ribbonW));
    }
  );

  // Box lid with vertical ribbon on top
  drawClippedDetails(
    ctx,
    (c) => roundedRect(c, x - lidOver, y, w + lidOver * 2, lidH, 10),
    (c) => {
      drawShape(c, (p) => p.rect(cx - ribbonW / 2, y - 4, ribbonW, lidH + 8));
    }
  );

  // Center bow knot
  drawShape(ctx, (c) => c.arc(cx, y + 2, 12, 0, Math.PI * 2));
}

function drawCandyCane(ctx, x, y, scale = 1, angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  const canePath = (c) => {
    // Classic J-hook candy cane closed contour
    c.moveTo(-18, 120);
    c.lineTo(-18, -40);
    c.arc(22, -40, 40, Math.PI, 0, false);
    c.arc(62, -40, 14, 0, Math.PI, false); // rounded hook tip
    c.arc(22, -40, 12, 0, Math.PI, true);
    c.lineTo(10, 120);
    c.arc(-4, 120, 14, 0, Math.PI, false);
    c.closePath();
  };

  drawClippedDetails(ctx, canePath, (c) => {
    for (let sy = -95; sy <= 140; sy += 34) {
      drawStroke(c, (p) => {
        p.moveTo(-40, sy + 14);
        p.lineTo(90, sy - 14);
      }, 6);
    }
  });

  ctx.restore();
}

function drawPineTreeMini(ctx, cx, baseY, w, h) {
  // Trunk
  drawShape(ctx, (c) => roundedRect(c, cx - w * 0.14, baseY - h * 0.16, w * 0.28, h * 0.18, 4), 6);
  // 3 stacked triangles with soft curved bases
  const tiers = [
    { top: baseY - h * 0.56, bot: baseY - h * 0.14, halfW: w * 0.5 },
    { top: baseY - h * 0.80, bot: baseY - h * 0.40, halfW: w * 0.40 },
    { top: baseY - h,        bot: baseY - h * 0.64, halfW: w * 0.30 },
  ];
  tiers.forEach((t) => {
    drawShape(ctx, (c) => {
      c.moveTo(cx, t.top);
      c.lineTo(cx + t.halfW, t.bot);
      c.quadraticCurveTo(cx, t.bot + 14, cx - t.halfW, t.bot);
      c.closePath();
    }, 6);
  });
}

function drawCrescentMoon(ctx, cx, cy, r) {
  drawShape(ctx, (c) => {
    c.arc(cx, cy, r, 0.35 * Math.PI, 1.65 * Math.PI, false);
    c.quadraticCurveTo(cx - r * 0.15, cy, cx + Math.cos(0.35 * Math.PI) * r, cy + Math.sin(0.35 * Math.PI) * r);
    c.closePath();
  });
}

function drawFrameBorder(ctx) {
  // Ensures outer sky regions are cleanly bounded at the paper edge
  drawStroke(ctx, (c) => {
    c.rect(4, 4, CANVAS_WIDTH - 8, CANVAS_HEIGHT - 8);
  }, 8);
}

/* ==========================================================================
   PAGE 1: JOLLY SANTA CLAUS
   ========================================================================== */
function drawSantaPage(ctx) {
  // Snowy ground hill
  drawShape(ctx, (c) => {
    c.moveTo(0, 760);
    c.quadraticCurveTo(320, 710, 620, 755);
    c.quadraticCurveTo(920, 795, 1200, 735);
    c.lineTo(1200, 900);
    c.lineTo(0, 900);
    c.closePath();
  });

  // Twinkling stars & crescent moon
  drawCrescentMoon(ctx, 165, 145, 58);
  drawStar(ctx, 310, 120, 32);
  drawStar(ctx, 920, 115, 36);
  drawStar(ctx, 1055, 225, 28);
  drawFluffySnowflake(ctx, 165, 345, 36);

  // Gift sack sitting behind Santa's right side
  drawCandyCane(ctx, 970, 505, 0.85, 0.28);
  drawGiftBox(ctx, 845, 455, 105, 100, 20);
  drawShape(ctx, (c) => {
    // Big round toy sack
    c.moveTo(820, 550);
    c.bezierCurveTo(790, 670, 815, 795, 955, 800);
    c.bezierCurveTo(1095, 805, 1110, 665, 1040, 555);
    c.quadraticCurveTo(990, 520, 930, 520);
    c.quadraticCurveTo(860, 520, 820, 550);
    c.closePath();
  });
  // Sack tie ribbon
  drawShape(ctx, (c) => roundedRect(c, 835, 535, 195, 26, 12));

  // Small gift on left snow
  drawGiftBox(ctx, 130, 655, 145, 130, 24);

  // Santa's boots
  drawShape(ctx, (c) => roundedRect(c, 425, 770, 145, 78, 36));
  drawShape(ctx, (c) => roundedRect(c, 630, 770, 145, 78, 36));

  // Santa's arms (left waving up, right resting by sack)
  // Left waving sleeve
  drawShape(ctx, (c) => {
    c.moveTo(415, 525);
    c.quadraticCurveTo(280, 495, 255, 385);
    c.lineTo(335, 360);
    c.quadraticCurveTo(360, 435, 455, 465);
    c.closePath();
  });
  // Left cuff
  drawShape(ctx, (c) => roundedRect(c, 242, 348, 104, 38, 18));
  // Left waving mitten
  drawShape(ctx, (c) => {
    c.arc(285, 315, 42, 0, Math.PI * 2);
  });
  drawShape(ctx, (c) => {
    c.ellipse(326, 326, 22, 15, -0.35, 0, Math.PI * 2);
  });

  // Right sleeve
  drawShape(ctx, (c) => {
    c.moveTo(760, 480);
    c.quadraticCurveTo(865, 535, 855, 640);
    c.lineTo(775, 645);
    c.quadraticCurveTo(780, 580, 730, 540);
    c.closePath();
  });
  // Right cuff
  drawShape(ctx, (c) => roundedRect(c, 766, 622, 98, 36, 16));
  // Right mitten
  drawShape(ctx, (c) => c.arc(812, 682, 38, 0, Math.PI * 2));

  // Santa's big jolly coat / torso
  drawClippedDetails(
    ctx,
    (c) => {
      c.moveTo(420, 455);
      c.bezierCurveTo(340, 565, 355, 755, 415, 795);
      c.quadraticCurveTo(600, 825, 785, 795);
      c.bezierCurveTo(845, 755, 860, 565, 780, 455);
      c.closePath();
    },
    (c) => {
      // Center vertical fur trim
      drawShape(c, (p) => p.rect(565, 450, 70, 365));
      // Bottom fur hem
      drawShape(c, (p) => p.rect(340, 742, 520, 75));
      // Wide belt
      drawShape(c, (p) => p.rect(340, 628, 520, 62));
    }
  );

  // Belt buckle (outer & inner cutout so kids can color buckle gold!)
  drawShape(ctx, (c) => roundedRect(c, 546, 616, 108, 86, 16));
  drawShape(ctx, (c) => roundedRect(c, 572, 640, 56, 38, 8));

  // Coat buttons above belt
  drawShape(ctx, (c) => c.arc(600, 582, 14, 0, Math.PI * 2));

  // Santa's ears
  drawShape(ctx, (c) => c.arc(445, 345, 32, 0, Math.PI * 2));
  drawShape(ctx, (c) => c.arc(755, 345, 32, 0, Math.PI * 2));

  // Santa's head
  drawShape(ctx, (c) => c.arc(600, 340, 150, 0, Math.PI * 2));

  // Santa's big fluffy scalloped beard
  drawShape(ctx, (c) => {
    c.moveTo(458, 355);
    c.quadraticCurveTo(435, 445, 475, 495);
    c.quadraticCurveTo(505, 545, 555, 542);
    c.quadraticCurveTo(600, 575, 645, 542);
    c.quadraticCurveTo(695, 545, 725, 495);
    c.quadraticCurveTo(765, 445, 742, 355);
    c.quadraticCurveTo(685, 410, 600, 410);
    c.quadraticCurveTo(515, 410, 458, 355);
    c.closePath();
  });

  // Rosy cheeks
  drawShape(ctx, (c) => c.ellipse(512, 362, 30, 22, 0, 0, Math.PI * 2));
  drawShape(ctx, (c) => c.ellipse(688, 362, 30, 22, 0, 0, Math.PI * 2));

  // Cheerful open smile tucked under mustache
  drawShape(ctx, (c) => {
    c.moveTo(560, 418);
    c.quadraticCurveTo(600, 468, 640, 418);
    c.closePath();
  });

  // Big twirly fluffy mustache
  drawShape(ctx, (c) => {
    c.moveTo(600, 382);
    c.bezierCurveTo(555, 360, 490, 392, 478, 428);
    c.bezierCurveTo(525, 442, 575, 424, 600, 408);
    c.bezierCurveTo(625, 424, 675, 442, 722, 428);
    c.bezierCurveTo(710, 392, 645, 360, 600, 382);
    c.closePath();
  });

  // Cute round Santa nose
  drawShape(ctx, (c) => c.ellipse(600, 368, 30, 23, 0, 0, Math.PI * 2));

  // Expressive eyes & fluffy eyebrows
  drawCuteEye(ctx, 544, 315, 14);
  drawCuteEye(ctx, 656, 315, 14);
  drawShape(ctx, (c) => c.ellipse(542, 280, 28, 12, -0.15, 0, Math.PI * 2), 6);
  drawShape(ctx, (c) => c.ellipse(658, 280, 28, 12, 0.15, 0, Math.PI * 2), 6);

  // Santa Hat (red cone drooping to the right)
  drawShape(ctx, (c) => {
    c.moveTo(458, 240);
    c.bezierCurveTo(485, 85, 685, 65, 810, 215);
    c.quadraticCurveTo(845, 255, 818, 295);
    c.quadraticCurveTo(770, 285, 745, 245);
    c.quadraticCurveTo(600, 210, 458, 240);
    c.closePath();
  });
  // Hat pom-pom
  drawShape(ctx, (c) => c.arc(838, 302, 42, 0, Math.PI * 2));
  // Fluffy scalloped hat brim
  drawShape(ctx, (c) => roundedRect(c, 434, 212, 332, 56, 28));

  drawFrameBorder(ctx);
}

/* ==========================================================================
   PAGE 2: CHRISTMAS TREE
   ========================================================================== */
function drawTreePage(ctx) {
  // Cozy floor / snow line
  drawShape(ctx, (c) => {
    c.moveTo(0, 775);
    c.quadraticCurveTo(600, 740, 1200, 775);
    c.lineTo(1200, 900);
    c.lineTo(0, 900);
    c.closePath();
  });

  // Twinkling background stars & snowflakes
  drawStar(ctx, 180, 155, 36);
  drawStar(ctx, 1020, 155, 36);
  drawFluffySnowflake(ctx, 155, 420, 42);
  drawFluffySnowflake(ctx, 1045, 420, 42);
  drawStar(ctx, 295, 270, 24);
  drawStar(ctx, 905, 270, 24);

  // Tree trunk & festive pot
  drawShape(ctx, (c) => roundedRect(c, 545, 665, 110, 110, 10));
  drawShape(ctx, (c) => {
    c.moveTo(500, 735);
    c.lineTo(700, 735);
    c.lineTo(676, 830);
    c.lineTo(524, 830);
    c.closePath();
  });
  drawShape(ctx, (c) => roundedRect(c, 486, 718, 228, 30, 12));

  // Helper for lush scalloped tree tier with optional garland band
  const drawTier = (topY, botY, topHalfW, botHalfW, garlandY) => {
    const tierPath = (c) => {
      c.moveTo(600 - topHalfW, topY);
      c.lineTo(600 + topHalfW, topY);
      c.quadraticCurveTo(600 + botHalfW * 0.85, (topY + botY) * 0.55, 600 + botHalfW, botY);
      // 4 cozy scallops across the bottom edge
      const count = 4;
      const step = (botHalfW * 2) / count;
      for (let i = 0; i < count; i++) {
        const sx = 600 + botHalfW - i * step;
        const ex = sx - step;
        const mx = (sx + ex) / 2;
        c.quadraticCurveTo(mx, botY + 34, ex, botY);
      }
      c.quadraticCurveTo(600 - botHalfW * 0.85, (topY + botY) * 0.55, 600 - topHalfW, topY);
      c.closePath();
    };

    if (garlandY) {
      drawClippedDetails(ctx, tierPath, (c) => {
        drawShape(c, (p) => {
          p.moveTo(600 - botHalfW - 20, garlandY - 22);
          p.quadraticCurveTo(600, garlandY + 38, 600 + botHalfW + 20, garlandY - 22);
          p.lineTo(600 + botHalfW + 20, garlandY + 12);
          p.quadraticCurveTo(600, garlandY + 72, 600 - botHalfW - 20, garlandY + 12);
          p.closePath();
        });
      });
    } else {
      drawShape(ctx, tierPath);
    }
  };

  // 4 stacked pine tiers (bottom to top)
  drawTier(500, 685, 170, 335, 610);
  drawTier(365, 540, 125, 265, 468);
  drawTier(240, 400, 72, 195, 334);
  // Pointed top tier
  drawShape(ctx, (c) => {
    c.moveTo(600, 120);
    c.quadraticCurveTo(675, 215, 725, 275);
    c.quadraticCurveTo(662, 305, 600, 278);
    c.quadraticCurveTo(538, 305, 475, 275);
    c.quadraticCurveTo(525, 215, 600, 120);
    c.closePath();
  });

  // Big glossy tree ornaments (cleanly punch out garland/branches underneath!)
  const baubles = [
    { x: 600, y: 235, r: 28 },
    { x: 525, y: 342, r: 30 },
    { x: 675, y: 342, r: 30 },
    { x: 465, y: 482, r: 32 },
    { x: 600, y: 452, r: 32 },
    { x: 735, y: 482, r: 32 },
    { x: 405, y: 635, r: 34 },
    { x: 540, y: 615, r: 34 },
    { x: 668, y: 615, r: 34 },
    { x: 795, y: 635, r: 34 },
  ];
  baubles.forEach((b) => {
    // Little ornament cap
    drawShape(ctx, (c) => roundedRect(c, b.x - 10, b.y - b.r - 10, 20, 14, 4), 5);
    // Ornament ball
    drawShape(ctx, (c) => c.arc(b.x, b.y, b.r, 0, Math.PI * 2), 6);
  });

  // Big glowing star topper
  drawStar(ctx, 600, 108, 66, 30);

  // Wrapped gifts under the tree
  drawGiftBox(ctx, 210, 685, 185, 160, 28);
  drawGiftBox(ctx, 815, 690, 175, 155, 28);
  drawGiftBox(ctx, 415, 735, 130, 118, 22);
  drawGiftBox(ctx, 675, 745, 125, 108, 22);

  drawFrameBorder(ctx);
}

/* ==========================================================================
   PAGE 3: HAPPY SNOWMAN
   ========================================================================== */
function drawSnowmanPage(ctx) {
  // Distant snow hill & foreground snow hill
  drawShape(ctx, (c) => {
    c.moveTo(0, 680);
    c.quadraticCurveTo(300, 610, 640, 675);
    c.quadraticCurveTo(950, 725, 1200, 650);
    c.lineTo(1200, 900);
    c.lineTo(0, 900);
    c.closePath();
  });

  // Little pine trees on hills
  drawPineTreeMini(ctx, 185, 665, 160, 230);
  drawPineTreeMini(ctx, 1025, 675, 175, 250);

  // Foreground snow bank
  drawShape(ctx, (c) => {
    c.moveTo(0, 765);
    c.quadraticCurveTo(600, 715, 1200, 765);
    c.lineTo(1200, 900);
    c.lineTo(0, 900);
    c.closePath();
  });

  // Big fluffy snowflakes in sky
  drawFluffySnowflake(ctx, 175, 165, 42);
  drawFluffySnowflake(ctx, 360, 255, 30);
  drawFluffySnowflake(ctx, 865, 200, 34);
  drawFluffySnowflake(ctx, 1035, 145, 44);

  // Stick arms (closed thick organic branches)
  // Left arm
  drawShape(ctx, (c) => {
    c.moveTo(468, 495);
    c.lineTo(315, 415);
    c.lineTo(330, 390);
    c.lineTo(485, 466);
    c.closePath();
  });
  // Left cozy mitten
  drawShape(ctx, (c) => c.arc(305, 392, 40, 0, Math.PI * 2));
  drawShape(ctx, (c) => c.ellipse(342, 376, 22, 14, -0.5, 0, Math.PI * 2));
  drawShape(ctx, (c) => roundedRect(c, 312, 402, 54, 24, 10));

  // Right arm
  drawShape(ctx, (c) => {
    c.moveTo(732, 495);
    c.lineTo(885, 415);
    c.lineTo(870, 390);
    c.lineTo(715, 466);
    c.closePath();
  });
  // Right cozy mitten
  drawShape(ctx, (c) => c.arc(895, 392, 40, 0, Math.PI * 2));
  drawShape(ctx, (c) => c.ellipse(858, 376, 22, 14, 0.5, 0, Math.PI * 2));
  drawShape(ctx, (c) => roundedRect(c, 834, 402, 54, 24, 10));

  // Snowman bottom snowball
  drawShape(ctx, (c) => c.arc(600, 695, 155, 0, Math.PI * 2));
  // Middle snowball
  drawShape(ctx, (c) => c.arc(600, 505, 118, 0, Math.PI * 2));

  // Chunky coat buttons on middle snowball
  drawShape(ctx, (c) => c.arc(600, 472, 18, 0, Math.PI * 2));
  drawShape(ctx, (c) => c.arc(600, 530, 18, 0, Math.PI * 2));
  drawShape(ctx, (c) => c.arc(600, 588, 18, 0, Math.PI * 2));

  // Head snowball
  drawShape(ctx, (c) => c.arc(600, 330, 96, 0, Math.PI * 2));

  // Hanging striped scarf tail (right side)
  drawClippedDetails(
    ctx,
    (c) => {
      c.moveTo(645, 410);
      c.quadraticCurveTo(680, 495, 708, 565);
      c.lineTo(648, 578);
      c.quadraticCurveTo(626, 505, 598, 418);
      c.closePath();
    },
    (c) => {
      for (let sy = 440; sy <= 560; sy += 34) {
        drawStroke(c, (p) => {
          p.moveTo(590, sy);
          p.lineTo(720, sy - 10);
        }, 6);
      }
    }
  );

  // Scarf wrap around neck (with vertical stripes!)
  drawClippedDetails(
    ctx,
    (c) => roundedRect(c, 494, 386, 212, 50, 24),
    (c) => {
      for (let sx = 528; sx <= 676; sx += 36) {
        drawStroke(c, (p) => {
          p.moveTo(sx, 380);
          p.lineTo(sx, 444);
        }, 6);
      }
    }
  );

  // Face: eyes, cheeks, carrot nose, cheerful coal-dot smile
  drawCuteEye(ctx, 562, 304, 13);
  drawCuteEye(ctx, 638, 304, 13);
  drawShape(ctx, (c) => c.ellipse(534, 336, 20, 14, 0, 0, Math.PI * 2), 6);
  drawShape(ctx, (c) => c.ellipse(666, 336, 20, 14, 0, 0, Math.PI * 2), 6);

  // Big pointy carrot nose
  drawShape(ctx, (c) => {
    c.moveTo(596, 316);
    c.lineTo(688, 336);
    c.lineTo(596, 352);
    c.quadraticCurveTo(582, 334, 596, 316);
    c.closePath();
  });

  // Coal smile dots
  const smilePts = [
    [556, 362], [574, 374], [598, 378], [622, 374], [640, 362],
  ];
  smilePts.forEach(([sx, sy]) => drawSolid(ctx, (c) => c.arc(sx, sy, 7, 0, Math.PI * 2)));

  // Dapper Top Hat with ribbon band & holly
  drawClippedDetails(
    ctx,
    (c) => {
      c.moveTo(525, 248);
      c.lineTo(540, 108);
      c.quadraticCurveTo(600, 92, 660, 108);
      c.lineTo(675, 248);
      c.closePath();
    },
    (c) => {
      drawShape(c, (p) => p.rect(510, 205, 180, 46));
    }
  );
  // Hat brim
  drawShape(ctx, (c) => roundedRect(c, 474, 232, 252, 34, 16));
  // Holly sprig on hat brim
  drawHolly(ctx, 672, 224, 0.78, -0.2);

  drawFrameBorder(ctx);
}

/* ==========================================================================
   PAGE 4: RUDOLPH THE REINDEER
   ========================================================================== */
function drawReindeerPage(ctx) {
  // Snowy ground hills
  drawShape(ctx, (c) => {
    c.moveTo(0, 700);
    c.quadraticCurveTo(350, 645, 640, 705);
    c.quadraticCurveTo(960, 760, 1200, 680);
    c.lineTo(1200, 900);
    c.lineTo(0, 900);
    c.closePath();
  });

  // Night sky moon & stars
  drawCrescentMoon(ctx, 160, 145, 56);
  drawStar(ctx, 310, 140, 30);
  drawStar(ctx, 945, 130, 36);
  drawStar(ctx, 1065, 235, 28);
  drawPineTreeMini(ctx, 165, 700, 165, 245);
  drawPineTreeMini(ctx, 1045, 710, 175, 255);

  // Cute fluffy tail peeking behind body
  drawShape(ctx, (c) => {
    c.moveTo(745, 650);
    c.quadraticCurveTo(835, 610, 825, 685);
    c.quadraticCurveTo(800, 730, 740, 710);
    c.closePath();
  });

  // Plump seated reindeer body
  drawShape(ctx, (c) => {
    c.ellipse(600, 665, 165, 148, 0, 0, Math.PI * 2);
  });

  // Soft cream tummy patch
  drawShape(ctx, (c) => {
    c.ellipse(600, 675, 98, 105, 0, 0, Math.PI * 2);
  });

  // Back seated legs & hooves
  const drawLeg = (cx, side) => {
    drawShape(ctx, (c) => {
      c.ellipse(cx, 765, 52, 65, side * 0.25, 0, Math.PI * 2);
    });
    // Hoof pad
    drawShape(ctx, (c) => {
      c.ellipse(cx + side * 6, 785, 34, 42, side * 0.25, 0, Math.PI * 2);
    });
  };
  drawLeg(438, -1);
  drawLeg(762, 1);

  // Front legs tucked neatly
  drawShape(ctx, (c) => roundedRect(c, 502, 645, 66, 172, 32));
  drawShape(ctx, (c) => roundedRect(c, 502, 762, 66, 55, 22));
  drawShape(ctx, (c) => roundedRect(c, 632, 645, 66, 172, 32));
  drawShape(ctx, (c) => roundedRect(c, 632, 762, 66, 55, 22));

  // Branched playful antlers (thick closed rounded paths!)
  const drawAntler = (dir) => {
    drawShape(ctx, (c) => {
      const bx = 600 + dir * 56;
      c.moveTo(bx, 270);
      c.quadraticCurveTo(bx + dir * 35, 170, bx + dir * 135, 95);
      c.quadraticCurveTo(bx + dir * 165, 85, bx + dir * 155, 118);
      c.quadraticCurveTo(bx + dir * 115, 152, bx + dir * 92, 195);
      // Upper inner tine
      c.lineTo(bx + dir * 168, 178);
      c.quadraticCurveTo(bx + dir * 195, 182, bx + dir * 182, 206);
      c.lineTo(bx + dir * 82, 232);
      c.quadraticCurveTo(bx + dir * 58, 260, bx + dir * 36, 285);
      c.closePath();
    });
    // Top upward tine branching off
    drawShape(ctx, (c) => {
      const tx = 600 + dir * 125;
      c.moveTo(tx, 165);
      c.lineTo(tx - dir * 8, 92);
      c.quadraticCurveTo(tx + dir * 14, 72, tx + dir * 24, 96);
      c.lineTo(tx + dir * 28, 156);
      c.closePath();
    });
  };
  drawAntler(-1);
  drawAntler(1);

  // Cute floppy reindeer ears with inner oval
  const drawEar = (dir) => {
    drawShape(ctx, (c) => {
      c.ellipse(600 + dir * 158, 338, 66, 36, dir * 0.3, 0, Math.PI * 2);
    });
    drawShape(ctx, (c) => {
      c.ellipse(600 + dir * 156, 342, 40, 18, dir * 0.3, 0, Math.PI * 2);
    }, 6);
  };
  drawEar(-1);
  drawEar(1);

  // Festive collar with big round jingle bell
  drawShape(ctx, (c) => {
    c.moveTo(492, 515);
    c.quadraticCurveTo(600, 568, 708, 515);
    c.lineTo(714, 562);
    c.quadraticCurveTo(600, 616, 486, 562);
    c.closePath();
  });
  drawShape(ctx, (c) => c.arc(600, 608, 38, 0, Math.PI * 2));
  drawSolid(ctx, (c) => c.arc(600, 614, 8, 0, Math.PI * 2));
  drawStroke(ctx, (c) => {
    c.moveTo(576, 614);
    c.lineTo(624, 614);
  }, 5);

  // Reindeer head
  drawShape(ctx, (c) => {
    c.ellipse(600, 390, 138, 128, 0, 0, Math.PI * 2);
  });

  // Big soft muzzle area
  drawShape(ctx, (c) => {
    c.ellipse(600, 446, 98, 66, 0, 0, Math.PI * 2);
  });

  // Sweet smiling mouth
  drawStroke(ctx, (c) => {
    c.moveTo(562, 466);
    c.quadraticCurveTo(600, 496, 638, 466);
  }, 6);

  // BIG glowing Rudolph nose!
  drawShape(ctx, (c) => c.arc(600, 412, 40, 0, Math.PI * 2));
  // Cute shine oval on nose (fillable or kept bright white!)
  drawShape(ctx, (c) => c.ellipse(585, 398, 11, 7, -0.5, 0, Math.PI * 2), 4);

  // Expressive eyes & rosy cheeks
  drawCuteEye(ctx, 540, 355, 16);
  drawCuteEye(ctx, 660, 355, 16);
  drawShape(ctx, (c) => c.ellipse(498, 402, 22, 15, 0, 0, Math.PI * 2), 5);
  drawShape(ctx, (c) => c.ellipse(702, 402, 22, 15, 0, 0, Math.PI * 2), 5);

  // Cute holly sprig behind right ear
  drawHolly(ctx, 690, 290, 0.72, 0.35);

  drawFrameBorder(ctx);
}

/* ==========================================================================
   PAGE 5: GINGERBREAD HOUSE
   ========================================================================== */
function drawGingerbreadPage(ctx) {
  // Snowy ground hill
  drawShape(ctx, (c) => {
    c.moveTo(0, 715);
    c.quadraticCurveTo(600, 675, 1200, 715);
    c.lineTo(1200, 900);
    c.lineTo(0, 900);
    c.closePath();
  });

  // Candy stepping stones leading from door
  drawShape(ctx, (c) => c.ellipse(600, 775, 58, 18, 0, 0, Math.PI * 2));
  drawShape(ctx, (c) => c.ellipse(590, 825, 74, 22, 0, 0, Math.PI * 2));
  drawShape(ctx, (c) => c.ellipse(605, 878, 92, 24, 0, 0, Math.PI * 2));

  // Stars & snowflakes in sky
  drawStar(ctx, 160, 145, 32);
  drawStar(ctx, 1030, 145, 36);
  drawFluffySnowflake(ctx, 295, 225, 34);
  drawFluffySnowflake(ctx, 935, 250, 32);

  // Giant Lollipop Trees flanking the house
  const drawLollipop = (cx, topY, r) => {
    drawShape(ctx, (c) => roundedRect(c, cx - 12, topY + r - 10, 24, 725 - (topY + r), 8));
    // Pinwheel candy slices so kids can color each wedge differently!
    drawClippedDetails(
      ctx,
      (c) => c.arc(cx, topY, r, 0, Math.PI * 2),
      (c) => {
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          drawStroke(c, (p) => {
            p.moveTo(cx, topY);
            p.lineTo(cx + Math.cos(a) * (r + 10), topY + Math.sin(a) * (r + 10));
          }, 6);
        }
        drawShape(c, (p) => p.arc(cx, topY, r * 0.25, 0, Math.PI * 2), 6);
      }
    );
  };
  drawLollipop(165, 500, 82);
  drawLollipop(1035, 500, 82);

  // Chimney & cute smoke puffs behind roof
  drawShape(ctx, (c) => c.arc(825, 195, 30, 0, Math.PI * 2));
  drawShape(ctx, (c) => c.arc(865, 145, 38, 0, Math.PI * 2));
  drawShape(ctx, (c) => c.arc(920, 110, 32, 0, Math.PI * 2));
  drawShape(ctx, (c) => roundedRect(c, 745, 235, 96, 165, 10));
  drawShape(ctx, (c) => roundedRect(c, 732, 222, 122, 34, 12));

  // Main Gingerbread House Body (pentagon wall)
  drawShape(ctx, (c) => {
    c.moveTo(335, 435);
    c.lineTo(600, 215);
    c.lineTo(865, 435);
    c.lineTo(865, 735);
    c.lineTo(335, 735);
    c.closePath();
  });

  // Scalloped base frosting along bottom of house
  drawShape(ctx, (c) => {
    c.moveTo(325, 738);
    c.lineTo(875, 738);
    c.lineTo(875, 704);
    for (let x = 875; x > 325; x -= 55) {
      c.quadraticCurveTo(x - 27.5, 678, x - 55, 704);
    }
    c.closePath();
  });

  // Candy-cane side columns
  drawClippedDetails(
    ctx,
    (c) => roundedRect(c, 326, 442, 46, 286, 16),
    (c) => {
      for (let sy = 455; sy <= 740; sy += 34) {
        drawStroke(c, (p) => { p.moveTo(315, sy + 16); p.lineTo(385, sy - 16); }, 6);
      }
    }
  );
  drawClippedDetails(
    ctx,
    (c) => roundedRect(c, 828, 442, 46, 286, 16),
    (c) => {
      for (let sy = 455; sy <= 740; sy += 34) {
        drawStroke(c, (p) => { p.moveTo(815, sy + 16); p.lineTo(885, sy - 16); }, 6);
      }
    }
  );

  // Thick frosted roof with scalloped icicle/icing drips!
  drawShape(ctx, (c) => {
    c.moveTo(600, 155);
    c.lineTo(925, 422);
    c.quadraticCurveTo(942, 456, 902, 470);
    // Right roof edge scallops going up to peak then down left
    c.quadraticCurveTo(862, 488, 845, 454);
    c.quadraticCurveTo(800, 440, 785, 405);
    c.quadraticCurveTo(735, 385, 720, 350);
    c.quadraticCurveTo(665, 330, 650, 295);
    c.quadraticCurveTo(600, 272, 550, 295);
    c.quadraticCurveTo(535, 330, 480, 350);
    c.quadraticCurveTo(465, 385, 415, 405);
    c.quadraticCurveTo(400, 440, 355, 454);
    c.quadraticCurveTo(338, 488, 298, 470);
    c.quadraticCurveTo(258, 456, 275, 422);
    c.closePath();
  });

  // Gumdrops decorating the roof!
  const gumdrops = [
    [600, 198], [518, 268], [682, 268], [435, 338], [765, 338], [352, 408], [848, 408],
  ];
  gumdrops.forEach(([gx, gy]) => {
    drawShape(ctx, (c) => c.arc(gx, gy, 24, 0, Math.PI * 2), 6);
  });

  // Heart-shaped attic window in gable
  drawShape(ctx, (c) => {
    c.moveTo(600, 425);
    c.bezierCurveTo(535, 382, 535, 322, 574, 322);
    c.bezierCurveTo(592, 322, 600, 336, 600, 344);
    c.bezierCurveTo(600, 336, 608, 322, 626, 322);
    c.bezierCurveTo(665, 322, 665, 382, 600, 425);
    c.closePath();
  });

  // Big arched gingerbread front door + frosting border
  drawShape(ctx, (c) => {
    c.moveTo(516, 735);
    c.lineTo(516, 565);
    c.arc(600, 565, 84, Math.PI, 0, false);
    c.lineTo(684, 735);
    c.closePath();
  });
  drawShape(ctx, (c) => {
    c.moveTo(538, 735);
    c.lineTo(538, 570);
    c.arc(600, 570, 62, Math.PI, 0, false);
    c.lineTo(662, 735);
    c.closePath();
  });
  // Door window & knob
  drawShape(ctx, (c) => c.arc(600, 575, 28, 0, Math.PI * 2), 6);
  drawShape(ctx, (c) => c.arc(642, 648, 12, 0, Math.PI * 2), 6);

  // Two cute round side windows with crossbars
  const drawWindow = (wx, wy) => {
    drawShape(ctx, (c) => c.arc(wx, wy, 56, 0, Math.PI * 2));
    drawClippedDetails(
      ctx,
      (c) => c.arc(wx, wy, 42, 0, Math.PI * 2),
      (c) => {
        drawStroke(c, (p) => { p.moveTo(wx - 46, wy); p.lineTo(wx + 46, wy); }, 6);
        drawStroke(c, (p) => { p.moveTo(wx, wy - 46); p.lineTo(wx, wy + 46); }, 6);
      }
    );
  };
  drawWindow(442, 575);
  drawWindow(758, 575);

  drawFrameBorder(ctx);
}

/* ==========================================================================
   PAGE 6: SANTA'S SLEIGH & GIFTS
   ========================================================================== */
function drawSleighPage(ctx) {
  // Snowy ground
  drawShape(ctx, (c) => {
    c.moveTo(0, 745);
    c.quadraticCurveTo(420, 710, 780, 755);
    c.quadraticCurveTo(1020, 780, 1200, 735);
    c.lineTo(1200, 900);
    c.lineTo(0, 900);
    c.closePath();
  });

  // Big starry night sky
  drawCrescentMoon(ctx, 185, 155, 68);
  drawStar(ctx, 360, 130, 34);
  drawStar(ctx, 560, 95, 28);
  drawStar(ctx, 840, 120, 38);
  drawStar(ctx, 1035, 190, 32);
  drawFluffySnowflake(ctx, 1045, 420, 38);

  // Sleigh runner supports (struts)
  drawShape(ctx, (c) => roundedRect(c, 360, 670, 30, 110, 10));
  drawShape(ctx, (c) => roundedRect(c, 740, 670, 30, 110, 10));

  // Sweeping sleigh runner (closed rounded metallic rail)
  drawShape(ctx, (c) => {
    c.moveTo(215, 765);
    c.lineTo(860, 765);
    c.quadraticCurveTo(985, 765, 1010, 660);
    c.quadraticCurveTo(1018, 622, 982, 618);
    c.quadraticCurveTo(954, 616, 948, 650);
    c.quadraticCurveTo(932, 725, 855, 728);
    c.lineTo(215, 728);
    c.arc(215, 746.5, 18.5, 1.5 * Math.PI, 0.5 * Math.PI, true);
    c.closePath();
  });

  // Overflowing gifts, toy sack & candy cane tucked INSIDE the sleigh!
  drawCandyCane(ctx, 310, 345, 1.0, -0.35);
  // Plump toy sack at back of sleigh
  drawShape(ctx, (c) => {
    c.ellipse(395, 445, 125, 130, -0.1, 0, Math.PI * 2);
  });
  // Gifts stacked high!
  drawGiftBox(ctx, 485, 295, 155, 145, 26);
  drawGiftBox(ctx, 645, 355, 140, 135, 24);
  drawGiftBox(ctx, 540, 425, 165, 135, 28);
  drawGiftBox(ctx, 380, 415, 145, 135, 24);

  // Ornate Sleigh Body (sitting in front of the lower gifts!)
  const sleighBodyPath = (c) => {
    c.moveTo(210, 450);
    c.bezierCurveTo(175, 405, 235, 365, 278, 410);
    c.quadraticCurveTo(325, 465, 400, 500);
    c.lineTo(685, 500);
    c.quadraticCurveTo(790, 500, 845, 420);
    c.bezierCurveTo(885, 370, 955, 405, 922, 462);
    c.bezierCurveTo(885, 535, 868, 665, 775, 695);
    c.lineTo(355, 695);
    c.bezierCurveTo(255, 695, 235, 555, 210, 450);
    c.closePath();
  };

  drawClippedDetails(ctx, sleighBodyPath, (c) => {
    // Decorative top trim stripe
    drawShape(c, (p) => {
      p.moveTo(190, 455);
      p.quadraticCurveTo(320, 525, 405, 532);
      p.lineTo(695, 532);
      p.quadraticCurveTo(815, 530, 945, 440);
      p.lineTo(945, 385);
      p.lineTo(190, 385);
      p.closePath();
    });
    // Decorative side inset panel
    drawShape(c, (p) => roundedRect(p, 355, 566, 420, 92, 34));
  });

  // Big festive star emblem on the side of the sleigh
  drawStar(ctx, 565, 612, 36, 17);
  // Holly cluster on the front curve of the sleigh
  drawHolly(ctx, 815, 575, 0.85, 0.25);

  drawFrameBorder(ctx);
}

/* ==========================================================================
   PAGE 7: WINTER PENGUIN
   ========================================================================== */
function drawPenguinPage(ctx) {
  // Arctic sea water along bottom
  drawShape(ctx, (c) => {
    c.moveTo(0, 725);
    for (let x = 0; x < 1200; x += 150) {
      c.quadraticCurveTo(x + 75, 695, x + 150, 725);
    }
    c.lineTo(1200, 900);
    c.lineTo(0, 900);
    c.closePath();
  });

  // Distant snowy icebergs
  drawShape(ctx, (c) => {
    c.moveTo(35, 725);
    c.lineTo(155, 470);
    c.lineTo(240, 560);
    c.lineTo(295, 515);
    c.lineTo(385, 725);
    c.closePath();
  });
  drawShape(ctx, (c) => {
    c.moveTo(855, 725);
    c.lineTo(975, 495);
    c.lineTo(1065, 585);
    c.lineTo(1165, 725);
    c.closePath();
  });

  // Big icy snow floe platform
  drawShape(ctx, (c) => {
    c.ellipse(600, 795, 365, 86, 0, 0, Math.PI * 2);
  });

  // Snowflakes & stars in sky
  drawFluffySnowflake(ctx, 185, 175, 42);
  drawFluffySnowflake(ctx, 1015, 185, 42);
  drawStar(ctx, 345, 130, 28);
  drawStar(ctx, 855, 125, 30);

  // Penguin chunky webbed feet
  drawShape(ctx, (c) => c.ellipse(505, 775, 68, 30, -0.1, 0, Math.PI * 2));
  drawShape(ctx, (c) => c.ellipse(695, 775, 68, 30, 0.1, 0, Math.PI * 2));

  // Left flipper (waving!)
  drawShape(ctx, (c) => {
    c.ellipse(395, 510, 92, 44, -0.58, 0, Math.PI * 2);
  });
  // Right flipper (holding gift!)
  drawShape(ctx, (c) => {
    c.ellipse(795, 560, 88, 42, 0.35, 0, Math.PI * 2);
  });

  // Chubby penguin body + head silhouette
  drawShape(ctx, (c) => {
    c.moveTo(435, 425);
    c.bezierCurveTo(375, 545, 395, 765, 600, 765);
    c.bezierCurveTo(805, 765, 825, 545, 765, 425);
    c.bezierCurveTo(755, 265, 695, 220, 600, 220);
    c.bezierCurveTo(505, 220, 445, 265, 435, 425);
    c.closePath();
  });

  // Heart-shaped white face & tummy patch
  drawShape(ctx, (c) => {
    c.moveTo(600, 295);
    c.bezierCurveTo(550, 255, 472, 295, 475, 375);
    c.bezierCurveTo(475, 420, 445, 505, 455, 605);
    c.bezierCurveTo(465, 715, 535, 742, 600, 742);
    c.bezierCurveTo(665, 742, 735, 715, 745, 605);
    c.bezierCurveTo(755, 505, 725, 420, 725, 375);
    c.bezierCurveTo(728, 295, 650, 255, 600, 295);
    c.closePath();
  });

  // Cozy striped winter scarf around penguin's neck
  drawClippedDetails(
    ctx,
    (c) => {
      c.moveTo(515, 472);
      c.quadraticCurveTo(485, 555, 468, 622);
      c.lineTo(528, 636);
      c.quadraticCurveTo(548, 565, 570, 480);
      c.closePath();
    },
    (c) => {
      for (let sy = 505; sy <= 625; sy += 32) {
        drawStroke(c, (p) => { p.moveTo(460, sy); p.lineTo(580, sy + 10); }, 6);
      }
    }
  );
  drawClippedDetails(
    ctx,
    (c) => roundedRect(c, 450, 432, 300, 56, 26),
    (c) => {
      for (let sx = 492; sx <= 712; sx += 42) {
        drawStroke(c, (p) => { p.moveTo(sx, 426); p.lineTo(sx, 496); }, 6);
      }
    }
  );

  // Cute wrapped gift sitting next to penguin on ice floe
  drawGiftBox(ctx, 742, 652, 138, 128, 24);

  // Penguin face: big eyes, rosy cheeks, cute diamond beak
  drawCuteEye(ctx, 536, 355, 16);
  drawCuteEye(ctx, 664, 355, 16);
  drawShape(ctx, (c) => c.ellipse(498, 392, 22, 14, 0, 0, Math.PI * 2), 5);
  drawShape(ctx, (c) => c.ellipse(702, 392, 22, 14, 0, 0, Math.PI * 2), 5);
  drawShape(ctx, (c) => {
    c.moveTo(600, 362);
    c.lineTo(644, 392);
    c.lineTo(600, 424);
    c.lineTo(556, 392);
    c.closePath();
  });

  // Adorable Santa Hat perched on penguin's head!
  drawShape(ctx, (c) => {
    c.moveTo(475, 232);
    c.bezierCurveTo(500, 95, 685, 78, 785, 195);
    c.quadraticCurveTo(810, 235, 782, 262);
    c.quadraticCurveTo(735, 255, 718, 228);
    c.closePath();
  });
  drawShape(ctx, (c) => c.arc(802, 265, 36, 0, Math.PI * 2));
  drawShape(ctx, (c) => roundedRect(c, 456, 208, 288, 48, 24));

  drawFrameBorder(ctx);
}

/* ==========================================================================
   PAGE 8: MY CHRISTMAS CARD (FREE DRAW FRAME)
   ========================================================================== */
function drawFreeCardPage(ctx) {
  // Inner drawing frame with rounded corners
  drawShape(ctx, (c) => roundedRect(c, 118, 135, 964, 630, 42));

  // Festive string of big Christmas light bulbs across top and bottom
  const drawLightString = (y, bulbDir) => {
    drawStroke(ctx, (c) => {
      c.moveTo(185, y);
      for (let x = 185; x < 1015; x += 138) {
        c.quadraticCurveTo(x + 69, y + bulbDir * 24, x + 138, y);
      }
    }, 6);

    for (let x = 254; x <= 950; x += 138) {
      const by = y + bulbDir * 36;
      // Bulb socket
      drawShape(ctx, (c) => roundedRect(c, x - 11, y + bulbDir * 6 - 7, 22, 16, 4), 5);
      // Big fillable teardrop/oval bulb
      drawShape(ctx, (c) => c.ellipse(x, by, 20, 28, 0, 0, Math.PI * 2), 6);
    }
  };

  drawLightString(52, 1);
  drawLightString(848, -1);

  // Cute stars along the left & right side borders
  [275, 450, 625].forEach((sy) => {
    drawStar(ctx, 58, sy, 32, 15);
    drawStar(ctx, 1142, sy, 32, 15);
  });

  // Four corner holly clusters
  drawHolly(ctx, 105, 105, 0.9, -0.5);
  drawHolly(ctx, 1095, 105, 0.9, 0.5);
  drawHolly(ctx, 105, 795, 0.9, 0.5);
  drawHolly(ctx, 1095, 795, 0.9, -0.5);

  drawFrameBorder(ctx);
}

/* ==========================================================================
   PAGE 9: SANTA'S ELF
   ========================================================================== */
function drawElfPage(ctx) {
  // Snowy workshop floor
  drawShape(ctx, (c) => {
    c.moveTo(0, 775);
    c.quadraticCurveTo(600, 740, 1200, 775);
    c.lineTo(1200, 900);
    c.lineTo(0, 900);
    c.closePath();
  });

  // Twinkling stars & background gifts
  drawStar(ctx, 185, 165, 36);
  drawStar(ctx, 1025, 160, 34);
  drawFluffySnowflake(ctx, 165, 390, 36);
  drawFluffySnowflake(ctx, 1035, 395, 36);
  drawGiftBox(ctx, 145, 655, 145, 130, 24);
  drawGiftBox(ctx, 905, 650, 155, 135, 26);

  // Striped elf legs
  const drawStripedLeg = (x) => {
    drawClippedDetails(
      ctx,
      (c) => roundedRect(c, x, 640, 56, 150, 20),
      (c) => {
        for (let sy = 665; sy <= 775; sy += 28) {
          drawStroke(c, (p) => { p.moveTo(x - 10, sy); p.lineTo(x + 68, sy); }, 6);
        }
      }
    );
  };
  drawStripedLeg(518);
  drawStripedLeg(626);

  // Curly pointy elf shoes with little bells on tips!
  // Left shoe
  drawShape(ctx, (c) => {
    c.moveTo(576, 770);
    c.lineTo(516, 770);
    c.quadraticCurveTo(455, 772, 430, 745);
    c.quadraticCurveTo(405, 765, 422, 808);
    c.quadraticCurveTo(455, 838, 566, 834);
    c.quadraticCurveTo(582, 815, 576, 770);
    c.closePath();
  });
  drawShape(ctx, (c) => c.arc(418, 742, 16, 0, Math.PI * 2), 6);

  // Right shoe
  drawShape(ctx, (c) => {
    c.moveTo(624, 770);
    c.lineTo(684, 770);
    c.quadraticCurveTo(745, 772, 770, 745);
    c.quadraticCurveTo(795, 765, 778, 808);
    c.quadraticCurveTo(745, 838, 634, 834);
    c.quadraticCurveTo(618, 815, 624, 770);
    c.closePath();
  });
  drawShape(ctx, (c) => c.arc(782, 742, 16, 0, Math.PI * 2), 6);

  // Left waving arm & mitten
  drawShape(ctx, (c) => {
    c.moveTo(475, 495);
    c.quadraticCurveTo(370, 475, 345, 385);
    c.lineTo(405, 368);
    c.quadraticCurveTo(426, 430, 498, 452);
    c.closePath();
  });
  drawShape(ctx, (c) => roundedRect(c, 336, 355, 76, 30, 14));
  drawShape(ctx, (c) => c.arc(368, 326, 34, 0, Math.PI * 2));

  // Right arm holding a candy cane!
  drawCandyCane(ctx, 845, 455, 0.85, 0.25);
  drawShape(ctx, (c) => {
    c.moveTo(725, 495);
    c.quadraticCurveTo(815, 515, 842, 575);
    c.lineTo(785, 595);
    c.quadraticCurveTo(765, 550, 705, 535);
    c.closePath();
  });
  drawShape(ctx, (c) => roundedRect(c, 780, 566, 72, 30, 14));
  drawShape(ctx, (c) => c.arc(822, 610, 32, 0, Math.PI * 2));

  // Elf tunic with zig-zag bottom hem & belt
  drawClippedDetails(
    ctx,
    (c) => {
      c.moveTo(488, 455);
      c.lineTo(712, 455);
      c.lineTo(748, 655);
      c.lineTo(698, 695);
      c.lineTo(650, 655);
      c.lineTo(600, 698);
      c.lineTo(550, 655);
      c.lineTo(502, 695);
      c.lineTo(452, 655);
      c.closePath();
    },
    (c) => {
      drawShape(c, (p) => p.rect(440, 578, 320, 48));
    }
  );
  // Belt buckle
  drawShape(ctx, (c) => roundedRect(c, 556, 568, 88, 68, 14));
  drawShape(ctx, (c) => roundedRect(c, 576, 586, 48, 32, 6));

  // Festive zig-zag elf collar
  drawShape(ctx, (c) => {
    c.moveTo(485, 445);
    c.lineTo(715, 445);
    c.lineTo(736, 498);
    c.lineTo(675, 482);
    c.lineTo(640, 526);
    c.lineTo(600, 488);
    c.lineTo(560, 526);
    c.lineTo(525, 482);
    c.lineTo(464, 498);
    c.closePath();
  });

  // Cute pointy elf ears
  drawShape(ctx, (c) => {
    c.moveTo(478, 328);
    c.quadraticCurveTo(405, 295, 392, 338);
    c.quadraticCurveTo(418, 382, 482, 376);
    c.closePath();
  });
  drawShape(ctx, (c) => {
    c.moveTo(722, 328);
    c.quadraticCurveTo(795, 295, 808, 338);
    c.quadraticCurveTo(782, 382, 718, 376);
    c.closePath();
  });

  // Elf head
  drawShape(ctx, (c) => c.arc(600, 340, 128, 0, Math.PI * 2));

  // Cute curly hair fringe under hat
  drawShape(ctx, (c) => {
    c.moveTo(476, 295);
    c.quadraticCurveTo(515, 316, 545, 286);
    c.quadraticCurveTo(582, 318, 622, 286);
    c.quadraticCurveTo(665, 318, 724, 295);
    c.lineTo(724, 250);
    c.lineTo(476, 250);
    c.closePath();
  });

  // Cheerful elf face
  drawCuteEye(ctx, 548, 342, 15);
  drawCuteEye(ctx, 652, 342, 15);
  drawShape(ctx, (c) => c.ellipse(508, 376, 22, 14, 0, 0, Math.PI * 2), 5);
  drawShape(ctx, (c) => c.ellipse(692, 376, 22, 14, 0, 0, Math.PI * 2), 5);
  drawShape(ctx, (c) => c.arc(600, 368, 12, 0, Math.PI * 2), 5);
  drawShape(ctx, (c) => {
    c.moveTo(558, 396);
    c.quadraticCurveTo(600, 442, 642, 396);
    c.closePath();
  }, 6);

  // Tall curving pointy Elf Hat with zig-zag brim & bell!
  drawShape(ctx, (c) => {
    c.moveTo(470, 260);
    c.bezierCurveTo(492, 95, 675, 58, 792, 152);
    c.quadraticCurveTo(824, 178, 804, 212);
    c.quadraticCurveTo(758, 200, 728, 260);
    c.closePath();
  });
  // Hat jingle bell
  drawShape(ctx, (c) => c.arc(822, 212, 28, 0, Math.PI * 2));
  // Hat zig-zag cuff
  drawShape(ctx, (c) => {
    c.moveTo(454, 265);
    c.lineTo(478, 222);
    c.lineTo(525, 255);
    c.lineTo(564, 218);
    c.lineTo(600, 252);
    c.lineTo(636, 218);
    c.lineTo(675, 255);
    c.lineTo(722, 222);
    c.lineTo(746, 265);
    c.quadraticCurveTo(600, 286, 454, 265);
    c.closePath();
  });

  drawFrameBorder(ctx);
}

/* ==========================================================================
   PAGE 10: COZY FIREPLACE & STOCKINGS
   ========================================================================== */
function drawStockingsPage(ctx) {
  // Cozy living room floor
  drawShape(ctx, (c) => {
    c.rect(0, 770, CANVAS_WIDTH, 130);
  });

  // Main Fireplace Body with decorative brick columns
  drawShape(ctx, (c) => roundedRect(c, 185, 255, 830, 525, 16));

  // Decorative brick rectangles on left and right columns
  const drawBrickCol = (x) => {
    for (let row = 0; row < 6; row++) {
      const y = 335 + row * 68;
      const offset = row % 2 === 0 ? 0 : 28;
      drawShape(ctx, (c) => roundedRect(c, x + offset, y, 86, 44, 8), 5);
    }
  };
  drawBrickCol(215);
  drawBrickCol(865);

  // Hearth stone base
  drawShape(ctx, (c) => roundedRect(c, 145, 745, 910, 58, 16));

  // Fireplace arched firebox opening
  drawShape(ctx, (c) => {
    c.moveTo(390, 745);
    c.lineTo(390, 545);
    c.arc(600, 545, 210, Math.PI, 0, false);
    c.lineTo(810, 745);
    c.closePath();
  });

  // Cozy firewood logs inside hearth
  drawShape(ctx, (c) => roundedRect(c, 455, 682, 290, 52, 24));
  drawShape(ctx, (c) => c.arc(478, 708, 22, 0, Math.PI * 2), 5);
  drawShape(ctx, (c) => roundedRect(c, 495, 645, 210, 46, 22));

  // Glowing layered fire flames!
  drawShape(ctx, (c) => {
    c.moveTo(510, 675);
    c.bezierCurveTo(475, 585, 545, 535, 560, 485);
    c.bezierCurveTo(585, 525, 610, 465, 635, 495);
    c.bezierCurveTo(660, 535, 725, 585, 690, 675);
    c.closePath();
  });
  drawShape(ctx, (c) => {
    c.moveTo(552, 672);
    c.bezierCurveTo(535, 615, 582, 575, 600, 542);
    c.bezierCurveTo(618, 575, 665, 615, 648, 672);
    c.closePath();
  }, 6);

  // Thick wooden Mantel shelf
  drawShape(ctx, (c) => roundedRect(c, 130, 210, 940, 62, 18));

  // Plate of cookies & tall glass of milk for Santa on the mantel!
  // Glass of milk
  drawClippedDetails(
    ctx,
    (c) => {
      c.moveTo(235, 92);
      c.lineTo(325, 92);
      c.lineTo(312, 210);
      c.lineTo(248, 210);
      c.closePath();
    },
    (c) => {
      drawStroke(c, (p) => { p.moveTo(225, 130); p.lineTo(335, 130); }, 6);
    }
  );
  // Plate + 3 chunky cookies
  drawShape(ctx, (c) => c.ellipse(460, 202, 92, 20, 0, 0, Math.PI * 2));
  drawShape(ctx, (c) => c.arc(425, 174, 34, 0, Math.PI * 2));
  drawShape(ctx, (c) => c.arc(495, 174, 34, 0, Math.PI * 2));
  drawShape(ctx, (c) => c.arc(460, 146, 34, 0, Math.PI * 2));
  // Cookie chips
  [[418, 168], [435, 180], [490, 168], [505, 180], [452, 138], [470, 150]].forEach(([cx, cy]) => {
    drawSolid(ctx, (c) => c.arc(cx, cy, 5, 0, Math.PI * 2));
  });

  // Cozy festive candle & star decor on right side of mantel
  drawShape(ctx, (c) => roundedRect(c, 845, 118, 56, 92, 10));
  drawShape(ctx, (c) => {
    c.moveTo(873, 114);
    c.quadraticCurveTo(848, 86, 873, 56);
    c.quadraticCurveTo(898, 86, 873, 114);
    c.closePath();
  }, 6);
  drawStar(ctx, 675, 132, 48, 22);
  drawHolly(ctx, 975, 182, 0.9, 0.1);

  // Helper to draw a big adorable fillable Christmas Stocking!
  const drawStocking = (cx, topY, pattern) => {
    // Hanging loop
    drawShape(ctx, (c) => c.arc(cx - 28, topY - 12, 16, 0, Math.PI * 2), 6);

    const sockPath = (c) => {
      c.moveTo(cx - 46, topY + 25);
      c.lineTo(cx + 46, topY + 25);
      c.lineTo(cx + 46, topY + 165);
      c.bezierCurveTo(cx + 52, topY + 225, cx + 10, topY + 252, cx - 55, topY + 252);
      c.arc(cx - 58, topY + 206, 46, 0.5 * Math.PI, 1.5 * Math.PI, false);
      c.lineTo(cx - 46, topY + 160);
      c.closePath();
    };

    drawClippedDetails(ctx, sockPath, (c) => {
      // Heel patch
      drawShape(c, (p) => p.arc(cx + 44, topY + 195, 34, 0, Math.PI * 2), 6);
      // Toe patch
      drawShape(c, (p) => p.arc(cx - 88, topY + 206, 36, 0, Math.PI * 2), 6);
      if (pattern === 'stripes') {
        for (let sy = topY + 75; sy <= topY + 150; sy += 34) {
          drawStroke(c, (p) => { p.moveTo(cx - 60, sy); p.lineTo(cx + 60, sy); }, 6);
        }
      } else if (pattern === 'star') {
        drawStar(c, cx, topY + 118, 30, 14);
      } else if (pattern === 'heart') {
        drawShape(c, (p) => {
          const hy = topY + 144;
          p.moveTo(cx, hy);
          p.bezierCurveTo(cx - 38, hy - 26, cx - 38, hy - 62, cx - 16, hy - 62);
          p.bezierCurveTo(cx - 4, hy - 62, cx, hy - 52, cx, hy - 48);
          p.bezierCurveTo(cx, hy - 52, cx + 4, hy - 62, cx + 16, hy - 62);
          p.bezierCurveTo(cx + 38, hy - 62, cx + 38, hy - 26, cx, hy);
          p.closePath();
        }, 6);
      }
    });

    // Fluffy top stocking cuff
    drawShape(ctx, (c) => roundedRect(c, cx - 58, topY - 4, 116, 46, 20));
  };

  drawStocking(340, 260, 'stripes');
  drawStocking(600, 260, 'star');
  drawStocking(860, 260, 'heart');

  // Holly accents between stockings on mantel
  drawHolly(ctx, 470, 255, 0.72, -0.1);
  drawHolly(ctx, 730, 255, 0.72, 0.1);

  drawFrameBorder(ctx);
}

/* ==========================================================================
   PAGE 11: MAGIC SNOW GLOBE
   ========================================================================== */
function drawSnowGlobePage(ctx) {
  // Tabletop horizon
  drawShape(ctx, (c) => {
    c.moveTo(0, 775);
    c.lineTo(1200, 775);
    c.lineTo(1200, 900);
    c.lineTo(0, 900);
    c.closePath();
  });

  // Outer starry magic sky & snowflakes
  drawCrescentMoon(ctx, 155, 145, 56);
  drawStar(ctx, 1035, 150, 38);
  drawStar(ctx, 215, 345, 28);
  drawStar(ctx, 985, 355, 28);
  drawFluffySnowflake(ctx, 160, 565, 42);
  drawFluffySnowflake(ctx, 1040, 565, 42);

  // Ornate Snow Globe Wooden Pedestal Base
  drawShape(ctx, (c) => {
    c.moveTo(355, 660);
    c.lineTo(845, 660);
    c.quadraticCurveTo(885, 760, 895, 815);
    c.lineTo(305, 815);
    c.quadraticCurveTo(315, 760, 355, 660);
    c.closePath();
  });
  // Base bottom rim
  drawShape(ctx, (c) => roundedRect(c, 285, 795, 630, 44, 20));
  // Gold plaque on pedestal front
  drawShape(ctx, (c) => roundedRect(c, 470, 704, 260, 68, 30));
  drawStar(ctx, 600, 738, 22, 10);

  // Giant Glass Snow Globe Dome with cozy winter scene clipped cleanly inside!
  const globePath = (c) => c.arc(600, 415, 320, 0, Math.PI * 2);

  drawClippedDetails(ctx, globePath, (c) => {
    // Snowy hill inside globe
    drawShape(c, (p) => {
      p.moveTo(260, 555);
      p.quadraticCurveTo(460, 505, 640, 545);
      p.quadraticCurveTo(810, 575, 940, 535);
      p.lineTo(940, 760);
      p.lineTo(260, 760);
      p.closePath();
    });

    // Mini pine trees inside globe
    drawPineTreeMini(c, 395, 545, 130, 195);
    drawPineTreeMini(c, 820, 560, 120, 185);

    // Cozy miniature cabin in the center-left
    drawShape(c, (p) => roundedRect(p, 490, 405, 175, 145, 8));
    // Cabin roof
    drawShape(c, (p) => {
      p.moveTo(468, 415);
      p.lineTo(578, 318);
      p.lineTo(688, 415);
      p.closePath();
    });
    // Cabin chimney
    drawShape(c, (p) => roundedRect(p, 618, 315, 34, 65, 6), 6);
    // Cabin door & warm window
    drawShape(c, (p) => roundedRect(p, 522, 462, 50, 88, 12), 6);
    drawShape(c, (p) => roundedRect(p, 594, 452, 48, 48, 8), 6);

    // Mini happy snowman on the right!
    drawShape(c, (p) => p.arc(732, 555, 42, 0, Math.PI * 2), 6);
    drawShape(c, (p) => p.arc(732, 492, 30, 0, Math.PI * 2), 6);
    drawCuteEye(c, 722, 486, 5);
    drawCuteEye(c, 742, 486, 5);
    drawShape(c, (p) => {
      p.moveTo(732, 492);
      p.lineTo(758, 498);
      p.lineTo(732, 504);
      p.closePath();
    }, 4);
    drawShape(c, (p) => roundedRect(p, 706, 444, 52, 22, 6), 5);

    // Floating chunky snowflakes & stars inside the globe!
    drawFluffySnowflake(c, 435, 255, 28);
    drawFluffySnowflake(c, 615, 200, 32);
    drawFluffySnowflake(c, 775, 265, 28);
    drawStar(c, 525, 245, 22, 10);
    drawStar(c, 705, 225, 22, 10);
  }, 8);

  // Decorative top collar ring where glass dome meets wooden base
  drawShape(ctx, (c) => roundedRect(c, 348, 636, 504, 42, 18));

  drawFrameBorder(ctx);
}

/* ==========================================================================
   PAGE 12: FESTIVE CHRISTMAS WREATH
   ========================================================================== */
function drawWreathPage(ctx) {
  // Subtle twinkling corner stars
  drawStar(ctx, 145, 145, 36);
  drawStar(ctx, 1055, 145, 36);
  drawFluffySnowflake(ctx, 145, 745, 40);
  drawFluffySnowflake(ctx, 1055, 745, 40);

  // Hanging ribbon at top of wreath
  drawShape(ctx, (c) => {
    c.moveTo(575, 12);
    c.lineTo(625, 12);
    c.lineTo(625, 145);
    c.lineTo(575, 145);
    c.closePath();
  });

  // Two festive candy canes peeking behind the upper sides of the wreath
  drawCandyCane(ctx, 325, 245, 0.95, -0.55);
  drawCandyCane(ctx, 875, 245, 0.95, 0.55);

  // Lush circular evergreen wreath built of 12 overlapping plump bough puffs
  const cx = 600;
  const cy = 445;
  const ringR = 250;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const px = cx + Math.cos(a) * ringR;
    const py = cy + Math.sin(a) * ringR;
    drawShape(ctx, (c) => c.ellipse(px, py, 94, 76, a + Math.PI / 2, 0, Math.PI * 2));
  }

  // Clean open inner circle cutout so the center of the wreath is neat & fillable
  drawShape(ctx, (c) => c.arc(cx, cy, 155, 0, Math.PI * 2));

  // Big cheerful center star hanging inside the wreath opening!
  drawStroke(ctx, (c) => { c.moveTo(cx, cy - 155); c.lineTo(cx, cy - 55); }, 6);
  drawStar(ctx, cx, cy + 5, 72, 33);

  // 6 large glossy ornaments evenly spaced around the wreath
  const ornamentAngles = [-Math.PI / 2, -Math.PI / 6, Math.PI / 6, 5 * Math.PI / 6, 7 * Math.PI / 6];
  ornamentAngles.forEach((a) => {
    const ox = cx + Math.cos(a) * ringR;
    const oy = cy + Math.sin(a) * ringR;
    drawShape(ctx, (c) => c.arc(ox, oy, 38, 0, Math.PI * 2), 6);
    drawShape(ctx, (c) => c.ellipse(ox - 12, oy - 12, 9, 6, -0.6, 0, Math.PI * 2), 4);
  });

  // Berry clusters between ornaments
  const berryAngles = [-Math.PI / 3, 0, Math.PI, -2 * Math.PI / 3];
  berryAngles.forEach((a) => {
    const bx = cx + Math.cos(a) * (ringR + 8);
    const by = cy + Math.sin(a) * (ringR + 8);
    drawShape(ctx, (c) => c.arc(bx - 12, by + 6, 14, 0, Math.PI * 2), 5);
    drawShape(ctx, (c) => c.arc(bx + 12, by + 6, 14, 0, Math.PI * 2), 5);
    drawShape(ctx, (c) => c.arc(bx, by - 10, 14, 0, Math.PI * 2), 5);
  });

  // GIANT Christmas Ribbon Bow at the bottom of the wreath!
  const bowY = 690;
  // Flowing ribbon tails
  drawShape(ctx, (c) => {
    c.moveTo(575, bowY);
    c.quadraticCurveTo(510, bowY + 75, 455, 848);
    c.lineTo(505, 828);
    c.lineTo(525, 865);
    c.quadraticCurveTo(572, bowY + 85, 600, bowY + 15);
    c.closePath();
  });
  drawShape(ctx, (c) => {
    c.moveTo(625, bowY);
    c.quadraticCurveTo(690, bowY + 75, 745, 848);
    c.lineTo(695, 828);
    c.lineTo(675, 865);
    c.quadraticCurveTo(628, bowY + 85, 600, bowY + 15);
    c.closePath();
  });
  // Left & Right big puffy bow loops
  drawShape(ctx, (c) => {
    c.moveTo(600, bowY);
    c.bezierCurveTo(475, bowY - 115, 405, bowY + 45, 585, bowY + 28);
    c.closePath();
  });
  drawShape(ctx, (c) => {
    c.moveTo(600, bowY);
    c.bezierCurveTo(725, bowY - 115, 795, bowY + 45, 615, bowY + 28);
    c.closePath();
  });
  // Bow center knot
  drawShape(ctx, (c) => roundedRect(c, 566, bowY - 28, 68, 66, 22));

  drawFrameBorder(ctx);
}

/* ==========================================================================
   PAGE 13: POLAR BEAR CUB WITH HOT COCOA
   ========================================================================== */
function drawPolarBearPage(ctx) {
  // Snowy arctic hill
  drawShape(ctx, (c) => {
    c.moveTo(0, 705);
    c.quadraticCurveTo(320, 650, 620, 710);
    c.quadraticCurveTo(940, 760, 1200, 685);
    c.lineTo(1200, 900);
    c.lineTo(0, 900);
    c.closePath();
  });

  // Arctic night sky stars & snowflakes
  drawFluffySnowflake(ctx, 175, 165, 42);
  drawFluffySnowflake(ctx, 1025, 170, 42);
  drawStar(ctx, 330, 130, 30);
  drawStar(ctx, 870, 130, 30);
  drawPineTreeMini(ctx, 165, 705, 155, 220);
  drawPineTreeMini(ctx, 1045, 710, 160, 230);

  // Cute round fluffy polar bear body
  drawShape(ctx, (c) => c.ellipse(600, 650, 195, 170, 0, 0, Math.PI * 2));
  // Soft belly oval
  drawShape(ctx, (c) => c.ellipse(600, 670, 120, 118, 0, 0, Math.PI * 2));

  // Big seated bear paws with adorable paw pads!
  const drawFootPaw = (cx, side) => {
    drawShape(ctx, (c) => c.ellipse(cx, 775, 68, 56, side * 0.15, 0, Math.PI * 2));
    drawShape(ctx, (c) => c.ellipse(cx, 786, 32, 24, 0, 0, Math.PI * 2), 5);
    [-26, 0, 26].forEach((dx) => {
      drawShape(ctx, (c) => c.arc(cx + dx, 750, 10, 0, Math.PI * 2), 4);
    });
  };
  drawFootPaw(435, -1);
  drawFootPaw(765, 1);

  // Round polar bear ears (peeking beside beanie)
  const drawBearEar = (cx) => {
    drawShape(ctx, (c) => c.arc(cx, 255, 46, 0, Math.PI * 2));
    drawShape(ctx, (c) => c.arc(cx, 258, 24, 0, Math.PI * 2), 6);
  };
  drawBearEar(465);
  drawBearEar(735);

  // Big adorable round polar bear head
  drawShape(ctx, (c) => c.ellipse(600, 365, 152, 136, 0, 0, Math.PI * 2));

  // Snout oval, big button nose & gentle smile
  drawShape(ctx, (c) => c.ellipse(600, 412, 68, 50, 0, 0, Math.PI * 2));
  drawShape(ctx, (c) => c.ellipse(600, 392, 26, 18, 0, 0, Math.PI * 2), 6);
  drawStroke(ctx, (c) => {
    c.moveTo(600, 410);
    c.lineTo(600, 430);
    c.moveTo(572, 424);
    c.quadraticCurveTo(586, 444, 600, 430);
    c.quadraticCurveTo(614, 444, 628, 424);
  }, 6);

  // Shiny eyes & rosy cheeks
  drawCuteEye(ctx, 534, 342, 16);
  drawCuteEye(ctx, 666, 342, 16);
  drawShape(ctx, (c) => c.ellipse(494, 386, 24, 15, 0, 0, Math.PI * 2), 5);
  drawShape(ctx, (c) => c.ellipse(706, 386, 24, 15, 0, 0, Math.PI * 2), 5);

  // Cozy knitted Winter Beanie with pom-pom & ribbed cuff!
  drawShape(ctx, (c) => c.arc(600, 118, 38, 0, Math.PI * 2));
  drawClippedDetails(
    ctx,
    (c) => {
      c.moveTo(466, 268);
      c.bezierCurveTo(476, 130, 724, 130, 734, 268);
      c.closePath();
    },
    (c) => {
      drawStroke(c, (p) => { p.moveTo(455, 206); p.lineTo(745, 206); }, 6);
    }
  );
  drawClippedDetails(
    ctx,
    (c) => roundedRect(c, 452, 245, 296, 52, 24),
    (c) => {
      for (let sx = 492; sx <= 708; sx += 36) {
        drawStroke(c, (p) => { p.moveTo(sx, 240); p.lineTo(sx, 304); }, 5);
      }
    }
  );

  // Cozy striped scarf around neck
  drawClippedDetails(
    ctx,
    (c) => roundedRect(c, 466, 466, 268, 56, 26),
    (c) => {
      for (let sx = 508; sx <= 696; sx += 38) {
        drawStroke(c, (p) => { p.moveTo(sx, 460); p.lineTo(sx, 530); }, 6);
      }
    }
  );

  // Big Hot Cocoa Mug held in front of polar bear's tummy!
  // Candy cane stirrer sticking out of mug
  drawCandyCane(ctx, 648, 545, 0.56, 0.35);
  // Fluffy marshmallows on top of cocoa
  drawShape(ctx, (c) => roundedRect(c, 542, 542, 42, 34, 12), 6);
  drawShape(ctx, (c) => roundedRect(c, 586, 536, 44, 36, 12), 6);
  // Mug handle
  drawShape(ctx, (c) => c.arc(690, 622, 38, -Math.PI / 2, Math.PI / 2, false));
  drawShape(ctx, (c) => c.arc(690, 622, 18, -Math.PI / 2, Math.PI / 2, false), 6);
  // Mug body with cute star emblem
  drawShape(ctx, (c) => roundedRect(c, 514, 564, 176, 128, 22));
  drawStar(ctx, 602, 628, 30, 14);

  // Cozy front arms hugging the hot cocoa mug!
  drawShape(ctx, (c) => c.ellipse(478, 622, 62, 40, 0.25, 0, Math.PI * 2));
  drawShape(ctx, (c) => c.ellipse(722, 622, 62, 40, -0.25, 0, Math.PI * 2));

  drawFrameBorder(ctx);
}

/* ==========================================================================
   PAGE 14: GINGERBREAD FRIEND
   ========================================================================== */
function drawGingerbreadManPage(ctx) {
  // Sweet peppermint & star candy border accents
  const drawPeppermint = (cx, cy, r) => {
    drawClippedDetails(
      ctx,
      (c) => c.arc(cx, cy, r, 0, Math.PI * 2),
      (c) => {
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          drawStroke(c, (p) => {
            p.moveTo(cx, cy);
            p.lineTo(cx + Math.cos(a) * (r + 8), cy + Math.sin(a) * (r + 8));
          }, 6);
        }
        drawShape(c, (p) => p.arc(cx, cy, r * 0.26, 0, Math.PI * 2), 6);
      }
    );
  };

  drawPeppermint(170, 175, 62);
  drawPeppermint(1030, 175, 62);
  drawPeppermint(170, 725, 62);
  drawPeppermint(1030, 725, 62);
  drawCandyCane(ctx, 185, 455, 0.85, -0.25);
  drawCandyCane(ctx, 1015, 455, 0.85, 0.25);
  drawStar(ctx, 340, 130, 32);
  drawStar(ctx, 860, 130, 32);

  // Big chunky Gingerbread Cookie Silhouette with icing bands on wrists & ankles!
  const cookiePath = (c) => {
    // Head + shoulders + outstretched arms + torso + legs as one smooth closed cookie!
    c.moveTo(510, 355);
    // Left arm
    c.lineTo(355, 388);
    c.arc(355, 444, 56, -Math.PI / 2, Math.PI / 2, true);
    c.lineTo(482, 492);
    // Left side & left leg
    c.lineTo(445, 745);
    c.arc(504, 756, 60, Math.PI, 0, true);
    c.lineTo(585, 640);
    // Crotch arch
    c.quadraticCurveTo(600, 622, 615, 640);
    // Right leg
    c.lineTo(636, 756);
    c.arc(696, 756, 60, Math.PI, 0, true);
    c.lineTo(718, 492);
    // Right arm
    c.lineTo(845, 500);
    c.arc(845, 444, 56, Math.PI / 2, -Math.PI / 2, true);
    c.lineTo(690, 355);
    // Big round cookie head
    c.arc(600, 245, 138, 0.22 * Math.PI, 0.78 * Math.PI, true);
    c.closePath();
  };

  drawClippedDetails(ctx, cookiePath, (c) => {
    // Wavy frosting cuffs on left wrist, right wrist, left ankle, right ankle!
    drawShape(c, (p) => roundedRect(p, 356, 378, 34, 132, 16), 6);
    drawShape(c, (p) => roundedRect(p, 810, 378, 34, 132, 16), 6);
    drawShape(c, (p) => roundedRect(p, 434, 710, 146, 34, 16), 6);
    drawShape(c, (p) => roundedRect(p, 620, 710, 146, 34, 16), 6);
  });

  // Cute decorative icing squiggle across top of head (hair swirl / frosting cap!)
  drawShape(ctx, (c) => {
    c.moveTo(492, 172);
    c.quadraticCurveTo(525, 206, 562, 176);
    c.quadraticCurveTo(600, 212, 638, 176);
    c.quadraticCurveTo(675, 206, 708, 172);
    c.arc(600, 245, 138, -0.18 * Math.PI, -0.82 * Math.PI, true);
    c.closePath();
  }, 6);

  // Cute festive bowtie!
  drawShape(ctx, (c) => {
    c.moveTo(600, 412);
    c.lineTo(526, 372);
    c.quadraticCurveTo(510, 412, 526, 452);
    c.closePath();
  });
  drawShape(ctx, (c) => {
    c.moveTo(600, 412);
    c.lineTo(674, 372);
    c.quadraticCurveTo(690, 412, 674, 452);
    c.closePath();
  });
  drawShape(ctx, (c) => c.arc(600, 412, 22, 0, Math.PI * 2));

  // Three big chunky gumdrop buttons down his tummy!
  drawShape(ctx, (c) => c.arc(600, 488, 24, 0, Math.PI * 2));
  drawShape(ctx, (c) => c.arc(600, 554, 24, 0, Math.PI * 2));
  drawShape(ctx, (c) => c.arc(600, 616, 22, 0, Math.PI * 2));

  // Adorable face: shiny eyes, rosy cheeks, button nose, happy big grin!
  drawCuteEye(ctx, 545, 242, 17);
  drawCuteEye(ctx, 655, 242, 17);
  drawShape(ctx, (c) => c.ellipse(504, 280, 24, 15, 0, 0, Math.PI * 2), 5);
  drawShape(ctx, (c) => c.ellipse(696, 280, 24, 15, 0, 0, Math.PI * 2), 5);
  drawShape(ctx, (c) => c.arc(600, 268, 13, 0, Math.PI * 2), 5);
  drawShape(ctx, (c) => {
    c.moveTo(542, 298);
    c.quadraticCurveTo(600, 354, 658, 298);
    c.quadraticCurveTo(600, 322, 542, 298);
    c.closePath();
  }, 6);

  drawFrameBorder(ctx);
}

/* ==========================================================================
   PAGE 15: NORTH POLE EXPRESS CHRISTMAS TRAIN
   ========================================================================== */
function drawTrainPage(ctx) {
  // Snowy ground & railroad bed
  drawShape(ctx, (c) => {
    c.moveTo(0, 742);
    c.lineTo(1200, 742);
    c.lineTo(1200, 900);
    c.lineTo(0, 900);
    c.closePath();
  });

  // Railroad track sleepers & rail bar
  drawShape(ctx, (c) => c.rect(0, 742, CANVAS_WIDTH, 22), 6);
  for (let rx = 40; rx < 1180; rx += 96) {
    drawShape(ctx, (c) => roundedRect(c, rx, 764, 52, 22, 6), 5);
  }

  // Night sky moon & stars
  drawCrescentMoon(ctx, 135, 135, 52);
  drawStar(ctx, 305, 125, 30);
  drawStar(ctx, 1060, 145, 36);
  drawFluffySnowflake(ctx, 1075, 355, 34);

  // Fluffy train steam clouds puffing back from the smokestack!
  drawShape(ctx, (c) => c.arc(925, 245, 38, 0, Math.PI * 2));
  drawShape(ctx, (c) => c.arc(855, 175, 52, 0, Math.PI * 2));
  drawShape(ctx, (c) => c.arc(755, 138, 62, 0, Math.PI * 2));
  drawStar(ctx, 755, 138, 24, 11);

  // Coupling bar between toy car and locomotive
  drawShape(ctx, (c) => roundedRect(c, 452, 622, 86, 26, 8));

  // === LEFT: OPEN TOY CAR STACKED WITH PRESENTS & MINI TREE ===
  drawPineTreeMini(ctx, 215, 565, 135, 195);
  drawStar(ctx, 215, 362, 24, 11);
  drawGiftBox(ctx, 295, 428, 142, 132, 24);

  // Flatbed toy car body
  drawClippedDetails(
    ctx,
    (c) => roundedRect(c, 118, 540, 356, 128, 18),
    (c) => {
      drawShape(c, (p) => p.rect(108, 588, 376, 36));
    }
  );
  // Toy car wheels
  const drawWheel = (wx, wy, r) => {
    drawShape(ctx, (c) => c.arc(wx, wy, r, 0, Math.PI * 2));
    drawShape(ctx, (c) => c.arc(wx, wy, r * 0.52, 0, Math.PI * 2), 6);
    drawShape(ctx, (c) => c.arc(wx, wy, r * 0.18, 0, Math.PI * 2), 5);
  };
  drawWheel(205, 682, 58);
  drawWheel(385, 682, 58);

  // === RIGHT: JOLLY CHRISTMAS STEAM LOCOMOTIVE ===
  // Tall flared smokestack
  drawShape(ctx, (c) => {
    c.moveTo(892, 435);
    c.lineTo(954, 435);
    c.lineTo(974, 305);
    c.lineTo(872, 305);
    c.closePath();
  });
  drawShape(ctx, (c) => roundedRect(c, 862, 286, 122, 30, 12));

  // Steam dome on boiler
  drawShape(ctx, (c) => c.arc(812, 442, 42, Math.PI, 0, false));

  // Glowing front headlight
  drawShape(ctx, (c) => roundedRect(c, 985, 458, 44, 62, 12));
  drawShape(ctx, (c) => c.ellipse(1032, 489, 14, 24, 0, 0, Math.PI * 2), 6);

  // Front cowcatcher (pointed snowplow!)
  drawShape(ctx, (c) => {
    c.moveTo(990, 620);
    c.lineTo(1095, 738);
    c.lineTo(985, 738);
    c.closePath();
  });

  // Main Engine Boiler cylinder with decorative vertical gold bands
  drawClippedDetails(
    ctx,
    (c) => roundedRect(c, 718, 430, 282, 224, 26),
    (c) => {
      drawShape(c, (p) => p.rect(795, 422, 32, 240));
      drawShape(c, (p) => p.rect(908, 422, 32, 240));
    }
  );

  // Engineer Cab (left half of locomotive)
  drawShape(ctx, (c) => roundedRect(c, 522, 315, 225, 340, 18));
  // Cab roof overhang
  drawShape(ctx, (c) => roundedRect(c, 496, 288, 276, 42, 18));
  // Big cheerful cab window
  drawShape(ctx, (c) => roundedRect(c, 558, 365, 152, 122, 18));
  // Cute holly sprig decorating side of cab
  drawHolly(ctx, 634, 560, 0.8, 0);

  // Underframe bumper bar
  drawShape(ctx, (c) => roundedRect(c, 514, 632, 502, 40, 14));

  // Locomotive wheels (1 big drive wheel + 2 front wheels!)
  drawWheel(615, 668, 74);
  drawWheel(792, 684, 56);
  drawWheel(922, 684, 56);

  drawFrameBorder(ctx);
}

/* ==========================================================================
   PAGE 16: CHRISTMAS ANGEL
   ========================================================================== */
function drawAngelPage(ctx) {
  // Dreamy starry night sky + crescent moon
  drawCrescentMoon(ctx, 165, 150, 58);
  drawStar(ctx, 320, 130, 30);
  drawStar(ctx, 900, 125, 34);
  drawStar(ctx, 1045, 225, 28);
  drawFluffySnowflake(ctx, 175, 415, 36);
  drawFluffySnowflake(ctx, 1025, 425, 36);

  // Fluffy cloud bank across the bottom!
  drawShape(ctx, (c) => {
    c.moveTo(0, 775);
    c.quadraticCurveTo(95, 685, 210, 735);
    c.quadraticCurveTo(325, 655, 465, 725);
    c.quadraticCurveTo(600, 675, 735, 725);
    c.quadraticCurveTo(875, 655, 990, 735);
    c.quadraticCurveTo(1105, 685, 1200, 775);
    c.lineTo(1200, 900);
    c.lineTo(0, 900);
    c.closePath();
  });

  // Big scalloped feathered Angel Wings (left & right!)
  const drawWing = (dir) => {
    drawShape(ctx, (c) => {
      c.moveTo(600 + dir * 45, 455);
      c.bezierCurveTo(600 + dir * 165, 285, 600 + dir * 365, 295, 600 + dir * 350, 415);
      // 3 plump feather scallops along outer wing bottom
      c.quadraticCurveTo(600 + dir * 370, 485, 600 + dir * 290, 505);
      c.quadraticCurveTo(600 + dir * 305, 575, 600 + dir * 215, 580);
      c.quadraticCurveTo(600 + dir * 215, 645, 600 + dir * 115, 625);
      c.quadraticCurveTo(600 + dir * 75, 560, 600 + dir * 45, 455);
      c.closePath();
    });
    // Inner wing feather accent
    drawShape(ctx, (c) => {
      c.moveTo(600 + dir * 85, 470);
      c.bezierCurveTo(600 + dir * 175, 365, 600 + dir * 275, 385, 600 + dir * 265, 455);
      c.quadraticCurveTo(600 + dir * 215, 525, 600 + dir * 125, 540);
      c.closePath();
    }, 6);
  };
  drawWing(-1);
  drawWing(1);

  // Cute peeking angel shoes under robe
  drawShape(ctx, (c) => c.ellipse(535, 765, 44, 24, 0, 0, Math.PI * 2));
  drawShape(ctx, (c) => c.ellipse(665, 765, 44, 24, 0, 0, Math.PI * 2));

  // Flowing bell-shaped Christmas Angel Robe with decorative hem band & sash
  drawClippedDetails(
    ctx,
    (c) => {
      c.moveTo(525, 415);
      c.lineTo(675, 415);
      c.quadraticCurveTo(755, 610, 775, 755);
      c.quadraticCurveTo(600, 790, 425, 755);
      c.quadraticCurveTo(445, 610, 525, 415);
      c.closePath();
    },
    (c) => {
      // Bottom decorative border strip
      drawShape(c, (p) => {
        p.moveTo(410, 695);
        p.quadraticCurveTo(600, 730, 790, 695);
        p.lineTo(790, 795);
        p.lineTo(410, 795);
        p.closePath();
      });
      // Waist sash band
      drawShape(c, (p) => p.rect(470, 512, 260, 42));
    }
  );
  // Decorative stars on the lower gown
  drawStar(ctx, 515, 645, 22, 10);
  drawStar(ctx, 600, 665, 24, 11);
  drawStar(ctx, 685, 645, 22, 10);

  // Wide bell sleeves & hands holding a glowing big Christmas Star!
  drawShape(ctx, (c) => {
    c.moveTo(520, 428);
    c.quadraticCurveTo(425, 485, 435, 565);
    c.lineTo(525, 545);
    c.lineTo(545, 472);
    c.closePath();
  });
  drawShape(ctx, (c) => {
    c.moveTo(680, 428);
    c.quadraticCurveTo(775, 485, 765, 565);
    c.lineTo(675, 545);
    c.lineTo(655, 472);
    c.closePath();
  });
  // Hands holding the glowing star
  drawShape(ctx, (c) => c.arc(535, 530, 26, 0, Math.PI * 2));
  drawShape(ctx, (c) => c.arc(665, 530, 26, 0, Math.PI * 2));
  // Radiant big Christmas Star held in front!
  drawStar(ctx, 600, 520, 74, 34);

  // Flowing wavy angel hair behind head
  drawShape(ctx, (c) => {
    c.moveTo(478, 295);
    c.bezierCurveTo(432, 345, 442, 435, 495, 445);
    c.lineTo(705, 445);
    c.bezierCurveTo(758, 435, 768, 345, 722, 295);
    c.arc(600, 295, 134, 0, Math.PI, true);
    c.closePath();
  });

  // Angel sweet round head
  drawShape(ctx, (c) => c.arc(600, 315, 106, 0, Math.PI * 2));

  // Swept cute bangs
  drawShape(ctx, (c) => {
    c.moveTo(494, 295);
    c.quadraticCurveTo(552, 290, 600, 250);
    c.quadraticCurveTo(648, 290, 706, 295);
    c.arc(600, 315, 106, -0.06 * Math.PI, -0.94 * Math.PI, true);
    c.closePath();
  }, 6);

  // Expressive angel face
  drawCuteEye(ctx, 558, 316, 14);
  drawCuteEye(ctx, 642, 316, 14);
  drawShape(ctx, (c) => c.ellipse(522, 348, 20, 13, 0, 0, Math.PI * 2), 5);
  drawShape(ctx, (c) => c.ellipse(678, 348, 20, 13, 0, 0, Math.PI * 2), 5);
  drawStroke(ctx, (c) => {
    c.moveTo(570, 362);
    c.quadraticCurveTo(600, 392, 630, 362);
  }, 6);

  // Floating glowing Halo ring above head!
  drawShape(ctx, (c) => c.ellipse(600, 142, 92, 30, 0, 0, Math.PI * 2));
  drawShape(ctx, (c) => c.ellipse(600, 142, 58, 14, 0, 0, Math.PI * 2), 6);

  drawFrameBorder(ctx);
}

export const COLORING_PAGES = [
  { id: 'santa',           title: 'Jolly Santa',        emoji: '🎅', draw: drawSantaPage },
  { id: 'tree',            title: 'Christmas Tree',     emoji: '🎄', draw: drawTreePage },
  { id: 'snowman',         title: 'Happy Snowman',      emoji: '⛄', draw: drawSnowmanPage },
  { id: 'reindeer',        title: 'Rudolph',            emoji: '🦌', draw: drawReindeerPage },
  { id: 'gingerbread',     title: 'Gingerbread House',  emoji: '🏠', draw: drawGingerbreadPage },
  { id: 'sleigh',          title: "Santa's Sleigh",     emoji: '🛷', draw: drawSleighPage },
  { id: 'penguin',         title: 'Winter Penguin',     emoji: '🐧', draw: drawPenguinPage },
  { id: 'elf',             title: "Santa's Elf",        emoji: '🧝', draw: drawElfPage },
  { id: 'stockings',       title: 'Cozy Stockings',     emoji: '🧦', draw: drawStockingsPage },
  { id: 'snowglobe',       title: 'Magic Snow Globe',   emoji: '🔮', draw: drawSnowGlobePage },
  { id: 'wreath',          title: 'Festive Wreath',     emoji: '🎀', draw: drawWreathPage },
  { id: 'polarbear',       title: 'Polar Bear Cub',     emoji: '🐻‍❄️', draw: drawPolarBearPage },
  { id: 'gingerbread-man', title: 'Gingerbread Friend', emoji: '🍪', draw: drawGingerbreadManPage },
  { id: 'train',           title: 'North Pole Express', emoji: '🚂', draw: drawTrainPage },
  { id: 'angel',           title: 'Christmas Angel',    emoji: '👼', draw: drawAngelPage },
  { id: 'card',            title: 'Free Draw Card',     emoji: '✨', draw: drawFreeCardPage },
];
