import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CornerDownLeft, Mic, PenTool, Undo2, Redo2, CopyPlus, ArrowLeft, ArrowRight, Delete, Keyboard, ListPlus, Check, X, Grid3x3 } from 'lucide-react';
import KatexEquation from '../EquationDisplay/KatexEquation';
import MathKeypad from '../MathKeypad/MathKeypad';
import { insertKey, deleteBack, readWrittenLine } from '../../utils/mathInput';
import { parseCommandToOperation } from '../../utils/commandParser';
import { describeOperation } from '../../data/operations';
import { parseLine, variablesOf } from '../../math/parse';
import './CommandBar.css';

const prefersKeypad = () => {
    const saved = localStorage.getItem('mathKeypad');
    return saved ? saved === 'open' : window.matchMedia('(pointer: coarse)').matches;
};

function variablesIn(equation) {
    const line = parseLine(equation);
    const found = line?.parts ? [...variablesOf(...line.parts.flatMap(p => p.exprs))].filter(v => v.length === 1) : [];
    return [...new Set([...found, 'x', 'y'])];
}

const Tool = ({ icon, label, title = label, ...props }) => (
    <button type="button" className="tool-btn" title={title} aria-label={label} {...props}>
        {React.createElement(icon, { size: 20, 'aria-hidden': true })}
        <span className="tool-label">{label}</span>
    </button>
);

