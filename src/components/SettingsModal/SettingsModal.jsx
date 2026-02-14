import React from 'react';
import { X, Type, Palette, AlignJustify } from 'lucide-react';

const SettingsModal = ({
    isOpen,
    onClose,
    settings,
    onUpdateSettings
}) => {
    if (!isOpen) return null;

    return (
        <div className="modal-overlay">
            <div className="modal-content" style={{ maxWidth: '500px' }}>
                <div className="modal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Type size={24} /> Visual Settings
                    </h2>
                    <button className="close-btn" onClick={onClose}><X size={20} /></button>
                </div>

                <div className="settings-group" style={{ marginBottom: '1.5rem' }}>
                    <h3 style={{ fontSize: '1rem', color: '#64748b', marginBottom: '0.5rem' }}>Typography</h3>

                    <div className="setting-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <span>Dyslexia-Friendly Font</span>
                        <label className="switch">
                            <input
                                type="checkbox"
                                checked={settings.useDyslexicFont}
                                onChange={(e) => onUpdateSettings('useDyslexicFont', e.target.checked)}
                            />
                            <span className="slider round"></span>
                        </label>
                    </div>

                    <div className="setting-row">
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                            <span>Line Spacing</span>
                            <span>{settings.lineHeight}x</span>
                        </div>
                        <input
                            type="range"
                            min="1"
                            max="2.5"
                            step="0.1"
                            value={settings.lineHeight}
                            onChange={(e) => onUpdateSettings('lineHeight', parseFloat(e.target.value))}
                            style={{ width: '100%' }}
                        />
                    </div>
                </div>

                <div className="settings-group">
                    <h3 style={{ fontSize: '1rem', color: '#64748b', marginBottom: '0.5rem' }}>Color & Focus</h3>

                    <div className="setting-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span>Syntax Highlighting (Variables vs Numbers)</span>
                        <label className="switch">
                            <input
                                type="checkbox"
                                checked={settings.syntaxHighlighting}
                                onChange={(e) => onUpdateSettings('syntaxHighlighting', e.target.checked)}
                            />
                            <span className="slider round"></span>
                        </label>
                    </div>

                    <div className="setting-row" style={{ marginTop: '1rem' }}>
                        <span style={{ display: 'block', marginBottom: '0.5rem' }}>Workspace Background</span>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            {['plain', 'grid', 'dots'].map(style => (
                                <button
                                    key={style}
                                    onClick={() => onUpdateSettings('backgroundStyle', style)}
                                    style={{
                                        padding: '0.4rem 0.8rem',
                                        borderRadius: '6px',
                                        border: '1px solid #ccc',
                                        background: settings.backgroundStyle === style ? '#3b82f6' : 'transparent',
                                        color: settings.backgroundStyle === style ? 'white' : 'inherit',
                                        textTransform: 'capitalize',
                                        cursor: 'pointer',
                                        flex: 1
                                    }}
                                >
                                    {style}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SettingsModal;
