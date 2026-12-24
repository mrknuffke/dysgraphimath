import React from 'react';
import { X, Type, FileEdit } from 'lucide-react';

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
            <div className="modal-content" style={{ maxWidth: '500px', position: 'relative', maxHeight: '90vh', overflowY: 'auto' }}>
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

                {settings.syntaxHighlighting !== undefined && (
                <div style={{ marginBottom: '1.5rem' }}>
                    <h3 style={{ fontSize: '1rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', fontWeight: 600 }}>Color & Focus</h3>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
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
                </div>
                )}

                {settings.checkMode !== undefined && (
                <div style={{ marginBottom: '1.5rem' }}>
                    <h3 style={{ fontSize: '1rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', fontWeight: 600 }}>Notebook</h3>
                    <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '0.75rem' }}>
                        <span>Check my lines</span>
                        <select value={settings.checkMode} onChange={(e) => onUpdateSettings('checkMode', e.target.value)} style={{ padding: '0.5rem' }}>
                            <option value="always">As I write</option>
                            <option value="ask">When I ask</option>
                        </select>
                    </label>
                    <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
                        <span>Page background</span>
                        <select value={settings.backgroundStyle} onChange={(e) => onUpdateSettings('backgroundStyle', e.target.value)} style={{ padding: '0.5rem' }}>
                            <option value="plain">Plain</option>
                            <option value="grid">Grid</option>
                            <option value="dots">Dots</option>
                        </select>
                    </label>
                </div>
                )}

                {settings.showScratchSpace !== undefined && (
                <div style={{ marginBottom: '1.5rem' }}>
                    <h3 style={{ fontSize: '1rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <FileEdit size={16} /> Work Space
                    </h3>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <div>Show Scratch Space</div>
                            <div style={{ fontSize: '0.85rem', color: 'var(--text-tertiary)', marginTop: '0.25rem' }}>
                                Add a notes box under each line. It doesn't print
                            </div>
                        </div>
                        <label className="switch">
                            <input
                                type="checkbox"
                                checked={settings.showScratchSpace}
                                onChange={(e) => onUpdateSettings('showScratchSpace', e.target.checked)}
                            />
                            <span className="slider round"></span>
                        </label>
                    </div>
                </div>
                )}

                <div style={{ marginBottom: '1.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                    <h3 style={{ fontSize: '1rem', color: 'var(--text-secondary)', marginBottom: '0.75rem', fontWeight: 600 }}>PDF & Print Settings</h3>
                    
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <span>PDF Font Family</span>
                        <select
                            value={settings.pdfFontFamily || 'helvetica'}
                            onChange={(e) => onUpdateSettings('pdfFontFamily', e.target.value)}
                            style={{ 
                                padding: '0.3rem 0.5rem', 
                                borderRadius: '6px', 
                                border: '1px solid var(--border-color)', 
                                background: 'var(--bg-secondary)', 
                                color: 'var(--text-primary)',
                                fontWeight: 500
                            }}
                        >
                            <option value="helvetica">Sans-Serif (Helvetica)</option>
                            <option value="courier">Monospace (Courier)</option>
                            <option value="times">Serif (Times Roman)</option>
                            <option value="opendyslexic">OpenDyslexic (Accessibility)</option>
                        </select>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span>PDF Theme Color</span>
                        <select
                            value={settings.pdfThemeColor || 'blue'}
                            onChange={(e) => onUpdateSettings('pdfThemeColor', e.target.value)}
                            style={{ 
                                padding: '0.3rem 0.5rem', 
                                borderRadius: '6px', 
                                border: '1px solid var(--border-color)', 
                                background: 'var(--bg-secondary)', 
                                color: 'var(--text-primary)',
                                fontWeight: 500
                            }}
                        >
                            <option value="blue">Classic Blue</option>
                            <option value="green">Ecology Green</option>
                            <option value="slate">Slate Gray</option>
                            <option value="black">High Contrast Black</option>
                        </select>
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
