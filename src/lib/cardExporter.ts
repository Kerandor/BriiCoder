export type CardExportStyle = 'note' | 'dev' | 'hydra';

export interface CardExportOptions {
  text: string;
  style: CardExportStyle;
  showTranslation: boolean;
  signature?: string;
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    if (para.trim() === '') {
      lines.push('');
      continue;
    }
    const words = para.split(' ');
    let current = '';

    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        // Handle single very long word
        if (ctx.measureText(word).width > maxWidth) {
          let chunk = '';
          for (const ch of word) {
            if (ctx.measureText(chunk + ch).width > maxWidth && chunk) {
              lines.push(chunk);
              chunk = ch;
            } else {
              chunk += ch;
            }
          }
          current = chunk;
        } else {
          current = word;
        }
      }
    }
    if (current) lines.push(current);
  }
  return lines.length > 0 ? lines : ['☆'];
}

export async function renderPostcardCanvas(
  opts: CardExportOptions
): Promise<HTMLCanvasElement> {
  await document.fonts.ready;

  const W = 1400;
  const H = 880;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const message = opts.text.trim() || '☆ BriiCoder ☆';

  // 1. Background by style
  if (opts.style === 'note') {
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, '#efe1be');
    grad.addColorStop(0.5, '#e6d3a5');
    grad.addColorStop(1, '#dcc48e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Subtle warm grain dots
    ctx.fillStyle = 'rgba(110, 82, 42, 0.045)';
    for (let i = 0; i < 900; i++) {
      const x = (i * 1973) % W;
      const y = (i * 3571) % H;
      ctx.fillRect(x, y, 2, 2);
    }

    // Inner card frame
    ctx.strokeStyle = 'rgba(92, 68, 34, 0.25)';
    ctx.lineWidth = 3;
    ctx.strokeRect(42, 42, W - 84, H - 84);
  } else if (opts.style === 'dev') {
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, '#0c101a');
    grad.addColorStop(1, '#141c2f');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Subtle grid
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.06)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y < H; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Terminal chrome bar
    ctx.fillStyle = '#182033';
    ctx.fillRect(48, 44, W - 96, 56);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
    ctx.lineWidth = 2;
    ctx.strokeRect(48, 44, W - 96, H - 88);

    const dots = ['#fb7185', '#fbbf24', '#4ade80'];
    dots.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(82 + i * 26, 72, 8, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = '#93a2bd';
    ctx.font = '600 20px "JetBrains Mono", Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('briicoder.note — UTF-8', W / 2, 79);
  } else {
    // Hydra capture: grab live WebGL canvas if present, else lush cyber gradient
    const liveHydra = document.querySelector<HTMLCanvasElement>('.hydra-canvas');
    if (liveHydra && liveHydra.width > 0 && liveHydra.height > 0) {
      try {
        ctx.drawImage(liveHydra, 0, 0, W, H);
      } catch {
        const g = ctx.createLinearGradient(0, 0, W, H);
        g.addColorStop(0, '#09061a');
        g.addColorStop(0.5, '#132a42');
        g.addColorStop(1, '#310d35');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      }
    } else {
      const g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, '#09061a');
      g.addColorStop(0.5, '#0e3447');
      g.addColorStop(1, '#3b1140');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }

    // Translucent frosted center card
    ctx.fillStyle = 'rgba(8, 10, 22, 0.72)';
    ctx.fillRect(68, 68, W - 136, H - 136);
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.55)';
    ctx.lineWidth = 3;
    ctx.strokeRect(68, 68, W - 136, H - 136);
  }

  // 2. Top Banner (☆ BRIICODER ☆)
  const inkColor = opts.style === 'note' ? '#1e1a15' : '#f4f8ff';
  const accentColor =
    opts.style === 'note' ? '#8c440a' : opts.style === 'dev' ? '#38bdf8' : '#22d3ee';
  const mutedColor =
    opts.style === 'note' ? '#63533d' : opts.style === 'dev' ? '#8fa1bf' : '#b7cde6';

  ctx.textAlign = 'center';
  ctx.fillStyle = accentColor;
  const headerY = opts.style === 'dev' ? 162 : 126;
  ctx.font = '400 32px "BriiCoder", monospace';
  ctx.fillText('☆  BRIICODER  ☆', W / 2, headerY);

  // Double hand-drawn style underline for Note mode
  ctx.strokeStyle = opts.style === 'note' ? 'rgba(30, 26, 21, 0.45)' : accentColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 220, headerY + 18);
  ctx.lineTo(W / 2 + 220, headerY + 18);
  ctx.stroke();

  // 3. Auto-size BriiCoder message body so it always fits comfortably
  const maxTextW = W - 220;
  const bodyTop = headerY + 66;
  const bodyBottom = H - (opts.showTranslation ? 170 : 120);
  const availH = bodyBottom - bodyTop;

  let fontSize = 64;
  let lines: string[] = [];
  while (fontSize >= 26) {
    ctx.font = `400 ${fontSize}px "BriiCoder", monospace`;
    lines = wrapCanvasText(ctx, message, maxTextW);
    const totalH = lines.length * (fontSize * 1.48);
    if (totalH <= availH) break;
    fontSize -= 4;
  }

  const lineH = fontSize * 1.48;
  const blockH = lines.length * lineH;
  let y = bodyTop + (availH - blockH) / 2 + fontSize * 0.85;

  ctx.fillStyle = inkColor;
  ctx.font = `400 ${fontSize}px "BriiCoder", monospace`;
  if (opts.style === 'hydra') {
    ctx.shadowColor = 'rgba(34, 211, 238, 0.5)';
    ctx.shadowBlur = 14;
  }
  for (const line of lines) {
    ctx.fillText(line, W / 2, y);
    y += lineH;
  }
  ctx.shadowBlur = 0;

  // 4. Optional English Translation / Signature footer
  ctx.textAlign = 'center';
  ctx.fillStyle = mutedColor;
  if (opts.showTranslation) {
    ctx.font = '500 22px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    const caption = message.length > 92 ? `${message.slice(0, 90)}…` : message;
    ctx.fillText(`“${caption}”`, W / 2, H - 104);
  }
  if (opts.signature?.trim()) {
    ctx.font = 'italic 500 22px "Fraunces", Georgia, serif';
    ctx.fillText(`— ${opts.signature.trim()}`, W / 2, H - 66);
  } else {
    ctx.font = '500 16px "JetBrains Mono", Consolas, monospace';
    ctx.fillText('encoded with BriiCoder', W / 2, H - 66);
  }

  return canvas;
}

export async function downloadCardPng(opts: CardExportOptions): Promise<void> {
  const canvas = await renderPostcardCanvas(opts);
  const url = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = url;
  a.download = `briicoder-note-${Date.now().toString(36)}.png`;
  a.click();
}

export async function copyCardToClipboard(opts: CardExportOptions): Promise<boolean> {
  if (!navigator.clipboard || typeof ClipboardItem === 'undefined') return false;
  const canvas = await renderPostcardCanvas(opts);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) return false;
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
  return true;
}
