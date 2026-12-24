import React, { useRef, useState } from 'react';
import { Check, Loader2, Pencil, ScanText, Trash2, Undo2, X } from 'lucide-react';
import DrawingCanvas from '../DrawingCanvas/DrawingCanvas';
import { readHandwriting } from '../../services/ocrService';
import KatexEquation from '../EquationDisplay/KatexEquation';
import { useToast } from '../../context/ToastContext';
import { messageFor } from '../../utils/userError';
import { logger } from '../../utils/logger';
import './DrawSolveModal.css';

/**
 * Write the next line by hand. What the AI read is shown first, so a misread
 * line never gets marked as the student's mistake.
 */
const DrawSolveModal = ({ onClose, onAdd, onFix, currentEquation }) => {
    const canvasRef = useRef(null);
    const [isReading, setIsReading] = useState(false);
    const [lines, setLines] = useState(null); // what was read, waiting for a yes
    const toast = useToast();

    const read = async () => {
        if (canvasRef.current.isEmpty()) {
            toast.info('Write your next line first.');
            return;
        }
        setIsReading(true);
        try {
            setLines(await readHandwriting(canvasRef.current.getDataUrl(), currentEquation));
        } catch (error) {
            logger.error('Could not read handwriting:', error);
            toast.error(messageFor(error, "I couldn't read that. Try again."), 6000);
        } finally {
            setIsReading(false);
        }
    };

    const add = () => {
        onAdd(lines);
        canvasRef.current.clear();
    };

    return (
        <div className="draw-solve-overlay">
            <div className="draw-solve-modal" role="dialog" aria-label="Write your next line">
                <div className="draw-solve-header">
                    <div className="draw-solve-last">
                        <span>{currentEquation === '?' ? 'Write an equation' : 'Last line'}</span>
                        {currentEquation !== '?' && <KatexEquation equation={currentEquation} highlight={false} />}
                    </div>
                    <button type="button" className="draw-btn" onClick={onClose} title="Close" aria-label="Close"><X size={20} /></button>
                </div>

                <div className="draw-solve-pad">
                    <DrawingCanvas ref={canvasRef} height="100%" onChange={() => setLines(null)} disabled={isReading} />
                </div>

                {lines && (
                    <div className="draw-solve-reading" role="status">
                        <span>I read:</span>
                        <div>{lines.map((line, i) => <KatexEquation key={i} equation={line} highlight={false} />)}</div>
                    </div>
                )}

                <div className="draw-solve-controls">
                    <button type="button" className="draw-btn" onClick={() => canvasRef.current.undo()} disabled={isReading} title="Undo" aria-label="Undo"><Undo2 size={22} /></button>
                    <button type="button" className="draw-btn" onClick={() => canvasRef.current.clear()} disabled={isReading} title="Clear" aria-label="Clear"><Trash2 size={22} /></button>
                    {lines?.length === 1 && (
                        <button type="button" className="draw-btn" onClick={() => onFix(lines[0])}><Pencil size={20} /> Fix it</button>
                    )}
                    {lines ? (
                        <button type="button" className="draw-btn draw-main" onClick={add}>
                            <Check size={22} /> {lines.length > 1 ? `Add ${lines.length} lines` : 'Add line'}
                        </button>
                    ) : (
                        <button type="button" className="draw-btn draw-main" onClick={read} disabled={isReading}>
                            {isReading ? <><Loader2 size={22} className="spin" /> Reading...</> : <><ScanText size={22} /> Read it</>}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DrawSolveModal;
