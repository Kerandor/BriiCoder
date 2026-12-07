import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import PathKitInit from 'pathkit-wasm';
import svg2ttf from 'svg2ttf';
import opentype from 'opentype.js';
import wawoff2 from 'wawoff2';
import { METRICS, getAllGlyphDefs } from './glyphs.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'fonts');

const KAPPA = 0.5522847498307936; // 4/3 * tan(pi/8) for exact cubic Bezier circles

function addCircleCubic(p, cx, cy, r) {
  const k = r * KAPPA;
  p.moveTo(cx + r, cy);
  p.cubicTo(cx + r, cy + k, cx + k, cy + r, cx, cy + r);
  p.cubicTo(cx - k, cy + r, cx - r, cy + k, cx - r, cy);
  p.cubicTo(cx - r, cy - k, cx - k, cy - r, cx, cy - r);
  p.cubicTo(cx + k, cy - r, cx + r, cy - k, cx + r, cy);
  p.close();
}

function addArcSmooth(p, cx, cy, rx, ry, startDeg, endDeg) {
  const startRad = (startDeg * Math.PI) / 180;
  const endRad = (endDeg * Math.PI) / 180;
  const sweep = endRad - startRad;
  // Split into <= 45 deg cubic Bezier segments for ultra-smooth curves
  const segs = Math.max(1, Math.ceil(Math.abs(sweep) / (Math.PI / 4)));
  const dTheta = sweep / segs;
  const alpha = (4 / 3) * Math.tan(dTheta / 4);

  let a0 = startRad;
  let x0 = cx + rx * Math.cos(a0);
  let y0 = cy + ry * Math.sin(a0);
  p.moveTo(x0, y0);

  for (let i = 0; i < segs; i++) {
    const a1 = a0 + dTheta;
    const x1 = cx + rx * Math.cos(a1);
    const y1 = cy + ry * Math.sin(a1);
    const dx0 = -rx * Math.sin(a0);
    const dy0 = ry * Math.cos(a0);
    const dx1 = -rx * Math.sin(a1);
    const dy1 = ry * Math.cos(a1);
    p.cubicTo(
      x0 + alpha * dx0,
      y0 + alpha * dy0,
      x1 - alpha * dx1,
      y1 - alpha * dy1,
      x1,
      y1
    );
    a0 = a1;
    x0 = x1;
    y0 = y1;
  }
}

/**
 * Expand all shapes of a glyph into a single simplified non-overlapping PathKit path.
 */
function buildGlyphOutlineSVG(PathKit, shapes) {
  if (!shapes || shapes.length === 0) return '';

  const strokeOpts = (width) => ({
    width: width ?? METRICS.strokeWidth,
    miter_limit: 4,
    cap: PathKit.StrokeCap.ROUND,
    join: PathKit.StrokeJoin.ROUND,
  });

  let combined = null;

  for (const s of shapes) {
    const raw = PathKit.NewPath();
    let part = null;

    if (s.type === 'polyline') {
      const [x0, y0] = s.pts[0];
      raw.moveTo(x0, y0);
      for (let i = 1; i < s.pts.length; i++) {
        raw.lineTo(s.pts[i][0], s.pts[i][1]);
      }
      if (s.closed) raw.close();
      raw.stroke(strokeOpts(s.width));
      part = raw;
    } else if (s.type === 'filledPoly') {
      const [x0, y0] = s.pts[0];
      raw.moveTo(x0, y0);
      for (let i = 1; i < s.pts.length; i++) {
        raw.lineTo(s.pts[i][0], s.pts[i][1]);
      }
      raw.close();
      part = raw;
    } else if (s.type === 'circle') {
      addCircleCubic(raw, s.cx, s.cy, s.r);
      raw.stroke(strokeOpts(s.width));
      part = raw;
    } else if (s.type === 'dot') {
      addCircleCubic(raw, s.cx, s.cy, s.r ?? METRICS.dotRadius);
      part = raw;
    } else if (s.type === 'arc') {
      addArcSmooth(raw, s.cx, s.cy, s.rx, s.ry, s.startDeg, s.endDeg);
      raw.stroke(strokeOpts(s.width));
      part = raw;
    } else if (s.type === 'customPath') {
      s.build(raw);
      raw.stroke(strokeOpts(s.width));
      part = raw;
    } else {
      raw.delete();
      throw new Error(`Unknown shape type: ${s.type}`);
    }

    part.simplify();

    if (!combined) {
      combined = part;
    } else {
      combined.op(part, PathKit.PathOp.UNION);
      part.delete();
    }
  }

  if (!combined) return '';
  combined.simplify();
  const svgStr = combined.toSVGString();
  combined.delete();
  return svgStr;
}

/**
 * Parse absolute SVG path string (M, L, Q, C, Z) from PathKit into structured contours.
 */
