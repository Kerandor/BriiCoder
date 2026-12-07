import { useCallback, useEffect, useState } from 'react';
import { BookOpen, Flame, RefreshCw, Sparkles, Trophy } from 'lucide-react';
import { ALPHABET, PRACTICE_WORDS, type PracticeWord } from '../lib/cipher';

interface PracticeGameProps {
  onPulse: () => void;
}

function pickRandomSymbol(exclude?: string): { target: string; choices: string[] } {
  const pool = ALPHABET.filter((l) => l !== exclude);
  const target = pool[Math.floor(Math.random() * pool.length)];
  const distractors = ALPHABET.filter((l) => l !== target)
    .sort(() => Math.random() - 0.5)
    .slice(0, 3);
  const choices = [target, ...distractors].sort(() => Math.random() - 0.5);
  return { target, choices };
}

function pickRandomWord(exclude?: string): PracticeWord {
  const pool = PRACTICE_WORDS.filter((w) => w.word !== exclude);
  return pool[Math.floor(Math.random() * pool.length)];
}

export function PracticeGame({ onPulse }: PracticeGameProps) {
  const [gameMode, setGameMode] = useState<'symbol' | 'word'>('word');
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState<number>(() => {
    try {
      return Number(localStorage.getItem('briicoder_best_streak') || '0');
    } catch {
      return 0;
    }
  });
  const [showCheatKey, setShowCheatKey] = useState(false);

  // Symbol drill state
  const [symRound, setSymRound] = useState(() => pickRandomSymbol());
  const [pickedSym, setPickedSym] = useState<string | null>(null);

  // Word decode state
  const [wordRound, setWordRound] = useState<PracticeWord>(() => pickRandomWord());
  const [wordGuess, setWordGuess] = useState('');
  const [wordResult, setWordResult] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [showHint, setShowHint] = useState(false);

  const recordWin = useCallback(() => {
    onPulse();
    setStreak((s) => {
      const next = s + 1;
      setBest((b) => {
        const updated = Math.max(b, next);
        try {
          localStorage.setItem('briicoder_best_streak', String(updated));
        } catch {
          // ignore storage errors
        }
        return updated;
      });
      return next;
    });
  }, [onPulse]);

  const handleSymbolPick = useCallback(
    (choice: string) => {
      if (pickedSym) return;
      setPickedSym(choice);
      if (choice === symRound.target) {
        recordWin();
      } else {
        setStreak(0);
      }
      setTimeout(() => {
        setSymRound(pickRandomSymbol(symRound.target));
        setPickedSym(null);
      }, 720);
    },
    [pickedSym, symRound.target, recordWin]
  );

  // Keyboard shortcuts in Symbol mode
  useEffect(() => {
    if (gameMode !== 'symbol') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const key = e.key.toUpperCase();
      if (symRound.choices.includes(key)) {
        handleSymbolPick(key);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [gameMode, symRound.choices, handleSymbolPick]);

  const nextWord = () => {
    setWordRound(pickRandomWord(wordRound.word));
    setWordGuess('');
    setWordResult('idle');
    setShowHint(false);
  };

  const handleWordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wordGuess.trim()) return;
    const cleanGuess = wordGuess.trim().toUpperCase().replace(/\s+/g, ' ');
    if (cleanGuess === wordRound.word) {
      setWordResult('correct');
      recordWin();
      setTimeout(nextWord, 950);
    } else {
      setWordResult('wrong');
      setStreak(0);
    }
  };

  return (
    <section className="panel">
      <div className="panel-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <h3 className="panel-title">Decode Practice</h3>
          <div className="pill-toggle">
            <button
              type="button"
              className={gameMode === 'word' ? 'active' : ''}
              onClick={() => setGameMode('word')}
            >
              Word Decode
            </button>
            <button
              type="button"
              className={gameMode === 'symbol' ? 'active' : ''}
              onClick={() => setGameMode('symbol')}
            >
              Symbol Flashcards
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span className="badge">
            <Flame size={13} /> Streak: {streak}
          </span>
          <span className="badge">
            <Trophy size={13} /> Best: {best}
          </span>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setShowCheatKey((v) => !v)}
          >
            <BookOpen size={14} />
            <span>{showCheatKey ? 'Hide Key' : 'Peek Key'}</span>
          </button>
        </div>
      </div>

      <div className="game-stage">
        {gameMode === 'symbol' ? (
          <>
            <p style={{ margin: '0 0 6px', color: 'var(--ink-muted)', fontSize: 14 }}>
              Which English letter is this BriiCoder symbol? (Click or type the letter!)
            </p>
            <div className="game-prompt-box">
              <div className="game-prompt-glyph">{symRound.target}</div>
            </div>
            <div className="choice-grid">
              {symRound.choices.map((choice) => {
                let extraClass = '';
                if (pickedSym) {
                  if (choice === symRound.target) extraClass = 'correct';
                  else if (choice === pickedSym) extraClass = 'wrong';
                }
                return (
                  <button
                    key={choice}
                    type="button"
                    className={`btn choice-btn ${extraClass}`}
                    onClick={() => handleSymbolPick(choice)}
                  >
                    {choice}
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <>
            <p style={{ margin: '0 0 6px', color: 'var(--ink-muted)', fontSize: 14 }}>
              Decode the secret word below and press Enter!
            </p>
            <div className="game-prompt-box">
              <div className="game-prompt-glyph">{wordRound.word}</div>
              {showHint && (
                <div style={{ marginTop: 14, fontSize: 13, color: 'var(--accent)', fontWeight: 600 }}>
                  Hint: {wordRound.hint} ({wordRound.word.length} chars)
                </div>
              )}
            </div>

            <form
              onSubmit={handleWordSubmit}
              style={{ display: 'flex', gap: 10, maxWidth: 460, margin: '0 auto' }}
            >
              <input
                type="text"
                className="text-input"
                style={{
                  textTransform: 'uppercase',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 18,
                  letterSpacing: '0.12em',
                  textAlign: 'center',
                }}
                value={wordGuess}
                onChange={(e) => {
                  setWordGuess(e.target.value);
                  if (wordResult === 'wrong') setWordResult('idle');
                }}
                placeholder="TYPE ANSWER..."
                autoFocus
              />
              <button type="submit" className="btn btn-primary">
                Check
              </button>
            </form>

            <div
              style={{
                minHeight: 28,
                marginTop: 12,
                fontSize: 14,
                fontWeight: 600,
              }}
            >
              {wordResult === 'correct' && (
                <span style={{ color: 'var(--success)' }}>
                  <Sparkles size={15} style={{ verticalAlign: '-2px', marginRight: 5 }} />
                  Correct! “{wordRound.word}”
                </span>
              )}
              {wordResult === 'wrong' && (
                <span style={{ color: 'var(--danger)' }}>
                  Not quite — try again or peek at the key!
                </span>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 8 }}>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setShowHint((v) => !v)}
              >
                {showHint ? 'Hide Hint' : 'Show Hint'}
              </button>
              <button type="button" className="btn btn-sm" onClick={nextWord}>
                <RefreshCw size={13} />
                <span>Skip Word</span>
              </button>
            </div>
          </>
        )}
      </div>

      {showCheatKey && (
        <div
          style={{
            marginTop: 24,
            paddingTop: 18,
            borderTop: '1px solid var(--border)',
          }}
        >
          <div className="keyboard-grid">
            {ALPHABET.map((l) => (
              <div
                key={l}
                className="sym-key"
                style={{ cursor: 'default', pointerEvents: 'none' }}
              >
                <span className="glyph">{l}</span>
                <span className="sub-letter">{l}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
