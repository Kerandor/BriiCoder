/**
 * BriiCoder Font — Glyph Definitions
 *
 * Coordinate system: Font units (UPM = 1000), Y-axis pointing UP.
 * - Baseline:   y = 0
 * - Cap height: y = 600
 * - Ascender:   y = 820
 * - Descender:  y = -180
 * - Stroke:     58 units (radius = 29), rounded caps & rounded joins
 * - Dots:       filled circle radius = 42 units
 */

export const METRICS = {
  unitsPerEm: 1000,
  ascender: 820,
  descender: -180,
  capHeight: 600,
  xHeight: 600,
  strokeWidth: 58,
  dotRadius: 42,
  letterAdvance: 740,
  digitAdvance: 660,
  spaceAdvance: 400,
};

// Standard cipher box centerlines (so ink spans y = 0..600, x = 91..649)
const R = METRICS.strokeWidth / 2; // 29
const Y0 = R; // 29  (ink bottom = 0)
const Y1 = METRICS.capHeight - R; // 571 (ink top = 600)
const CY = METRICS.capHeight / 2; // 300
const CX = METRICS.letterAdvance / 2; // 370

// Helper constructors for declarative stroke/fill primitives
const line = (x1, y1, x2, y2, width) => ({ type: 'polyline', pts: [[x1, y1], [x2, y2]], closed: false, width });
const poly = (pts, closed = false, width) => ({ type: 'polyline', pts, closed, width });
const circle = (cx, cy, r, width) => ({ type: 'circle', cx, cy, r, width });
const dot = (cx, cy, r = METRICS.dotRadius) => ({ type: 'dot', cx, cy, r });
// Arc from startDeg to endDeg (CCW in Y-up coordinates, 0° = +X, 90° = +Y)
const arc = (cx, cy, rx, ry, startDeg, endDeg, width) => ({
  type: 'arc', cx, cy, rx, ry, startDeg, endDeg, width,
});

/**
 * Core 26 BriiCoder cipher letters (A–Z).
 * Both uppercase (A–Z) and lowercase (a–z) map to these symbols.
 */
