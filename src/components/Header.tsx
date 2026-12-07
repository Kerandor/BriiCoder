import { BookOpen, Download, Gamepad2, Languages, Moon, Sparkles, Sun } from 'lucide-react';
import type { TabId, ThemeMode } from '../lib/cipher';

interface HeaderProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  theme: ThemeMode;
  onThemeChange: (theme: ThemeMode) => void;
  hydraUnlocked: boolean;
  starClicks: number;
  onStarClick: () => void;
  isSecretNoteView: boolean;
  onExitSecretNote: () => void;
}

export function Header({
  activeTab,
  onTabChange,
  theme,
  onThemeChange,
  hydraUnlocked,
  starClicks,
  onStarClick,
  isSecretNoteView,
  onExitSecretNote,
}: HeaderProps) {
  const starClass =
    starClicks === 1 ? 'brand-star charged-1' : starClicks >= 2 ? 'brand-star charged-2' : 'brand-star';

  const navItems: { id: TabId; label: string; icon: typeof Languages }[] = [
    { id: 'translate', label: 'Translate', icon: Languages },
    { id: 'practice', label: 'Practice', icon: Gamepad2 },
    { id: 'font', label: 'Get the Font', icon: Download },
    { id: 'key', label: 'Cipher Key', icon: BookOpen },
  ];

  return (
    <header className="site-header">
      <div className="header-inner">
        <div className="brand-group">
          <button
            type="button"
            className={starClass}
            onClick={onStarClick}
            title={hydraUnlocked ? 'Switch to Hydra Glitch Mode' : '☆'}
            aria-label="Star"
          >
            ☆
          </button>
          <h1
            className="brand-title"
            style={{ cursor: isSecretNoteView ? 'pointer' : 'default' }}
            onClick={isSecretNoteView ? onExitSecretNote : undefined}
          >
            <span>BriiCoder</span>
            <span className="brand-brii-sub" aria-hidden="true">
              BRIICODER
            </span>
          </h1>
          <button
            type="button"
            className={starClass}
            onClick={onStarClick}
            title={hydraUnlocked ? 'Switch to Hydra Glitch Mode' : '☆'}
            aria-label="Star"
          >
            ☆
          </button>
        </div>

        <nav className="nav-tabs" aria-label="Main navigation">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={`nav-tab ${!isSecretNoteView && activeTab === id ? 'active' : ''}`}
              onClick={() => {
                if (isSecretNoteView) onExitSecretNote();
                onTabChange(id);
              }}
            >
              <Icon size={15} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="header-actions">
          <div className="pill-toggle" role="group" aria-label="Theme">
            <button
              type="button"
              className={theme === 'paper' ? 'active' : ''}
              onClick={() => onThemeChange('paper')}
              title="Paper Note theme"
            >
              <Sun size={13} />
              <span>Note</span>
            </button>
            <button
              type="button"
              className={theme === 'dev' ? 'active' : ''}
              onClick={() => onThemeChange('dev')}
              title="Dark Dev Mode"
            >
              <Moon size={13} />
              <span>Dev</span>
            </button>
            {hydraUnlocked && (
              <button
                type="button"
                className={theme === 'hydra' ? 'active' : ''}
                onClick={() => onThemeChange('hydra')}
                title="Secret Hydra-Synth Glitch Mode"
              >
                <Sparkles size={13} />
                <span>Hydra</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
