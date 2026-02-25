import { FileText, Calculator, Info, Moon, Sun, Grid3X3, MessageCircle } from 'lucide-react';
import './ModeSelector.css';

const ModeSelector = ({ onSelectMode, onShowAbout, isDarkMode, toggleDarkMode, studentName, onStudentNameChange }) => {
  return (
    <div className="mode-selector-page">
      <button className="theme-toggle mode-selector-theme" onClick={toggleDarkMode} title="Toggle Theme">
        {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
      </button>

      <div className="mode-selector-content">
        <div className="mode-selector-header">
          <div className="mode-selector-logo">
            <img src="/favicon.png" alt="DysgraphiMath" style={{ width: 56, height: 56, borderRadius: 12 }} />
          </div>
          <h1>DysgraphiMath</h1>
          <div className="mode-selector-name-row">
            <input
              type="text"
              className="mode-selector-name-input"
              value={studentName}
              onChange={(e) => onStudentNameChange(e.target.value)}
              placeholder="Your name (optional)"
            />
          </div>
        </div>

        <div className="mode-cards">
          <button className="mode-card mode-card-cleanup" onClick={() => onSelectMode('cleanup')}>
            <div className="mode-card-icon cleanup-icon">
              <FileText size={40} />
            </div>
            <h2>Clean Up My Work</h2>
            <p>Upload a photo of your work and get a clean digital version you can edit and share.</p>
          </button>

          <button className="mode-card mode-card-solver" onClick={() => onSelectMode('solver')}>
            <div className="mode-card-icon solver-icon">
              <Calculator size={40} />
            </div>
            <h2>Solve Step-by-Step</h2>
            <p>Type, speak, or snap a math problem and solve it one step at a time.</p>
          </button>

          <button className="mode-card mode-card-grid" onClick={() => onSelectMode('grid')}>
            <div className="mode-card-icon grid-icon">
              <Grid3X3 size={40} />
            </div>
            <h2>Grid Paper</h2>
            <p>Generate printable grid or dot paper. Upload problems to make worksheets with work space.</p>
          </button>

          <button className="mode-card mode-card-thinkout" onClick={() => onSelectMode('thinkout')}>
            <div className="mode-card-icon thinkout-icon">
              <MessageCircle size={40} />
            </div>
            <h2>Think Out Loud</h2>
            <p>Speak whatever is in your head. We&apos;ll capture and organize your reasoning.</p>
          </button>
        </div>

        <button className="mode-selector-about" onClick={onShowAbout}>
          <Info size={14} />
          <span>About DysgraphiMath</span>
        </button>
      </div>
    </div>
  );
};

export default ModeSelector;
