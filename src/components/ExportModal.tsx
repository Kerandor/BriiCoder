import { useEffect, useState } from 'react';
import { Check, Copy, Download, Image as ImageIcon, X } from 'lucide-react';
import type { ThemeMode } from '../lib/cipher';
import {
  copyCardToClipboard,
  downloadCardPng,
  renderPostcardCanvas,
  type CardExportStyle,
} from '../lib/cardExporter';

interface ExportModalProps {
  text: string;
  initialSignature?: string;
  currentTheme: ThemeMode;
  onClose: () => void;
  onToast: (msg: string) => void;
}

export function ExportModal({
  text,
  initialSignature = '',
  currentTheme,
  onClose,
  onToast,
}: ExportModalProps) {
  const defaultStyle: CardExportStyle =
    currentTheme === 'hydra' ? 'hydra' : currentTheme === 'dev' ? 'dev' : 'note';

  const [style, setStyle] = useState<CardExportStyle>(defaultStyle);
  const [showTranslation, setShowTranslation] = useState(false);
  const [signature, setSignature] = useState(initialSignature);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    renderPostcardCanvas({ text, style, showTranslation, signature }).then((canvas) => {
      if (active) setPreviewUrl(canvas.toDataURL('image/png'));
    });
    return () => {
      active = false;
    };
  }, [text, style, showTranslation, signature]);

  const handleDownload = async () => {
    await downloadCardPng({ text, style, showTranslation, signature });
    onToast('Downloaded PNG postcard!');
  };

  const handleCopy = async () => {
    try {
      const ok = await copyCardToClipboard({ text, style, showTranslation, signature });
      if (ok) {
        setCopied(true);
        onToast('Copied PNG card to clipboard!');
        setTimeout(() => setCopied(false), 1800);
      } else {
        onToast('Clipboard image copy not supported in this browser — use Download PNG.');
      }
    } catch {
      onToast('Could not copy image — try Download PNG instead.');
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="panel-header">
          <h3 className="panel-title">
            <ImageIcon size={16} />
            <span>Export BriiCoder Postcard (PNG)</span>
          </h3>
          <button type="button" className="btn btn-sm btn-ghost btn-icon" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <div
          style={{
            borderRadius: 'var(--radius-md)',
            overflow: 'hidden',
            border: '1px solid var(--border)',
            marginBottom: 16,
            background: '#111',
            aspectRatio: '1400 / 880',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="BriiCoder postcard preview"
              style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
            />
          ) : (
            <span style={{ color: 'var(--ink-muted)', fontSize: 13 }}>Rendering preview…</span>
          )}
        </div>

        <div style={{ display: 'grid', gap: 12, marginBottom: 18 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <div className="pill-toggle">
              <button
                type="button"
                className={style === 'note' ? 'active' : ''}
                onClick={() => setStyle('note')}
              >
                Golden Note Card
              </button>
              <button
                type="button"
                className={style === 'dev' ? 'active' : ''}
                onClick={() => setStyle('dev')}
              >
                Dev Terminal
              </button>
              <button
                type="button"
                className={style === 'hydra' ? 'active' : ''}
                onClick={() => setStyle('hydra')}
              >
                Hydra Snapshot
              </button>
            </div>

            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 13, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={showTranslation}
                onChange={(e) => setShowTranslation(e.target.checked)}
                style={{ accentColor: 'var(--accent)' }}
              />
              <span>Include English caption</span>
            </label>
          </div>

          <div>
            <label
              style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: 'var(--ink-muted)', marginBottom: 5 }}
            >
              Optional signature line
            </label>
            <input
              type="text"
              className="text-input"
              value={signature}
              onChange={(e) => setSignature(e.target.value)}
              placeholder="e.g. Love, Kevdog"
            />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn" onClick={handleCopy}>
            {copied ? <Check size={14} /> : <Copy size={14} />}
            <span>{copied ? 'Copied!' : 'Copy Image'}</span>
          </button>
          <button type="button" className="btn btn-primary" onClick={handleDownload}>
            <Download size={14} />
            <span>Download PNG</span>
          </button>
        </div>
      </div>
    </div>
  );
}
