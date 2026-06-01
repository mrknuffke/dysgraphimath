import { FileText, Calculator, Grid3X3, MessageCircle, HelpCircle, User, Share2, Globe, ArrowRight } from 'lucide-react';
import './ModeSelector.css';

const ModeSelector = ({ onSelectMode, onShowAbout, isDarkMode, toggleDarkMode, studentName, onStudentNameChange }) => {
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
            A smart digital math notebook designed to assist students with dysgraphia by separating mathematical thinking from physical writing demands.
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

        {/* Visual Divider */}
        <div className="visual-divider"></div>

        {/* Asymmetric Support / Feature Section */}
        <section className="asymmetric-section">
          <div className="asymmetric-text-block">
            <h3 className="section-title">BRUTAL EFFICIENCY FOR NEURODIVERGENT MINDS</h3>
            <p className="section-description font-body-lg">
              DysgraphiMath removes the motor-skills barrier to advanced mathematics. We focus on the logic, so you don&apos;t have to fight the pencil.
            </p>
            <div className="tag-badges">
              <span className="badge-block font-code-sm">DYSGRAPHIA SUPPORT</span>
              <span className="badge-block font-code-sm">ADHD FRIENDLY</span>
            </div>
          </div>
          
          <div className="asymmetric-image-block brutalist-shadow-pink">
            <div className="schematic-container">
              <div className="coordinate-lines"></div>
              <div className="schematic-math font-code-sm">f(x) = ax² + bx + c</div>
              <div className="schematic-grid"></div>
              <div className="floating-formula font-code-sm">y = mx + b</div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="mode-footer">
        <div className="footer-left">
          <span className="footer-brand font-code-sm">DYSGRAPHIMATH</span>
          <p className="footer-copyright font-code-sm">© 2024 DysgraphiMath. Structure is beauty.</p>
        </div>
        <div className="footer-center">
          <button className="footer-link font-code-sm" onClick={onShowAbout}>PRIVACY</button>
          <button className="footer-link font-code-sm" onClick={onShowAbout}>TERMS</button>
          <div className="status-indicator font-code-sm">
            <span className="status-dot"></span>
            <span>SYSTEM STATUS: ONLINE</span>
          </div>
        </div>
        <div className="footer-right">
          <button className="icon-footer-btn" onClick={onShowAbout} title="Change Language">
            <Globe size={16} />
          </button>
          <button className="icon-footer-btn" onClick={onShowAbout} title="Share App">
            <Share2 size={16} />
          </button>
        </div>
      </footer>
    </div>
  );
};

export default ModeSelector;
