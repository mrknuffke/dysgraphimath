import React from 'react';
import { Moon, Sun, Type, ArrowLeft } from 'lucide-react';

/** A header button that drops to just its icon when the screen is narrow. */
export const NavButton = ({ icon, label, className = '', ...props }) => (
    <button className={`nav-btn ${className}`} aria-label={label} title={label} {...props}>
        {React.createElement(icon, { size: 18, 'aria-hidden': true })}
        <span className="nav-label">{label}</span>
    </button>
);

/** The top bar shared by every mode. Mode-specific buttons go in as children. */
const AppHeader = ({ onHome, isDarkMode, onToggleDarkMode, onShowSettings, children }) => (
    <header className="app-header">
        <button className="logo-section" onClick={onHome} title="Back to Home">
            <img src="/favicon.png" alt="" width="32" height="32" />
            <span className="logo-name">DysgraphiMath</span>
        </button>
        <div className="header-controls">
            {children}
            {onShowSettings && (
                <button className="nav-btn" onClick={onShowSettings} title="Visual Settings" aria-label="Visual Settings"><Type size={18} /></button>
            )}
            <button className="nav-btn" onClick={onToggleDarkMode} title="Toggle Theme" aria-label="Toggle Theme">
                {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <NavButton icon={ArrowLeft} label="Home" onClick={onHome} />
        </div>
    </header>
);

export default AppHeader;
