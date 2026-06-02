import { useState, useEffect } from 'react';
import { FileText, Calculator, Grid3X3, MessageCircle, HelpCircle, Share2, Globe, ArrowRight, X, Shield, BookOpen, Check, Github, Coffee, MessageSquare } from 'lucide-react';
import './ModeSelector.css';

const ModeSelector = ({ onSelectMode, onShowAbout, isDarkMode, toggleDarkMode, studentName, onStudentNameChange, onShowDysgraphia }) => {
  const [footerModal, setFooterModal] = useState(null); // null | 'privacy' | 'terms' | 'language' | 'share'
  const [copied, setCopied] = useState(false);

  // Handle automatic share copy toast dismiss
  useEffect(() => {
    if (footerModal === 'share') {
      // If browser shares natively, do it
      if (navigator.share) {
        navigator.share({
          title: 'DysgraphiMath',
          text: 'Accessible math problem-solver for students with dysgraphia.',
          url: window.location.href,
        }).then(() => {
          setFooterModal(null);
        }).catch(() => {
          // Fallback to copy
          copyLink();
        });
      } else {
        copyLink();
      }
    }
  }, [footerModal]);

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    const timer = setTimeout(() => {
      setCopied(false);
      setFooterModal(null);
    }, 2000);
    return () => clearTimeout(timer);
  };

  return (
    <div className="mode-selector-page">
      {/* Top Header Bar */}
      <header className="mode-header">
        <div className="header-left">
          <div className="header-logo" onClick={() => onSelectMode(null)}>
            DYSGRAPHIMATH
          </div>
          <nav className="header-nav">
            <button className="nav-link-btn" onClick={() => onSelectMode('cleanup')}>CLEAN UP</button>
            <button className="nav-link-btn" onClick={() => onSelectMode('solver')}>WORKSPACE</button>
            <button className="nav-link-btn" onClick={() => onSelectMode('grid')}>GRID PAPER</button>
            <button className="nav-link-btn" onClick={() => onSelectMode('thinkout')}>VOICE</button>
          </nav>
        </div>

        <div className="header-right">
          {/* Student Identity Labeled Field */}
          <div className="identity-block">
            <span className="identity-label font-code-sm">STUDENT:</span>
            <input
              type="text"
              className="identity-input font-code-sm"
              value={studentName}
              onChange={(e) => onStudentNameChange(e.target.value)}
              placeholder="ENTER NAME"
            />
          </div>

          <button className="icon-action-btn" onClick={onShowAbout} title="Help / Guide">
            <HelpCircle size={18} />
          </button>
          <button className="icon-action-btn theme-switch" onClick={toggleDarkMode} title="Toggle Theme">
            <span className="font-code-sm font-bold">{isDarkMode ? 'LIGHT' : 'DARK'}</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="mode-main-content">
        {/* Minimalist Intro Section */}
        <section className="intro-section">
          <h1 className="intro-title">DYSGRAPHIMATH</h1>
          <p className="intro-subtitle">
            A smart digital math notebook designed to assist students with <button className="dysgraphia-text-link" onClick={onShowDysgraphia} title="What is dysgraphia?">dysgraphia</button> by separating mathematical thinking from physical writing demands.
          </p>
        </section>

        {/* 2x2 Bento Module Grid */}
        <section className="bento-grid">
          {/* Module 1: Clean Up My Work */}
          <div 
            className="bento-card card-indigo brutalist-shadow-indigo active-press"
            onClick={() => onSelectMode('cleanup')}
          >
            <div className="bento-card-top">
              <FileText size={48} className="bento-icon icon-indigo" />
              <span className="bento-tag tag-indigo font-code-sm">AI Enhanced</span>
            </div>
            <div className="bento-card-bottom">
              <h2 className="bento-title">CLEAN UP MY WORK</h2>
              <p className="bento-description">
                Transform messy handwriting and disjointed equations into perfectly formatted mathematical equations instantly.
              </p>
              <div className="bento-action font-code-sm">
                Launch Stylus <ArrowRight size={16} />
              </div>
            </div>
          </div>

          {/* Module 2: Solve Step-by-Step */}
          <div 
            className="bento-card card-pink brutalist-shadow-pink active-press"
            onClick={() => onSelectMode('solver')}
          >
            <div className="bento-card-top">
              <div className="bento-icon icon-pink font-bold">Σ</div>
              <span className="bento-tag tag-pink font-code-sm">Guided Logic</span>
            </div>
            <div className="bento-card-bottom">
              <h2 className="bento-title">SOLVE STEP-BY-STEP</h2>
              <p className="bento-description">
                Don&apos;t just get the answer. See the structural path to the solution with interactive logic blocks.
              </p>
              <div className="bento-action font-code-sm">
                Open Solver <ArrowRight size={16} />
              </div>
            </div>
          </div>

          {/* Module 3: Infinite Grid Paper */}
          <div 
            className="bento-card card-yellow brutalist-shadow-yellow active-press"
            onClick={() => onSelectMode('grid')}
          >
            <div className="bento-card-top">
              <Grid3X3 size={48} className="bento-icon icon-yellow" />
              <span className="bento-tag tag-yellow font-code-sm">Canvas</span>
            </div>
            <div className="bento-card-bottom">
              <h2 className="bento-title">INFINITE GRID PAPER</h2>
              <p className="bento-description">
                A digital workspace that expands with your ideas. Perfect for spatial organization of complex problems.
              </p>
              <div className="bento-action font-code-sm">
                New Canvas <ArrowRight size={16} />
              </div>
            </div>
          </div>

          {/* Module 4: Think Out Loud */}
          <div 
            className="bento-card card-white brutalist-shadow-white active-press"
            onClick={() => onSelectMode('thinkout')}
          >
            <div className="bento-card-top">
              <MessageCircle size={48} className="bento-icon icon-white" />
              <span className="bento-tag tag-white font-code-sm">Voice Input</span>
            </div>
            <div className="bento-card-bottom">
              <h2 className="bento-title">THINK OUT LOUD</h2>
              <p className="bento-description">
                Dictate your mathematical reasoning and watch it convert to structured proof-ready documentation.
              </p>
              <div className="bento-action font-code-sm">
                Start Recording <ArrowRight size={16} />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="mode-footer">
        <div className="footer-left">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span className="footer-brand font-code-sm">DYSGRAPHIMATH</span>
            <a 
              href="https://github.com/mrknuffke/dysgraphimath" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="footer-link font-code-sm" 
              style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
              title="Get your own local version on GitHub"
            >
              <Github size={14} /> GitHub
            </a>
          </div>
          <p className="footer-copyright font-code-sm">
            © 2026. Licensed under <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-secondary)', textDecoration: 'underline' }}>CC BY-NC-SA 4.0</a>.
          </p>
        </div>
        <div className="footer-center">
          <button className="footer-link font-code-sm" onClick={() => setFooterModal('privacy')}>PRIVACY</button>
          <button className="footer-link font-code-sm" onClick={() => setFooterModal('terms')}>TERMS</button>
          <div className="status-indicator font-code-sm">
            <span className="status-dot"></span>
            <span>SYSTEM STATUS: ONLINE</span>
          </div>
        </div>
        <div className="footer-right">
          <a 
            href="https://davidknuffke.com/contact" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="icon-footer-btn" 
            title="Feedback & Bug Reports"
          >
            <MessageSquare size={16} />
          </a>
          <a 
            href="https://ko-fi.com/davidknuffke" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="icon-footer-btn kofi-btn" 
            title="Support on Ko-fi"
            style={{ color: 'var(--accent-secondary)' }}
          >
            <Coffee size={16} />
          </a>
          <button className="icon-footer-btn" onClick={() => setFooterModal('language')} title="Change Language">
            <Globe size={16} />
          </button>
          <button className="icon-footer-btn" onClick={() => setFooterModal('share')} title="Share App">
            <Share2 size={16} />
          </button>
        </div>
      </footer>

      {/* Footer Modals */}
      {footerModal && (
        <div className="modal-overlay" onClick={() => setFooterModal(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-icon" onClick={() => setFooterModal(null)} style={{ position: 'absolute', top: 16, right: 16, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}>
              <X size={20} />
            </button>

            {footerModal === 'privacy' && (
              <div className="footer-modal-content">
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                  <Shield size={28} style={{ color: 'var(--accent-primary)' }} />
                  <h3 style={{ margin: 0, border: 'none', padding: 0 }}>Privacy Policy</h3>
                </div>
                <p style={{ lineHeight: 1.6, color: 'var(--text-secondary)' }}>
                  <strong>Your work stays yours.</strong> DysgraphiMath runs entirely in your browser session. We do not store, collect, or share your handwritten uploads, scanned worksheets, generated grid PDFs, or audio voice notes on any server. All AI processing is handled in highly secure temporary sessions and permanently cleared when you close the tab.
                </p>
              </div>
            )}

            {footerModal === 'terms' && (
              <div className="footer-modal-content">
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                  <BookOpen size={28} style={{ color: 'var(--accent-secondary)' }} />
                  <h3 style={{ margin: 0, border: 'none', padding: 0 }}>Terms of Service</h3>
                </div>
                <p style={{ lineHeight: 1.6, color: 'var(--text-secondary)' }}>
                  DysgraphiMath is a free, accessible digital mathematical learning workspace created to assist students with dysgraphia and neurodivergent thinking. The platform is provided &quot;as is&quot; without direct guarantees. It is designed to be used under teacher supervision or for home study to foster mathematical logic, alignment spacing, and confidence.
                </p>
              </div>
            )}

            {footerModal === 'language' && (
              <div className="footer-modal-content">
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                  <Globe size={28} style={{ color: 'var(--accent-primary)' }} />
                  <h3 style={{ margin: 0, border: 'none', padding: 0 }}>Select Language</h3>
                </div>
                <ul style={{ listStyle: 'none', padding: 0, margin: '16px 0 0 0' }}>
                  <li style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: 'var(--bg-tertiary)', borderRadius: 8, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 8 }}>
                    English (US) <Check size={16} style={{ color: 'var(--accent-primary)' }} />
                  </li>
                  <li style={{ padding: '12px 16px', color: 'var(--text-tertiary)', fontStyle: 'italic' }}>
                    Español (Coming soon)
                  </li>
                  <li style={{ padding: '12px 16px', color: 'var(--text-tertiary)', fontStyle: 'italic' }}>
                    Français (Coming soon)
                  </li>
                </ul>
              </div>
            )}

            {footerModal === 'share' && (
              <div style={{ textAlign: 'center', padding: '16px 0' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
                  <div style={{ width: 56, height: 56, borderRadius: '50%', backgroundColor: 'var(--accent-light)', display: 'flex', alignItems: 'center', justify: 'center', color: 'var(--accent-primary)', justifyContent: 'center' }}>
                    <Check size={28} />
                  </div>
                  <h3 style={{ margin: 0, border: 'none', padding: 0 }}>Link Copied!</h3>
                  <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                    DysgraphiMath URL has been copied to your clipboard.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ModeSelector;