const CIPHER_LETTERS = {
  // A: Square C bracket '[' open on right, dot inside
  A: {
    advance: METRICS.letterAdvance,
    shapes: [
      poly([[595, Y1], [155, Y1], [155, Y0], [595, Y0]]),
      dot(395, CY),
    ],
  },

  // B: Horizontal bar with two dots above it
  B: {
    advance: METRICS.letterAdvance,
    shapes: [
      line(130, 210, 610, 210),
      dot(245, 395),
      dot(495, 395),
    ],
  },

  // C: Mirrored N (subtle organic splay matching her handwriting)
  C: {
    advance: METRICS.letterAdvance,
    shapes: [
      poly([[130, Y1], [195, Y0], [545, Y1], [610, Y0]]),
    ],
  },

  // D: Open-bottom square '⊓' with dot inside
  D: {
    advance: METRICS.letterAdvance,
    shapes: [
      poly([[140, Y0], [140, Y1], [600, Y1], [600, Y0]]),
      dot(CX, 265),
    ],
  },

  // E: Circle with dot in the center (optical overshoot)
  E: {
    advance: METRICS.letterAdvance,
    shapes: [
      circle(CX, CY, 276),
      dot(CX, CY),
    ],
  },

  // F: Right-pointing chevron '>' with dot beneath the lower arm
  F: {
    advance: METRICS.letterAdvance,
    shapes: [
      poly([[180, Y1], [555, 335], [180, 99]]),
      dot(485, 92),
    ],
  },

  // G: Circle with horizontal line extending straight through both sides
  G: {
    advance: METRICS.letterAdvance,
    shapes: [
      circle(CX, CY, 222),
      line(80, CY, 660, CY),
    ],
  },

  // H: Plus sign '+'
  H: {
    advance: METRICS.letterAdvance,
    shapes: [
      line(CX, Y0 + 15, CX, Y1 - 15),
      line(115, CY, 625, CY),
    ],
  },

  // I: Top-right right triangle (flat top, vertical right, diagonal hypotenuse) + dot bottom-left
  I: {
    advance: METRICS.letterAdvance,
    shapes: [
      poly([[130, Y1], [600, Y1], [600, Y0]], true),
      dot(230, 140),
    ],
  },

  // J: Upward triangle with two dots flanking above the two sloped sides
  J: {
    advance: METRICS.letterAdvance,
    shapes: [
      poly([[120, Y0], [CX, 490], [620, Y0]], true),
      dot(185, 515),
      dot(555, 515),
    ],
  },

  // K: 'X' cross with 4 dots in the 4 quadrants (top, bottom, left, right)
  K: {
    advance: METRICS.letterAdvance,
    shapes: [
      line(150, 520, 590, 80),
      line(150, 80, 590, 520),
      dot(CX, 550),
      dot(CX, 50),
      dot(115, CY),
      dot(625, CY),
    ],
  },

  // L: Circle with full '+' crosshair extending outside on all 4 sides
  L: {
    advance: METRICS.letterAdvance,
    shapes: [
      circle(CX, CY, 198),
      line(80, CY, 660, CY),
      line(CX, Y0 - 8, CX, Y1 + 8),
    ],
  },

  // M: Plain upward triangle
  M: {
    advance: METRICS.letterAdvance,
    shapes: [
      poly([[115, Y0], [CX, Y1 - 4], [625, Y0]], true),
    ],
  },

  // N: Semicircle dome / arch on a flat base with dot inside
  N: {
    advance: METRICS.letterAdvance,
    shapes: [
      // Arch: bottom-left -> left vertical -> semicircle top -> right vertical -> bottom-right -> close
      {
        type: 'customPath',
        build: (p) => {
          const left = 125;
          const right = 615;
          const archR = (right - left) / 2; // 245
          const archCY = Y1 - archR; // 326
          p.moveTo(left, Y0);
          p.lineTo(left, archCY);
          // Semicircle from 180 deg to 0 deg (going UP over top)
          const steps = 24;
          for (let i = 1; i <= steps; i++) {
            const a = Math.PI - (Math.PI * i) / steps;
            p.lineTo(CX + archR * Math.cos(a), archCY + archR * Math.sin(a));
          }
          p.lineTo(right, Y0);
          p.close();
        },
      },
      dot(CX, 225),
    ],
  },

  // O: Right-pointing '>' crossed down the middle by a protruding vertical bar
  O: {
    advance: METRICS.letterAdvance,
    shapes: [
      poly([[130, 495], [620, CY], [130, 105]]),
      line(405, Y0, 405, Y1),
    ],
  },

  // P: Forward slash '/' with two dots (upper-left, lower-right)
  P: {
    advance: METRICS.letterAdvance,
    shapes: [
      line(185, Y0, 555, Y1),
      dot(205, 470),
      dot(535, 130),
    ],
  },

  // Q: Upside-down T ('⊥')
  Q: {
    advance: METRICS.letterAdvance,
    shapes: [
      line(130, Y0, 610, Y0),
      line(CX, Y0, CX, Y1),
    ],
  },

  // R: Capital T
  R: {
    advance: METRICS.letterAdvance,
    shapes: [
      line(130, Y1, 610, Y1),
      line(CX, Y1, CX, Y0),
    ],
  },

  // S: Open-top square '⊔' with dot inside
  S: {
    advance: METRICS.letterAdvance,
    shapes: [
      poly([[140, Y1], [140, Y0], [600, Y0], [600, Y1]]),
      dot(CX, 335),
    ],
  },

  // T: Capital H
  T: {
    advance: METRICS.letterAdvance,
    shapes: [
      line(150, Y0, 150, Y1),
      line(590, Y0, 590, Y1),
      line(150, CY, 590, CY),
    ],
  },

  // U: Downward triangle with vertical line straight down center, protruding above top edge
  U: {
    advance: METRICS.letterAdvance,
    shapes: [
      poly([[125, 450], [615, 450], [CX, Y0 + 6]], true),
      line(CX, Y1 + 6, CX, Y0),
    ],
  },

  // V: Square with dot in center
  V: {
    advance: METRICS.letterAdvance,
    shapes: [
      poly([[130, Y0], [610, Y0], [610, Y1], [130, Y1]], true),
      dot(CX, CY),
    ],
  },

  // W: Circle with diagonal slash '/' extending outside on both ends
  W: {
    advance: METRICS.letterAdvance,
    shapes: [
      circle(CX, CY, 212),
      line(145, 45, 595, 555),
    ],
  },

  // X: Mirrored sharp Z (top bar, top-left to bottom-right diagonal, bottom bar)
  X: {
    advance: METRICS.letterAdvance,
    shapes: [
      poly([[595, Y1], [145, Y1], [595, Y0], [145, Y0]]),
    ],
  },

  // Y: Open-bottom square '⊓' with diagonal from bottom-left to top-right corner
  Y: {
    advance: METRICS.letterAdvance,
    shapes: [
      poly([[140, Y0], [140, Y1], [600, Y1], [600, Y0]]),
      line(140, Y0, 600, Y1),
    ],
  },

  // Z: Clean 'X'
  Z: {
    advance: METRICS.letterAdvance,
    shapes: [
      line(150, Y1, 590, Y0),
      line(150, Y0, 590, Y1),
    ],
  },
};