function parseSVGContours(d) {
  if (!d) return [];
  const tokens = d.match(/[MLQCZmlqcz]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g);
  if (!tokens) return [];

  const contours = [];
  let current = null;
  let cx = 0;
  let cy = 0;
  let sx = 0;
  let sy = 0;
  let i = 0;

  const num = () => Number(tokens[i++]);

  while (i < tokens.length) {
    const cmd = tokens[i++];
    if (cmd === 'M') {
      if (current && current.segs.length > 0) contours.push(current);
      cx = num();
      cy = num();
      sx = cx;
      sy = cy;
      current = { start: [cx, cy], segs: [] };
      // Implicit L pairs after M
      while (i < tokens.length && !/^[A-Za-z]$/.test(tokens[i])) {
        const x = num();
        const y = num();
        current.segs.push({ type: 'L', from: [cx, cy], to: [x, y] });
        cx = x;
        cy = y;
      }
    } else if (cmd === 'L') {
      while (i < tokens.length && !/^[A-Za-z]$/.test(tokens[i])) {
        const x = num();
        const y = num();
        if (Math.hypot(x - cx, y - cy) > 1e-4) {
          current.segs.push({ type: 'L', from: [cx, cy], to: [x, y] });
        }
        cx = x;
        cy = y;
      }
    } else if (cmd === 'Q') {
      while (i < tokens.length && !/^[A-Za-z]$/.test(tokens[i])) {
        const x1 = num();
        const y1 = num();
        const x = num();
        const y = num();
        current.segs.push({ type: 'Q', from: [cx, cy], cp: [x1, y1], to: [x, y] });
        cx = x;
        cy = y;
      }
    } else if (cmd === 'C') {
      while (i < tokens.length && !/^[A-Za-z]$/.test(tokens[i])) {
        const x1 = num();
        const y1 = num();
        const x2 = num();
        const y2 = num();
        const x = num();
        const y = num();
        current.segs.push({ type: 'C', from: [cx, cy], cp1: [x1, y1], cp2: [x2, y2], to: [x, y] });
        cx = x;
        cy = y;
      }
    } else if (cmd === 'Z' || cmd === 'z') {
      if (current) {
        if (Math.hypot(sx - cx, sy - cy) > 1e-4) {
          current.segs.push({ type: 'L', from: [cx, cy], to: [sx, sy] });
        }
        if (current.segs.length > 0) contours.push(current);
        current = null;
      }
      cx = sx;
      cy = sy;
    } else {
      throw new Error(`Unexpected SVG path command: ${cmd}`);
    }
  }
  if (current && current.segs.length > 0) contours.push(current);
  return contours;
}

/**
 * Flatten a contour to a polygon for signed-area and point-in-polygon tests.
 */
function flattenContour(contour, stepsPerCurve = 12) {
  const pts = [];
  for (const s of contour.segs) {
    if (s.type === 'L') {
      pts.push(s.from);
    } else if (s.type === 'Q') {
      const [x0, y0] = s.from;
      const [x1, y1] = s.cp;
      const [x2, y2] = s.to;
      for (let k = 0; k < stepsPerCurve; k++) {
        const t = k / stepsPerCurve;
        const u = 1 - t;
        pts.push([
          u * u * x0 + 2 * u * t * x1 + t * t * x2,
          u * u * y0 + 2 * u * t * y1 + t * t * y2,
        ]);
      }
    } else if (s.type === 'C') {
      const [x0, y0] = s.from;
      const [x1, y1] = s.cp1;
      const [x2, y2] = s.cp2;
      const [x3, y3] = s.to;
      for (let k = 0; k < stepsPerCurve; k++) {
        const t = k / stepsPerCurve;
        const u = 1 - t;
        pts.push([
          u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3,
          u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3,
        ]);
      }
    }
  }
  return pts;
}

// Positive = CCW in Cartesian Y-up; Negative = CW in Cartesian Y-up
function signedArea2(pts) {
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % pts.length];
    a += x1 * y2 - x2 * y1;
  }
  return a;
}

