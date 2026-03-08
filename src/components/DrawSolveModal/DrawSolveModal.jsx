import React, { useRef, useState } from 'react';
import { Bot, RotateCcw, Trash2, X } from 'lucide-react';
import DrawingCanvas from '../DrawingCanvas/DrawingCanvas';
import { extractEquationFromImage } from '../../services/ocrService';
import { colorizeEquation } from '../../utils/colorCoder';
import { useToast } from '../../context/ToastContext';
import './DrawSolveModal.css';
import { logger } from '../../utils/logger';

const DrawSolveModal = ({ isOpen, onClose, onSolve, currentEquation }) => {
    const canvasRef = useRef(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const toast = useToast();

    if (!isOpen) return null;

    const handleRecognize = async () => {
        if (!canvasRef.current) return;
        setIsProcessing(true);
        try {
            const base64Data = canvasRef.current.getDataUrl();
            const equation = await extractEquationFromImage(base64Data);

            if (!equation) {
                toast.warning("Could not recognize. Try writing clearly.");
                setIsProcessing(false);
                return;
            }

            // We treat the recognized text as an "explicit solve" command
            // or a step. For now, let's pass it to onSolve which handles verification.
            onSolve(equation, "Solved via handwriting");
            canvasRef.current.clear();
            toast.success("Handwriting recognized!");
        } catch (error) {
            logger.error("Draw Solve Error:", error);
            toast.error("Error recognizing handwriting.");
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="draw-solve-overlay">
            <div className="draw-solve-modal">
                <div className="draw-solve-header">
                    <div className="current-context">
                        <label>Current Equation:</label>
                        <div className="equation-display">{colorizeEquation(currentEquation)}</div>
                    </div>
                    <button className="close-btn" onClick={onClose}><X size={16} /> Close</button>
                </div>

                <div className="draw-solve-body">
                    <div className="canvas-wrapper">
                        <DrawingCanvas
                            ref={canvasRef}
                            height="100%"
                            strokeColor="white"
                        />
                    </div>

                    <div className="draw-solve-controls">
                        <button className="control-btn" onClick={() => canvasRef.current?.undo()} title="Undo">
                            <RotateCcw size={20} />
                        </button>
                        <button className="control-btn" onClick={() => canvasRef.current?.clear()} title="Clear">
                            <Trash2 size={20} />
                        </button>
                        <button className="action-btn" onClick={handleRecognize} disabled={isProcessing}>
                            {isProcessing ? <Bot size={20} className="spin" /> : <Bot size={20} />}
                            Recognize & Solve
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DrawSolveModal;