/**
 * Matching geometric rounded-monoline digits (0–9).
 * Slightly narrower advanceWidth (660, cx = 330) so numbers read cleanly alongside cipher text.
 */
const DCX = METRICS.digitAdvance / 2; // 330
const DIGITS = {
  '0': {
    advance: METRICS.digitAdvance,
    shapes: [
      // Stadium/pill oval (no slash so it never confuses with W or E)
      {
        type: 'customPath',
        build: (p) => {
          const rx = 200;
          const ry = 175;
          const topCY = Y1 - ry + 6; // 402
          const botCY = Y0 + ry - 6; // 198
          const steps = 20;
          p.moveTo(DCX - rx, botCY);
          p.lineTo(DCX - rx, topCY);
          for (let i = 1; i <= steps; i++) {
            const a = Math.PI - (Math.PI * i) / steps;
            p.lineTo(DCX + rx * Math.cos(a), topCY + ry * Math.sin(a));
          }
          p.lineTo(DCX + rx, botCY);
          for (let i = 1; i <= steps; i++) {
            const a = -(Math.PI * i) / steps;
            p.lineTo(DCX + rx * Math.cos(a), botCY + ry * Math.sin(a));
          }
          p.close();
        },
      },
    ],
  },
  '1': {
    advance: METRICS.digitAdvance,
    shapes: [
      poly([[195, 455], [DCX, Y1], [DCX, Y0]]),
      line(185, Y0, 485, Y0),
    ],
  },
  '2': {
    advance: METRICS.digitAdvance,
    shapes: [
      arc(DCX, 425, 185, 150, 165, -30),
      {
        type: 'customPath',
        build: (p) => {
          const startX = DCX + 185 * Math.cos((-30 * Math.PI) / 180);
          const startY = 425 + 150 * Math.sin((-30 * Math.PI) / 180);
          p.moveTo(startX, startY);
          p.lineTo(145, Y0);
          p.lineTo(525, Y0);
        },
      },
    ],
  },
  '3': {
    advance: METRICS.digitAdvance,
    shapes: [
      arc(DCX - 5, 438, 175, 138, 155, -90),
      arc(DCX - 5, 164, 190, 142, 90, -155),
    ],
  },
  '4': {
    advance: METRICS.digitAdvance,
    shapes: [
      poly([[460, Y0], [460, Y1], [125, 200], [535, 200]]),
    ],
  },
  '5': {
    advance: METRICS.digitAdvance,
    shapes: [
      poly([[500, Y1], [165, Y1], [155, 345]]),
      arc(DCX, 190, 195, 168, 128, -148),
    ],
  },
  '6': {
    advance: METRICS.digitAdvance,
    shapes: [
      circle(DCX, 195, 174),
      arc(DCX + 25, 325, 200, 252, 180, 52),
    ],
  },
  '7': {
    advance: METRICS.digitAdvance,
    shapes: [
      poly([[140, Y1], [520, Y1], [250, Y0]]),
    ],
  },
  '8': {
    advance: METRICS.digitAdvance,
    shapes: [
      circle(DCX, 444, 132),
      circle(DCX, 174, 152),
    ],
  },
  '9': {
    advance: METRICS.digitAdvance,
    shapes: [
      circle(DCX, 405, 174),
      arc(DCX - 25, 275, 200, 252, 0, -128),
    ],
  },
};

