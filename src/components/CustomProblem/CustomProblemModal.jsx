import React, { useState, useRef } from 'react';
import { Camera, Bot, PenTool, Type, Trash2, RotateCcw } from 'lucide-react';
import { extractEquationFromImage } from '../../services/ocrService';
import DrawingCanvas from '../DrawingCanvas/DrawingCanvas';
import WebcamCapture from '../WebcamCapture/WebcamCapture';
import { useToast } from '../../context/ToastContext';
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

    const processFile = (file) => {
        if (!file.type.startsWith('image/')) {
            toast.error("Please upload an image file.");
            return;
        }

        const MAX_MB = 20;
        if (file.size > MAX_MB * 1024 * 1024) {
            toast.error(`File too large (max ${MAX_MB}MB). Please compress or crop your image.`);
            return;
        }

        setIsProcessing(true);
        try {
            const reader = new FileReader();
            reader.onloadend = async () => {
                const base64String = reader.result;
                const equation = await extractEquationFromImage(base64String);
                setInput(equation);
                setMode('type');
                setIsProcessing(false);
                toast.success("Image scanned successfully!");
            };
            reader.readAsDataURL(file);
        } catch (error) {
            logger.error(error);
            toast.error("Failed to scan image. Please try again.");
            setIsProcessing(false);
        }
        setFileInputKey(prev => prev + 1);
    };

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        processFile(file);
    };

    const handleRecognizeDrawing = async () => {
        if (!canvasRef.current) return;
        setIsProcessing(true);
        try {
            const base64Data = canvasRef.current.getDataUrl();
            const equation = await extractEquationFromImage(base64Data);

            if (!equation || equation.length === 0) {
                toast.warning("OCR returned empty result. Please try writing larger or clearer.");
                setIsProcessing(false);
                return;
            }

            setInput(equation);
            setMode('type');
            toast.success("Handwriting recognized!");
        } catch (error) {
            logger.error("Recognition Error:", error);
            toast.error("Could not recognize handwriting. Please try again.");
        } finally {
            setIsProcessing(false);
        }
    };

    const handleSubmit = () => {
        if (!input.trim()) return;

        // Create a custom problem object
        const customProblem = {
            id: `custom-${Date.now()}`,
            topic: "Custom",
            subtopic: "User Entry",
            difficulty: "custom",
            problemText: "Solve the equation:",
            initialEquation: input.trim(),
            solution: null // Solver will determine correctness by simplifying
        };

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
                                strokeColor="white"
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
