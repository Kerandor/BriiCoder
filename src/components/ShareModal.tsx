import { useMemo, useState } from 'react';
import { Check, Copy, ExternalLink, Link2, X } from 'lucide-react';
import type { ThemeMode } from '../lib/cipher';
import { buildShareUrl, type SecretNotePayload } from '../lib/shareCodec';

interface ShareModalProps {
  text: string;
  currentTheme: ThemeMode;
  hydraUnlocked: boolean;
  onClose: () => void;
  onPreview: (payload: SecretNotePayload) => void;
  onToast: (msg: string) => void;
}

export function ShareModal({
  text,
  currentTheme,
  hydraUnlocked,
  onClose,
  onPreview,
  onToast,
}: ShareModalProps) {
  const [from, setFrom] = useState('');
  const [noteTheme, setNoteTheme] = useState<ThemeMode>(currentTheme);
  const [copied, setCopied] = useState(false);

  const payload = useMemo<SecretNotePayload>(
    () => ({ text, from: from.trim() || undefined, theme: noteTheme }),
    [text, from, noteTheme]
  );

  const url = useMemo(() => buildShareUrl(payload), [payload]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    onToast('Secret note link copied!');
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="panel-header">
          <h3 className="panel-title">
            <Link2 size={16} />
            <span>Share a Secret BriiCoder Note</span>
          </h3>
          <button type="button" className="btn btn-sm btn-ghost btn-icon" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <p style={{ marginTop: 0, color: 'var(--ink-muted)', fontSize: 14 }}>
          Your message is obfuscated directly inside the link hash — no server or database needed.
          When opened, it appears sealed in BriiCoder with an interactive decipher reveal.
        </p>

        <div
          style={{
            background: 'var(--surface-card-note)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            padding: 16,
            marginBottom: 16,
            textAlign: 'center',
          }}
        >
          <div className="brii-text" style={{ fontSize: 24, lineHeight: 1.45 }}>
            {text.slice(0, 120)}
            {text.length > 120 ? '…' : ''}
          </div>
        </div>

        <div style={{ display: 'grid', gap: 12, marginBottom: 16 }}>
          <div>
            <label
              style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: 'var(--ink-muted)', marginBottom: 5 }}
            >
              Optional signature (“From”)
            </label>
            <input
              type="text"
              className="text-input"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              placeholder="e.g. Kevdog (leave blank for anonymous)"
            />
          </div>

          <div>
            <label
              style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: 'var(--ink-muted)', marginBottom: 6 }}
            >
              Opening theme for recipient
            </label>
            <div className="pill-toggle">
              <button
                type="button"
                className={noteTheme === 'paper' ? 'active' : ''}
                onClick={() => setNoteTheme('paper')}
              >
                Paper Note
              </button>
              <button
                type="button"
                className={noteTheme === 'dev' ? 'active' : ''}
                onClick={() => setNoteTheme('dev')}
              >
                Dev Mode
              </button>
              {hydraUnlocked && (
                <button
                  type="button"
                  className={noteTheme === 'hydra' ? 'active' : ''}
                  onClick={() => setNoteTheme('hydra')}
                >
                  Hydra Glitch
                </button>
              )}
            </div>
          </div>

          <div>
            <label
              style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: 'var(--ink-muted)', marginBottom: 5 }}
            >
              Secret Link
            </label>
            <input
              type="text"
              className="text-input"
              style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}
              value={url}
              readOnly
              onFocus={(e) => e.currentTarget.select()}
            />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn"
            onClick={() => {
              onClose();
              onPreview(payload);
            }}
          >
            <ExternalLink size={14} />
            <span>Preview Reveal</span>
          </button>
          <button type="button" className="btn btn-primary" onClick={handleCopy}>
            {copied ? <Check size={14} /> : <Copy size={14} />}
            <span>{copied ? 'Link Copied!' : 'Copy Secret Link'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
