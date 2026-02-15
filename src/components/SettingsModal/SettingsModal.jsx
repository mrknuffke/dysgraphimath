import React from 'react';
import { X, Type } from 'lucide-react';

const SettingsModal = ({
    isOpen,
    onClose,
    settings,
    onUpdateSettings
}) => {
    if (!isOpen) return null;

    const handleOverlayClick = (e) => {
        if (e.target === e.currentTarget) onClose();
    };

    return (
        <div className="modal-overlay" onClick={handleOverlayClick}>
            <div className="modal-content" style={{ maxWidth: '500px', position: 'relative' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Type size={24} /> Visual Settings
                    </h2>
                    <button
                        onClick={onClose}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-tertiary)', padding: '0.5rem' }}
                    >
                        <X size={20} />
                    </button>
                </div>

                <div style={{ marginBottom: '1.5rem' }}>
                    <h3 style={{ fontSize: '1rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', fontWeight: 600 }}>Typography</h3>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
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

                    <div>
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

                <div style={{ marginBottom: '1.5rem' }}>
                    <h3 style={{ fontSize: '1rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', fontWeight: 600 }}>Color & Focus</h3>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <span>Syntax Highlighting</span>
                        <label className="switch">
                            <input
                                type="checkbox"
                                checked={settings.syntaxHighlighting}
                                onChange={(e) => onUpdateSettings('syntaxHighlighting', e.target.checked)}
                            />
                            <span className="slider round"></span>
                        </label>
                    </div>

                    <div>
                        <span style={{ display: 'block', marginBottom: '0.5rem' }}>Workspace Background</span>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            {['plain', 'grid', 'dots'].map(style => (
                                <button
                                    key={style}
                                    onClick={() => onUpdateSettings('backgroundStyle', style)}
                                    style={{
                                        padding: '0.5rem 1rem',
                                        borderRadius: '8px',
                                        border: settings.backgroundStyle === style ? '2px solid var(--accent-primary)' : '1px solid var(--border-color)',
                                        background: settings.backgroundStyle === style ? 'var(--accent-light)' : 'var(--bg-tertiary)',
                                        color: settings.backgroundStyle === style ? 'var(--accent-primary)' : 'var(--text-primary)',
                                        textTransform: 'capitalize',
                                        cursor: 'pointer',
                                        flex: 1,
                                        fontWeight: settings.backgroundStyle === style ? 600 : 400
                                    }}
                                >
                                    {style}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <button
                    onClick={onClose}
                    style={{
                        width: '100%',
                        padding: '0.75rem',
                        borderRadius: '8px',
                        border: 'none',
                        background: 'var(--accent-primary)',
                        color: 'white',
                        fontWeight: 600,
                        fontSize: '1rem',
                        cursor: 'pointer'
                    }}
                >
                    Done
                </button>
            </div>
        </div>
    );
};

export default SettingsModal;
