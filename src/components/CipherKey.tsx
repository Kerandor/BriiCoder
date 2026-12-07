import { CARD_COLUMNS, DIGITS, SYMBOL_ROWS } from '../lib/cipher';

interface CipherKeyProps {
  onInsertLetter: (ch: string) => void;
}

export function CipherKey({ onInsertLetter }: CipherKeyProps) {
  return (
    <section style={{ display: 'grid', gap: 18 }}>
      <div className="panel">
        <div className="panel-header">
          <h3 className="panel-title">Original 4-Column Cipher Key (A–Z)</h3>
          <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
            Click any letter to add it to your translator note
          </span>
        </div>

        <div className="card-columns">
          {CARD_COLUMNS.map((col, colIdx) => (
            <div key={colIdx} className="card-col">
              {col.map((letter) => (
                <button
                  key={letter}
                  type="button"
                  className="cipher-row"
                  onClick={() => onInsertLetter(letter)}
                  title={`Add ${letter} to translator`}
                >
                  <span className="en-char">{letter}</span>
                  <span className="brii-char">{letter}</span>
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <h3 className="panel-title">Matching Digits, Punctuation &amp; Bonus Glyphs</h3>
        </div>

        <div className="keyboard-grid">
          {[...DIGITS, ...SYMBOL_ROWS].map((ch) => (
            <button
              key={ch}
              type="button"
              className="sym-key"
              onClick={() => onInsertLetter(ch)}
              title={`Add ${ch} to translator`}
            >
              <span className="glyph">{ch}</span>
              <span className="sub-letter">{ch}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