/**
 * Matching geometric rounded-monoline punctuation, dev symbols, and fun extras (★ ☆ ♥).
 */
const PUNCTUATION = {
  ' ': { advance: METRICS.spaceAdvance, shapes: [] },
  '.': {
    advance: 260,
    shapes: [dot(130, 46, 44)],
  },
  ',': {
    advance: 260,
    shapes: [
      dot(135, 56, 42),
      arc(90, 42, 62, 108, 10, -78, 48),
    ],
  },
  ':': {
    advance: 260,
    shapes: [
      dot(130, 120, 44),
      dot(130, 410, 44),
    ],
  },
  ';': {
    advance: 260,
    shapes: [
      dot(135, 410, 44),
      dot(135, 115, 42),
      arc(90, 100, 62, 108, 10, -78, 48),
    ],
  },
  '!': {
    advance: 280,
    shapes: [
      line(140, 571, 140, 210),
      dot(140, 46, 44),
    ],
  },
  '?': {
    advance: 520,
    shapes: [
      arc(260, 445, 155, 130, 165, -45),
      {
        type: 'customPath',
        build: (p) => {
          const sx = 260 + 155 * Math.cos((-45 * Math.PI) / 180);
          const sy = 445 + 130 * Math.sin((-45 * Math.PI) / 180);
          p.moveTo(sx, sy);
          p.quadTo(260, 295, 260, 210);
        },
      },
      dot(260, 46, 44),
    ],
  },
  "'": {
    advance: 220,
    shapes: [
      line(110, 580, 110, 425),
    ],
  },
  '’': {
    advance: 220,
    shapes: [
      dot(115, 540, 38),
      arc(78, 526, 48, 88, 10, -75, 42),
    ],
  },
  '‘': {
    advance: 220,
    shapes: [
      dot(105, 465, 38),
      arc(142, 479, 48, 88, 190, 105, 42),
    ],
  },
  '"': {
    advance: 360,
    shapes: [
      line(115, 580, 115, 425),
      line(245, 580, 245, 425),
    ],
  },
  '“': {
    advance: 380,
    shapes: [
      line(125, 580, 100, 435),
      line(265, 580, 240, 435),
    ],
  },
  '”': {
    advance: 380,
    shapes: [
      line(140, 580, 115, 435),
      line(280, 580, 255, 435),
    ],
  },
  '-': {
    advance: 440,
    shapes: [line(100, CY, 340, CY)],
  },
  '–': {
    advance: 540,
    shapes: [line(90, CY, 450, CY)],
  },
  '—': {
    advance: 740,
    shapes: [line(80, CY, 660, CY)],
  },
  '_': {
    advance: 580,
    shapes: [line(60, -60, 520, -60)],
  },
  '(': {
    advance: 360,
    shapes: [arc(360, CY, 220, 330, 130, 230)],
  },
  ')': {
    advance: 360,
    shapes: [arc(0, CY, 220, 330, 50, -50)],
  },
  '[': {
    advance: 360,
    shapes: [poly([[260, 620], [130, 620], [130, -40], [260, -40]])],
  },
  ']': {
    advance: 360,
    shapes: [poly([[100, 620], [230, 620], [230, -40], [100, -40]])],
  },
  '{': {
    advance: 400,
    shapes: [
      {
        type: 'customPath',
        build: (p) => {
          p.moveTo(290, 620);
          p.quadTo(200, 620, 200, 530);
          p.lineTo(200, 365);
          p.quadTo(200, CY, 110, CY);
          p.quadTo(200, CY, 200, 235);
          p.lineTo(200, 50);
          p.quadTo(200, -40, 290, -40);
        },
      },
    ],
  },
  '}': {
    advance: 400,
    shapes: [
      {
        type: 'customPath',
        build: (p) => {
          p.moveTo(110, 620);
          p.quadTo(200, 620, 200, 530);
          p.lineTo(200, 365);
          p.quadTo(200, CY, 290, CY);
          p.quadTo(200, CY, 200, 235);
          p.lineTo(200, 50);
          p.quadTo(200, -40, 110, -40);
        },
      },
    ],
  },
  '/': {
    advance: 480,
    shapes: [line(105, -20, 375, 620)],
  },
  '\\': {
    advance: 480,
    shapes: [line(105, 620, 375, -20)],
  },
  '|': {
    advance: 280,
    shapes: [line(140, -60, 140, 640)],
  },
  '+': {
    advance: 580,
    shapes: [
      line(290, 115, 290, 485),
      line(105, CY, 475, CY),
    ],
  },
  '=': {
    advance: 580,
    shapes: [
      line(105, 390, 475, 390),
      line(105, 210, 475, 210),
    ],
  },
  '*': {
    advance: 520,
    shapes: [
      line(260, 575, 260, 295),
      line(138, 505, 382, 365),
      line(138, 365, 382, 505),
    ],
  },
  '<': {
    advance: 560,
    shapes: [poly([[445, 515], [115, CY], [445, 85]])],
  },
  '>': {
    advance: 560,
    shapes: [poly([[115, 515], [445, CY], [115, 85]])],
  },
  '~': {
    advance: 580,
    shapes: [
      {
        type: 'customPath',
        build: (p) => {
          p.moveTo(95, 285);
          p.cubicTo(175, 420, 260, 420, 290, 300);
          p.cubicTo(320, 180, 405, 180, 485, 315);
        },
      },
    ],
  },
  '^': {
    advance: 540,
    shapes: [poly([[120, 360], [270, 580], [420, 360]])],
  },
  '`': {
    advance: 320,
    shapes: [line(110, 580, 210, 455)],
  },
  '#': {
    advance: 640,
    shapes: [
      line(235, 571, 180, Y0),
      line(460, 571, 405, Y0),
      line(105, 415, 545, 415),
      line(95, 185, 535, 185),
    ],
  },
  '&': {
    advance: 660,
    shapes: [
      arc(290, 465, 108, 108, -25, 240),
      {
        type: 'customPath',
        build: (p) => {
          // Sweep from upper loop down to lower-left bowl, then up-right across
          p.moveTo(290 + 108 * Math.cos((240 * Math.PI) / 180), 465 + 108 * Math.sin((240 * Math.PI) / 180));
          p.lineTo(150, 245);
          p.quadTo(90, 140, 165, 65);
          p.quadTo(255, 5, 385, 95);
          p.lineTo(540, 295);
        },
      },
      line(240, 370, 545, Y0),
    ],
  },
  '@': {
    advance: 740,
    shapes: [
      circle(360, CY, 118, 52),
      {
        type: 'customPath',
        build: (p) => {
          p.moveTo(478, 415);
          p.lineTo(478, 225);
          p.quadTo(478, 155, 545, 160);
          p.quadTo(625, 168, 625, 305);
        },
        width: 52,
      },
      arc(370, CY, 255, 270, 0, 295, 52),
    ],
  },
  '$': {
    advance: 640,
    shapes: [
      arc(320, 430, 160, 115, 25, 270),
      arc(320, 170, 175, 122, 90, -160),
      line(320, 625, 320, -25),
    ],
  },
  '%': {
    advance: 680,
    shapes: [
      line(155, Y0, 525, Y1),
      circle(205, 470, 88, 52),
      circle(475, 130, 88, 52),
    ],
  },
  '…': {
    advance: 640,
    shapes: [
      dot(130, 46, 42),
      dot(320, 46, 42),
      dot(510, 46, 42),
    ],
  },
  // Bonus: Stars (matching ☆ BRiiCODER ☆ on her card!) & Heart ♥
  '☆': {
    advance: 740,
    shapes: [
      {
        type: 'polyline',
        closed: true,
        pts: Array.from({ length: 10 }, (_, i) => {
          const angle = Math.PI / 2 + (i * Math.PI) / 5;
          const rad = i % 2 === 0 ? 275 : 112;
          return [CX + rad * Math.cos(angle), CY - 15 + rad * Math.sin(angle)];
        }),
      },
    ],
  },
  '★': {
    advance: 740,
    shapes: [
      {
        type: 'filledPoly',
        pts: Array.from({ length: 10 }, (_, i) => {
          const angle = Math.PI / 2 + (i * Math.PI) / 5;
          const rad = i % 2 === 0 ? 285 : 116;
          return [CX + rad * Math.cos(angle), CY - 15 + rad * Math.sin(angle)];
        }),
      },
    ],
  },
  '♥': {
    advance: 740,
    shapes: [
      {
        type: 'customPath',
        build: (p) => {
          p.moveTo(CX, 45);
          p.cubicTo(CX - 265, 215, CX - 295, 495, CX - 135, 555);
          p.cubicTo(CX - 45, 585, CX, 505, CX, 465);
          p.cubicTo(CX, 505, CX + 45, 585, CX + 135, 555);
          p.cubicTo(CX + 295, 495, CX + 265, 215, CX, 45);
          p.close();
        },
      },
    ],
  },
};

