import React, { useState, useRef } from 'react';
import { Camera, Bot, PenTool, Type, Trash2, RotateCcw } from 'lucide-react';
import { readProblems } from '../../services/ocrService';
import { prepareFile } from '../../utils/prepareFile';
import { messageFor } from '../../utils/userError';
import DrawingCanvas from '../DrawingCanvas/DrawingCanvas';
import WebcamCapture from '../WebcamCapture/WebcamCapture';
import { useToast } from '../../context/ToastContext';
import { buildProblem } from '../../math/problem';
import './CustomProblemModal.css';
import { logger } from '../../utils/logger';

const CustomProblemModal = ({ onSubmit, onClose, initialValue = "", initialMode = "type" }) => {
    const [mode, setMode] = useState(initialMode); // 'type' | 'draw'
    const [input, setInput] = useState(initialValue);
    const canvasRef = useRef(null);
    const toast = useToast();

    React.useEffect(() => {
        if (initialValue) setInput(initialValue);
    }, [initialValue]);

    React.useEffect(() => {
        setMode(initialMode);
    }, [initialMode]);

    const [isProcessing, setIsProcessing] = useState(false);
    const [fileInputKey, setFileInputKey] = useState(0);
    const [isDragging, setIsDragging] = useState(false);
    const [showWebcam, setShowWebcam] = useState(false);
    const fileInputRef = useRef(null);

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        const files = e.dataTransfer.files;
        if (files && files.length > 0) {
            processFile(files[0]);
        }
    };

    /** Reads a problem from an image into the text box, where it can be checked. */
    const readInto = async (getDataUrl) => {
        setIsProcessing(true);
        try {
            setInput(await readProblems(await getDataUrl()));
            setMode('type');
            toast.success("Check that I read it correctly.");
        } catch (error) {
            logger.error(error);
            toast.error(messageFor(error, "I couldn't read that. You can type the problem instead."), 6000);
        } finally {
            setIsProcessing(false);
        }
    };

    const processFile = (file) => {
        readInto(() => prepareFile(file));
        setFileInputKey(prev => prev + 1);
    };

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        processFile(file);
    };

    const handleRecognizeDrawing = () => {
        if (canvasRef.current.isEmpty()) toast.info('Write your problem first.');
        else readInto(() => canvasRef.current.getDataUrl());
    };

    const handleSubmit = () => {
        if (!input.trim()) return;

        const customProblem = buildProblem(input);

        if (typeof onSubmit === 'function') {
            onSubmit(customProblem);
        } else {
            logger.error("onSubmit prop missing in CustomProblemModal");
        }
    };

    const handleWebcamCapture = (blob) => {
        setShowWebcam(false);
        const file = new File([blob], 'webcam-capture.jpg', { type: 'image/jpeg' });
        processFile(file);
    };

    const handleDropZoneClick = () => {
        if (typeof navigator !== 'undefined' && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            setShowWebcam(true);
        } else {
            fileInputRef.current?.click();
        }
    };

    return (
        <div className="custom-problem-overlay">
            <div className="custom-problem-modal">
                <div className="modal-header">
                    <h3>Enter Your Problem</h3>
                    <button className="close-btn" onClick={onClose}>×</button>
                </div>

                <div className="mode-tabs">
                    <button
                        className={`tab-btn ${mode === 'type' ? 'active' : ''}`}
                        onClick={() => setMode('type')}
                    >
                        <Type size={16} /> Type / Scan
                    </button>
                    <button
                        className={`tab-btn ${mode === 'draw' ? 'active' : ''}`}
                        onClick={() => setMode('draw')}
                    >
                        <PenTool size={16} /> Draw
                    </button>
                </div>

                <div className="modal-content">
                    {mode === 'type' ? (
                        <>
                            <div className="input-group">
                                <label>Type your equation:</label>
                                <textarea
                                    className="custom-equation-input"
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    placeholder="e.g., 2x + 5 = 15&#10;or for systems:&#10;2x + y = 10&#10;x - y = 2"
                                    autoFocus
                                    rows={4}
                                    style={{
                                        width: '100%',
                                        fontSize: '1.2rem',
                                        padding: '1rem',
                                        borderRadius: '8px',
                                        border: '2px solid var(--border-color)',
                                        fontFamily: 'monospace',
                                        resize: 'vertical'
                                    }}
                                />
                            </div>

                            <div className="divider"><span>OR</span></div>

                            <div
                                className={`drop-zone ${isDragging ? 'drag-active' : ''}`}
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                                onClick={handleDropZoneClick}
                            >
                                <Camera size={32} />
                                <p>Drag & Drop Image<br /><span>or Click to Take Photo / Upload</span></p>
                                <input
                                    ref={fileInputRef}
                                    key={fileInputKey}
                                    type="file"
                                    accept="image/*"
                                    capture="environment"
                                    onChange={handleImageUpload}
                                    style={{ display: 'none' }}
                                />
                            </div>
                        </>
                    ) : (
                        <div className="draw-container">
                            <DrawingCanvas
                                ref={canvasRef}
                                height="200px"
                            />
                            <div className="draw-controls">
                                <button className="icon-btn" onClick={() => canvasRef.current?.undo()} title="Undo">
                                    <RotateCcw size={18} />
                                </button>
                                <button className="icon-btn" onClick={() => canvasRef.current?.clear()} title="Clear">
                                    <Trash2 size={18} />
                                </button>
                                <button className="recognize-btn" onClick={handleRecognizeDrawing} disabled={isProcessing}>
                                    {isProcessing ? <Bot size={18} className="spin" /> : <Bot size={18} />}
                                    Recognize Math
                                </button>
                            </div>
                        </div>
                    )}

                    {isProcessing && <p className="scanning-text">Processing image... <Bot size={16} /></p>}
                </div>

                <div className="modal-footer">
                    <button className="cancel-btn" onClick={onClose}>Cancel</button>
                    {mode === 'type' && (
                        <button className="submit-btn" onClick={handleSubmit} disabled={!input.trim()}>
                            Start Solving
                        </button>
                    )}
                </div>
            </div>

            {showWebcam && (
                <WebcamCapture
                    onCapture={handleWebcamCapture}
                    onClose={() => setShowWebcam(false)}
                />
            )}
        </div>
    );
};

export default CustomProblemModal;
