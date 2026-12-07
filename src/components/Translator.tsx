import { useState } from 'react';
import {
  Check,
  Copy,
  Delete,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Keyboard,
  Link2,
  RotateCcw,
  Space,
  Type,
} from 'lucide-react';
import { ALPHABET, CARD_COLUMNS } from '../lib/cipher';

interface TranslatorProps {
  text: string;
  onTextChange: (next: string) => void;
  onPulse: () => void;
  onOpenShare: () => void;
  onOpenExport: () => void;
  onToast: (msg: string) => void;
}

export function Translator({
  text,
  onTextChange,
  onPulse,
  onOpenShare,
  onOpenExport,
  onToast,
}: TranslatorProps) {
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [fontSize, setFontSize] = useState(38);
  const [tracking, setTracking] = useState(0.06);
  const [hoverPeek, setHoverPeek] = useState(true);
  const [showKeyLabels, setShowKeyLabels] = useState(true);
  const [cardOrder, setCardOrder] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleChange = (val: string) => {
    onTextChange(val);
    onPulse();
  };

  const appendChar = (ch: string) => {
    handleChange(text + ch);
  };

  const handleBackspace = () => {
    if (text.length === 0) return;
    const chars = Array.from(text);
    chars.pop();
    handleChange(chars.join(''));
  };

  const handleCopyEnglish = async () => {
    if (!text.trim()) return;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    onToast('Copied message text!');
    setTimeout(() => setCopied(false), 1600);
  };

  const keyboardLetters = cardOrder
    ? // Flatten row-by-row matching the 4-column card layout
      Array.from({ length: 7 }, (_, r) =>
        CARD_COLUMNS.map((col) => col[r]).filter((c): c is string => Boolean(c))
      ).flat()
    : ALPHABET;

  return (
    <section>
      <div className="translator-hero">
        <div>
          <h2>Write &amp; Decode in BriiCoder</h2>
          <p>
            Type in English to translate live, or switch to Decode Mode to tap symbols straight
            from a paper note.
          </p>
        </div>

        <div className="pill-toggle" role="tablist" aria-label="Translator mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'encode'}
            className={mode === 'encode' ? 'active' : ''}
            onClick={() => setMode('encode')}
          >
            <Type size={14} />
            <span>Encode (English → Brii)</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'decode'}
            className={mode === 'decode' ? 'active' : ''}
            onClick={() => setMode('decode')}
          >
            <Keyboard size={14} />
            <span>Decode (Tap Symbols)</span>
          </button>
        </div>
      </div>

      <div className="translator-grid">
        {/* English Pane */}
        <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title">
              {mode === 'encode' ? 'English Message' : 'Decoded English'}
            </h3>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {['☆', '★', '♥'].map((sym) => (
                <button
                  key={sym}
                  type="button"
                  className="btn btn-sm"
                  onClick={() => appendChar(sym)}
                  title={`Insert ${sym}`}
                >
                  <span className="brii-text" style={{ fontSize: 16, lineHeight: 1 }}>
                    {sym}
                  </span>
                </button>
              ))}
              <button
                type="button"
                className="btn btn-sm"
                onClick={handleCopyEnglish}
                disabled={!text.trim()}
                title="Copy English text"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
              <button
                type="button"
                className="btn btn-sm btn-ghost"
                onClick={() => handleChange('')}
                disabled={!text}
                title="Clear message"
              >
                <RotateCcw size={14} />
              </button>
            </div>
          </div>

          <textarea
            className="editor-textarea"
            value={text}
            onChange={(e) => handleChange(e.target.value)}
            placeholder="Write a sweet note here... (A–Z, 0–9, punctuation, and ☆ ★ ♥ all work!)"
            aria-label="English message"
          />

          <div className="controls-bar">
            <span style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
              {text.length} {text.length === 1 ? 'character' : 'characters'} · both UPPER &amp;
              lowercase map automatically
            </span>
          </div>
        </div>

        {/* BriiCoder Output Pane */}
        <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title">BriiCoder Output</h3>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`btn btn-sm ${hoverPeek ? 'btn-primary' : ''}`}
                onClick={() => setHoverPeek((v) => !v)}
                title="Hover any symbol to peek at its English letter"
              >
                {hoverPeek ? <Eye size={14} /> : <EyeOff size={14} />}
                <span>Peek</span>
              </button>
              <button
                type="button"
                className="btn btn-sm"
                onClick={onOpenExport}
                disabled={!text.trim()}
              >
                <ImageIcon size={14} />
                <span>PNG Card</span>
              </button>
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={onOpenShare}
                disabled={!text.trim()}
              >
                <Link2 size={14} />
                <span>Share Secret</span>
              </button>
            </div>
          </div>

          <div
            className="brii-output-box brii-text"
            style={{
              fontSize: `${fontSize}px`,
              letterSpacing: `${tracking}em`,
              lineHeight: 1.5,
            }}
            aria-live="polite"
          >
            {!text ? (
              <span style={{ color: 'var(--ink-faint)', fontSize: 24 }}>☆ Start typing... ☆</span>
            ) : hoverPeek ? (
              Array.from(text).map((ch, idx) => {
                if (ch === '\n') return <br key={idx} />;
                if (ch === ' ') return <span key={idx}> </span>;
                return (
                  <span
                    key={idx}
                    className="peek-char"
                    data-letter={ch.toUpperCase()}
                  >
                    {ch}
                  </span>
                );
              })
            ) : (
              text
            )}
          </div>

          <div className="controls-bar">
            <label className="slider-group">
              <span>Size</span>
              <input
                type="range"
                min={20}
                max={68}
                step={2}
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
              />
              <span style={{ fontFamily: 'var(--font-mono)', minWidth: 34 }}>{fontSize}px</span>
            </label>

            <label className="slider-group">
              <span>Spacing</span>
              <input
                type="range"
                min={0}
                max={0.24}
                step={0.02}
                value={tracking}
                onChange={(e) => setTracking(Number(e.target.value))}
              />
            </label>
          </div>
        </div>
      </div>

      {/* Interactive BriiCoder Symbol Keyboard in Decode Mode */}
      {mode === 'decode' && (
        <div className="panel symbol-keyboard">
          <div className="panel-header">
            <h3 className="panel-title">BriiCoder Symbol Keyboard — Tap to Decode a Note</h3>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setShowKeyLabels((v) => !v)}
              >
                {showKeyLabels ? <EyeOff size={14} /> : <Eye size={14} />}
                <span>{showKeyLabels ? 'Hide A–Z Hints' : 'Show A–Z Hints'}</span>
              </button>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setCardOrder((v) => !v)}
              >
                <span>{cardOrder ? 'Order: Card Layout' : 'Order: A–Z'}</span>
              </button>
            </div>
          </div>

          <div className="keyboard-grid">
            {keyboardLetters.map((letter) => (
              <button
                key={letter}
                type="button"
                className="sym-key"
                onClick={() => appendChar(letter)}
                title={showKeyLabels ? `Insert ${letter}` : 'Insert symbol'}
              >
                <span className="glyph">{letter}</span>
                {showKeyLabels && <span className="sub-letter">{letter}</span>}
              </button>
            ))}
          </div>

          <div className="controls-bar">
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-sm" onClick={() => appendChar(' ')}>
                <Space size={14} />
                <span>Space</span>
              </button>
              <button type="button" className="btn btn-sm" onClick={() => appendChar('\n')}>
                <span>New Line</span>
              </button>
              {['.', ',', '!', '?', "'", '♥', '☆'].map((p) => (
                <button
                  key={p}
                  type="button"
                  className="btn btn-sm"
                  onClick={() => appendChar(p)}
                >
                  <span className="brii-text" style={{ fontSize: 18 }}>
                    {p}
                  </span>
                </button>
              ))}
            </div>
            <button
              type="button"
              className="btn btn-sm"
              onClick={handleBackspace}
              disabled={!text}
            >
              <Delete size={14} />
              <span>Backspace</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
