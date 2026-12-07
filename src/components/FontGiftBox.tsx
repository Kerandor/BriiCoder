import { useState } from 'react';
import { Check, Code2, Copy, Download, Gift } from 'lucide-react';

interface FontGiftBoxProps {
  onToast: (msg: string) => void;
}

const CSS_SNIPPET = `@font-face {
  font-family: 'BriiCoder';
  src: url('/fonts/BriiCoder-Regular.woff2') format('woff2'),
       url('/fonts/BriiCoder-Regular.ttf') format('truetype');
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}

.secret-note {
  font-family: 'BriiCoder', monospace;
}`;

const VSCODE_SNIPPET = `// Just for fun in VS Code settings.json (install the .ttf first!):
{
  "editor.fontFamily": "'BriiCoder', 'JetBrains Mono', monospace"
}`;

export function FontGiftBox({ onToast }: FontGiftBoxProps) {
  const [sample, setSample] = useState('☆ BriiCoder — Made with love ♥ 0123456789 ☆');
  const [size, setSize] = useState(34);
  const [osTab, setOsTab] = useState<'win' | 'mac' | 'linux'>('win');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copySnippet = async (id: string, content: string) => {
    await navigator.clipboard.writeText(content);
    setCopiedId(id);
    onToast('Snippet copied!');
    setTimeout(() => setCopiedId(null), 1600);
  };

  const fontFiles = [
    {
      ext: 'TTF',
      file: 'BriiCoder-Regular.ttf',
      href: '/fonts/BriiCoder-Regular.ttf',
      size: '14 KB',
      badge: 'Recommended Desktop',
      desc: 'TrueType font — double-click to install on Windows, macOS, or Linux.',
    },
    {
      ext: 'OTF',
      file: 'BriiCoder-Regular.otf',
      href: '/fonts/BriiCoder-Regular.otf',
      size: '134 KB',
      badge: 'OpenType CFF',
      desc: 'Cubic Bézier OpenType font — ideal for Figma, Illustrator, and print.',
    },
    {
      ext: 'WOFF2',
      file: 'BriiCoder-Regular.woff2',
      href: '/fonts/BriiCoder-Regular.woff2',
      size: '6.3 KB',
      badge: 'Webfont',
      desc: 'Ultra-light Brotli-compressed webfont ready for any website or portfolio.',
    },
  ];

  return (
    <section style={{ display: 'grid', gap: 18 }}>
      <div className="panel">
        <div className="panel-header">
          <h3 className="panel-title">
            <Gift size={16} />
            <span>The BriiCoder Font Gift Box</span>
          </h3>
          <span className="badge">v1.0 · A–Z, a–z, 0–9, Punctuation &amp; ☆ ★ ♥</span>
        </div>

        <p style={{ marginTop: 0, color: 'var(--ink-muted)', fontSize: 14.5 }}>
          Your handwritten cipher turned into a real, installable geometric vector typeface.
          Both uppercase and lowercase letters map automatically to the 26 BriiCoder symbols,
          paired with matching monoline digits, dev punctuation, and stars.
        </p>

        <div className="download-grid">
          {fontFiles.map((f) => (
            <div key={f.ext} className="download-card">
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 8,
                  }}
                >
                  <strong style={{ fontFamily: 'var(--font-mono)', fontSize: 17 }}>.{f.ext}</strong>
                  <span className="badge">{f.badge}</span>
                </div>
                <p style={{ margin: '0 0 6px', fontSize: 13.5, color: 'var(--ink-muted)' }}>
                  {f.desc}
                </p>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5, color: 'var(--ink-faint)' }}>
                  {f.file} · {f.size}
                </span>
              </div>

              <a
                href={f.href}
                download={f.file}
                className={`btn ${f.ext === 'TTF' ? 'btn-primary' : ''}`}
              >
                <Download size={14} />
                <span>Download .{f.ext.toLowerCase()}</span>
              </a>
            </div>
          ))}
        </div>

        {/* Live Type Playground */}
        <div
          style={{
            background: 'var(--surface-card-note)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            padding: 18,
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 10,
              marginBottom: 12,
            }}
          >
            <span style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--ink-muted)' }}>
              Live Font Specimen Playground
            </span>
            <label className="slider-group">
              <span>Size</span>
              <input
                type="range"
                min={16}
                max={64}
                step={2}
                value={size}
                onChange={(e) => setSize(Number(e.target.value))}
              />
              <span style={{ fontFamily: 'var(--font-mono)' }}>{size}px</span>
            </label>
          </div>
          <input
            type="text"
            className="text-input brii-text"
            style={{
              fontSize: `${size}px`,
              background: 'transparent',
              border: 'none',
              padding: '6px 0',
              letterSpacing: '0.05em',
            }}
            value={sample}
            onChange={(e) => setSample(e.target.value)}
            aria-label="Font playground sample text"
          />
        </div>
      </div>

      {/* Install & Dev Snippets */}
      <div className="translator-grid">
        <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title">Quick Install Guide</h3>
            <div className="pill-toggle">
              <button type="button" className={osTab === 'win' ? 'active' : ''} onClick={() => setOsTab('win')}>
                Windows
              </button>
              <button type="button" className={osTab === 'mac' ? 'active' : ''} onClick={() => setOsTab('mac')}>
                macOS
              </button>
              <button type="button" className={osTab === 'linux' ? 'active' : ''} onClick={() => setOsTab('linux')}>
                Linux
              </button>
            </div>
          </div>

          {osTab === 'win' && (
            <ol style={{ margin: 0, paddingLeft: 20, color: 'var(--ink-muted)', fontSize: 14, lineHeight: 1.8 }}>
              <li>Download <code>BriiCoder-Regular.ttf</code> above.</li>
              <li>Double-click the file to open Windows Font Preview.</li>
              <li>Click <strong>Install</strong> — it will appear immediately as <strong>BriiCoder</strong> in Word, Figma, VS Code, and any app.</li>
            </ol>
          )}
          {osTab === 'mac' && (
            <ol style={{ margin: 0, paddingLeft: 20, color: 'var(--ink-muted)', fontSize: 14, lineHeight: 1.8 }}>
              <li>Download <code>BriiCoder-Regular.ttf</code> (or <code>.otf</code>) above.</li>
              <li>Double-click the file to open it in <strong>Font Book</strong>.</li>
              <li>Click <strong>Install Font</strong> — now available system-wide as <strong>BriiCoder</strong>.</li>
            </ol>
          )}
          {osTab === 'linux' && (
            <ol style={{ margin: 0, paddingLeft: 20, color: 'var(--ink-muted)', fontSize: 14, lineHeight: 1.8 }}>
              <li>Copy <code>BriiCoder-Regular.ttf</code> into <code>~/.local/share/fonts/</code>.</li>
              <li>Run <code>fc-cache -fv</code> in your terminal.</li>
              <li>Verify with <code>fc-list | grep BriiCoder</code>.</li>
            </ol>
          )}
        </div>

        <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title">
              <Code2 size={15} />
              <span>Dev Snippets</span>
            </h3>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => copySnippet('css', CSS_SNIPPET)}
            >
              {copiedId === 'css' ? <Check size={13} /> : <Copy size={13} />}
              <span>{copiedId === 'css' ? 'Copied' : 'Copy CSS'}</span>
            </button>
          </div>

          <pre className="code-block" style={{ marginBottom: 12 }}>
            {CSS_SNIPPET}
          </pre>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-muted)' }}>
              Bonus: Chaos Mode in VS Code
            </span>
            <button
              type="button"
              className="btn btn-sm btn-ghost"
              onClick={() => copySnippet('vscode', VSCODE_SNIPPET)}
            >
              {copiedId === 'vscode' ? <Check size={13} /> : <Copy size={13} />}
              <span>Copy</span>
            </button>
          </div>
          <pre className="code-block">{VSCODE_SNIPPET}</pre>
        </div>
      </div>
    </section>
  );
}
