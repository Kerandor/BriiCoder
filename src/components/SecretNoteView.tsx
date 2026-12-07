import { useEffect, useState } from 'react';
import { Check, Eye, Image as ImageIcon, Lock, PenLine, Sparkles } from 'lucide-react';
import { ALPHABET } from '../lib/cipher';
import type { SecretNotePayload } from '../lib/shareCodec';

interface SecretNoteViewProps {
  note: SecretNotePayload;
  onReply: () => void;
  onExportNote: (text: string, from?: string) => void;
}

export function SecretNoteView({ note, onReply, onExportNote }: SecretNoteViewProps) {
  const [stage, setStage] = useState<'sealed' | 'scrambling' | 'revealed'>('sealed');
  const [displayChars, setDisplayChars] = useState<string[]>(Array.from(note.text));
  const [lockedCount, setLockedCount] = useState(0);
  const [showGuessBox, setShowGuessBox] = useState(false);
  const [guess, setGuess] = useState('');

  // Reset if note changes
  useEffect(() => {
    setStage('sealed');
    setDisplayChars(Array.from(note.text));
    setLockedCount(0);
    setGuess('');
    setShowGuessBox(false);
  }, [note]);

  const startDecipher = () => {
    const target = Array.from(note.text);
    setStage('scrambling');
    setLockedCount(0);

    const startTime = performance.now();
    const totalMs = Math.min(1600, Math.max(700, target.length * 42));

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / totalMs);
      const locked = Math.floor(progress * target.length);
      setLockedCount(locked);

      const frame = target.map((ch, idx) => {
        if (idx < locked || ch === ' ' || ch === '\n') return ch;
        if (/[A-Za-z]/.test(ch)) {
          return ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
        }
        return ch;
      });
      setDisplayChars(frame);

      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        setDisplayChars(target);
        setLockedCount(target.length);
        setStage('revealed');
      }
    };

    requestAnimationFrame(tick);
  };

  const reseal = () => {
    setStage('sealed');
    setDisplayChars(Array.from(note.text));
    setLockedCount(0);
  };

  const normalizedTarget = note.text.trim().toLowerCase().replace(/\s+/g, ' ');
  const normalizedGuess = guess.trim().toLowerCase().replace(/\s+/g, ' ');
  const guessMatches = normalizedGuess.length > 0 && normalizedGuess === normalizedTarget;

  return (
    <section className="secret-note-shell">
      <div className="secret-card">
        <div className="secret-card-banner">
          ☆ A Secret BriiCoder Note {note.from ? `from ${note.from}` : ''} ☆
        </div>

        <div className="secret-note-body">
          {stage === 'sealed' && (
            <span className="brii-text" style={{ letterSpacing: '0.07em' }}>
              {note.text}
            </span>
          )}

          {stage === 'scrambling' && (
            <span>
              {displayChars.map((ch, i) =>
                i < lockedCount ? (
                  <span
                    key={i}
                    style={{
                      fontFamily: 'var(--font-display)',
                      color: 'var(--accent)',
                    }}
                  >
                    {ch}
                  </span>
                ) : (
                  <span key={i} className="brii-text">
                    {ch}
                  </span>
                )
              )}
            </span>
          )}

          {stage === 'revealed' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(26px, 4vw, 38px)',
                  lineHeight: 1.35,
                  color: 'var(--ink)',
                }}
              >
                “{note.text}”
              </div>
              <div
                className="brii-text"
                style={{
                  fontSize: 'clamp(18px, 2.4vw, 24px)',
                  color: 'var(--ink-muted)',
                  letterSpacing: '0.06em',
                }}
              >
                {note.text}
              </div>
            </div>
          )}
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: 10,
          }}
        >
          {stage === 'sealed' ? (
            <>
              <button type="button" className="btn btn-primary" onClick={startDecipher}>
                <Sparkles size={15} />
                <span>Decipher Note</span>
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => setShowGuessBox((v) => !v)}
              >
                <Eye size={15} />
                <span>{showGuessBox ? 'Hide Guess Box' : 'Try Decoding Myself'}</span>
              </button>
            </>
          ) : stage === 'revealed' ? (
            <button type="button" className="btn" onClick={reseal}>
              <Lock size={15} />
              <span>Re-Seal in BriiCoder</span>
            </button>
          ) : null}

          <button
            type="button"
            className="btn"
            onClick={() => onExportNote(note.text, note.from)}
          >
            <ImageIcon size={15} />
            <span>Save PNG Card</span>
          </button>

          <button type="button" className="btn" onClick={onReply}>
            <PenLine size={15} />
            <span>Write a Reply</span>
          </button>
        </div>

        {showGuessBox && stage === 'sealed' && (
          <div
            style={{
              marginTop: 22,
              paddingTop: 18,
              borderTop: '1px solid var(--border)',
              textAlign: 'left',
            }}
          >
            <label
              style={{
                display: 'block',
                fontSize: 13,
                fontWeight: 600,
                color: 'var(--ink-muted)',
                marginBottom: 8,
              }}
            >
              Type your decoded guess:
            </label>
            <input
              type="text"
              className="text-input"
              value={guess}
              onChange={(e) => setGuess(e.target.value)}
              placeholder="Decode letter by letter..."
            />
            {guessMatches && (
              <div
                style={{
                  marginTop: 10,
                  color: 'var(--success)',
                  fontWeight: 700,
                  fontSize: 14,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <Check size={16} />
                <span>Nailed it!! You decoded the entire note!</span>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