/** Where the student writes: a live preview, the line box, and the keypad. */
const CommandBar = ({
    draft, onDraftChange, onSubmit, editingIndex, onCancelEdit,
    currentEquation, variable, onCopyLast,
    onVoiceToggle, isRecording, isProcessing, isOnline,
    onDraw, onShowOperations,
    onUndo, canUndo, onRedo, canRedo,
}) => {
    const inputRef = useRef(null);
    const caretRef = useRef(null); // where the cursor goes after a keypad press
    const typedRef = useRef(draft); // the last text entered here, as opposed to copied in from the page
    const [keypadOpen, setKeypadOpen] = useState(prefersKeypad);
    const isEditing = editingIndex !== null;
    const isSettingUp = currentEquation === '?';
    const busy = isProcessing || isRecording;

    useEffect(() => {
        const fromPage = draft && draft !== typedRef.current;
        typedRef.current = draft;
        const caret = fromPage ? draft.length : caretRef.current;
        caretRef.current = null;
        if (caret === null) return;
        if (fromPage) inputRef.current.focus({ preventScroll: true });
        inputRef.current.setSelectionRange(caret, caret);
    }, [draft]);

    const change = (text) => {
        typedRef.current = text;
        onDraftChange(text);
    };

    // Be ready to type after copying a line, picking one to fix, or waiting for the AI.
    useEffect(() => {
        if (!busy) inputRef.current?.focus({ preventScroll: true });
    }, [busy, editingIndex, currentEquation]);

    const toggleKeypad = () => {
        localStorage.setItem('mathKeypad', keypadOpen ? 'closed' : 'open');
        setKeypadOpen(!keypadOpen);
        // The device keyboard only follows inputMode when the box gains focus.
        inputRef.current.blur();
        setTimeout(() => inputRef.current?.focus(), 0);
    };

    const edit = (apply) => {
        const { selectionStart, selectionEnd } = inputRef.current;
        const next = apply(draft, selectionStart ?? draft.length, selectionEnd ?? draft.length);
        inputRef.current.focus();
        if (next.text === draft) return;
        caretRef.current = next.caret;
        change(next.text);
    };

    const moveCursor = (by) => {
        const at = Math.max(0, Math.min(draft.length, inputRef.current.selectionStart + by));
        inputRef.current.focus();
        inputRef.current.setSelectionRange(at, at);
    };

    const copyLast = () => {
        onCopyLast();
        inputRef.current.focus();
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Escape' && isEditing) onCancelEdit();
        if (e.key === 'ArrowUp' && !draft && !isSettingUp) {
            e.preventDefault();
            copyLast();
        }
    };

    const preview = useMemo(() => {
        const text = draft.trim();
        if (!text) return null;
        const step = !isEditing && !isSettingUp && parseCommandToOperation(text);
        if (step) return <span>Step: {describeOperation(step.opId, step.opValue)}</span>;
        const line = readWrittenLine(text, currentEquation, variable);
        return line ? <span className="preview-math"><KatexEquation equation={line} highlight={false} /></span> : null;
    }, [draft, isEditing, isSettingUp, currentEquation, variable]);

    return (
        <form className="composer" onSubmit={(e) => { e.preventDefault(); if (!busy) onSubmit(); }}>
            <div className="composer-preview" aria-live="polite">
                {isEditing && (
                    <span className="editing-label">
                        Fixing line {editingIndex + 1}
                        <button type="button" onClick={onCancelEdit} title="Cancel" aria-label="Stop fixing this line"><X size={16} /></button>
                    </span>
                )}
                {isProcessing ? <span>Working on it...</span> : preview}
            </div>

            <div className="composer-row">
                {!isSettingUp && !isEditing && (
                    <button type="button" className="tool-btn copy-last" onClick={copyLast} disabled={busy} title="Copy the last line so you can change it" aria-label="Copy last line">
                        <CopyPlus size={20} aria-hidden="true" />
                        <span className="tool-label">Copy last line</span>
                    </button>
                )}
                <input
                    ref={inputRef}
                    type="text"
                    // With the keypad open, the device keyboard would only cover the page.
                    inputMode={keypadOpen ? 'none' : 'text'}
                    autoCapitalize="off"
                    autoCorrect="off"
                    autoComplete="off"
                    spellCheck={false}
                    aria-label="Next line or step"
                    value={draft}
                    onChange={(e) => change(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={isRecording ? 'Listening...' : isSettingUp ? 'Write an equation' : 'Next line'}
                    disabled={busy}
                />
                <button
                    type="button"
                    className={`round-btn ${isRecording ? 'recording' : ''}`}
                    onClick={onVoiceToggle}
                    title={!isOnline ? 'Voice requires internet' : isRecording ? 'Stop Recording' : 'Say it'}
                    aria-label={isRecording ? 'Stop Recording' : 'Say it'}
                    disabled={isProcessing || !isOnline}
                >
                    <Mic size={22} />
                </button>
                <button type="submit" className="round-btn add-btn" disabled={!draft.trim() || busy} title={isEditing ? 'Save line' : 'Add line'} aria-label={isEditing ? 'Save line' : 'Add line'}>
                    {isEditing ? <Check size={22} /> : <CornerDownLeft size={22} />}
                </button>
            </div>

            {keypadOpen && (
                <MathKeypad
                    variables={variablesIn(currentEquation)}
                    onKey={key => edit((text, start, end) => insertKey(text, start, end, key))}
                />
            )}

            <div className="composer-tools">
                <Tool icon={keypadOpen ? Keyboard : Grid3x3} label={keypadOpen ? 'Keyboard' : 'Keypad'} onClick={toggleKeypad} />
                <Tool icon={ListPlus} label="Steps" onClick={onShowOperations} disabled={busy || isSettingUp} />
                <Tool icon={PenTool} label="Draw" title={isOnline ? 'Draw' : 'Drawing requires internet'} onClick={onDraw} disabled={busy || !isOnline} />
                <Tool icon={Undo2} label="Undo" onClick={onUndo} disabled={!canUndo || busy} />
                <Tool icon={Redo2} label="Redo" onClick={onRedo} disabled={!canRedo || busy} />
                {keypadOpen && (
                    // Pressing these must not take the cursor out of the line box.
                    <div className="cursor-keys" onPointerDown={e => e.preventDefault()} onMouseDown={e => e.preventDefault()}>
                        <button type="button" className="key" aria-label="Move left" onClick={() => moveCursor(-1)}><ArrowLeft size={20} /></button>
                        <button type="button" className="key" aria-label="Move right" onClick={() => moveCursor(1)}><ArrowRight size={20} /></button>
                        <button type="button" className="key" aria-label="Delete" onClick={() => edit(deleteBack)}><Delete size={22} /></button>
                    </div>
                )}
            </div>
        </form>
    );
};

export default CommandBar;