function pointInPolygon(pt, polyPts) {
  const [px, py] = pt;
  let inside = false;
  for (let i = 0, j = polyPts.length - 1; i < polyPts.length; j = i++) {
    const [xi, yi] = polyPts[i];
    const [xj, yj] = polyPts[j];
    const intersect = yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function reverseContour(contour) {
  const revSegs = [];
  for (let i = contour.segs.length - 1; i >= 0; i--) {
    const s = contour.segs[i];
    if (s.type === 'L') {
      revSegs.push({ type: 'L', from: s.to, to: s.from });
    } else if (s.type === 'Q') {
      revSegs.push({ type: 'Q', from: s.to, cp: s.cp, to: s.from });
    } else if (s.type === 'C') {
      revSegs.push({ type: 'C', from: s.to, cp1: s.cp2, cp2: s.cp1, to: s.from });
    }
  }
  return {
    start: revSegs[0].from,
    segs: revSegs,
  };
}

/**
 * Normalize contour winding by nesting parity.
 * outerDir: 'CW' (TrueType) or 'CCW' (PostScript/CFF) in Y-up coordinates.
 */
function normalizeWinding(contours, outerDir = 'CW') {
  // Filter out tiny degenerate slivers (< 5 sq font units)
  const items = contours
    .map((c) => {
      const polyPts = flattenContour(c);
      const area2 = signedArea2(polyPts);
      return { contour: c, polyPts, area2 };
    })
    .filter((item) => Math.abs(item.area2) > 10);

  return items.map((item, idx) => {
    // Pick a sample point on the contour
    const sample = item.polyPts[0];
    let depth = 0;
    for (let j = 0; j < items.length; j++) {
      if (j === idx) continue;
      if (Math.abs(items[j].area2) <= Math.abs(item.area2)) continue;
      if (pointInPolygon(sample, items[j].polyPts)) depth++;
    }
    const isOuter = depth % 2 === 0;
    const wantCCW = outerDir === 'CCW' ? isOuter : !isOuter;
    const isCCW = item.area2 > 0;
    return wantCCW === isCCW ? item.contour : reverseContour(item.contour);
  });
}

function fmt(n) {
  const r = Math.round(n * 10) / 10;
  return Object.is(r, -0) ? '0' : String(r);
}

function contoursToSVGPath(contours) {
  const parts = [];
  for (const c of contours) {
    parts.push(`M${fmt(c.start[0])} ${fmt(c.start[1])}`);
    for (const s of c.segs) {
      if (s.type === 'L') {
        parts.push(`L${fmt(s.to[0])} ${fmt(s.to[1])}`);
      } else if (s.type === 'Q') {
        parts.push(`Q${fmt(s.cp[0])} ${fmt(s.cp[1])} ${fmt(s.to[0])} ${fmt(s.to[1])}`);
      } else if (s.type === 'C') {
        parts.push(
          `C${fmt(s.cp1[0])} ${fmt(s.cp1[1])} ${fmt(s.cp2[0])} ${fmt(s.cp2[1])} ${fmt(s.to[0])} ${fmt(s.to[1])}`
        );
      }
    }
    parts.push('Z');
  }
  return parts.join('');
}

function contoursToOpentypePath(contours) {
  const p = new opentype.Path();
  for (const c of contours) {
    p.moveTo(Math.round(c.start[0]), Math.round(c.start[1]));
    for (const s of c.segs) {
      if (s.type === 'L') {
        p.lineTo(Math.round(s.to[0]), Math.round(s.to[1]));
      } else if (s.type === 'Q') {
        // Exact degree elevation from quadratic Bezier to cubic Bezier for CFF OTF
        const [x0, y0] = s.from;
        const [qx, qy] = s.cp;
        const [x2, y2] = s.to;
        const c1x = x0 + (2 / 3) * (qx - x0);
        const c1y = y0 + (2 / 3) * (qy - y0);
        const c2x = x2 + (2 / 3) * (qx - x2);
        const c2y = y2 + (2 / 3) * (qy - y2);
        p.curveTo(
          Math.round(c1x),
          Math.round(c1y),
          Math.round(c2x),
          Math.round(c2y),
          Math.round(x2),
          Math.round(y2)
        );
      } else if (s.type === 'C') {
        p.curveTo(
          Math.round(s.cp1[0]),
          Math.round(s.cp1[1]),
          Math.round(s.cp2[0]),
          Math.round(s.cp2[1]),
          Math.round(s.to[0]),
          Math.round(s.to[1])
        );
      }
    }
    p.close();
  }
  return p;
}

function escapeXmlAttr(str) {
  return str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function buildSVGFontXML(builtGlyphs) {
  const notdef = builtGlyphs.find((g) => g.name === '.notdef');
  const regularGlyphs = builtGlyphs.filter((g) => g.name !== '.notdef');

  const lines = [
    '<?xml version="1.0" standalone="no"?>',
    '<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">',
    '<svg xmlns="http://www.w3.org/2000/svg">',
    '<metadata>BriiCoder — Custom Cipher Typeface</metadata>',
    '<defs>',
    `<font id="BriiCoder" horiz-adv-x="${METRICS.letterAdvance}">`,
    `<font-face font-family="BriiCoder" font-weight="400" font-stretch="normal" units-per-em="${METRICS.unitsPerEm}" ascent="${METRICS.ascender}" descent="${METRICS.descender}" cap-height="${METRICS.capHeight}" x-height="${METRICS.xHeight}"/>`,
    `<missing-glyph horiz-adv-x="${notdef.advance}" d="${notdef.ttfSvgPath}"/>`,
  ];

  for (const g of regularGlyphs) {
    const uniAttr = `&#x${g.unicode.toString(16).toUpperCase()};`;
    lines.push(
      `<glyph glyph-name="${escapeXmlAttr(g.name)}" unicode="${uniAttr}" horiz-adv-x="${g.advance}" d="${g.ttfSvgPath || ''}"/>`
    );
  }

  lines.push('</font>', '</defs>', '</svg>');
  return lines.join('\n');
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const wasmBinary = fs.readFileSync(path.join(ROOT, 'node_modules', 'pathkit-wasm', 'bin', 'pathkit.wasm'));
  const PathKit = await PathKitInit({ wasmBinary });

  const glyphDefs = getAllGlyphDefs();
  console.log(`Building ${glyphDefs.length} glyphs for BriiCoder...`);

  const builtGlyphs = [];
  for (const def of glyphDefs) {
    const rawSvg = buildGlyphOutlineSVG(PathKit, def.shapes);
    const parsed = parseSVGContours(rawSvg);
    const cwContours = normalizeWinding(parsed, 'CW');
    const ccwContours = normalizeWinding(parsed, 'CCW');
    builtGlyphs.push({
      ...def,
      ttfSvgPath: contoursToSVGPath(cwContours),
      otfPath: contoursToOpentypePath(ccwContours),
      contourCount: cwContours.length,
    });
  }

  // 1. Write SVG Font
  const svgXml = buildSVGFontXML(builtGlyphs);
  const svgOut = path.join(OUT_DIR, 'BriiCoder-Regular.svg');
  fs.writeFileSync(svgOut, svgXml, 'utf8');

  // 2. Build TrueType (.ttf) via svg2ttf
  const ttfResult = svg2ttf(svgXml, {
    copyright: 'BriiCoder Custom Cipher Typeface',
    description: 'Custom geometric symbol cipher font created from BriiCoder',
    version: 'Version 1.0',
  });
  const ttfBuf = Buffer.from(ttfResult.buffer);
  const ttfOut = path.join(OUT_DIR, 'BriiCoder-Regular.ttf');
  fs.writeFileSync(ttfOut, ttfBuf);

  // 3. Build WOFF2 (.woff2) via wawoff2
  const woff2Bytes = await wawoff2.compress(ttfBuf);
  const woff2Out = path.join(OUT_DIR, 'BriiCoder-Regular.woff2');
  fs.writeFileSync(woff2Out, Buffer.from(woff2Bytes));

  // 4. Build OpenType CFF (.otf) via opentype.js
  const otGlyphs = builtGlyphs.map((g) => {
    const opts = {
      name: g.name,
      advanceWidth: g.advance,
      path: g.otfPath,
    };
    if (g.unicode !== null) opts.unicode = g.unicode;
    return new opentype.Glyph(opts);
  });

  const otFont = new opentype.Font({
    familyName: 'BriiCoder',
    styleName: 'Regular',
    unitsPerEm: METRICS.unitsPerEm,
    ascender: METRICS.ascender,
    descender: METRICS.descender,
    copyright: 'BriiCoder Custom Cipher Typeface',
    description: 'Custom geometric symbol cipher font created from BriiCoder',
    version: 'Version 1.0',
    glyphs: otGlyphs,
  });

  const otfBuf = Buffer.from(otFont.toArrayBuffer());
  const otfOut = path.join(OUT_DIR, 'BriiCoder-Regular.otf');
  fs.writeFileSync(otfOut, otfBuf);

  // 5. Validate generated TTF & OTF with opentype.js
  for (const [label, filePath] of [
    ['TTF', ttfOut],
    ['OTF', otfOut],
  ]) {
    const loaded = opentype.loadSync(filePath);
    const missing = [];
    for (const ch of 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,!?\'"-:;()[]{}/*+=<>@#&$%~☆★♥ ') {
      const g = loaded.charToGlyph(ch);
      if (!g || g.index === 0) missing.push(ch);
    }
    const bb = loaded.charToGlyph('A').getBoundingBox();
    console.log(
      `[OK] ${label}: ${path.basename(filePath)} (${(fs.statSync(filePath).size / 1024).toFixed(1)} KB) | ` +
        `family="${loaded.names.fontFamily.en}" | glyphs=${loaded.glyphs.length} | missing=${missing.length} | ` +
        `A bbox=[${Math.round(bb.x1)},${Math.round(bb.y1)}..${Math.round(bb.x2)},${Math.round(bb.y2)}]`
    );
    if (missing.length > 0) {
      throw new Error(`${label} missing glyphs: ${missing.join(' ')}`);
    }
  }
  console.log(`[OK] WOFF2: ${path.basename(woff2Out)} (${(fs.statSync(woff2Out).size / 1024).toFixed(1)} KB)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
