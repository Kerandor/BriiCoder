import { useCallback, useEffect, useRef, useState } from 'react';
import { CipherKey } from './components/CipherKey';
import { ExportModal } from './components/ExportModal';
import { FontGiftBox } from './components/FontGiftBox';
import { Header } from './components/Header';
import { HydraBackdrop } from './components/HydraBackdrop';
import { PracticeGame } from './components/PracticeGame';
import { SecretNoteView } from './components/SecretNoteView';
import { ShareModal } from './components/ShareModal';
import { Translator } from './components/Translator';
import { pickWelcomeMessage, type TabId, type ThemeMode } from './lib/cipher';
import { parseNoteFromHash, type SecretNotePayload } from './lib/shareCodec';

export function App() {
  const [activeTab, setActiveTab] = useState<TabId>('translate');
  const [theme, setTheme] = useState<ThemeMode>('paper');
  const [hydraUnlocked, setHydraUnlocked] = useState(false);
  const [starClicks, setStarClicks] = useState(0);

  const [text, setText] = useState<string>(() => pickWelcomeMessage());
  const [pulseSignal, setPulseSignal] = useState(0);

  const [secretNote, setSecretNote] = useState<SecretNotePayload | null>(() =>
    parseNoteFromHash(window.location.hash)
  );
  const [showShareModal, setShowShareModal] = useState(false);
  const [exportPayload, setExportPayload] = useState<{ text: string; sig?: string } | null>(null);

  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const lastNonHydraThemeRef = useRef<'paper' | 'dev'>('paper');

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  const triggerPulse = useCallback(() => {
    setPulseSignal((n) => n + 1);
  }, []);

  const activateHydra = useCallback(() => {
    setHydraUnlocked(true);
    setTheme('hydra');
    showToast('☆ Secret Hydra Glitch Mode activated! ☆');
  }, [showToast]);

  // Apply theme attribute to <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    if (theme === 'paper' || theme === 'dev') {
      lastNonHydraThemeRef.current = theme;
    }
  }, [theme]);

  // Apply theme embedded in a shared #note=... link on load
  useEffect(() => {
    if (secretNote?.theme) {
      if (secretNote.theme === 'hydra') {
        setHydraUnlocked(true);
      }
      setTheme(secretNote.theme);
    }
  }, [secretNote]);

  // Listen for URL hash changes (back/forward navigation on shared notes)
  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseNoteFromHash(window.location.hash);
      setSecretNote(parsed);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Secret keyboard sequence "hydra" when not typing inside an input/textarea
  useEffect(() => {
    let buffer = '';
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key.length === 1) {
        buffer = (buffer + e.key.toLowerCase()).slice(-5);
        if (buffer === 'hydra') {
          buffer = '';
          activateHydra();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activateHydra]);

  const handleStarClick = () => {
    triggerPulse();
    if (hydraUnlocked) {
      if (theme === 'hydra') {
        setTheme(lastNonHydraThemeRef.current);
      } else {
        setTheme('hydra');
      }
      return;
    }
    const next = starClicks + 1;
    if (next >= 3) {
      setStarClicks(0);
      activateHydra();
    } else {
      setStarClicks(next);
      if (next === 2) {
        showToast('☆ One more click… ☆');
      }
    }
  };

  const exitSecretNote = () => {
    setSecretNote(null);
    if (window.location.hash.startsWith('#note=')) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  const handleReplyFromNote = () => {
    exitSecretNote();
    setText('');
    setActiveTab('translate');
  };

  const handleInsertFromKey = (ch: string) => {
    setText((prev) => prev + ch);
    triggerPulse();
    showToast(`Added "${ch}" to translator`);
  };

  return (
    <>
      <HydraBackdrop
        active={theme === 'hydra'}
        liveText={secretNote ? secretNote.text : text}
        pulseSignal={pulseSignal}
        onExit={() => setTheme(lastNonHydraThemeRef.current)}
      />

      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        theme={theme}
        onThemeChange={setTheme}
        hydraUnlocked={hydraUnlocked}
        starClicks={starClicks}
        onStarClick={handleStarClick}
        isSecretNoteView={Boolean(secretNote)}
        onExitSecretNote={exitSecretNote}
      />

      <main className="app-container">
        {secretNote ? (
          <SecretNoteView
            note={secretNote}
            onReply={handleReplyFromNote}
            onExportNote={(noteText, from) => setExportPayload({ text: noteText, sig: from })}
          />
        ) : (
          <>
            {activeTab === 'translate' && (
              <Translator
                text={text}
                onTextChange={setText}
                onPulse={triggerPulse}
                onOpenShare={() => setShowShareModal(true)}
                onOpenExport={() => setExportPayload({ text })}
                onToast={showToast}
              />
            )}
            {activeTab === 'practice' && <PracticeGame onPulse={triggerPulse} />}
            {activeTab === 'font' && <FontGiftBox onToast={showToast} />}
            {activeTab === 'key' && <CipherKey onInsertLetter={handleInsertFromKey} />}
          </>
        )}
      </main>

      <footer className="site-footer">
        <span>
          <span className="brii-text" style={{ marginRight: 6 }}>
            ☆
          </span>
          BriiCoder — handcrafted cipher typeface &amp; secret note translator
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span>Made with love</span>
          {(theme === 'dev' || hydraUnlocked) && (
            <button
              type="button"
              className="secret-footer-trigger"
              onClick={theme === 'hydra' ? () => setTheme(lastNonHydraThemeRef.current) : activateHydra}
              title="Toggle Hydra-Synth Glitch Mode"
              aria-label="Toggle Hydra Glitch Mode"
            >
              ~
            </button>
          )}
        </div>
      </footer>

      {showShareModal && (
        <ShareModal
          text={text}
          currentTheme={theme}
          hydraUnlocked={hydraUnlocked}
          onClose={() => setShowShareModal(false)}
          onPreview={(payload) => setSecretNote(payload)}
          onToast={showToast}
        />
      )}

      {exportPayload && (
        <ExportModal
          text={exportPayload.text}
          initialSignature={exportPayload.sig}
          currentTheme={theme}
          onClose={() => setExportPayload(null)}
          onToast={showToast}
        />
      )}

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </>
  );
}