/**
 * Assemble complete glyph map:
 * - .notdef
 * - A-Z and a-z (both mapped to the same 26 BriiCoder cipher glyphs)
 * - 0-9
 * - Punctuation & extras
 */
export function getAllGlyphDefs() {
  const glyphs = [];

  // .notdef glyph (required as index 0)
  glyphs.push({
    name: '.notdef',
    unicode: null,
    advance: 640,
    shapes: [
      poly([[110, Y0], [530, Y0], [530, Y1], [110, Y1]], true, 46),
      line(110, Y0, 530, Y1, 38),
      line(110, Y1, 530, Y0, 38),
    ],
  });

  // Uppercase A-Z
  for (const [ch, def] of Object.entries(CIPHER_LETTERS)) {
    glyphs.push({
      name: ch,
      unicode: ch.codePointAt(0),
      advance: def.advance,
      shapes: def.shapes,
    });
  }

  // Lowercase a-z (mapped to the exact same 26 cipher symbols)
  for (const [ch, def] of Object.entries(CIPHER_LETTERS)) {
    const lower = ch.toLowerCase();
    glyphs.push({
      name: lower,
      unicode: lower.codePointAt(0),
      advance: def.advance,
      shapes: def.shapes,
    });
  }

  // Digits 0-9
  const digitNames = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
  for (const [ch, def] of Object.entries(DIGITS)) {
    glyphs.push({
      name: digitNames[Number(ch)],
      unicode: ch.codePointAt(0),
      advance: def.advance,
      shapes: def.shapes,
    });
  }

  // Punctuation & symbols
  const punctNames = {
    ' ': 'space',
    '.': 'period',
    ',': 'comma',
    ':': 'colon',
    ';': 'semicolon',
    '!': 'exclam',
    '?': 'question',
    "'": 'quotesingle',
    '’': 'quoteright',
    '‘': 'quoteleft',
    '"': 'quotedbl',
    '“': 'quotedblleft',
    '”': 'quotedblright',
    '-': 'hyphen',
    '–': 'endash',
    '—': 'emdash',
    '_': 'underscore',
    '(': 'parenleft',
    ')': 'parenright',
    '[': 'bracketleft',
    ']': 'bracketright',
    '{': 'braceleft',
    '}': 'braceright',
    '/': 'slash',
    '\\': 'backslash',
    '|': 'bar',
    '+': 'plus',
    '=': 'equal',
    '*': 'asterisk',
    '<': 'less',
    '>': 'greater',
    '~': 'asciitilde',
    '^': 'asciicircum',
    '`': 'grave',
    '#': 'numbersign',
    '&': 'ampersand',
    '@': 'at',
    '$': 'dollar',
    '%': 'percent',
    '…': 'ellipsis',
    '☆': 'starwhite',
    '★': 'starblack',
    '♥': 'heart',
  };

  for (const [ch, def] of Object.entries(PUNCTUATION)) {
    glyphs.push({
      name: punctNames[ch] || `uni${ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}`,
      unicode: ch.codePointAt(0),
      advance: def.advance,
      shapes: def.shapes,
    });
  }

  return glyphs;
}
